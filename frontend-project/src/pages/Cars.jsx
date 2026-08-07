import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Trash2, Plus } from 'lucide-react';
import api from '../services/api';

export default function Cars() {
  const [cars, setCars] = useState([]);
  const [form, setForm] = useState({ plate_number: '', driver_name: '', phone_number: '' });

  const load = async () => { const { data } = await api.get('/cars'); setCars(data); };
  useEffect(() => { load(); }, []);

  const add = async (e) => {
    e.preventDefault();
    try { await api.post('/cars', form); toast.success('Car added'); setForm({ plate_number: '', driver_name: '', phone_number: '' }); load(); }
    catch (err) { toast.error(err.response?.data?.message || 'Error'); }
  };

  const remove = async (p) => {
    if (!confirm('Delete ' + p + '?')) return;
    try { await api.delete('/cars/' + p); toast.success('Deleted'); load(); }
    catch (err) { toast.error(err.response?.data?.message || 'Error'); }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Cars</h1>
      <form onSubmit={add} className="bg-white p-4 rounded-xl shadow mb-4 grid md:grid-cols-4 gap-3 items-end">
        <div><label className="block text-sm">Plate Number</label><input className="border rounded p-2 w-full" value={form.plate_number} onChange={(e) => setForm({ ...form, plate_number: e.target.value })} required /></div>
        <div><label className="block text-sm">Driver Name</label><input className="border rounded p-2 w-full" value={form.driver_name} onChange={(e) => setForm({ ...form, driver_name: e.target.value })} required /></div>
        <div><label className="block text-sm">Phone</label><input className="border rounded p-2 w-full" value={form.phone_number} onChange={(e) => setForm({ ...form, phone_number: e.target.value })} required /></div>
        <button className="bg-blue-600 text-white px-4 py-2 rounded flex items-center justify-center gap-2"><Plus size={16} /> Add</button>
      </form>
      <div className="bg-white rounded-xl shadow overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-100"><tr><th className="p-3 text-left">Plate</th><th className="p-3 text-left">Driver</th><th className="p-3 text-left">Phone</th><th className="p-3"></th></tr></thead>
          <tbody>
            {cars.map((c) => (
              <tr key={c.plate_number} className="border-t">
                <td className="p-3 font-medium">{c.plate_number}</td>
                <td className="p-3">{c.driver_name}</td>
                <td className="p-3">{c.phone_number}</td>
                <td className="p-3 text-right">
                  <button onClick={() => remove(c.plate_number)} className="text-red-600 hover:bg-red-50 p-2 rounded"><Trash2 size={16} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
