import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../services/api';
import GlassCard from '../components/GlassCard';
import {
  FiHeart,
  FiMessageCircle,
  FiRepeat,
  FiShield,
  FiBell,
  FiAlertCircle,
  FiCheckCircle,
} from 'react-icons/fi';
import { formatDistanceToNow } from '../utils/helpers';

const Notifications = () => {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchNotifications = async () => {
    try {
      const res = await API.get('/api/notifications');
      setNotifications(res.data);
      // Automatically mark as read
      await API.put('/api/notifications/read');
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'LIKE':
        return <FiHeart className="text-red-500 text-lg shrink-0" />;
      case 'COMMENT':
        return <FiMessageCircle className="text-brand-blue text-lg shrink-0" />;
      case 'REPOST':
        return <FiRepeat className="text-brand-green text-lg shrink-0" />;
      case 'NEW_COMPLAINT':
        return <FiAlertCircle className="text-amber-500 text-lg shrink-0" />;
      case 'STATUS_UPDATE':
      case 'AUTHORITY_RESPONSE':
        return <FiShield className="text-brand-blue text-lg shrink-0" />;
      default:
        return <FiBell className="text-slate-400 text-lg shrink-0" />;
    }
  };

  if (loading) {
    return (
      <div className="animate-pulse space-y-4 pt-6">
        <div className="h-6 w-32 bg-slate-800 rounded"></div>
        <div className="h-16 bg-slate-800/40 rounded-xl"></div>
        <div className="h-16 bg-slate-800/40 rounded-xl"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pt-6">
      {/* Title Header */}
      <div>
        <h2 className="font-extrabold text-2xl tracking-tight text-slate-800 dark:text-white flex items-center gap-2">
          <FiBell className="text-brand-blue" />
          <span>Notifications</span>
        </h2>
        <p className="text-xs text-slate-400">Activity and official responses to your filed reports</p>
      </div>

      <div className="space-y-3">
        {notifications.length === 0 ? (
          <GlassCard className="text-center p-12 text-slate-400 italic">
            <FiCheckCircle className="text-brand-green text-3xl mx-auto mb-2 opacity-75" />
            <p>You're all caught up! No notifications yet.</p>
          </GlassCard>
        ) : (
          notifications.map((notif) => (
            <div
              key={notif.id}
              onClick={() => notif.postId && navigate(`/post/${notif.postId}`)}
              className={`flex items-start gap-4 p-4 rounded-xl border border-slate-200/5 dark:border-slate-800/60 bg-slate-100/20 dark:bg-slate-900/30 cursor-pointer hover:bg-slate-800/20 transition-all ${
                !notif.read ? 'border-l-4 border-l-brand-blue' : ''
              }`}
            >
              {getNotificationIcon(notif.type)}

              <div className="flex-1 space-y-1">
                <div className="flex items-center gap-2">
                  <img
                    src={notif.senderProfilePicture}
                    alt={notif.senderUsername}
                    className="w-6 h-6 rounded-full border border-slate-200/10 object-cover"
                  />
                  <span className="text-xs font-bold text-slate-800 dark:text-white">
                    @{notif.senderUsername}
                  </span>
                  <span className="text-[10px] text-slate-400">• {formatDistanceToNow(notif.createdAt)} ago</span>
                </div>
                <p className="text-sm text-slate-700 dark:text-slate-200 leading-snug">
                  {notif.message}
                </p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Notifications;
