// src/App.jsx
import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';

// Pages
import LoginPage         from './pages/LoginPage';
import DashboardPage     from './pages/DashboardPage';
import WorkoutPlanPage   from './pages/WorkoutPlanPage';
import StartWorkoutPage  from './pages/StartWorkoutPage';
import DietPlannerPage   from './pages/DietPlannerPage';
import RecipesPage       from './pages/RecipesPage';
import GroceryListPage   from './pages/GroceryListPage';
import AnalyticsPage     from './pages/AnalyticsPage';
import GamificationPage  from './pages/GamificationPage';
import SocialPage        from './pages/SocialPage';
import ProfilePage       from './pages/ProfilePage';

// Layout
import AppLayout from './components/layout/AppLayout';

/** Guard: redirect unauthenticated users to /login */
const PrivateRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-surface-muted">
      <div className="flex flex-col items-center gap-3">
        <div className="w-10 h-10 border-4 border-brand-600 border-t-transparent rounded-full animate-spin" />
        <span className="text-sm text-ink-muted">Loading FitQuest…</span>
      </div>
    </div>
  );
  return user ? children : <Navigate to="/login" replace />;
};

/** Guard: redirect authenticated users away from login */
const PublicRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return null;
  return !user ? children : <Navigate to="/dashboard" replace />;
};

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />

          {/* Public */}
          <Route path="/login" element={
            <PublicRoute><LoginPage /></PublicRoute>
          } />

          {/* Private – all wrapped in sidebar layout */}
          <Route path="/" element={
            <PrivateRoute><AppLayout /></PrivateRoute>
          }>
            <Route path="dashboard"   element={<DashboardPage />} />
            <Route path="workouts"    element={<WorkoutPlanPage />} />
            <Route path="start"       element={<StartWorkoutPage />} />
            <Route path="diet"        element={<DietPlannerPage />} />
            <Route path="recipes"     element={<RecipesPage />} />
            <Route path="grocery"     element={<GroceryListPage />} />
            <Route path="analytics"   element={<AnalyticsPage />} />
            <Route path="gamification"element={<GamificationPage />} />
            <Route path="social"      element={<SocialPage />} />
            <Route path="profile"     element={<ProfilePage />} />
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
