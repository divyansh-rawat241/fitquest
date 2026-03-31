// src/pages/DashboardPage.jsx
import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import { Skeleton, ErrorBanner } from '../components/ui';
import { Flame, Dumbbell, Zap, Calendar, ChevronRight } from 'lucide-react';

/* ─── Helpers ─────────────────────────────────────────────────────────────── */
const calcLevel = (totalXP) => {
  const XP_PER_LEVEL = 200;
  let level = 1, required = 0;
  while (required + level * XP_PER_LEVEL <= totalXP) {
    required += level * XP_PER_LEVEL;
    level++;
  }
  return { level, xpIntoLevel: totalXP - required, xpForNextLevel: level * XP_PER_LEVEL };
};

/* ─── Sub-components ──────────────────────────────────────────────────────── */
const StatBox = ({ value, label, icon: Icon, iconColor }) => (
  <div className="card flex flex-col gap-1">
    <div className="flex items-center justify-between">
      <span className="text-2xl font-bold text-ink font-display">{value}</span>
      {Icon && <Icon size={20} className={iconColor || 'text-ink-subtle'} strokeWidth={1.75} />}
    </div>
    <span className="text-sm text-ink-muted">{label}</span>
  </div>
);

/* ─── Main ────────────────────────────────────────────────────────────────── */
export default function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [stats,   setStats]   = useState(null);
  const [note,    setNote]    = useState('');
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState('');

  const fetchDashboard = useCallback(async () => {
    try {
      setError('');
      const [statsRes, noteRes] = await Promise.all([
        api.get('/analytics/dashboard'),
        api.get('/users/note'),
      ]);
      setStats(statsRes.data);
      setNote(noteRes.data.content || '');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchDashboard(); }, [fetchDashboard]);

  // Auto-save note with debounce
  useEffect(() => {
    if (!stats) return;
    const t = setTimeout(() => {
      api.put('/users/note', { content: note }).catch(() => {});
    }, 800);
    return () => clearTimeout(t);
  }, [note]);

  if (loading) return <DashboardSkeleton />;
  if (error)   return <ErrorBanner message={error} onRetry={fetchDashboard} />;

  const { user: dbUser, calories_today, workouts_this_week, weekly_goal, today_workout } = stats;
  const { level, xpIntoLevel, xpForNextLevel } = calcLevel(dbUser.total_xp);
  const xpPct = Math.min((xpIntoLevel / xpForNextLevel) * 100, 100);
  const weeklyPct = Math.min((workouts_this_week / weekly_goal) * 100, 100);

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex gap-6">
        {/* ── Left main area ────────────────────────────────────────────── */}
        <div className="flex-1 min-w-0 space-y-5">

          {/* Welcome header */}
          <div>
            <h1 className="text-2xl font-bold text-ink font-display">
              Welcome back, {user?.username || 'User'}!
            </h1>
            <p className="text-sm text-ink-muted mt-0.5">
              Let's crush your goals today. You're level {level}!
            </p>
          </div>

          {/* XP / Level bar */}
          <div className="card">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-semibold text-ink">
                Level <span className="text-brand-600 font-bold">{level}</span>
                <span className="text-ink-muted font-normal"> · {xpIntoLevel} / {xpForNextLevel} XP</span>
              </span>
              <span className="badge badge-xp">{dbUser.total_xp} Total XP</span>
            </div>
            <div className="xp-bar">
              <div className="xp-bar-fill" style={{ width: `${xpPct}%` }} />
            </div>
          </div>

          {/* Stat boxes */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatBox
              value={`${dbUser.streak} days`}
              label="Current Streak"
              icon={Flame}
              iconColor="text-streak"
            />
            <StatBox
              value={`${workouts_this_week}/${weekly_goal}`}
              label="Workouts This Week"
              icon={Dumbbell}
              iconColor="text-brand-600"
            />
            <StatBox
              value={calories_today.toLocaleString()}
              label="Calories Today"
              icon={Zap}
              iconColor="text-success"
            />
            <StatBox
              value={dbUser.total_xp.toLocaleString()}
              label="Total XP"
              icon={Calendar}
              iconColor="text-xp"
            />
          </div>

          {/* Today's Workout + Weekly Challenge */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Today's workout */}
            <div className="card">
              <h3 className="font-semibold text-ink mb-1">Today's Workout</h3>
              {today_workout ? (
                <div>
                  <p className="text-ink-muted text-sm mb-3">{today_workout.name}</p>
                  <div className="flex gap-2 text-xs text-ink-subtle mb-3">
                    <span>{today_workout.duration_min} min</span>
                    <span>·</span>
                    <span>{today_workout.calories_burned} cal</span>
                    <span>·</span>
                    <span>+{today_workout.xp_earned} XP</span>
                  </div>
                  <button onClick={() => navigate('/start')} className="btn-primary text-sm">
                    Start Another
                  </button>
                </div>
              ) : (
                <div>
                  <p className="text-ink-muted text-sm mb-3">No workout scheduled for today</p>
                  <button onClick={() => navigate('/start')} className="btn-primary text-sm">
                    Plan Workout
                  </button>
                </div>
              )}
            </div>

            {/* Weekly Warrior challenge */}
            <div className="card">
              <h3 className="font-semibold text-ink mb-0.5">Weekly Warrior</h3>
              <p className="text-sm text-ink-muted mb-3">
                Complete {weekly_goal} workouts this week
              </p>
              <div className="xp-bar mb-2">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-brand-600 to-xp transition-all duration-700"
                  style={{ width: `${weeklyPct}%` }}
                />
              </div>
              <p className="text-xs text-ink-muted">
                {workouts_this_week} / {weekly_goal} completed ({Math.round(weeklyPct)}%)
              </p>
            </div>
          </div>

          {/* Quick links */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {[
              { label: 'Log a Meal',    to: '/diet',        emoji: '🥗' },
              { label: 'View Progress', to: '/analytics',   emoji: '📈' },
              { label: 'Achievements',  to: '/gamification',emoji: '🏆' },
            ].map(({ label, to, emoji }) => (
              <button
                key={to}
                onClick={() => navigate(to)}
                className="card flex items-center justify-between hover:border-brand-500 transition-colors group text-left"
              >
                <div className="flex items-center gap-2">
                  <span className="text-lg">{emoji}</span>
                  <span className="text-sm font-medium text-ink">{label}</span>
                </div>
                <ChevronRight size={15} className="text-ink-subtle group-hover:text-brand-600 transition-colors" />
              </button>
            ))}
          </div>
        </div>

        {/* ── Right panel ───────────────────────────────────────────────── */}
        <div className="hidden lg:flex flex-col w-56 gap-4 flex-shrink-0">
          {/* Streak notice */}
          <div className="card bg-blue-50 border-blue-100">
            <p className="text-sm font-semibold text-blue-800 mb-1">Stay Consistent</p>
            <p className="text-xs text-blue-700">
              You're on a {dbUser.streak}-day streak. Keep it up!
            </p>
          </div>

          {/* Quick Stats */}
          <div className="card">
            <p className="text-sm font-semibold text-ink mb-2">Quick Stats</p>
            <div className="space-y-1 text-xs text-ink-muted">
              <div className="flex justify-between">
                <span>Level</span>
                <span className="font-semibold text-ink">{level}</span>
              </div>
              <div className="flex justify-between">
                <span>Total XP</span>
                <span className="font-semibold text-ink">{dbUser.total_xp.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span>Streak</span>
                <span className="font-semibold text-ink">{dbUser.streak} days</span>
              </div>
              <div className="flex justify-between">
                <span>Calories Today</span>
                <span className="font-semibold text-ink">{calories_today}</span>
              </div>
            </div>
          </div>

          {/* Quick Notes */}
          <div className="card flex-1 flex flex-col">
            <p className="text-sm font-semibold text-ink mb-2">Quick Notes</p>
            <textarea
              value={note}
              onChange={e => setNote(e.target.value)}
              placeholder="Jot down your thoughts…"
              className="flex-1 text-xs text-ink-muted resize-none outline-none min-h-[80px]
                         placeholder-ink-subtle bg-transparent"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="max-w-6xl mx-auto space-y-5">
      <Skeleton className="h-8 w-64" />
      <Skeleton className="h-12 w-full" />
      <div className="grid grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-24" />)}
      </div>
      <div className="grid grid-cols-2 gap-4">
        <Skeleton className="h-36" />
        <Skeleton className="h-36" />
      </div>
    </div>
  );
}
