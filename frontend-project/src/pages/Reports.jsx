import { useState } from 'react';
import toast from 'react-hot-toast';
import api from '../services/api';
import { FileDown } from 'lucide-react';
import { dailyPaymentsReport } from '../utils/pdf';

export default function Reports() {
  const today = new Date().toISOString().slice(0, 10);
  const [date, setDate] = useState(today);
  const [data, setData] = useState(null);

  const load = async () => {
    try { const { data } = await api.get('/reports/daily-payments', { params: { date } }); setData(data); }
    catch (err) { toast.error(err.response?.data?.message || 'Error'); }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Reports</h1>
      <div className="bg-white p-4 rounded-xl shadow mb-4 flex items-end gap-3">
        <div>
          <label className="block text-sm">Date</label>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="border rounded p-2" />
        </div>
        <button onClick={load} className="bg-blue-600 text-white px-4 py-2 rounded">Load</button>
        {data && (
          <button onClick={() => dailyPaymentsReport(data)} className="bg-emerald-600 text-white px-4 py-2 rounded flex items-center gap-2">
            <FileDown size={16} /> Download PDF
          </button>
        )}
      </div>

      {data && (
        <div className="bg-white rounded-xl shadow overflow-x-auto">
          <div className="p-4 border-b font-medium">Daily Payments — {data.date} — Total: <span className="text-blue-700">{Number(data.total).toLocaleString()} Rwf</span></div>
          <table className="w-full text-sm">
            <thead className="bg-slate-100">
              <tr><th className="p-3 text-left">#</th><th className="p-3 text-left">Plate</th><th className="p-3 text-left">Driver</th>
                <th className="p-3 text-left">Slot</th><th className="p-3 text-left">Entry</th><th className="p-3 text-left">Exit</th>
                <th className="p-3 text-left">Hours</th><th className="p-3 text-left">Amount</th></tr>
            </thead>
            <tbody>
              {data.rows.map((r, i) => (
                <tr key={r.payment_id} className="border-t">
                  <td className="p-3">{i + 1}</td>
                  <td className="p-3">{r.plate_number}</td>
                  <td className="p-3">{r.driver_name}</td>
                  <td className="p-3">{r.slot_number}</td>
                  <td className="p-3">{(r.entry_time || '').replace('T', ' ').slice(0, 16)}</td>
                  <td className="p-3">{r.exit_time ? r.exit_time.replace('T', ' ').slice(0, 16) : ''}</td>
                  <td className="p-3">{r.duration_hours}</td>
                  <td className="p-3">{Number(r.amount_paid).toLocaleString()} Rwf</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
