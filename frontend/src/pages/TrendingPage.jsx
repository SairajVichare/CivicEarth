import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../services/api';
import GlassCard from '../components/GlassCard';
import PostCard from '../components/PostCard';
import { FiTrendingUp, FiMapPin, FiCheckCircle, FiUsers, FiAward, FiShield } from 'react-icons/fi';

const TrendingPage = () => {
  const navigate = useNavigate();
  const [trending, setTrending] = useState({
    suggestedAuthorities: [],
    hashtags: [],
    locations: [],
    resolvedCases: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTrending = async () => {
      try {
        const res = await API.get('/api/trending');
        setTrending(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchTrending();
  }, []);

  if (loading) {
    return (
      <div className="animate-pulse space-y-6 pt-6">
        <div className="h-6 w-32 bg-slate-800 rounded"></div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="h-48 bg-slate-800/40 rounded-2xl"></div>
          <div className="h-48 bg-slate-800/40 rounded-2xl"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 pt-6">
      {/* Title Header */}
      <div>
        <h2 className="font-extrabold text-2xl tracking-tight text-slate-800 dark:text-white flex items-center gap-2">
          <FiTrendingUp className="text-brand-blue" />
          <span>Trending Directory</span>
        </h2>
        <p className="text-xs text-slate-400">Discover active hashtags, top authorities, and resolved complaints</p>
      </div>

      {/* Grid of details */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Hashtags */}
        <GlassCard className="!p-5 border border-slate-200/5">
          <h3 className="font-bold text-sm text-brand-green uppercase tracking-wider mb-4 flex items-center gap-1.5">
            <FiTrendingUp />
            <span>Active Complaint Keywords</span>
          </h3>
          <div className="flex flex-wrap gap-2">
            {trending.hashtags.map((tag) => (
              <button
                key={tag}
                onClick={() => navigate(`/search?query=${encodeURIComponent(tag)}`)}
                className="px-3.5 py-2 text-xs font-semibold rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-900/60 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200/5 transition-all"
              >
                {tag}
              </button>
            ))}
          </div>
        </GlassCard>

        {/* Locations */}
        <GlassCard className="!p-5 border border-slate-200/5">
          <h3 className="font-bold text-sm text-brand-blue uppercase tracking-wider mb-4 flex items-center gap-1.5">
            <FiMapPin />
            <span>Trending Locations</span>
          </h3>
          <div className="flex flex-wrap gap-2">
            {trending.locations.map((loc) => (
              <button
                key={loc}
                onClick={() => navigate(`/search?query=${encodeURIComponent(loc)}`)}
                className="px-3.5 py-2 text-xs font-semibold rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-900/60 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200/5 transition-all"
              >
                {loc}
              </button>
            ))}
          </div>
        </GlassCard>
      </div>

      {/* Suggestion Authorities Grid */}
      <div className="space-y-4">
        <h3 className="font-bold text-lg text-slate-800 dark:text-white flex items-center gap-2">
          <FiUsers className="text-brand-blue" />
          <span>Municipal Authorities & Wards</span>
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {trending.suggestedAuthorities.map((auth) => (
            <div
              key={auth.id}
              className="flex items-center justify-between p-4 rounded-xl border border-slate-200/5 dark:border-slate-800/60 bg-slate-100/20 dark:bg-slate-900/30 cursor-pointer hover:bg-slate-800/20 transition-all"
              onClick={() => navigate(`/profile/${auth.username}`)}
            >
              <div className="flex items-center gap-3">
                <img
                  src={auth.profilePicture}
                  alt={auth.name}
                  className="w-10 h-10 rounded-full border border-slate-200/10 object-cover"
                />
                <div>
                  <div className="flex items-center gap-1">
                    <p className="font-bold text-sm text-slate-800 dark:text-white">{auth.name}</p>
                    {auth.verified && <FiCheckCircle className="text-brand-blue text-xs shrink-0" />}
                  </div>
                  <p className="text-xs text-slate-400">{auth.placeName}</p>
                </div>
              </div>
              <span className="flex items-center gap-1 text-xs text-brand-blue bg-blue-500/10 px-2.5 py-1 rounded-full border border-blue-500/20 font-semibold">
                <FiShield />
                View Profile
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Recently Resolved cases */}
      <div className="space-y-4">
        <h3 className="font-bold text-lg text-slate-800 dark:text-white flex items-center gap-2">
          <FiAward className="text-brand-green" />
          <span>Recently Resolved Cases Feed</span>
        </h3>
        {trending.resolvedCases.length === 0 ? (
          <p className="text-sm text-slate-400 italic">No resolved cases listed.</p>
        ) : (
          <div className="space-y-6">
            {trending.resolvedCases.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default TrendingPage;
