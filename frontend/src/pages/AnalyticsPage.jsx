// src/pages/AnalyticsPage.jsx
import React, { useEffect, useState, useCallback } from 'react';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import api from '../utils/api';
import { PageHeader, Spinner, ErrorBanner } from '../components/ui';

const COLORS = ['#2563eb','#8b5cf6','#10b981','#f59e0b','#ef4444'];

const formatDate = (d) => {
  if (!d) return '';
  const date = new Date(d);
  return date.toLocaleDateString('en-IN', { month:'short', day:'numeric' });
};

export default function AnalyticsPage() {
  const [workoutHistory,    setWorkoutHistory]    = useState([]);
  const [calorieHistory,    setCalorieHistory]    = useState([]);
  const [xpHistory,         setXpHistory]         = useState([]);
  const [workoutCategories, setWorkoutCategories] = useState([]);
  const [loading,           setLoading]           = useState(true);
  const [error,             setError]             = useState('');

  const fetchAll = useCallback(async () => {
    try {
      const [wh, ch, xh, wc] = await Promise.all([
        api.get('/analytics/workout-history'),
        api.get('/analytics/calorie-history'),
        api.get('/analytics/xp-history'),
        api.get('/analytics/workout-categories'),
      ]);
      setWorkoutHistory(wh.data.map(d => ({ ...d, date: formatDate(d.date) })));
      setCalorieHistory(ch.data.map(d => ({ ...d, date: formatDate(d.date) })));
      setXpHistory(xh.data.map(d => ({ ...d, date: formatDate(d.date) })));
      setWorkoutCategories(wc.data.map(d => ({ name: d.category || 'other', value: parseInt(d.count) })));
    } catch (e) { setError('Failed to load analytics'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  if (loading) return <div className="flex justify-center py-20"><Spinner /></div>;
  if (error)   return <ErrorBanner message={error} onRetry={fetchAll} />;

  return (
    <div className="max-w-4xl mx-auto">
      <PageHeader title="Progress & Analytics" subtitle="Visualise your fitness journey" />

      <div className="space-y-6">
        {/* Workout frequency */}
        <div className="card">
          <h3 className="font-semibold text-ink mb-4">Workout Frequency (30 days)</h3>
          {workoutHistory.length === 0 ? (
            <p className="text-sm text-ink-muted text-center py-8">No workout data yet. Start logging workouts!</p>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={workoutHistory} margin={{ top:5, right:10, left:-20, bottom:5 }}>
                <XAxis dataKey="date" tick={{ fontSize:11, fill:'#94a3b8' }} />
                <YAxis tick={{ fontSize:11, fill:'#94a3b8' }} allowDecimals={false} />
                <Tooltip
                  contentStyle={{ borderRadius:8, border:'1px solid #e2e8f0', fontSize:12 }}
                  labelStyle={{ fontWeight:600 }}
                />
                <Bar dataKey="count" fill="#2563eb" radius={[4,4,0,0]} name="Workouts" />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Calorie trend */}
        <div className="card">
          <h3 className="font-semibold text-ink mb-4">Calorie Intake (7 days)</h3>
          {calorieHistory.length === 0 ? (
            <p className="text-sm text-ink-muted text-center py-8">No meal data yet. Start logging meals!</p>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={calorieHistory} margin={{ top:5, right:10, left:-20, bottom:5 }}>
                <defs>
                  <linearGradient id="calGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#10b981" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="date" tick={{ fontSize:11, fill:'#94a3b8' }} />
                <YAxis tick={{ fontSize:11, fill:'#94a3b8' }} />
                <Tooltip contentStyle={{ borderRadius:8, border:'1px solid #e2e8f0', fontSize:12 }} />
                <Area type="monotone" dataKey="calories" stroke="#10b981" fill="url(#calGrad)"
                  strokeWidth={2} name="Calories" />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* XP earned */}
          <div className="card">
            <h3 className="font-semibold text-ink mb-4">XP Earned (30 days)</h3>
            {xpHistory.length === 0 ? (
              <p className="text-sm text-ink-muted text-center py-8">Complete workouts to earn XP!</p>
            ) : (
              <ResponsiveContainer width="100%" height={180}>
                <AreaChart data={xpHistory} margin={{ top:5, right:10, left:-20, bottom:5 }}>
                  <defs>
                    <linearGradient id="xpGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%"  stopColor="#8b5cf6" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="date" tick={{ fontSize:10, fill:'#94a3b8' }} />
                  <YAxis tick={{ fontSize:10, fill:'#94a3b8' }} />
                  <Tooltip contentStyle={{ borderRadius:8, border:'1px solid #e2e8f0', fontSize:12 }} />
                  <Area type="monotone" dataKey="xp" stroke="#8b5cf6" fill="url(#xpGrad)"
                    strokeWidth={2} name="XP" />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>

          {/* Workout categories pie */}
          <div className="card">
            <h3 className="font-semibold text-ink mb-4">Workout Categories</h3>
            {workoutCategories.length === 0 ? (
              <p className="text-sm text-ink-muted text-center py-8">Log workouts to see breakdown!</p>
            ) : (
              <ResponsiveContainer width="100%" height={180}>
                <PieChart>
                  <Pie
                    data={workoutCategories}
                    cx="50%" cy="50%"
                    innerRadius={45} outerRadius={75}
                    dataKey="value"
                    label={({ name, percent }) => `${name} ${Math.round(percent*100)}%`}
                    labelLine={false}
                  >
                    {workoutCategories.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius:8, border:'1px solid #e2e8f0', fontSize:12 }} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Macro breakdown */}
        {calorieHistory.length > 0 && (
          <div className="card">
            <h3 className="font-semibold text-ink mb-4">Macro Breakdown (7 days)</h3>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={calorieHistory} margin={{ top:5, right:10, left:-20, bottom:5 }}>
                <XAxis dataKey="date" tick={{ fontSize:11, fill:'#94a3b8' }} />
                <YAxis tick={{ fontSize:11, fill:'#94a3b8' }} />
                <Tooltip contentStyle={{ borderRadius:8, border:'1px solid #e2e8f0', fontSize:12 }} />
                <Legend wrapperStyle={{ fontSize:12 }} />
                <Bar dataKey="protein" fill="#3b82f6" radius={[3,3,0,0]} name="Protein (g)" stackId="a" />
                <Bar dataKey="carbs"   fill="#f59e0b" radius={[3,3,0,0]} name="Carbs (g)"   stackId="a" />
                <Bar dataKey="fat"     fill="#ef4444" radius={[3,3,0,0]} name="Fat (g)"     stackId="a" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
}
