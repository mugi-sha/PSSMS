import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ParkingSquare } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [username, setU] = useState('admin');
  const [password, setP] = useState('Admin@123');
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(username, password);
      toast.success('Welcome back!');
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 to-blue-900 p-4">
      <form onSubmit={submit} className="bg-white p-8 rounded-2xl shadow-2xl w-full max-w-sm">
        <div className="flex flex-col items-center mb-6">
          <div className="bg-blue-600 text-white p-3 rounded-full"><ParkingSquare size={28} /></div>
          <h1 className="text-2xl font-bold mt-3">PSSMS Login</h1>
          <p className="text-sm text-slate-500">Parking Space Sales Management</p>
        </div>
        <label className="block text-sm font-medium mb-1">Username</label>
        <input value={username} onChange={(e) => setU(e.target.value)} className="w-full border rounded-md p-2 mb-3" required />
        <label className="block text-sm font-medium mb-1">Password</label>
        <input type="password" value={password} onChange={(e) => setP(e.target.value)} className="w-full border rounded-md p-2 mb-4" required />
        <button disabled={loading} className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-md font-medium disabled:opacity-60">
          {loading ? 'Logging in...' : 'Login'}
        </button>
        <p className="text-xs text-slate-500 mt-4 text-center">Default: admin / Admin@123</p>
      </form>
    </div>
  );
}
