import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import {
  FiHome,
  FiSearch,
  FiTrendingUp,
  FiPlus,
  FiUser,
  FiSun,
  FiMoon,
  FiLogOut,
  FiShield,
  FiBookmark,
} from 'react-icons/fi';

export const MobileTopHeader = ({ onCreatePostClick }) => {
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();

  return (
    <header className="md:hidden sticky top-0 left-0 right-0 z-40 glass-nav border-b border-slate-200 dark:border-slate-800/80 px-4 py-2.5 flex items-center justify-between shadow-sm">
      {/* Brand Logo */}
      <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => navigate('/')}>
        <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-teal-500 to-emerald-500 flex items-center justify-center font-black text-xs text-white shadow-md shadow-teal-500/20">
          CE
        </div>
        <h1 className="font-black text-lg tracking-tight leading-none">
          <span className="text-slate-900 dark:text-white">Civic</span>
          <span className="text-emerald-500">Earth</span>
        </h1>
      </div>

      {/* Quick Actions */}
      <div className="flex items-center gap-2">
        {user && user.role === 'ADMIN' && (
          <button
            onClick={() => navigate('/admin')}
            className="p-2 rounded-xl text-emerald-500 hover:bg-emerald-500/10 transition-colors"
            title="Admin Control"
          >
            <FiShield className="text-lg" />
          </button>
        )}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60 transition-colors"
          title="Toggle Theme"
        >
          {isDark ? <FiSun className="text-lg text-amber-400" /> : <FiMoon className="text-lg text-indigo-500" />}
        </button>
        {user && (
          <button
            onClick={() => {
              logout();
              navigate('/login');
            }}
            className="p-2 rounded-xl text-rose-500 hover:bg-rose-500/10 transition-colors"
            title="Logout"
          >
            <FiLogOut className="text-lg" />
          </button>
        )}
      </div>
    </header>
  );
};

export const MobileBottomNav = ({ onCreatePostClick }) => {
  const { user } = useAuth();
  const navigate = useNavigate();

  if (!user) return null;

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 glass-nav border-t border-slate-200 dark:border-slate-800/80 px-2 py-2 flex items-center justify-around shadow-2xl">
      <NavLink
        to="/"
        className={({ isActive }) =>
          `flex flex-col items-center p-2 rounded-xl transition-all ${
            isActive ? 'text-brand-blue font-bold scale-105' : 'text-slate-500 dark:text-slate-400'
          }`
        }
      >
        <FiHome className="text-xl" />
        <span className="text-[10px] mt-0.5">Home</span>
      </NavLink>

      <NavLink
        to="/search"
        className={({ isActive }) =>
          `flex flex-col items-center p-2 rounded-xl transition-all ${
            isActive ? 'text-brand-blue font-bold scale-105' : 'text-slate-500 dark:text-slate-400'
          }`
        }
      >
        <FiSearch className="text-xl" />
        <span className="text-[10px] mt-0.5">Search</span>
      </NavLink>

      {/* Floating Center Report Button */}
      {user.role === 'CITIZEN' && (
        <button
          onClick={onCreatePostClick}
          className="w-12 h-12 rounded-full bg-blue-600 active:scale-95 text-white flex items-center justify-center shadow-lg shadow-blue-500/40 -mt-5 border-2 border-white dark:border-slate-900 transition-all"
          title="Report Issue"
        >
          <FiPlus className="text-2xl" />
        </button>
      )}

      <NavLink
        to="/trending"
        className={({ isActive }) =>
          `flex flex-col items-center p-2 rounded-xl transition-all ${
            isActive ? 'text-brand-blue font-bold scale-105' : 'text-slate-500 dark:text-slate-400'
          }`
        }
      >
        <FiTrendingUp className="text-xl" />
        <span className="text-[10px] mt-0.5">Trending</span>
      </NavLink>

      <NavLink
        to={`/profile/${user.username}`}
        className={({ isActive }) =>
          `flex flex-col items-center p-2 rounded-xl transition-all ${
            isActive ? 'text-brand-blue font-bold scale-105' : 'text-slate-500 dark:text-slate-400'
          }`
        }
      >
        <FiUser className="text-xl" />
        <span className="text-[10px] mt-0.5">Profile</span>
      </NavLink>
    </nav>
  );
};
