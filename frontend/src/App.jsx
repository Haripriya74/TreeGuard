import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import Layout from './components/layout/Layout';

// Auth Pages
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';

// Admin Pages
import AdminHome from './pages/admin/AdminHome';
import TreesManagementPage from './pages/admin/TreesManagementPage';
import CaretakersManagementPage from './pages/admin/CaretakersManagementPage';
import TreeDetailPage from './pages/admin/TreeDetailPage';
import FullMapPage from './pages/admin/FullMapPage';
import RecommendationsPage from './pages/admin/RecommendationsPage';
import NotificationsPage from './pages/admin/NotificationsPage';

// Caretaker Pages
import CaretakerHome from './pages/caretaker/CaretakerHome';
import MyAssignedTreesPage from './pages/caretaker/MyAssignedTreesPage';
import HealthAnalysisPage from './pages/caretaker/HealthAnalysisPage';
import GrowthTrackingPage from './pages/caretaker/GrowthTrackingPage';
import MyRecommendationsPage from './pages/caretaker/MyRecommendationsPage';
import LiveGpsPage from './pages/caretaker/LiveGpsPage';

// Public Scannable Tree Profile
import PublicTreePage from './pages/public/PublicTreePage';

// Protected Route Wrapper
const ProtectedRoute = ({ children, requiredRole }) => {
  const { user, token, loading, isAdmin } = useAuth();

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#f0fdf4' }}>
        <div style={{ fontWeight: 700, color: '#15803d', fontSize: '1.1rem' }}>Loading TreeGuard...</div>
      </div>
    );
  }

  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }

  if (requiredRole && user.role !== requiredRole && !isAdmin) {
    return <Navigate to={isAdmin ? '/admin' : '/caretaker'} replace />;
  }

  return <Layout>{children}</Layout>;
};

// Root Path Redirect
const RootRedirect = () => {
  const { user, token, loading } = useAuth();
  if (loading) return null;
  if (!token || !user) return <Navigate to="/login" replace />;
  return <Navigate to={user.role === 'ADMIN' ? '/admin' : '/caretaker'} replace />;
};

function App() {
  return (
    <AuthProvider>
      <NotificationProvider>
        <BrowserRouter>
          <Routes>
            {/* Public Routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/trees/code/:treeCode" element={<PublicTreePage />} />
            <Route path="/trees/:id" element={<PublicTreePage />} />
            <Route path="/" element={<RootRedirect />} />

            {/* Admin Protected Routes */}
            <Route path="/admin" element={
              <ProtectedRoute requiredRole="ADMIN">
                <AdminHome />
              </ProtectedRoute>
            } />
            <Route path="/admin/trees" element={
              <ProtectedRoute requiredRole="ADMIN">
                <TreesManagementPage />
              </ProtectedRoute>
            } />
            <Route path="/admin/trees/:id" element={
              <ProtectedRoute requiredRole="ADMIN">
                <TreeDetailPage />
              </ProtectedRoute>
            } />
            <Route path="/admin/caretakers" element={
              <ProtectedRoute requiredRole="ADMIN">
                <CaretakersManagementPage />
              </ProtectedRoute>
            } />
            <Route path="/admin/map" element={
              <ProtectedRoute requiredRole="ADMIN">
                <FullMapPage />
              </ProtectedRoute>
            } />
            <Route path="/admin/growth" element={
              <ProtectedRoute requiredRole="ADMIN">
                <GrowthTrackingPage />
              </ProtectedRoute>
            } />
            <Route path="/admin/recommendations" element={
              <ProtectedRoute requiredRole="ADMIN">
                <RecommendationsPage />
              </ProtectedRoute>
            } />
            <Route path="/admin/notifications" element={
              <ProtectedRoute requiredRole="ADMIN">
                <NotificationsPage />
              </ProtectedRoute>
            } />

            {/* Caretaker Protected Routes */}
            <Route path="/caretaker" element={
              <ProtectedRoute requiredRole="CARETAKER">
                <CaretakerHome />
              </ProtectedRoute>
            } />
            <Route path="/caretaker/trees" element={
              <ProtectedRoute requiredRole="CARETAKER">
                <MyAssignedTreesPage />
              </ProtectedRoute>
            } />
            <Route path="/caretaker/health" element={
              <ProtectedRoute requiredRole="CARETAKER">
                <HealthAnalysisPage />
              </ProtectedRoute>
            } />
            <Route path="/caretaker/growth" element={
              <ProtectedRoute requiredRole="CARETAKER">
                <GrowthTrackingPage />
              </ProtectedRoute>
            } />
            <Route path="/caretaker/recommendations" element={
              <ProtectedRoute requiredRole="CARETAKER">
                <MyRecommendationsPage />
              </ProtectedRoute>
            } />
            <Route path="/caretaker/notifications" element={
              <ProtectedRoute requiredRole="CARETAKER">
                <NotificationsPage />
              </ProtectedRoute>
            } />
            <Route path="/caretaker/gps" element={
              <ProtectedRoute requiredRole="CARETAKER">
                <LiveGpsPage />
              </ProtectedRoute>
            } />

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </NotificationProvider>
    </AuthProvider>
  );
}

export default App;