import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import GlassCard from '../components/GlassCard';

const Signup = () => {
  const { registerCitizen, registerAuthority } = useAuth();
  const { isDark } = useTheme();
  const navigate = useNavigate();

  const [role, setRole] = useState('CITIZEN'); // CITIZEN or AUTHORITY
  const [formData, setFormData] = useState({
    name: '',
    username: '',
    email: '',
    password: '',
    aadhaarNumber: '',
    city: '',
    placeName: '',
  });

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    if (role === 'CITIZEN') {
      if (!/^\d{12}$/.test(formData.aadhaarNumber)) {
        setError('Aadhaar number must be exactly 12 digits');
        setLoading(false);
        return;
      }
      const res = await registerCitizen({
        name: formData.name,
        username: formData.username,
        email: formData.email,
        password: formData.password,
        aadhaarNumber: formData.aadhaarNumber,
        city: formData.city,
      });

      setLoading(false);
      if (res.success) {
        setSuccess('Citizen registered successfully! Redirecting...');
        setTimeout(() => navigate('/login'), 2000);
      } else {
        setError(typeof res.error === 'object' ? (res.error.message || JSON.stringify(res.error)) : res.error);
      }
    } else {
      const res = await registerAuthority({
        authorityName: formData.name,
        username: formData.username,
        email: formData.email,
        password: formData.password,
        placeName: formData.placeName,
      });

      setLoading(false);
      if (res.success) {
        setSuccess('Authority verification request submitted! Pending approval. Redirecting...');
        setTimeout(() => navigate('/login'), 2500);
      } else {
        setError(typeof res.error === 'object' ? (res.error.message || JSON.stringify(res.error)) : res.error);
      }
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 p-4 transition-colors relative overflow-hidden">
      {/* Background Glow Orbs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-500/10 dark:bg-blue-500/20 blur-[120px] rounded-full pointer-events-none"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-emerald-500/10 dark:bg-emerald-500/20 blur-[120px] rounded-full pointer-events-none"></div>

      <GlassCard className="w-full max-w-lg !p-8 relative z-10 border border-slate-200 dark:border-slate-800 shadow-2xl">
        <div className="text-center space-y-2 mb-6">
          <h2 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">
            Create Account
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 font-medium">Join CivicEarth to drive public transparency</p>
        </div>

        {/* Role Toggle Selector */}
        <div className="flex gap-2 p-1.5 bg-slate-200/80 dark:bg-slate-900/80 rounded-xl mb-6 border border-slate-300 dark:border-slate-800">
          <button
            type="button"
            onClick={() => {
              setRole('CITIZEN');
              setError('');
            }}
            className={`flex-1 py-2 text-xs font-bold uppercase rounded-lg transition-all ${
              role === 'CITIZEN'
                ? 'bg-blue-600 text-white shadow-md'
                : 'text-slate-700 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
            }`}
          >
            Citizen Profile
          </button>
          <button
            type="button"
            onClick={() => {
              setRole('AUTHORITY');
              setError('');
            }}
            className={`flex-1 py-2 text-xs font-bold uppercase rounded-lg transition-all ${
              role === 'AUTHORITY'
                ? 'bg-emerald-600 text-white shadow-md'
                : 'text-slate-700 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
            }`}
          >
            Authority Profile
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 rounded-xl text-xs font-semibold text-center">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-4 p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 rounded-xl text-xs font-semibold text-center">
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                {role === 'CITIZEN' ? 'Full Name' : 'Authority Office Name'}
              </label>
              <input
                type="text"
                name="name"
                required
                placeholder={role === 'CITIZEN' ? 'e.g. John Doe' : 'e.g. Municipal Zone 4 Office'}
                value={formData.name}
                onChange={handleInputChange}
                className="w-full px-4 py-2.5 text-sm rounded-xl outline-none glass-input font-medium"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Username</label>
              <input
                type="text"
                name="username"
                required
                placeholder="e.g. john_official"
                value={formData.username}
                onChange={handleInputChange}
                className="w-full px-4 py-2.5 text-sm rounded-xl outline-none glass-input font-medium"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Email Address</label>
              <input
                type="email"
                name="email"
                required
                placeholder="john@example.com"
                value={formData.email}
                onChange={handleInputChange}
                className="w-full px-4 py-2.5 text-sm rounded-xl outline-none glass-input font-medium"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Password</label>
              <input
                type="password"
                name="password"
                required
                placeholder="Min 6 characters"
                value={formData.password}
                onChange={handleInputChange}
                className="w-full px-4 py-2.5 text-sm rounded-xl outline-none glass-input font-medium"
              />
            </div>
          </div>

          {role === 'CITIZEN' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Aadhaar Number</label>
                <input
                  type="text"
                  name="aadhaarNumber"
                  required
                  maxLength="12"
                  placeholder="12 digit identifier"
                  value={formData.aadhaarNumber}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2.5 text-sm rounded-xl outline-none glass-input font-medium"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">City</label>
                <input
                  type="text"
                  name="city"
                  required
                  placeholder="e.g. Bangalore"
                  value={formData.city}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2.5 text-sm rounded-xl outline-none glass-input font-medium"
                />
              </div>
            </div>
          ) : (
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Place Jurisdiction</label>
              <input
                type="text"
                name="placeName"
                required
                placeholder="e.g. Ward 104, Outer Ring Road, Bangalore"
                value={formData.placeName}
                onChange={handleInputChange}
                className="w-full px-4 py-2.5 text-sm rounded-xl outline-none glass-input font-medium"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className={`w-full py-3 text-white font-bold rounded-xl text-sm mt-6 transition-all shadow-lg active:scale-95 disabled:opacity-55 ${
              role === 'CITIZEN'
                ? 'bg-blue-600 hover:bg-blue-500 shadow-blue-500/25'
                : 'bg-emerald-600 hover:bg-emerald-500 shadow-emerald-500/25'
            }`}
          >
            {loading ? 'Submitting Registration...' : 'Create Account'}
          </button>
        </form>

        <p className="text-xs text-slate-600 dark:text-slate-400 font-medium text-center mt-6">
          Already have an account?{' '}
          <Link to="/login" className="text-brand-blue font-bold hover:underline">
            Login here
          </Link>
        </p>
      </GlassCard>
    </div>
  );
};

export default Signup;
