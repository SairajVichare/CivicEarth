import React, { useEffect, useState } from 'react';
import API from '../services/api';
import GlassCard from '../components/GlassCard';
import { FiCheckCircle, FiXCircle, FiShield, FiUsers, FiUserCheck, FiLoader } from 'react-icons/fi';

const Admin = () => {
  const [pendingAuthorities, setPendingAuthorities] = useState([]);
  const [verifiedAuthorities, setVerifiedAuthorities] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchAuthorities = async () => {
    setLoading(true);
    try {
      // Fetch all users, split into pending and verified authorities
      const res = await API.get('/api/admin/users');
      const allUsers = res.data;
      
      const pending = allUsers.filter(u => u.role === 'AUTHORITY' && !u.verified);
      const verified = allUsers.filter(u => u.role === 'AUTHORITY' && u.verified);
      
      setPendingAuthorities(pending);
      setVerifiedAuthorities(verified);
    } catch (err) {
      console.error('Failed to load admin verification data', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAuthorities();
  }, []);

  const handleVerify = async (id) => {
    try {
      await API.put(`/api/admin/authorities/${id}/verify`);
      alert('Authority Profile Verified successfully!');
      fetchAuthorities();
    } catch (err) {
      alert('Failed to verify authority');
    }
  };

  const handleUnverify = async (id) => {
    try {
      await API.put(`/api/admin/authorities/${id}/unverify`);
      alert('Authority Profile Verification Revoked successfully.');
      fetchAuthorities();
    } catch (err) {
      alert('Failed to revoke verification');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-24 text-slate-400">
        <FiLoader className="animate-spin text-4xl text-brand-blue" />
      </div>
    );
  }

  return (
    <div className="space-y-8 pt-6">
      {/* Title Header */}
      <div>
        <h2 className="font-extrabold text-2xl tracking-tight text-slate-800 dark:text-white flex items-center gap-2">
          <FiShield className="text-brand-green" />
          <span>Admin Portal</span>
        </h2>
        <p className="text-xs text-slate-400">One-click authority identity verification & management</p>
      </div>

      {/* Grid of Pending Verification Requests */}
      <div className="space-y-4">
        <h3 className="font-bold text-lg text-slate-800 dark:text-white flex items-center gap-2">
          <FiUsers className="text-amber-500" />
          <span>Pending Verification Requests ({pendingAuthorities.length})</span>
        </h3>

        {pendingAuthorities.length === 0 ? (
          <GlassCard className="text-center p-8 text-slate-400 italic">
            No pending authority verification requests.
          </GlassCard>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {pendingAuthorities.map((auth) => (
              <GlassCard key={auth.id} className="flex flex-col justify-between gap-4 border border-slate-200/5">
                <div className="flex items-start gap-4">
                  <img
                    src={auth.profilePicture}
                    alt={auth.name}
                    className="w-12 h-12 rounded-xl object-cover border border-slate-200/10"
                  />
                  <div>
                    <h4 className="font-bold text-sm text-slate-800 dark:text-white">{auth.name}</h4>
                    <p className="text-xs text-slate-400">@{auth.username}</p>
                    <p className="text-xs text-brand-blue font-semibold mt-1">Jurisdiction: {auth.placeName}</p>
                  </div>
                </div>
                <button
                  onClick={() => handleVerify(auth.id)}
                  className="w-full py-2 bg-brand-blue hover:bg-blue-600 text-white text-xs font-bold uppercase rounded-xl transition-all shadow-md shadow-brand-blue/20 flex items-center justify-center gap-1.5"
                >
                  <FiUserCheck className="text-sm" />
                  <span>Verify Authority Profile</span>
                </button>
              </GlassCard>
            ))}
          </div>
        )}
      </div>

      {/* Grid of Verified Authorities */}
      <div className="space-y-4 pt-4">
        <h3 className="font-bold text-lg text-slate-800 dark:text-white flex items-center gap-2">
          <FiCheckCircle className="text-brand-green" />
          <span>Verified Authority Directory ({verifiedAuthorities.length})</span>
        </h3>

        {verifiedAuthorities.length === 0 ? (
          <GlassCard className="text-center p-8 text-slate-400 italic">
            No verified authorities listed.
          </GlassCard>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {verifiedAuthorities.map((auth) => (
              <GlassCard key={auth.id} className="flex flex-col justify-between gap-4 border border-slate-200/5">
                <div className="flex items-start gap-4">
                  <img
                    src={auth.profilePicture}
                    alt={auth.name}
                    className="w-12 h-12 rounded-xl object-cover border border-slate-200/10"
                  />
                  <div>
                    <div className="flex items-center gap-1">
                      <h4 className="font-bold text-sm text-slate-800 dark:text-white">{auth.name}</h4>
                      <FiCheckCircle className="text-brand-blue text-xs shrink-0" />
                    </div>
                    <p className="text-xs text-slate-400">@{auth.username}</p>
                    <p className="text-xs text-brand-green font-semibold mt-1">Jurisdiction: {auth.placeName}</p>
                  </div>
                </div>
                <button
                  onClick={() => handleUnverify(auth.id)}
                  className="w-full py-2 bg-red-500/10 hover:bg-red-500/20 text-red-500 hover:text-red-400 border border-red-500/20 text-xs font-bold uppercase rounded-xl transition-all flex items-center justify-center gap-1.5"
                >
                  <FiXCircle className="text-sm" />
                  <span>Revoke Verification</span>
                </button>
              </GlassCard>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Admin;
