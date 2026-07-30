import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import Sidebar from './components/Sidebar';
import RightSidebar from './components/RightSidebar';
import { MobileTopHeader, MobileBottomNav } from './components/MobileNav';
import CreatePostModal from './components/CreatePostModal';
import Home from './pages/Home';
import Login from './pages/Login';
import Signup from './pages/Signup';
import PostDetails from './pages/PostDetails';
import Profile from './pages/Profile';
import Search from './pages/Search';
import Notifications from './pages/Notifications';
import TrendingPage from './pages/TrendingPage';
import SavedPosts from './pages/SavedPosts';
import Admin from './pages/Admin';

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  return children;
};

const AdminRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== 'ADMIN') return <Navigate to="/" replace />;
  return children;
};

const MainLayout = ({ children, onCreatePostClick }) => {
  const { isDark } = useTheme();
  return (
    <div className={`min-h-screen ${isDark ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'}`}>
      {/* Mobile Sticky Header */}
      <MobileTopHeader onCreatePostClick={onCreatePostClick} />

      <div className="max-w-7xl mx-auto flex min-h-screen">
        {/* Left Side Navigation Sidebar (Desktop Fixed) */}
        <Sidebar onCreatePostClick={onCreatePostClick} />

        {/* Central Scroll Feed Column */}
        <main className="flex-1 min-h-screen md:ml-64 lg:mr-80 border-r border-slate-200/50 dark:border-slate-800/60 min-w-0 px-4 md:px-8 pb-24 md:pb-8 pt-4 md:pt-0">
          {children}
        </main>

        {/* Right Side Widgets Sidebar (Desktop Fixed & Independent Scroll) */}
        <RightSidebar />
      </div>

      {/* Mobile Fixed Bottom Navigation */}
      <MobileBottomNav onCreatePostClick={onCreatePostClick} />
    </div>
  );
};

const AppContent = () => {
  const [isReportOpen, setIsReportOpen] = useState(false);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const triggerFeedRefresh = () => {
    setRefreshTrigger((prev) => prev + 1);
    // Reload feed by reloading window or route trigger
    window.location.reload();
  };

  return (
    <BrowserRouter>
      <Routes>
        {/* Auth routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />

        {/* Core Layout Routes */}
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <MainLayout onCreatePostClick={() => setIsReportOpen(true)}>
                <Home key={refreshTrigger} />
              </MainLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/post/:id"
          element={
            <ProtectedRoute>
              <MainLayout onCreatePostClick={() => setIsReportOpen(true)}>
                <PostDetails />
              </MainLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile/:username"
          element={
            <ProtectedRoute>
              <MainLayout onCreatePostClick={() => setIsReportOpen(true)}>
                <Profile />
              </MainLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/search"
          element={
            <ProtectedRoute>
              <MainLayout onCreatePostClick={() => setIsReportOpen(true)}>
                <Search />
              </MainLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/trending"
          element={
            <ProtectedRoute>
              <MainLayout onCreatePostClick={() => setIsReportOpen(true)}>
                <TrendingPage />
              </MainLayout>
            </ProtectedRoute>
          }
        />
        
        {/* Protected routes */}
        <Route
          path="/notifications"
          element={
            <ProtectedRoute>
              <MainLayout onCreatePostClick={() => setIsReportOpen(true)}>
                <Notifications />
              </MainLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/saved"
          element={
            <ProtectedRoute>
              <MainLayout onCreatePostClick={() => setIsReportOpen(true)}>
                <SavedPosts />
              </MainLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin"
          element={
            <AdminRoute>
              <MainLayout onCreatePostClick={() => setIsReportOpen(true)}>
                <Admin />
              </MainLayout>
            </AdminRoute>
          }
        />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      {/* Floating Create Complaint modal */}
      <CreatePostModal
        isOpen={isReportOpen}
        onClose={() => setIsReportOpen(false)}
        onSubmitSuccess={triggerFeedRefresh}
      />
    </BrowserRouter>
  );
};

const App = () => {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </ThemeProvider>
  );
};

export default App;
