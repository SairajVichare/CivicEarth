import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import API from '../services/api';
import GlassCard from '../components/GlassCard';
import PostCard from '../components/PostCard';
import {
  FiCheckCircle,
  FiMapPin,
  FiCalendar,
  FiFileText,
  FiArrowDownCircle,
  FiLoader,
  FiPieChart,
  FiAward,
  FiShield,
  FiX,
  FiUser,
} from 'react-icons/fi';
import { formatDate } from '../utils/helpers';

const Profile = () => {
  const { username } = useParams();
  const { user } = useAuth();
  const { isDark } = useTheme();
  const navigate = useNavigate();

  const [profile, setProfile] = useState(null);
  const [posts, setPosts] = useState([]);
  const [repostedPosts, setRepostedPosts] = useState([]);
  const [reports, setReports] = useState([]);
  const [activeTab, setActiveTab] = useState('posts'); // posts, retweets, reports
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState('latest'); // latest, oldest, popular

  const getSortedItems = (items) => {
    if (!items) return [];
    const copy = [...items];
    if (sortBy === 'latest') {
      return copy.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    } else if (sortBy === 'oldest') {
      return copy.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
    } else if (sortBy === 'popular') {
      return copy.sort((a, b) => (b.likesCount || 0) - (a.likesCount || 0));
    }
    return copy;
  };

  const handleDownloadPDF = async (pdfUrl, filename) => {
    try {
      const response = await fetch(pdfUrl);
      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(blobUrl);
    } catch (err) {
      console.error("Direct download failed, falling back to open in tab", err);
      window.open(pdfUrl, '_blank');
    }
  };

  // Report Generator Form State
  const [generatingReport, setGeneratingReport] = useState(false);
  const [reportType, setReportType] = useState('OVERALL');
  const [showReportModal, setShowReportModal] = useState(false);

  const fetchProfile = async () => {
    setLoading(true);
    try {
      const profileRes = await API.get(`/api/users/profile/${username}`);
      setProfile(profileRes.data);

      // Fetch posts by role
      if (profileRes.data.role === 'CITIZEN') {
        const postsRes = await API.get(`/api/posts/citizen/${profileRes.data.id}`);
        setPosts(postsRes.data);
        try {
          const repostedRes = await API.get(`/api/posts/citizen/${profileRes.data.id}/reposted`);
          setRepostedPosts(repostedRes.data);
        } catch (repostErr) {
          console.error("Failed to load reposted posts", repostErr);
        }
      } else if (profileRes.data.role === 'AUTHORITY') {
        const postsRes = await API.get(`/api/posts/authority/${profileRes.data.id}`);
        setPosts(postsRes.data);

        // Fetch reports if authority
        const reportsRes = await API.get(`/api/authorities/reports/${profileRes.data.id}`);
        setReports(reportsRes.data);
      } else if (profileRes.data.role === 'ADMIN') {
        try {
          const res = await API.get('/api/admin/users');
          const allUsers = res.data;
          const citizenCount = allUsers.filter(u => u.role === 'CITIZEN').length;
          const authCount = allUsers.filter(u => u.role === 'AUTHORITY').length;
          const pendingAuthCount = allUsers.filter(u => u.role === 'AUTHORITY' && !u.verified).length;
          
          setProfile(prev => ({
            ...prev,
            stats: {
              citizensCount: citizenCount,
              authoritiesCount: authCount,
              pendingVerification: pendingAuthCount,
              systemStatus: 'Active'
            }
          }));
        } catch (e) {
          console.error("Failed to load admin profile stats", e);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, [username]);

  const handleGenerateReport = async (e) => {
    e.preventDefault();
    setGeneratingReport(true);
    try {
      const res = await API.post('/api/authorities/reports/generate', { reportType });
      alert('Governance Report Generated successfully!');
      setShowReportModal(false);
      
      // Refresh reports list
      const reportsRes = await API.get(`/api/authorities/reports/${profile.id}`);
      setReports(reportsRes.data);
    } catch (err) {
      alert(err.response?.data || 'Failed to generate report');
      console.error(err);
    } finally {
      setGeneratingReport(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-24 text-slate-400">
        <FiLoader className="animate-spin text-4xl text-brand-blue" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="text-center p-24 text-slate-400 font-bold">
        Profile not found
      </div>
    );
  }

  const isCitizen = profile.role === 'CITIZEN';
  const isSelf = user && user.id === profile.id;

  return (
    <div className="space-y-6 pt-6 pb-12">
      {/* Profile Info Banner Card */}
      <GlassCard className="relative overflow-hidden border border-slate-200/5">
        <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-brand-blue to-brand-green"></div>

        <div className="flex flex-col md:flex-row items-center md:items-start justify-between gap-6 mt-4">
          <div className="flex flex-col md:flex-row items-center md:items-start gap-6">
            <img
              src={profile.profilePicture}
              alt={profile.name}
              className="w-24 h-24 rounded-2xl object-cover border-2 border-brand-blue shadow-lg shadow-brand-blue/10"
            />
            <div className="text-center md:text-left space-y-2">
              <div className="flex items-center justify-center md:justify-start gap-2">
                <h2 className="font-extrabold text-2xl tracking-tight text-slate-800 dark:text-white">
                  {profile.name}
                </h2>
                {profile.verified && (
                  <FiCheckCircle className="text-brand-blue text-xl shrink-0" title="Verified Authority" />
                )}
              </div>
              <p className="text-sm text-slate-400">@{profile.username}</p>

              <div className="flex flex-wrap justify-center md:justify-start gap-4 text-xs font-semibold text-slate-400 pt-1">
                <span className="flex items-center gap-1">
                  <FiMapPin className="text-brand-green" />
                  {profile.placeName || 'N/A'}
                </span>
                <span className="flex items-center gap-1">
                  <FiCalendar />
                  Joined {formatDate(profile.createdAt)}
                </span>
              </div>

              <p className="text-sm text-slate-700 dark:text-slate-300 max-w-lg leading-relaxed pt-2">
                {profile.bio || 'No bio provided.'}
              </p>
            </div>
          </div>

          {isSelf && (
            <button
              onClick={() => alert('Profile editing is planned for future versions!')}
              className="px-5 py-2 rounded-xl border border-slate-200/20 dark:border-slate-800 text-sm font-semibold hover:bg-slate-800/10 dark:hover:bg-slate-800/40 transition-colors"
            >
              Edit Profile
            </button>
          )}
        </div>
      </GlassCard>

      {/* Citizen Profile Stats & Feed */}
      {profile.role === 'CITIZEN' && (
        <div className="space-y-6">
          {/* Stats Counters */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-slate-100/40 dark:bg-slate-900/40 border border-slate-200/5 dark:border-slate-800/60 p-4 rounded-xl text-center">
              <span className="block text-2xl font-black text-slate-800 dark:text-white">{profile.stats?.posts || 0}</span>
              <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">Posts</span>
            </div>
            <div className="bg-slate-100/40 dark:bg-slate-900/40 border border-slate-200/5 dark:border-slate-800/60 p-4 rounded-xl text-center">
              <span className="block text-2xl font-black text-slate-800 dark:text-white">{profile.stats?.retweets || 0}</span>
              <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">Retweets</span>
            </div>
            <div className="bg-slate-100/40 dark:bg-slate-900/40 border border-slate-200/5 dark:border-slate-800/60 p-4 rounded-xl text-center">
              <span className="block text-2xl font-black text-slate-800 dark:text-white">{profile.stats?.likes || 0}</span>
              <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">Likes</span>
            </div>
            <div className="bg-slate-100/40 dark:bg-slate-900/40 border border-slate-200/5 dark:border-slate-800/60 p-4 rounded-xl text-center">
              <span className="block text-2xl font-black text-slate-800 dark:text-white">{profile.stats?.comments || 0}</span>
              <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">Comments</span>
            </div>
          </div>

          {/* Profile Tabs & Filters (Filed Complaints vs Reposted Complaints) */}
          <div className="flex items-center justify-between border-b border-slate-200/10 dark:border-slate-800/40 pb-2">
            <div className="flex gap-2">
              <button
                onClick={() => setActiveTab('posts')}
                className={`text-sm font-semibold px-4 py-2 rounded-xl transition-all ${
                  activeTab === 'posts'
                    ? 'bg-brand-blue/10 text-brand-blue'
                    : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                Filed Complaints ({posts.length})
              </button>
              <button
                onClick={() => setActiveTab('reposts')}
                className={`text-sm font-semibold px-4 py-2 rounded-xl transition-all ${
                  activeTab === 'reposts'
                    ? 'bg-brand-blue/10 text-brand-blue'
                    : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                Reposted Complaints ({repostedPosts.length})
              </button>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Sort by</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="text-xs bg-slate-900/60 dark:bg-slate-900 border border-slate-200/10 dark:border-slate-800 text-slate-700 dark:text-slate-350 font-bold px-3 py-1.5 rounded-xl outline-none"
              >
                <option value="latest">Latest</option>
                <option value="oldest">Oldest</option>
                <option value="popular">Popular</option>
              </select>
            </div>
          </div>

          {activeTab === 'posts' ? (
            posts.length === 0 ? (
              <p className="text-sm text-slate-400 italic py-4 text-center">No complaints filed by this citizen yet.</p>
            ) : (
              <div className="space-y-6">
                {getSortedItems(posts).map((post) => (
                  <PostCard key={post.id} post={post} onDelete={fetchProfile} />
                ))}
              </div>
            )
          ) : (
            repostedPosts.length === 0 ? (
              <p className="text-sm text-slate-400 italic py-4 text-center">No reposted complaints yet.</p>
            ) : (
              <div className="space-y-6">
                {getSortedItems(repostedPosts).map((post) => (
                  <PostCard key={post.id} post={post} onDelete={fetchProfile} />
                ))}
              </div>
            )
          )}
        </div>
      )}

      {/* Authority Dashboard, Announcements & Reports Generator */}
      {profile.role === 'AUTHORITY' && (
        <div className="space-y-6">
          {/* Dashboard Title */}
          <div className="flex items-center justify-between border-b border-slate-200/10 dark:border-slate-800/40 pb-2">
            <h3 className="font-bold text-lg text-slate-800 dark:text-white flex items-center gap-2">
              <FiPieChart className="text-brand-blue" />
              <span>Authority Governance Dashboard</span>
            </h3>
            {isSelf && (
              <button
                onClick={() => setShowReportModal(true)}
                className="px-4 py-2 bg-gradient-to-r from-brand-blue to-blue-600 hover:opacity-90 active:scale-95 text-white text-xs font-bold uppercase rounded-xl transition-all shadow-md shadow-brand-blue/20"
              >
                Generate PDF Report
              </button>
            )}
          </div>

          {/* Metric Cards Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-slate-100/40 dark:bg-slate-900/40 border border-slate-200/5 dark:border-slate-800/60 p-4 rounded-2xl text-center shadow-sm">
              <span className="block text-3xl font-extrabold text-slate-800 dark:text-white">
                {profile.stats?.casesReported || 0}
              </span>
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Cases Reported</span>
            </div>

            <div className="bg-slate-100/40 dark:bg-slate-900/40 border border-slate-200/5 dark:border-slate-800/60 p-4 rounded-2xl text-center shadow-sm">
              <span className="block text-3xl font-extrabold text-amber-500">
                {profile.stats?.casesPending || 0}
              </span>
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Cases Pending</span>
            </div>

            <div className="bg-slate-100/40 dark:bg-slate-900/40 border border-slate-200/5 dark:border-slate-800/60 p-4 rounded-2xl text-center shadow-sm">
              <span className="block text-3xl font-extrabold text-blue-500">
                {profile.stats?.casesInProgress || 0}
              </span>
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">In Progress</span>
            </div>

            <div className="bg-slate-100/40 dark:bg-slate-900/40 border border-slate-200/5 dark:border-slate-800/60 p-4 rounded-2xl text-center shadow-sm">
              <span className="block text-3xl font-extrabold text-emerald-500">
                {profile.stats?.casesResolved || 0}
              </span>
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Cases Resolved</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-slate-100/40 dark:bg-slate-900/40 border border-slate-200/5 dark:border-slate-800/60 p-5 rounded-2xl flex items-center justify-between shadow-sm">
              <div>
                <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">Resolution Rate</span>
                <p className="text-2xl font-black text-brand-green mt-1">{profile.stats?.resolutionRate || 0}%</p>
              </div>
              <FiAward className="text-brand-green text-3xl opacity-75" />
            </div>

            <div className="bg-slate-100/40 dark:bg-slate-900/40 border border-slate-200/5 dark:border-slate-800/60 p-5 rounded-2xl flex items-center justify-between shadow-sm">
              <div>
                <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">Average Response Time</span>
                <p className="text-2xl font-black text-brand-blue mt-1">{profile.stats?.averageResponseTime || 'N/A'}</p>
              </div>
              <FiCalendar className="text-brand-blue text-3xl opacity-75" />
            </div>
          </div>

          {/* Profile Tabs & Filters (Jurisdiction Complaints vs Governance Reports) */}
          <div className="flex items-center justify-between border-b border-slate-200/10 dark:border-slate-800/40 pb-2">
            <div className="flex gap-2">
              <button
                onClick={() => setActiveTab('posts')}
                className={`text-sm font-semibold px-4 py-2 rounded-xl transition-all ${
                  activeTab === 'posts'
                    ? 'bg-brand-blue/10 text-brand-blue'
                    : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                Complaints in Jurisdiction ({posts.length})
              </button>
              <button
                onClick={() => setActiveTab('reports')}
                className={`text-sm font-semibold px-4 py-2 rounded-xl transition-all ${
                  activeTab === 'reports'
                    ? 'bg-brand-green/10 text-brand-green'
                    : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                Governance PDF Reports ({reports.length})
              </button>
            </div>

            {activeTab === 'posts' && (
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Sort by</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="text-xs bg-slate-900/60 dark:bg-slate-900 border border-slate-200/10 dark:border-slate-800 text-slate-700 dark:text-slate-350 font-bold px-3 py-1.5 rounded-xl outline-none"
                >
                  <option value="latest">Latest</option>
                  <option value="oldest">Oldest</option>
                  <option value="popular">Popular</option>
                </select>
              </div>
            )}
          </div>

          {activeTab === 'posts' ? (
            posts.length === 0 ? (
              <p className="text-sm text-slate-400 italic py-4 text-center">No complaints filed in this area jurisdiction yet.</p>
            ) : (
              <div className="space-y-6">
                {getSortedItems(posts).map((post) => (
                  <PostCard key={post.id} post={post} />
                ))}
              </div>
            )
          ) : (
            /* PDF Reports List */
            <div className="space-y-3">
              {reports.length === 0 ? (
                <p className="text-sm text-slate-400 italic py-4 text-center">No governance PDF reports generated yet.</p>
              ) : (
                reports.map((report) => (
                  <div
                    key={report.id}
                    className="flex items-center justify-between p-4 rounded-xl border border-slate-200/5 dark:border-slate-800/60 bg-slate-100/20 dark:bg-slate-900/30"
                  >
                    <div className="flex items-center gap-3">
                      <FiFileText className="text-brand-green text-xl shrink-0" />
                      <div>
                        <p className="font-bold text-sm text-slate-800 dark:text-white">
                          {report.reportType} REPORT - {report.areaName}
                        </p>
                        <p className="text-xs text-slate-400">Generated {formatDate(report.generatedAt)}</p>
                      </div>
                    </div>
                    <button
                      onClick={() => handleDownloadPDF(report.pdfUrl, `${report.reportType}_Report_${report.areaName.replace(/\s+/g, '_')}.pdf`)}
                      className="flex items-center gap-2 text-xs bg-brand-green/10 text-brand-green hover:bg-brand-green/20 px-3.5 py-1.5 rounded-lg border border-brand-green/20 font-bold transition-all"
                    >
                      <FiArrowDownCircle className="text-sm" />
                      <span>Download PDF</span>
                    </button>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      )}

      {/* Admin Profile System Dashboard */}
      {profile.role === 'ADMIN' && (
        <div className="space-y-6">
          <div className="border-b border-slate-200/10 dark:border-slate-800/40 pb-2">
            <h3 className="font-bold text-lg text-slate-800 dark:text-white flex items-center gap-2">
              <FiShield className="text-brand-green" />
              <span>System Administration Overview</span>
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <GlassCard className="text-center shadow-sm bg-slate-100/40 dark:bg-slate-900/40 border border-slate-200/5 dark:border-slate-800/60">
              <span className="block text-3xl font-black text-slate-800 dark:text-white">
                {profile.stats?.citizensCount || 0}
              </span>
              <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">Registered Citizens</span>
            </GlassCard>
            <GlassCard className="text-center shadow-sm bg-slate-100/40 dark:bg-slate-900/40 border border-slate-200/5 dark:border-slate-800/60">
              <span className="block text-3xl font-black text-brand-blue">
                {profile.stats?.authoritiesCount || 0}
              </span>
              <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">Total Wards / Authorities</span>
            </GlassCard>
            <GlassCard className="text-center shadow-sm bg-slate-100/40 dark:bg-slate-900/40 border border-slate-200/5 dark:border-slate-800/60">
              <span className="block text-3xl font-black text-amber-500">
                {profile.stats?.pendingVerification || 0}
              </span>
              <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">Pending Verification</span>
            </GlassCard>
          </div>

          {isSelf && (
            <GlassCard className="border border-slate-200/5 dark:border-slate-800/60 !p-5 bg-slate-100/20 dark:bg-slate-900/30">
              <h4 className="font-bold text-sm text-slate-800 dark:text-white mb-2">Admin Dashboard Quick Links</h4>
              <p className="text-xs text-slate-400 mb-4">Access municipal accounts reviews and badge toggle tools</p>
              <button
                onClick={() => navigate('/admin')}
                className="px-4 py-2.5 bg-brand-green hover:opacity-90 active:scale-95 text-white text-xs font-bold uppercase rounded-xl transition-all shadow-md shadow-brand-green/20"
              >
                Go to Admin Verification Controls
              </button>
            </GlassCard>
          )}
        </div>
      )}

      {/* PDF Report Generator Dialog Modal */}
      {showReportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <GlassCard className="w-full max-w-md relative !p-6 border border-slate-200/5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200/5 dark:border-slate-800/40 pb-4 mb-4">
              <h3 className="font-bold text-lg text-slate-800 dark:text-white flex items-center gap-2">
                <FiFileText className="text-brand-green" />
                <span>Generate Governance PDF Report</span>
              </h3>
              <button
                onClick={() => setShowReportModal(false)}
                className="text-slate-400 hover:text-white p-1 hover:bg-slate-800/40 rounded-lg"
              >
                <FiX className="text-xl" />
              </button>
            </div>

            <form onSubmit={handleGenerateReport} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Select Report Type</label>
                <select
                  value={reportType}
                  onChange={(e) => setReportType(e.target.value)}
                  className={`w-full px-4 py-2.5 text-sm rounded-xl outline-none ${
                    isDark ? 'bg-slate-900 border border-white/10 text-white' : 'bg-slate-100 border border-slate-300 text-slate-800'
                  }`}
                >
                  <option value="OVERALL">OVERALL REPORT</option>
                  <option value="MONTHLY">MONTHLY REPORT</option>
                  <option value="ANNUAL">ANNUAL REPORT</option>
                  <option value="CURRENT">CURRENT SITUATION REPORT</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t border-slate-200/5 dark:border-slate-800/40">
                <button
                  type="button"
                  onClick={() => setShowReportModal(false)}
                  className="px-4 py-2 bg-slate-850 text-slate-300 font-semibold rounded-xl text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={generatingReport}
                  className="px-5 py-2 bg-brand-green hover:opacity-90 active:scale-95 text-white font-bold rounded-xl text-xs transition-all shadow-md shadow-brand-green/20 disabled:opacity-55 flex items-center gap-2"
                >
                  {generatingReport ? (
                    <>
                      <FiLoader className="animate-spin text-sm" />
                      <span>Generating...</span>
                    </>
                  ) : (
                    <span>Generate Report</span>
                  )}
                </button>
              </div>
            </form>
          </GlassCard>
        </div>
      )}
    </div>
  );
};

export default Profile;
