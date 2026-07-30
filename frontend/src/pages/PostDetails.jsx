import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import API from '../services/api';
import PostCard from '../components/PostCard';
import Timeline from '../components/Timeline';
import CommentSection from '../components/CommentSection';
import GlassCard from '../components/GlassCard';
import { FiChevronLeft, FiPlusCircle, FiFileText, FiImage, FiX } from 'react-icons/fi';

const PostDetails = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const { isDark } = useTheme();
  const navigate = useNavigate();

  const [post, setPost] = useState(null);
  const [timeline, setTimeline] = useState([]);
  const [loading, setLoading] = useState(true);

  // Authority Form inputs
  const [statusUpdate, setStatusUpdate] = useState('IN_PROGRESS');
  const [responseMsg, setResponseMsg] = useState('');
  const [mediaUrls, setMediaUrls] = useState([]);
  const [documentUrls, setDocumentUrls] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const fetchPostDetails = async () => {
    try {
      const postRes = await API.get(`/api/posts/${id}`);
      setPost(postRes.data);
      const timelineRes = await API.get(`/api/posts/${id}/responses`);
      setTimeline(timelineRes.data);
    } catch (err) {
      console.error(err);
      navigate('/');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPostDetails();
  }, [id]);

  const handleFileUpload = async (e, type) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;
    setUploading(true);
    setError('');

    try {
      const urls = [];
      for (const file of files) {
        const formData = new FormData();
        formData.append('file', file);
        const res = await API.post('/api/upload', formData, {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        });
        urls.push(res.data.url);
      }

      if (type === 'media') {
        setMediaUrls((prev) => [...prev, ...urls]);
      } else {
        setDocumentUrls((prev) => [...prev, ...urls]);
      }
    } catch (err) {
      setError('File upload failed.');
      console.error(err);
    } finally {
      setUploading(false);
    }
  };

  const handleAddResponse = async (e) => {
    e.preventDefault();
    if (!responseMsg.trim()) return;
    setSubmitting(true);
    setError('');

    try {
      const res = await API.post(`/api/posts/${id}/responses`, {
        statusUpdate,
        response: responseMsg,
        mediaUrls,
        documentUrls,
      });

      // Reset form
      setResponseMsg('');
      setMediaUrls([]);
      setDocumentUrls([]);
      
      // Refresh details
      fetchPostDetails();
    } catch (err) {
      setError(err.response?.data || 'Failed to submit response');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6 pt-6 animate-pulse">
        <div className="h-6 w-32 bg-slate-800 rounded"></div>
        <div className="h-64 bg-slate-800/40 rounded-2xl"></div>
      </div>
    );
  }

  const isAssignedAuthority = user && user.role === 'AUTHORITY' && post && post.authorityId === user.id;

  return (
    <div className="space-y-6 pt-6">
      {/* Back Button */}
      <button
        onClick={() => navigate('/')}
        className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
      >
        <FiChevronLeft className="text-lg" />
        <span>Back to Feed</span>
      </button>

      {/* Main Post Card */}
      {post && <PostCard post={post} />}

      {/* Official Governance Response Timeline */}
      <div className="space-y-4">
        <h3 className="font-bold text-lg border-b border-slate-200/5 dark:border-slate-800/40 pb-2">
          Official Action Timeline
        </h3>
        <Timeline responses={timeline} />
      </div>

      {/* Authority Response Form (Assigned Authorities Only) */}
      {isAssignedAuthority && (
        <GlassCard className="border border-brand-blue/30 shadow-[0_0_20px_rgba(37,99,235,0.05)]">
          <h3 className="font-bold text-base text-brand-blue mb-4 flex items-center gap-2">
            <FiPlusCircle />
            <span>Issue official action response update</span>
          </h3>

          {error && (
            <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl text-xs font-semibold text-center">
              {error}
            </div>
          )}

          <form onSubmit={handleAddResponse} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Status Update Selection */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Update Status To</label>
                <select
                  value={statusUpdate}
                  onChange={(e) => setStatusUpdate(e.target.value)}
                  className={`w-full px-4 py-2.5 text-sm rounded-xl outline-none ${
                    isDark ? 'bg-slate-900 border border-white/10 text-white' : 'bg-slate-100 border border-slate-305 text-slate-800'
                  }`}
                >
                  <option value="IN_PROGRESS">IN PROGRESS (Work Scheduled/Started)</option>
                  <option value="RESOLVED">RESOLVED (Complaint Closed)</option>
                  <option value="REJECTED">REJECTED (Invalid Complaint)</option>
                </select>
              </div>
            </div>

            {/* Response Description */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Action / Response description</label>
              <textarea
                rows="3"
                required
                placeholder="Describe details of work updates, scheduled inspections, or resolution context..."
                value={responseMsg}
                onChange={(e) => setResponseMsg(e.target.value)}
                className={`w-full px-4 py-3 text-sm rounded-xl outline-none resize-none ${
                  isDark ? 'glass-input' : 'glass-input-light'
                }`}
              />
            </div>

            {/* Attachments panel */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Photo Proof */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                  <FiImage className="text-brand-green" />
                  <span>Attach Progress Images</span>
                </label>
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={(e) => handleFileUpload(e, 'media')}
                  className="text-xs text-slate-400"
                />
                {mediaUrls.length > 0 && (
                  <p className="text-xs text-brand-green font-semibold">{mediaUrls.length} image(s) attached.</p>
                )}
              </div>

              {/* Document Proof */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                  <FiFileText className="text-brand-blue" />
                  <span>Attach Receipts/PDFs</span>
                </label>
                <input
                  type="file"
                  multiple
                  accept="application/pdf,.doc,.docx"
                  onChange={(e) => handleFileUpload(e, 'document')}
                  className="text-xs text-slate-400"
                />
                {documentUrls.length > 0 && (
                  <p className="text-xs text-brand-blue font-semibold">{documentUrls.length} file(s) attached.</p>
                )}
              </div>
            </div>

            {uploading && <p className="text-xs text-brand-blue italic font-medium">Uploading attachment file(s) to Cloudinary...</p>}

            <button
              type="submit"
              disabled={submitting || uploading}
              className="w-full py-2.5 bg-brand-blue hover:bg-blue-600 active:scale-95 text-white font-semibold rounded-xl text-sm transition-all shadow-md shadow-brand-blue/20"
            >
              {submitting ? 'Submitting response...' : 'Submit Official Action Update'}
            </button>
          </form>
        </GlassCard>
      )}

      {/* Discussion Board Comment Section */}
      <CommentSection postId={id} />
    </div>
  );
};

export default PostDetails;
