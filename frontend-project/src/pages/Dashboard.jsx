import { useEffect, useState } from 'react';
import api from '../services/api';
import { ParkingSquare, Car, ClipboardList, CreditCard } from 'lucide-react';

function Card({ icon: Icon, label, value, color }) {
  return (
    <div className="bg-white rounded-xl shadow p-5 flex items-center gap-4">
      <div className={`p-3 rounded-lg text-white ${color}`}><Icon /></div>
      <div>
        <div className="text-sm text-slate-500">{label}</div>
        <div className="text-2xl font-bold">{value}</div>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [stats, setStats] = useState({ slots: 0, available: 0, occupied: 0, cars: 0, records: 0, payments: 0, revenue: 0 });

  useEffect(() => {
    (async () => {
      const [slots, cars, records, payments] = await Promise.all([
        api.get('/slots'), api.get('/cars'), api.get('/records'), api.get('/payments'),
      ]);
      setStats({
        slots: slots.data.length,
        available: slots.data.filter(s => s.slot_status === 'Available').length,
        occupied: slots.data.filter(s => s.slot_status === 'Occupied').length,
        cars: cars.data.length,
        records: records.data.length,
        payments: payments.data.length,
        revenue: payments.data.reduce((s, p) => s + Number(p.amount_paid), 0),
      });
    })();
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card icon={ParkingSquare} label="Total Slots" value={stats.slots} color="bg-blue-600" />
        <Card icon={ParkingSquare} label="Available" value={stats.available} color="bg-green-600" />
        <Card icon={ParkingSquare} label="Occupied" value={stats.occupied} color="bg-red-600" />
        <Card icon={Car} label="Registered Cars" value={stats.cars} color="bg-indigo-600" />
        <Card icon={ClipboardList} label="Parking Records" value={stats.records} color="bg-amber-600" />
        <Card icon={CreditCard} label="Payments" value={stats.payments} color="bg-emerald-600" />
        <Card icon={CreditCard} label="Total Revenue (Rwf)" value={stats.revenue.toLocaleString()} color="bg-purple-600" />
      </div>
    </div>
  );
}
