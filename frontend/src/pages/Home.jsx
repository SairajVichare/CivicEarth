import React, { useEffect, useState } from 'react';
import API from '../services/api';
import PostCard from '../components/PostCard';
import { FiRefreshCw, FiGrid, FiAlertCircle } from 'react-icons/fi';

const Home = () => {
  const [posts, setPosts] = useState([]);
  const [filteredPosts, setFilteredPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL'); // ALL, PENDING, IN_PROGRESS, RESOLVED, REJECTED

  const fetchPosts = async () => {
    setLoading(true);
    try {
      const res = await API.get('/api/posts');
      setPosts(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  useEffect(() => {
    if (filter === 'ALL') {
      setFilteredPosts(posts);
    } else {
      setFilteredPosts(posts.filter((post) => post.status === filter));
    }
  }, [posts, filter]);

  const handleDeletePost = (deletedId) => {
    setPosts((prev) => prev.filter((post) => post.id !== deletedId));
  };

  const tabs = [
    { label: 'All Cases', value: 'ALL' },
    { label: 'Pending', value: 'PENDING' },
    { label: 'In Progress', value: 'IN_PROGRESS' },
    { label: 'Resolved', value: 'RESOLVED' },
    { label: 'Rejected', value: 'REJECTED' },
  ];

  return (
    <div className="space-y-6 pt-6">
      {/* Title Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-black text-2xl tracking-tight text-slate-900 dark:text-white">
            Civic Feed
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 font-medium mt-0.5">Track and interact with municipal development updates</p>
        </div>
        <button
          onClick={fetchPosts}
          className="p-2 bg-slate-200/50 dark:bg-slate-800/40 hover:bg-slate-300 dark:hover:bg-slate-800/80 text-slate-700 dark:text-slate-300 rounded-xl transition-all border border-slate-200/5 hover:scale-105"
          title="Refresh Feed"
        >
          <FiRefreshCw className={loading ? 'animate-spin' : ''} />
        </button>
      </div>

      {/* Feed Filters Tabs */}
      <div className="flex gap-2 border-b border-slate-200/10 dark:border-slate-800/40 pb-2 overflow-x-auto">
        {tabs.map((tab) => (
          <button
            key={tab.value}
            onClick={() => setFilter(tab.value)}
            className={`text-sm font-bold px-4 py-2 rounded-xl whitespace-nowrap transition-all duration-300 ${
              filter === tab.value
                ? 'bg-blue-500/10 text-brand-blue border border-blue-500/30 shadow-[0_0_15px_rgba(37,99,235,0.2)] dark:shadow-[0_0_20px_rgba(37,99,235,0.3)]'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/40'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Posts Feed */}
      {loading ? (
        <div className="space-y-6">
          {[1, 2, 3].map((n) => (
            <div key={n} className="animate-pulse bg-slate-800/40 h-48 rounded-2xl border border-slate-700/20"></div>
          ))}
        </div>
      ) : filteredPosts.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-12 text-center space-y-3">
          <FiAlertCircle className="text-brand-blue text-4xl" />
          <h3 className="font-bold text-lg text-slate-700 dark:text-white">No complaints logged</h3>
          <p className="text-xs text-slate-400 max-w-sm">
            There are no complaints under the selected status tag at this moment. You can file a new issue using the sidebar controls.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {filteredPosts.map((post) => (
            <PostCard key={post.id} post={post} onDelete={handleDeletePost} />
          ))}
        </div>
      )}
    </div>
  );
};

export default Home;
