import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Plus, LogOut, Trash2, FileDown, Pencil, X } from 'lucide-react';
import api from '../services/api';
import { billReport } from '../utils/pdf';

export default function Records() {
  const [records, setRecords] = useState([]);
  const [slots, setSlots] = useState([]);
  const [cars, setCars] = useState([]);
  const [form, setForm] = useState({ plate_number: '', slot_number: '' });
  const [editing, setEditing] = useState(null);

  const load = async () => {
    const [r, s, c] = await Promise.all([api.get('/records'), api.get('/slots'), api.get('/cars')]);
    setRecords(r.data); setSlots(s.data); setCars(c.data);
  };
  useEffect(() => { load(); }, []);

  const addEntry = async (e) => {
    e.preventDefault();
    try { await api.post('/records/entry', form); toast.success('Entry recorded'); setForm({ plate_number: '', slot_number: '' }); load(); }
    catch (err) { toast.error(err.response?.data?.message || 'Error'); }
  };

  const doExit = async (id) => {
    if (!confirm('Confirm car exit?')) return;
    try { const { data } = await api.put('/records/exit/' + id); toast.success(`Exit OK. Amount: ${data.amount_paid} Rwf`); load(); }
    catch (err) { toast.error(err.response?.data?.message || 'Error'); }
  };

  const remove = async (id) => {
    if (!confirm('Delete record?')) return;
    try { await api.delete('/records/' + id); toast.success('Deleted'); load(); }
    catch (err) { toast.error(err.response?.data?.message || 'Error'); }
  };

  const saveEdit = async (e) => {
    e.preventDefault();
    try {
      await api.put('/records/' + editing.record_id, {
        plate_number: editing.plate_number,
        slot_number: editing.slot_number,
        entry_time: editing.entry_time?.replace('T', ' ').slice(0, 19),
        exit_time: editing.exit_time ? editing.exit_time.replace('T', ' ').slice(0, 19) : null,
      });
      toast.success('Updated');
      setEditing(null);
      load();
    } catch (err) { toast.error(err.response?.data?.message || 'Error'); }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Parking Records</h1>
      <form onSubmit={addEntry} className="bg-white p-4 rounded-xl shadow mb-4 grid md:grid-cols-4 gap-3 items-end">
        <div>
          <label className="block text-sm">Plate</label>
          <select required className="border rounded p-2 w-full" value={form.plate_number} onChange={(e) => setForm({ ...form, plate_number: e.target.value })}>
            <option value="">Select car</option>
            {cars.map((c) => <option key={c.plate_number}>{c.plate_number}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm">Slot</label>
          <select required className="border rounded p-2 w-full" value={form.slot_number} onChange={(e) => setForm({ ...form, slot_number: e.target.value })}>
            <option value="">Select available slot</option>
            {slots.filter(s => s.slot_status === 'Available').map((s) => <option key={s.slot_number}>{s.slot_number}</option>)}
          </select>
        </div>
        <button className="bg-blue-600 text-white px-4 py-2 rounded flex items-center justify-center gap-2 md:col-span-2"><Plus size={16} /> Record Entry</button>
      </form>

      <div className="bg-white rounded-xl shadow overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-100">
            <tr>
              <th className="p-3 text-left">#</th><th className="p-3 text-left">Plate</th><th className="p-3 text-left">Driver</th>
              <th className="p-3 text-left">Slot</th><th className="p-3 text-left">Entry</th><th className="p-3 text-left">Exit</th>
              <th className="p-3 text-left">Hours</th><th className="p-3 text-left">Amount</th><th className="p-3"></th>
            </tr>
          </thead>
          <tbody>
            {records.map((r) => (
              <tr key={r.record_id} className="border-t">
                <td className="p-3">{r.record_id}</td>
                <td className="p-3 font-medium">{r.plate_number}</td>
                <td className="p-3">{r.driver_name}</td>
                <td className="p-3">{r.slot_number}</td>
                <td className="p-3">{(r.entry_time || '').replace('T', ' ').slice(0, 16)}</td>
                <td className="p-3">{r.exit_time ? r.exit_time.replace('T', ' ').slice(0, 16) : <span className="text-amber-600">In parking</span>}</td>
                <td className="p-3">{r.duration_hours}</td>
                <td className="p-3">{r.amount_paid ? Number(r.amount_paid).toLocaleString() + ' Rwf' : '-'}</td>
                <td className="p-3 flex gap-1 justify-end">
                  {!r.exit_time && <button onClick={() => doExit(r.record_id)} title="Exit" className="text-green-600 hover:bg-green-50 p-2 rounded"><LogOut size={16} /></button>}
                  {r.exit_time && <button onClick={() => billReport(r)} title="Bill PDF" className="text-blue-600 hover:bg-blue-50 p-2 rounded"><FileDown size={16} /></button>}
                  <button onClick={() => setEditing({ ...r })} title="Edit" className="text-amber-600 hover:bg-amber-50 p-2 rounded"><Pencil size={16} /></button>
                  <button onClick={() => remove(r.record_id)} title="Delete" className="text-red-600 hover:bg-red-50 p-2 rounded"><Trash2 size={16} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editing && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <form onSubmit={saveEdit} className="bg-white rounded-xl p-6 w-full max-w-md">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-bold">Edit Record #{editing.record_id}</h2>
              <button type="button" onClick={() => setEditing(null)}><X /></button>
            </div>
            <label className="block text-sm">Plate</label>
            <input className="border rounded p-2 w-full mb-3" value={editing.plate_number} onChange={(e) => setEditing({ ...editing, plate_number: e.target.value })} />
            <label className="block text-sm">Slot</label>
            <input className="border rounded p-2 w-full mb-3" value={editing.slot_number} onChange={(e) => setEditing({ ...editing, slot_number: e.target.value })} />
            <label className="block text-sm">Entry Time</label>
            <input type="datetime-local" className="border rounded p-2 w-full mb-3"
              value={(editing.entry_time || '').slice(0, 16)}
              onChange={(e) => setEditing({ ...editing, entry_time: e.target.value })} />
            <label className="block text-sm">Exit Time</label>
            <input type="datetime-local" className="border rounded p-2 w-full mb-4"
              value={(editing.exit_time || '').slice(0, 16)}
              onChange={(e) => setEditing({ ...editing, exit_time: e.target.value })} />
            <button className="bg-blue-600 text-white px-4 py-2 rounded w-full">Save</button>
          </form>
        </div>
      )}
    </div>
  );
}
