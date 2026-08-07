import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Trash2, Plus } from 'lucide-react';
import api from '../services/api';

export default function Slots() {
  const [slots, setSlots] = useState([]);
  const [slot_number, setSn] = useState('');

  const load = async () => { const { data } = await api.get('/slots'); setSlots(data); };
  useEffect(() => { load(); }, []);

  const add = async (e) => {
    e.preventDefault();
    try { await api.post('/slots', { slot_number }); toast.success('Slot added'); setSn(''); load(); }
    catch (err) { toast.error(err.response?.data?.message || 'Error'); }
  };

  const remove = async (n) => {
    if (!confirm('Delete slot ' + n + '?')) return;
    try { await api.delete('/slots/' + n); toast.success('Deleted'); load(); }
    catch (err) { toast.error(err.response?.data?.message || 'Error'); }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Parking Slots</h1>
      <form onSubmit={add} className="bg-white p-4 rounded-xl shadow mb-4 flex gap-2 items-end">
        <div>
          <label className="block text-sm">Slot Number</label>
          <input value={slot_number} onChange={(e) => setSn(e.target.value)} required className="border rounded p-2" placeholder="e.g. C01" />
        </div>
        <button className="bg-blue-600 text-white px-4 py-2 rounded flex items-center gap-2"><Plus size={16} /> Add Slot</button>
      </form>
      <div className="bg-white rounded-xl shadow overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-100"><tr><th className="p-3 text-left">Slot</th><th className="p-3 text-left">Status</th><th className="p-3"></th></tr></thead>
          <tbody>
            {slots.map((s) => (
              <tr key={s.slot_number} className="border-t">
                <td className="p-3 font-medium">{s.slot_number}</td>
                <td className="p-3">
                  <span className={`px-2 py-1 rounded text-xs ${s.slot_status === 'Available' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{s.slot_status}</span>
                </td>
                <td className="p-3 text-right">
                  <button onClick={() => remove(s.slot_number)} className="text-red-600 hover:bg-red-50 p-2 rounded"><Trash2 size={16} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
