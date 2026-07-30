import React, { useEffect, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import {
  FiHome,
  FiSearch,
  FiTrendingUp,
  FiPlusCircle,
  FiBell,
  FiUser,
  FiBookmark,
  FiLogOut,
  FiSun,
  FiMoon,
  FiShield,
} from 'react-icons/fi';
import API from '../services/api';

const Sidebar = ({ onCreatePostClick }) => {
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (!user) return;
    const fetchUnread = async () => {
      try {
        const res = await API.get('/api/notifications/unread-count');
        setUnreadCount(res.data.unreadCount);
      } catch (err) {
        console.error(err);
      }
    };
    fetchUnread();
    const interval = setInterval(fetchUnread, 15000);
    return () => clearInterval(interval);
  }, [user]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { name: 'Home', path: '/', icon: <FiHome className="text-xl" /> },
    { name: 'Search', path: '/search', icon: <FiSearch className="text-xl" /> },
    { name: 'Trending', path: '/trending', icon: <FiTrendingUp className="text-xl" /> },
    { name: 'Notifications', path: '/notifications', icon: <FiBell className="text-xl" />, badge: unreadCount },
    { name: 'Profile', path: user ? `/profile/${user.username}` : '#', icon: <FiUser className="text-xl" /> },
    { name: 'Saved', path: '/saved', icon: <FiBookmark className="text-xl" /> },
  ];

  return (
    <aside className="w-64 fixed h-screen top-0 left-0 border-r border-slate-200/50 dark:border-slate-800/60 p-6 hidden md:flex flex-col justify-between z-20 overflow-y-auto">
      <div className="space-y-8">
        {/* Logo */}
        <div className="flex items-center gap-3 cursor-pointer group" onClick={() => navigate('/')}>
          <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-teal-500 to-emerald-500 flex items-center justify-center font-black text-lg text-white shadow-lg shadow-teal-500/25 dark:shadow-[0_0_20px_rgba(20,184,166,0.35)] group-hover:scale-105 transition-all duration-300">
            CE
          </div>
          <div>
            <h1 className="font-black text-xl tracking-tight leading-none">
              <span className="text-slate-900 dark:text-white">Civic</span>
              <span className="text-emerald-500">Earth</span>
            </h1>
          </div>
        </div>

        {/* Create Post Button */}
        {user && user.role === 'CITIZEN' && (
          <button
            onClick={onCreatePostClick}
            className="w-full py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-500 active:scale-95 transition-all duration-300 text-white font-bold flex items-center justify-center gap-2 shadow-lg shadow-blue-500/25 hover:shadow-[0_0_20px_rgba(37,99,235,0.45)]"
          >
            <FiPlusCircle className="text-lg" />
            Report Issue
          </button>
        )}

        {/* Nav Links */}
        <nav className="space-y-2">
          {navItems.map((item) => (
            <NavLink
              key={item.name}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center justify-between p-3 rounded-xl transition-all duration-300 font-semibold ${
                  isActive
                    ? 'bg-blue-500/10 text-brand-blue border border-blue-500/25 shadow-[0_0_15px_rgba(37,99,235,0.2)] dark:shadow-[0_0_20px_rgba(37,99,235,0.3)]'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-white'
                }`
              }
            >
              <div className="flex items-center gap-4">
                {item.icon}
                <span>{item.name}</span>
              </div>
              {item.badge > 0 && (
                <span className="bg-red-500 text-white text-xs px-2 py-0.5 rounded-full font-bold shadow-sm">
                  {item.badge}
                </span>
              )}
            </NavLink>
          ))}

          {/* Admin Panel Trigger (Only visible to Admin role) */}
          {user && user.role === 'ADMIN' && (
            <NavLink
              to="/admin"
              className={({ isActive }) =>
                `flex items-center gap-4 p-3 rounded-xl transition-all duration-300 font-semibold ${
                  isActive
                    ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/25 shadow-[0_0_15px_rgba(16,185,129,0.2)]'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-white'
                }`
              }
            >
              <FiShield className="text-xl" />
              <span>Admin Control</span>
            </NavLink>
          )}
        </nav>
      </div>

      {/* Footer / User Panel */}
      <div className="space-y-4">
        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          className="flex items-center gap-4 w-full p-3 rounded-xl text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/40 font-semibold transition-colors"
        >
          {isDark ? (
            <>
              <FiSun className="text-xl text-amber-400" />
              <span>Light Mode</span>
            </>
          ) : (
            <>
              <FiMoon className="text-xl text-indigo-500" />
              <span>Dark Mode</span>
            </>
          )}
        </button>

        {/* User Card */}
        {user ? (
          <div className="flex items-center justify-between p-3 rounded-xl border border-slate-200 dark:border-slate-800/60 bg-white dark:bg-slate-900/40 shadow-sm">
            <div className="flex items-center gap-3">
              <img
                src={user.profilePicture}
                alt={user.name}
                className="w-10 h-10 rounded-full border border-slate-200 dark:border-slate-700/50"
              />
              <div className="max-w-[120px] truncate">
                <p className="font-semibold text-sm truncate text-slate-900 dark:text-white">{user.name}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate">@{user.username}</p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="text-red-500 hover:text-red-600 p-2 hover:bg-red-500/10 rounded-lg transition-colors"
              title="Logout"
            >
              <FiLogOut />
            </button>
          </div>
        ) : (
          <button
            onClick={() => navigate('/login')}
            className="w-full py-3 rounded-xl border border-brand-blue text-brand-blue font-semibold hover:bg-brand-blue/10 transition-colors"
          >
            Sign In
          </button>
        )}
      </div>
    </aside>
  );
};

export default Sidebar;
