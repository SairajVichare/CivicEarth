import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../services/api';
import GlassCard from './GlassCard';
import { FiCheckCircle, FiTrendingUp, FiUsers } from 'react-icons/fi';
import { useTheme } from '../context/ThemeContext';

const RightSidebar = () => {
  const navigate = useNavigate();
  const { isDark } = useTheme();
  const [trendingData, setTrendingData] = useState({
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
        setTrendingData(res.data);
      } catch (err) {
        console.error('Failed to fetch trending data', err);
      } finally {
        setLoading(false);
      }
    };
    fetchTrending();
  }, []);

  if (loading) {
    return (
      <aside className="w-80 space-y-6 hidden lg:block fixed top-0 right-0 h-screen overflow-y-auto pt-6 pb-6 px-4 border-l border-slate-200/50 dark:border-slate-800/60 z-10">
        <div className="animate-pulse space-y-4">
          <div className="h-40 bg-slate-800/40 rounded-2xl"></div>
          <div className="h-60 bg-slate-800/40 rounded-2xl"></div>
        </div>
      </aside>
    );
  }

  return (
    <aside className="w-80 space-y-6 hidden lg:block fixed top-0 right-0 h-screen overflow-y-auto pt-6 pb-6 px-4 border-l border-slate-200/50 dark:border-slate-800/60 z-10">
      {/* Suggested Authorities */}
      <GlassCard className="!p-5">
        <div className="flex items-center gap-2 mb-4 text-brand-blue font-bold text-sm uppercase tracking-wider">
          <FiUsers />
          <span>Suggested Authorities</span>
        </div>
        <div className="space-y-4">
          {trendingData.suggestedAuthorities.map((auth) => (
            <div
              key={auth.id}
              className="flex items-center justify-between cursor-pointer hover:bg-slate-800/10 dark:hover:bg-slate-800/30 p-2 rounded-xl transition-all"
              onClick={() => navigate(`/profile/${auth.username}`)}
            >
              <div className="flex items-center gap-3">
                <img
                  src={auth.profilePicture}
                  alt={auth.name}
                  className="w-9 h-9 rounded-full object-cover border border-slate-200/10"
                />
                <div className="max-w-[150px]">
                  <div className="flex items-center gap-1">
                    <p className="font-semibold text-sm truncate text-slate-800 dark:text-white">{auth.name}</p>
                    {auth.verified && <FiCheckCircle className="text-brand-blue text-xs shrink-0" />}
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{auth.placeName}</p>
                </div>
              </div>
              <span className="text-xs bg-brand-blue/10 text-brand-blue px-2.5 py-1 rounded-full font-medium">
                View
              </span>
            </div>
          ))}
        </div>
      </GlassCard>

      {/* Trending hashtags & topics */}
      <GlassCard className="!p-5">
        <div className="flex items-center gap-2 mb-4 text-brand-green font-bold text-sm uppercase tracking-wider">
          <FiTrendingUp />
          <span>Trending Issues</span>
        </div>
        <div className="space-y-3">
          {trendingData.hashtags.map((tag) => (
            <div
              key={tag}
              className="cursor-pointer group p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800/20 transition-all"
              onClick={() => navigate(`/search?query=${encodeURIComponent(tag)}`)}
            >
              <p className="font-semibold text-sm text-slate-700 dark:text-slate-200 group-hover:text-brand-blue transition-colors">
                {tag}
              </p>
              <span className="text-xs text-slate-500 dark:text-slate-400">Trending in region</span>
            </div>
          ))}
        </div>
      </GlassCard>

      {/* Recently Resolved Cases */}
      <GlassCard className="!p-5">
        <div className="flex items-center gap-2 mb-4 text-emerald-500 font-bold text-sm uppercase tracking-wider">
          <FiCheckCircle />
          <span>Recent Resolved Cases</span>
        </div>
        <div className="space-y-3">
          {trendingData.resolvedCases.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400 italic">No resolved cases logged recently.</p>
          ) : (
            trendingData.resolvedCases.map((post) => (
              <div
                key={post.id}
                className="cursor-pointer p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800/20 transition-all"
                onClick={() => navigate(`/post/${post.id}`)}
              >
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 truncate">{post.location}</p>
                <p className="text-sm font-medium text-slate-800 dark:text-slate-200 line-clamp-1">
                  {post.description}
                </p>
              </div>
            ))
          )}
        </div>
      </GlassCard>
    </aside>
  );
};

export default RightSidebar;
