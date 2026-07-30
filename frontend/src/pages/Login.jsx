import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import GlassCard from '../components/GlassCard';

const Login = () => {
  const { login } = useAuth();
  const { isDark } = useTheme();
  const navigate = useNavigate();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const res = await login(username, password);
    setLoading(false);

    if (res.success) {
      navigate('/');
    } else {
      setError(typeof res.error === 'object' ? (res.error.message || JSON.stringify(res.error)) : res.error);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 p-4 transition-colors relative overflow-hidden">
      {/* Background Glow Orbs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-500/10 dark:bg-blue-500/20 blur-[120px] rounded-full pointer-events-none"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-emerald-500/10 dark:bg-emerald-500/20 blur-[120px] rounded-full pointer-events-none"></div>

      <GlassCard className="w-full max-w-md !p-8 relative z-10 border border-slate-200 dark:border-slate-800 shadow-2xl">
        <div className="text-center space-y-2 mb-8">
          <div className="inline-flex w-12 h-12 rounded-full bg-gradient-to-tr from-teal-500 to-emerald-500 items-center justify-center font-black text-xl text-white shadow-lg shadow-teal-500/25">
            CE
          </div>
          <h2 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">
            Welcome to <span className="text-slate-900 dark:text-white">Civic</span><span className="text-emerald-500">Earth</span>
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 font-medium">Account login to file and track civic issues</p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 rounded-xl text-xs font-semibold text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Username</label>
            <input
              type="text"
              required
              placeholder="e.g. johndoe"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-4 py-3 text-sm rounded-xl outline-none glass-input font-medium"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Password</label>
            <input
              type="password"
              required
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 text-sm rounded-xl outline-none glass-input font-medium"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-blue-600 hover:bg-blue-500 active:scale-95 transition-all text-white font-bold rounded-xl text-sm mt-6 shadow-lg shadow-blue-500/25 disabled:opacity-55"
          >
            {loading ? 'Authenticating...' : 'Sign In'}
          </button>
        </form>

        <p className="text-xs text-slate-600 dark:text-slate-400 font-medium text-center mt-6">
          Don't have an account?{' '}
          <Link to="/signup" className="text-brand-blue font-bold hover:underline">
            Register here
          </Link>
        </p>
      </GlassCard>
    </div>
  );
};

export default Login;
