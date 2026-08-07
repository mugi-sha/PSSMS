import { useEffect, useState } from 'react';
import api from '../services/api';
import { FileDown } from 'lucide-react';
import { billReport } from '../utils/pdf';

export default function Payments() {
  const [rows, setRows] = useState([]);
  useEffect(() => { api.get('/payments').then(({ data }) => setRows(data)); }, []);
  const total = rows.reduce((s, r) => s + Number(r.amount_paid), 0);

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Payments</h1>
      <div className="bg-white rounded-xl shadow overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-100">
            <tr>
              <th className="p-3 text-left">#</th><th className="p-3 text-left">Plate</th><th className="p-3 text-left">Driver</th>
              <th className="p-3 text-left">Slot</th><th className="p-3 text-left">Hours</th>
              <th className="p-3 text-left">Amount</th><th className="p-3 text-left">Paid On</th><th className="p-3"></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.payment_id} className="border-t">
                <td className="p-3">{r.payment_id}</td>
                <td className="p-3 font-medium">{r.plate_number}</td>
                <td className="p-3">{r.driver_name}</td>
                <td className="p-3">{r.slot_number}</td>
                <td className="p-3">{r.duration_hours}</td>
                <td className="p-3">{Number(r.amount_paid).toLocaleString()} Rwf</td>
                <td className="p-3">{(r.payment_date || '').replace('T', ' ').slice(0, 16)}</td>
                <td className="p-3 text-right">
                  <button onClick={() => billReport(r)} className="text-blue-600 hover:bg-blue-50 p-2 rounded"><FileDown size={16} /></button>
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot className="bg-slate-50 font-semibold">
            <tr><td colSpan={5} className="p-3 text-right">Total</td><td className="p-3">{total.toLocaleString()} Rwf</td><td colSpan={2}></td></tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}
