import React, { useEffect, useState } from 'react';
import API from '../services/api';
import PostCard from '../components/PostCard';
import { FiBookmark, FiAlertCircle, FiLoader } from 'react-icons/fi';

const SavedPosts = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchSavedPosts = async () => {
    setLoading(true);
    try {
      const res = await API.get('/api/posts/saved');
      setPosts(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSavedPosts();
  }, []);

  const handleDeleted = (deletedId) => {
    setPosts((prev) => prev.filter(post => post.id !== deletedId));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-24 text-slate-400">
        <FiLoader className="animate-spin text-4xl text-brand-blue" />
      </div>
    );
  }

  return (
    <div className="space-y-6 pt-6">
      {/* Title Header */}
      <div>
        <h2 className="font-extrabold text-2xl tracking-tight text-slate-800 dark:text-white flex items-center gap-2">
          <FiBookmark className="text-amber-500" />
          <span>Saved Complaints</span>
        </h2>
        <p className="text-xs text-slate-400">Your bookmarked complaints list for quick tracking</p>
      </div>

      {posts.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-12 text-center space-y-3">
          <FiAlertCircle className="text-amber-500 text-4xl" />
          <h3 className="font-bold text-lg text-slate-700 dark:text-white">No bookmarked complaints</h3>
          <p className="text-xs text-slate-400 max-w-sm">
            Any complaints you bookmark using the save action icon will appear here for fast tracking.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {posts.map((post) => (
            <PostCard key={post.id} post={post} onDelete={handleDeleted} />
          ))}
        </div>
      )}
    </div>
  );
};

export default SavedPosts;
