import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { motion } from 'framer-motion';
import {
  FiHeart,
  FiMessageCircle,
  FiRepeat,
  FiBookmark,
  FiShare2,
  FiMapPin,
  FiCheckCircle,
  FiShield,
  FiTrash2,
} from 'react-icons/fi';
import { FaHeart } from 'react-icons/fa';
import API from '../services/api';
import { formatDistanceToNow } from '../utils/helpers';
import GlassCard from './GlassCard';

const PostCard = ({ post: initialPost, onDelete }) => {
  const { user } = useAuth();
  const { isDark } = useTheme();
  const navigate = useNavigate();

  const [post, setPost] = useState(initialPost);
  const [liked, setLiked] = useState(false);
  const [reposted, setReposted] = useState(false);
  const [bookmarked, setBookmarked] = useState(false);

  useEffect(() => {
    setPost(initialPost);
  }, [initialPost]);

  useEffect(() => {
    if (!user) return;
    const fetchStates = async () => {
      try {
        const [likeRes, repoRes, saveRes] = await Promise.all([
          API.get(`/api/posts/${post.id}/liked-state`),
          API.get(`/api/posts/${post.id}/reposted-state`),
          API.get(`/api/posts/${post.id}/saved-state`),
        ]);
        setLiked(likeRes.data.liked);
        setReposted(repoRes.data.reposted);
        setBookmarked(saveRes.data.saved);
      } catch (err) {
        console.error(err);
      }
    };
    fetchStates();
  }, [post.id, user]);

  const handleLike = async (e) => {
    e.stopPropagation();
    if (!user) return navigate('/login');
    try {
      const res = await API.post(`/api/posts/${post.id}/like`);
      setLiked(res.data.liked);
      setPost((prev) => ({
        ...prev,
        likesCount: res.data.liked ? prev.likesCount + 1 : Math.max(0, prev.likesCount - 1),
      }));
    } catch (err) {
      console.error(err);
    }
  };

  const handleRepost = async (e) => {
    e.stopPropagation();
    if (!user) return navigate('/login');
    try {
      const res = await API.post(`/api/posts/${post.id}/repost`);
      setReposted(res.data.reposted);
      setPost((prev) => ({
        ...prev,
        repostsCount: res.data.reposted ? prev.repostsCount + 1 : Math.max(0, prev.repostsCount - 1),
      }));
    } catch (err) {
      console.error(err);
    }
  };

  const handleBookmark = async (e) => {
    e.stopPropagation();
    if (!user) return navigate('/login');
    try {
      const res = await API.post(`/api/posts/${post.id}/save`);
      setBookmarked(res.data.saved);
    } catch (err) {
      console.error(err);
    }
  };

  const handleShare = async (e) => {
    e.stopPropagation();
    try {
      const shareUrl = `${window.location.origin}/post/${post.id}`;
      await API.post(`/api/posts/${post.id}/share?platform=${navigator.share ? 'native' : 'copy_link'}`);
      if (navigator.share) {
        await navigator.share({
          title: 'CivicEarth Civic Issue',
          text: `Check out this civic issue on CivicEarth: "${post.description.substring(0, 60)}..."`,
          url: shareUrl,
        });
      } else {
        await navigator.clipboard.writeText(shareUrl);
        alert('Link copied to clipboard!');
      }
    } catch (err) {
      console.error('Share operation failed:', err);
    }
  };

  const handleDelete = async (e) => {
    e.stopPropagation();
    if (window.confirm('Are you sure you want to delete this complaint?')) {
      try {
        await API.delete(`/api/posts/${post.id}`);
        if (onDelete) onDelete(post.id);
      } catch (err) {
        alert(err.response?.data || 'Failed to delete post');
      }
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      PENDING: 'badge-pending',
      IN_PROGRESS: 'badge-in-progress',
      RESOLVED: 'badge-resolved',
      REJECTED: 'badge-rejected',
    };
    return badges[status] || badges.PENDING;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="cursor-pointer group"
      onClick={() => navigate(`/post/${post.id}`)}
    >
      <GlassCard className="hover:shadow-[0_8px_30px_rgba(37,99,235,0.08)] dark:hover:shadow-[0_0_25px_rgba(16,185,129,0.15)] hover:border-slate-300 dark:hover:border-emerald-500/30 transition-all duration-300">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img
              src={post.citizenProfilePicture}
              alt={post.citizenName}
              className="w-10 h-10 rounded-full border border-slate-200/20 shadow-sm"
              onClick={(e) => {
                e.stopPropagation();
                navigate(`/profile/${post.citizenUsername}`);
              }}
            />
            <div>
              <p
                className="font-bold text-sm text-slate-900 dark:text-white hover:underline"
                onClick={(e) => {
                  e.stopPropagation();
                  navigate(`/profile/${post.citizenUsername}`);
                }}
              >
                {post.citizenName}
              </p>
              <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span>@{post.citizenUsername}</span>
                <span>•</span>
                <span>{formatDistanceToNow(post.createdAt)} ago</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className={`text-xs px-3 py-1 rounded-full font-extrabold uppercase tracking-wider ${getStatusBadge(post.status)}`}>
              {post.status}
            </span>
            {user && user.id === post.citizenId && (
              <button
                onClick={handleDelete}
                className="text-slate-400 hover:text-red-400 p-1.5 hover:bg-red-500/10 rounded-lg transition-colors"
              >
                <FiTrash2 />
              </button>
            )}
          </div>
        </div>

        {/* Content */}
        <div className="mt-4 space-y-3">
          <p className="text-slate-900 dark:text-slate-200 text-sm whitespace-pre-wrap leading-relaxed font-medium">
            {post.description}
          </p>

          {/* Media grid support */}
          {post.mediaUrls && post.mediaUrls.length > 0 && (
            <div className={`grid gap-2 rounded-2xl overflow-hidden ${
              post.mediaUrls.length > 1 ? 'grid-cols-2' : 'grid-cols-1'
            }`}>
              {post.mediaUrls.map((url, i) => (
                <img
                  key={i}
                  src={url}
                  alt="Complaint attachment"
                  className="w-full max-h-96 object-cover"
                />
              ))}
            </div>
          )}

          {/* Metadata: Location, Assigned Authority */}
          <div className="flex flex-wrap items-center gap-4 text-xs font-semibold pt-1">
            <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400">
              <FiMapPin className="text-brand-green" />
              <span>{post.location}</span>
            </div>
            <div className="flex items-center gap-1.5 text-brand-blue bg-blue-500/10 px-2.5 py-1 rounded-full border border-blue-500/20 font-bold">
              <FiShield className="text-xs" />
              <span className="cursor-pointer hover:underline" onClick={(e) => {
                e.stopPropagation();
                const target = post.authorityUsername || post.authorityId;
                if (target) navigate(`/profile/${target}`);
              }}>
                {post.authorityName}
              </span>
              <FiCheckCircle className="text-[10px]" />
            </div>
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex items-center justify-between border-t border-slate-200 dark:border-slate-800/40 mt-4 pt-3 text-slate-600 dark:text-slate-400">
          {/* Likes */}
          <button
            onClick={handleLike}
            className={`flex items-center gap-2 text-sm font-semibold p-2 rounded-xl transition-all duration-200 hover:bg-red-500/10 ${
              liked ? 'text-red-500' : 'hover:text-red-400'
            }`}
          >
            {liked ? <FaHeart className="scale-110" /> : <FiHeart />}
            <span>{post.likesCount}</span>
          </button>

          {/* Comments */}
          <button
            className="flex items-center gap-2 text-sm font-semibold p-2 rounded-xl transition-all duration-200 hover:bg-blue-500/10 hover:text-brand-blue"
          >
            <FiMessageCircle />
            <span>{post.commentsCount}</span>
          </button>

          {/* Reposts */}
          <button
            onClick={handleRepost}
            className={`flex items-center gap-2 text-sm font-semibold p-2 rounded-xl transition-all duration-200 hover:bg-emerald-500/10 ${
              reposted ? 'text-brand-green' : 'hover:text-emerald-400'
            }`}
          >
            <FiRepeat />
            <span>{post.repostsCount}</span>
          </button>

          {/* Bookmarks */}
          <button
            onClick={handleBookmark}
            className={`flex items-center gap-2 text-sm font-semibold p-2 rounded-xl transition-all duration-200 hover:bg-yellow-500/10 ${
              bookmarked ? 'text-amber-500' : 'hover:text-amber-400'
            }`}
          >
            <FiBookmark className={bookmarked ? 'fill-current' : ''} />
          </button>

          {/* Share */}
          <button
            onClick={handleShare}
            className="flex items-center gap-2 text-sm font-semibold p-2 rounded-xl transition-all duration-200 hover:bg-slate-200/60 dark:hover:bg-slate-800/40 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white"
          >
            <FiShare2 />
          </button>
        </div>
      </GlassCard>
    </motion.div>
  );
};

export default PostCard;
