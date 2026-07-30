import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import API from '../services/api';
import { FiHeart, FiCornerDownRight, FiTrash2, FiEdit2 } from 'react-icons/fi';
import { FaHeart } from 'react-icons/fa';
import { formatDistanceToNow } from '../utils/helpers';

const CommentSection = ({ postId }) => {
  const { user } = useAuth();
  const { isDark } = useTheme();
  const [comments, setComments] = useState([]);
  const [content, setContent] = useState('');
  const [replyToId, setReplyToId] = useState(null);
  const [replyContent, setReplyContent] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editContent, setEditContent] = useState('');

  const fetchComments = async () => {
    try {
      const res = await API.get(`/api/posts/${postId}/comments`);
      setComments(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchComments();
  }, [postId]);

  const handleSubmitComment = async (e) => {
    e.preventDefault();
    if (!content.trim()) return;
    try {
      await API.post(`/api/posts/${postId}/comments`, { content });
      setContent('');
      fetchComments();
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmitReply = async (e, parentId) => {
    e.preventDefault();
    if (!replyContent.trim()) return;
    try {
      await API.post(`/api/posts/${postId}/comments`, {
        content: replyContent,
        parentId,
      });
      setReplyContent('');
      setReplyToId(null);
      fetchComments();
    } catch (err) {
      console.error(err);
    }
  };

  const handleEditComment = async (e, commentId) => {
    e.preventDefault();
    if (!editContent.trim()) return;
    try {
      await API.put(`/api/comments/${commentId}`, { content: editContent });
      setEditingId(null);
      setEditContent('');
      fetchComments();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteComment = async (commentId) => {
    if (window.confirm('Delete this comment?')) {
      try {
        await API.delete(`/api/comments/${commentId}`);
        fetchComments();
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleLikeComment = async (commentId) => {
    try {
      await API.post(`/api/comments/${commentId}/like`);
      fetchComments();
    } catch (err) {
      console.error(err);
    }
  };

  // Render a single comment and recursive replies
  const CommentNode = ({ comment, isReply = false }) => {
    const isOwner = user && user.id === comment.userId;
    const hasLiked = user && comment.likes && comment.likes.includes(user.id);
    const [replies, setReplies] = useState([]);

    useEffect(() => {
      // Fetch replies for this comment node
      const fetchReplies = async () => {
        try {
          const res = await API.get(`/api/comments/${comment.id}/replies`);
          setReplies(res.data);
        } catch (err) {
          console.error(err);
        }
      };
      fetchReplies();
    }, [comment.id, comments]);

    return (
      <div className={`space-y-3 ${isReply ? 'ml-8 border-l border-slate-800/60 pl-4 py-1' : 'border-b border-slate-200/5 dark:border-slate-800/40 pb-4'}`}>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <img
              src={comment.userProfilePicture}
              alt={comment.username}
              className="w-8 h-8 rounded-full border border-slate-200/10"
            />
            <div>
              <div className="flex items-center gap-2 text-xs">
                <span className="font-semibold text-slate-800 dark:text-white">@{comment.username}</span>
                <span className="text-slate-400">{formatDistanceToNow(comment.createdAt)} ago</span>
              </div>

              {editingId === comment.id ? (
                <form onSubmit={(e) => handleEditComment(e, comment.id)} className="mt-2 flex gap-2">
                  <input
                    type="text"
                    value={editContent}
                    onChange={(e) => setEditContent(e.target.value)}
                    className={`px-3 py-1 text-sm rounded-lg outline-none w-full ${
                      isDark ? 'glass-input' : 'glass-input-light'
                    }`}
                  />
                  <button type="submit" className="text-xs bg-brand-blue text-white px-3 py-1 rounded-lg">Save</button>
                  <button onClick={() => setEditingId(null)} className="text-xs bg-slate-700 text-white px-3 py-1 rounded-lg">Cancel</button>
                </form>
              ) : (
                <p className="text-slate-700 dark:text-slate-300 text-sm mt-1 leading-relaxed">
                  {comment.content}
                </p>
              )}
            </div>
          </div>

          {/* Interactions */}
          <div className="flex items-center gap-3 text-slate-400 text-xs">
            <button
              onClick={() => handleLikeComment(comment.id)}
              className={`flex items-center gap-1 hover:text-red-400 transition-colors ${
                hasLiked ? 'text-red-500' : ''
              }`}
            >
              {hasLiked ? <FaHeart /> : <FiHeart />}
              <span>{comment.likes ? comment.likes.length : 0}</span>
            </button>

            {user && (
              <button
                onClick={() => {
                  setReplyToId(comment.id);
                  setReplyContent('');
                }}
                className="hover:text-brand-blue font-semibold transition-colors"
              >
                Reply
              </button>
            )}

            {isOwner && (
              <>
                <button
                  onClick={() => {
                    setEditingId(comment.id);
                    setEditContent(comment.content);
                  }}
                  className="hover:text-slate-800 dark:hover:text-white transition-colors"
                >
                  <FiEdit2 />
                </button>
                <button
                  onClick={() => handleDeleteComment(comment.id)}
                  className="hover:text-red-400 transition-colors"
                >
                  <FiTrash2 />
                </button>
              </>
            )}
          </div>
        </div>

        {/* Reply Box */}
        {replyToId === comment.id && (
          <form onSubmit={(e) => handleSubmitReply(e, comment.id)} className="ml-8 flex gap-2">
            <input
              type="text"
              placeholder={`Reply to @${comment.username}...`}
              value={replyContent}
              onChange={(e) => setReplyContent(e.target.value)}
              className={`px-3 py-1.5 text-sm rounded-xl outline-none w-full ${
                isDark ? 'glass-input' : 'glass-input-light'
              }`}
            />
            <button type="submit" className="bg-brand-blue text-white px-4 py-1.5 rounded-xl font-semibold text-xs shadow-md">
              Post
            </button>
            <button
              onClick={() => setReplyToId(null)}
              className="bg-slate-700 text-white px-3 py-1.5 rounded-xl font-semibold text-xs"
            >
              Cancel
            </button>
          </form>
        )}

        {/* Child Replies */}
        {replies.map((reply) => (
          <CommentNode key={reply.id} comment={reply} isReply={true} />
        ))}
      </div>
    );
  };

  return (
    <div className="space-y-6 mt-6">
      <h3 className="font-bold text-lg border-b border-slate-200/5 dark:border-slate-800/40 pb-2">
        Discussion
      </h3>

      {/* Main Comment Box */}
      {user ? (
        <form onSubmit={handleSubmitComment} className="flex gap-2">
          <input
            type="text"
            placeholder="Share your thoughts or question..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className={`px-4 py-2 text-sm rounded-xl outline-none w-full ${
              isDark ? 'glass-input' : 'glass-input-light'
            }`}
          />
          <button type="submit" className="bg-brand-blue hover:bg-blue-600 active:scale-95 text-white px-5 py-2 rounded-xl font-semibold text-sm shadow-md">
            Comment
          </button>
        </form>
      ) : (
        <p className="text-sm text-slate-400 text-center italic py-2">
          Please login to participate in the conversation.
        </p>
      )}

      {/* Comments List */}
      <div className="space-y-4">
        {comments.length === 0 ? (
          <p className="text-sm text-slate-400 italic text-center py-4">No comments posted yet.</p>
        ) : (
          comments.map((comment) => (
            <CommentNode key={comment.id} comment={comment} />
          ))
        )}
      </div>
    </div>
  );
};

export default CommentSection;
