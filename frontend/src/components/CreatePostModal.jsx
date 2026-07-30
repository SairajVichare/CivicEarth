import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { FiX, FiMapPin, FiShield, FiUploadCloud, FiImage, FiPlus } from 'react-icons/fi';
import API from '../services/api';
import GlassCard from './GlassCard';

const CreatePostModal = ({ isOpen, onClose, onSubmitSuccess }) => {
  const { user } = useAuth();
  const { isDark } = useTheme();

  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [authorityId, setAuthorityId] = useState('');
  const [authorities, setAuthorities] = useState([]);
  const [mediaUrls, setMediaUrls] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    const fetchAuthorities = async () => {
      try {
        const res = await API.get('/api/users/authorities');
        setAuthorities(res.data);
        if (res.data.length > 0) {
          setAuthorityId(res.data[0].id);
        }
      } catch (err) {
        console.error(err);
      }
    };
    fetchAuthorities();
  }, [isOpen]);

  const handleFileUpload = async (e) => {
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
      setMediaUrls((prev) => [...prev, ...urls]);
    } catch (err) {
      setError('Failed to upload file(s) to Cloudinary');
      console.error(err);
    } finally {
      setUploading(false);
    }
  };

  const handleRemoveMedia = (idx) => {
    setMediaUrls((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!description.trim() || !location.trim() || !authorityId) {
      setError('Please fill in description, location and assign an authority.');
      return;
    }
    setSubmitting(true);
    setError('');

    try {
      await API.post('/api/posts', {
        description,
        location,
        authorityId,
        mediaUrls,
      });
      // Clear inputs
      setDescription('');
      setLocation('');
      setMediaUrls([]);
      onSubmitSuccess();
      onClose();
    } catch (err) {
      setError(err.response?.data || 'Failed to submit post');
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
      <GlassCard className="w-full max-w-xl relative !p-6 border border-slate-200/5 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200/5 dark:border-slate-800/40 pb-4 mb-4">
          <h2 className="font-bold text-lg text-slate-800 dark:text-white flex items-center gap-2">
            <FiPlus className="text-brand-blue" />
            <span>Report Civic Complaint</span>
          </h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-800 dark:hover:text-white p-1 hover:bg-slate-200/50 dark:hover:bg-slate-800/40 rounded-lg">
            <FiX className="text-xl" />
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl text-xs font-semibold text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Description */}
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Complaint Details</label>
            <textarea
              rows="4"
              required
              placeholder="What civic issues are you observing? Describe the problem in details..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className={`w-full px-4 py-3 text-sm rounded-xl outline-none resize-none ${
                isDark ? 'glass-input' : 'glass-input-light'
              }`}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Location */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <FiMapPin className="text-brand-green" />
                <span>Geographic Location</span>
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Indiranagar Main Road, Bangalore"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className={`w-full px-4 py-2.5 text-sm rounded-xl outline-none ${
                  isDark ? 'glass-input' : 'glass-input-light'
                }`}
              />
            </div>

            {/* Authority */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <FiShield className="text-brand-blue" />
                <span>Assign Authority Jurisdiction</span>
              </label>
              <select
                value={authorityId}
                onChange={(e) => setAuthorityId(e.target.value)}
                className={`w-full px-4 py-2.5 text-sm rounded-xl outline-none ${
                  isDark ? 'bg-slate-900 border border-white/10 text-white' : 'bg-slate-100 border border-slate-300 text-slate-800'
                }`}
              >
                {authorities.map((auth) => (
                  <option key={auth.id} value={auth.id}>
                    {auth.name} ({auth.placeName})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Media Attachments */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Proof Media Attachments (Photos/Videos)</label>
            
            <div className="flex flex-wrap gap-2">
              {mediaUrls.map((url, idx) => (
                <div key={url} className="relative w-20 h-20 rounded-xl overflow-hidden border border-slate-200/10">
                  <img src={url} alt="upload preview" className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => handleRemoveMedia(idx)}
                    className="absolute top-1 right-1 bg-black/60 hover:bg-black/90 text-white rounded-full p-1 transition-colors"
                  >
                    <FiX className="text-xs" />
                  </button>
                </div>
              ))}

              <label className={`w-20 h-20 rounded-xl border border-dashed flex flex-col items-center justify-center cursor-pointer transition-all hover:bg-slate-800/10 ${
                isDark ? 'border-white/10 hover:border-brand-blue' : 'border-slate-300 hover:border-brand-blue'
              }`}>
                <input type="file" multiple accept="image/*,video/*" onChange={handleFileUpload} className="hidden" />
                <FiUploadCloud className="text-slate-400 text-lg" />
                <span className="text-[10px] text-slate-400 font-semibold mt-1">Upload</span>
              </label>
            </div>
            {uploading && <p className="text-xs text-brand-blue italic font-medium">Uploading proof files to Cloudinary...</p>}
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-2 border-t border-slate-200/5 dark:border-slate-800/40 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 bg-slate-800/80 hover:bg-slate-800 text-slate-300 font-semibold rounded-xl text-sm transition-all"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || uploading}
              className="px-6 py-2.5 bg-gradient-to-r from-brand-blue to-blue-600 hover:opacity-90 active:scale-95 text-white font-semibold rounded-xl text-sm transition-all shadow-lg shadow-brand-blue/20 disabled:opacity-50"
            >
              {submitting ? 'Submitting...' : 'File Complaint'}
            </button>
          </div>
        </form>
      </GlassCard>
    </div>
  );
};

export default CreatePostModal;
