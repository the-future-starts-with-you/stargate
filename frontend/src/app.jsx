// src/App.jsx
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from '@contexts/AuthContext';

// Components
import Layout from '@components/Layout/Layout';
import LoadingSpinner from '@components/UI/LoadingSpinner';

// Pages
import HomePage from '@pages/HomePage';
import LoginPage from '@pages/LoginPage';
import DashboardPage from '@pages/DashboardPage';
import ProfilePage from '@pages/ProfilePage';
import CompatibilityPage from '@pages/CompatibilityPage';
import AIAstrologerPage from '@pages/AIAstrologerPage';
import OnboardingPage from '@pages/OnboardingPage';

// Protected Route component
const ProtectedRoute = ({ children }) => {
  const { user, userProfile, loading } = useAuth();

  if (loading) {
    return <LoadingSpinner />;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Check if user needs onboarding
  if (userProfile && !userProfile.hasCompletedOnboarding) {
    return <Navigate to="/onboarding" replace />;
  }

  return children;
};

// Public Route component (only for non-authenticated users)
const PublicRoute = ({ children }) => {
  const { user, userProfile, loading } = useAuth();

  if (loading) {
    return <LoadingSpinner />;
  }

  if (user) {
    // If user needs onboarding, redirect there
    if (userProfile && !userProfile.hasCompletedOnboarding) {
      return <Navigate to="/onboarding" replace />;
    }
    // Otherwise redirect to dashboard
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

function AppRoutes() {
  return (
    <Router>
      <Layout>
        <Routes>
          {/* Public routes */}
          <Route 
            path="/" 
            element={
              <PublicRoute>
                <HomePage />
              </PublicRoute>
            } 
          />
          <Route 
            path="/login" 
            element={
              <PublicRoute>
                <LoginPage />
              </PublicRoute>
            } 
          />

          {/* Onboarding route */}
          <Route 
            path="/onboarding" 
            element={
              <OnboardingPage />
            } 
          />

          {/* Protected routes */}
          <Route 
            path="/dashboard" 
            element={
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/profile" 
            element={
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/compatibility" 
            element={
              <ProtectedRoute>
                <CompatibilityPage />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/ai-astrologer" 
            element={
              <ProtectedRoute>
                <AIAstrologerPage />
              </ProtectedRoute>
            } 
          />

          {/* 404 route */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Layout>
    </Router>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
}

export default App;