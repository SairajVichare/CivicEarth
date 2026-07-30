import React, { useEffect, useState, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import API from '../services/api';
import GlassCard from '../components/GlassCard';
import PostCard from '../components/PostCard';
import { FiSearch, FiCheckCircle, FiUser, FiShield, FiTrendingUp } from 'react-icons/fi';
import { useTheme } from '../context/ThemeContext';

const Search = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { isDark } = useTheme();

  const queryParam = searchParams.get('query') || '';
  const [query, setQuery] = useState(queryParam);
  const [activeTab, setActiveTab] = useState('posts'); // posts, users, authorities
  const [results, setResults] = useState({ posts: [], citizens: [], authorities: [] });
  const [loading, setLoading] = useState(false);
  const [trending, setTrending] = useState({ hashtags: [], locations: [] });
  const [recentSearches, setRecentSearches] = useState(
    JSON.parse(localStorage.getItem('recentSearches')) || []
  );

  const fetchTrendingData = async () => {
    try {
      const res = await API.get('/api/trending');
      setTrending({
        hashtags: res.data.hashtags || [],
        locations: res.data.locations || [],
      });
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchTrendingData();
  }, []);

  const saveRecentSearch = (searchQuery) => {
    if (!searchQuery.trim()) return;
    const updated = [searchQuery, ...recentSearches.filter((q) => q !== searchQuery)].slice(0, 5);
    setRecentSearches(updated);
    localStorage.setItem('recentSearches', JSON.stringify(updated));
  };

  const clearRecentSearches = () => {
    setRecentSearches([]);
    localStorage.removeItem('recentSearches');
  };

  const handleSearch = async (searchQuery) => {
    if (!searchQuery.trim()) {
      setResults({ posts: [], citizens: [], authorities: [] });
      return;
    }
    setLoading(true);
    try {
      const res = await API.get(`/api/search?query=${encodeURIComponent(searchQuery)}&type=all`);
      setResults(res.data);
      saveRecentSearch(searchQuery);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setQuery(queryParam);
    handleSearch(queryParam);
  }, [queryParam]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSearchParams({ query });
  };

  const handleTrendingClick = (topic) => {
    setQuery(topic);
    setSearchParams({ query: topic });
  };

  return (
    <div className="space-y-6 pt-6">
      {/* Title Header */}
      <div>
        <h2 className="font-extrabold text-2xl tracking-tight text-slate-800 dark:text-white">
          Directory Search
        </h2>
        <p className="text-xs text-slate-400">Search for citizens, official authorities, specific posts or location sectors</p>
      </div>

      {/* Search Input Bar */}
      <form onSubmit={handleSubmit} className="relative">
        <input
          type="text"
          placeholder="Search by keywords, tags (#Water), cities, user handle..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className={`w-full pl-12 pr-4 py-3.5 text-sm rounded-2xl outline-none ${
            isDark ? 'glass-input' : 'glass-input-light'
          }`}
        />
        <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-lg" />
      </form>

      {/* Suggestion tags if query is empty */}
      {!queryParam && (
        <div className="space-y-6 py-4">
          {recentSearches.length > 0 && (
            <GlassCard className="!p-5 border border-slate-200/5">
              <div className="flex items-center justify-between mb-3 border-b border-slate-200/10 dark:border-slate-800/40 pb-2">
                <h3 className="font-bold text-sm text-slate-800 dark:text-white flex items-center gap-1.5">
                  <FiSearch className="text-brand-blue" />
                  <span>Recent Searches</span>
                </h3>
                <button
                  type="button"
                  onClick={clearRecentSearches}
                  className="text-xs text-red-500 hover:text-red-400 font-semibold"
                >
                  Clear All
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {recentSearches.map((s) => (
                  <button
                    key={s}
                    onClick={() => handleTrendingClick(s)}
                    className="px-3.5 py-1.5 text-xs font-semibold rounded-xl bg-slate-100 dark:bg-slate-900/60 dark:hover:bg-slate-800 hover:bg-slate-200 text-slate-750 dark:text-slate-300 border border-slate-200/5 transition-all"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </GlassCard>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <GlassCard className="!p-5 border border-slate-200/5">
              <h3 className="font-bold text-sm text-brand-green uppercase tracking-wider mb-3 flex items-center gap-1.5">
                <FiTrendingUp />
                <span>Trending Tags</span>
              </h3>
              <div className="flex flex-wrap gap-2">
                {trending.hashtags.map((tag) => (
                  <button
                    key={tag}
                    onClick={() => handleTrendingClick(tag)}
                    className="px-3.5 py-1.5 text-xs font-semibold rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-900/60 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200/5 transition-all"
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </GlassCard>

            <GlassCard className="!p-5 border border-slate-200/5">
              <h3 className="font-bold text-sm text-brand-blue uppercase tracking-wider mb-3 flex items-center gap-1.5">
                <FiSearch />
                <span>Suggested Locations</span>
              </h3>
              <div className="flex flex-wrap gap-2">
                {trending.locations.map((loc) => (
                  <button
                    key={loc}
                    onClick={() => handleTrendingClick(loc)}
                    className="px-3.5 py-1.5 text-xs font-semibold rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-900/60 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200/5 transition-all"
                  >
                    {loc}
                  </button>
                ))}
              </div>
            </GlassCard>
          </div>
        </div>
      )}

      {/* Query Search Results */}
      {queryParam && (
        <div className="space-y-6">
          {/* Tabs Selector */}
          <div className="flex gap-2 border-b border-slate-200/10 dark:border-slate-800/40 pb-2">
            <button
              onClick={() => setActiveTab('posts')}
              className={`text-sm font-semibold px-4 py-2 rounded-xl transition-all ${
                activeTab === 'posts'
                  ? 'bg-brand-blue/10 text-brand-blue border border-brand-blue/20'
                  : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              Complaints ({results.posts ? results.posts.length : 0})
            </button>
            <button
              onClick={() => setActiveTab('users')}
              className={`text-sm font-semibold px-4 py-2 rounded-xl transition-all ${
                activeTab === 'users'
                  ? 'bg-brand-blue/10 text-brand-blue border border-brand-blue/20'
                  : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              Citizens ({results.citizens ? results.citizens.length : 0})
            </button>
            <button
              onClick={() => setActiveTab('authorities')}
              className={`text-sm font-semibold px-4 py-2 rounded-xl transition-all ${
                activeTab === 'authorities'
                  ? 'bg-brand-blue/10 text-brand-blue border border-brand-blue/20'
                  : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              Authorities ({results.authorities ? results.authorities.length : 0})
            </button>
          </div>

          {loading ? (
            <div className="animate-pulse space-y-4">
              <div className="h-24 bg-slate-800/40 rounded-2xl"></div>
              <div className="h-24 bg-slate-800/40 rounded-2xl"></div>
            </div>
          ) : (
            <div>
              {/* Posts results tab */}
              {activeTab === 'posts' && (
                results.posts && results.posts.length === 0 ? (
                  <p className="text-sm text-slate-400 italic py-6 text-center">No complaints matching query found.</p>
                ) : (
                  <div className="space-y-6">
                    {results.posts.map((post) => (
                      <PostCard key={post.id} post={post} />
                    ))}
                  </div>
                )
              )}

              {/* Citizens results tab */}
              {activeTab === 'users' && (
                results.citizens && results.citizens.length === 0 ? (
                  <p className="text-sm text-slate-400 italic py-6 text-center">No citizens matching username/name found.</p>
                ) : (
                  <div className="space-y-3">
                    {results.citizens.map((citizen) => (
                      <div
                        key={citizen.id}
                        className="flex items-center justify-between p-4 rounded-xl border border-slate-200/5 dark:border-slate-800/60 bg-slate-100/20 dark:bg-slate-900/30 cursor-pointer"
                        onClick={() => navigate(`/profile/${citizen.username}`)}
                      >
                        <div className="flex items-center gap-3">
                          <img
                            src={citizen.profilePicture}
                            alt={citizen.name}
                            className="w-10 h-10 rounded-full border border-slate-200/10"
                          />
                          <div>
                            <p className="font-bold text-sm text-slate-800 dark:text-white">{citizen.name}</p>
                            <p className="text-xs text-slate-400">@{citizen.username}</p>
                          </div>
                        </div>
                        <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-400">
                          <FiUser />
                          Citizen
                        </span>
                      </div>
                    ))}
                  </div>
                )
              )}

              {/* Authorities results tab */}
              {activeTab === 'authorities' && (
                results.authorities && results.authorities.length === 0 ? (
                  <p className="text-sm text-slate-400 italic py-6 text-center">No authorities matching query found.</p>
                ) : (
                  <div className="space-y-3">
                    {results.authorities.map((auth) => (
                      <div
                        key={auth.id}
                        className="flex items-center justify-between p-4 rounded-xl border border-slate-200/5 dark:border-slate-800/60 bg-slate-100/20 dark:bg-slate-900/30 cursor-pointer"
                        onClick={() => navigate(`/profile/${auth.username}`)}
                      >
                        <div className="flex items-center gap-3">
                          <img
                            src={auth.profilePicture}
                            alt={auth.name}
                            className="w-10 h-10 rounded-full border border-slate-200/10"
                          />
                          <div>
                            <div className="flex items-center gap-1">
                              <p className="font-bold text-sm text-slate-800 dark:text-white">{auth.name}</p>
                              {auth.verified && <FiCheckCircle className="text-brand-blue text-sm" />}
                            </div>
                            <p className="text-xs text-slate-400">{auth.placeName}</p>
                          </div>
                        </div>
                        <span className="flex items-center gap-1.5 text-xs font-semibold text-brand-blue bg-blue-500/10 px-2.5 py-1 rounded-full border border-blue-500/20">
                          <FiShield />
                          Authority
                        </span>
                      </div>
                    ))}
                  </div>
                )
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Search;
