// src/pages/StartWorkoutPage.jsx
import React, { useEffect, useState } from 'react';
import api from '../utils/api';
import { PageHeader, Empty, Spinner, ErrorBanner } from '../components/ui';
import { Play, Clock, Flame, Zap, CheckCircle } from 'lucide-react';

export default function StartWorkoutPage() {
  const [workouts, setWorkouts] = useState([]);
  const [logs,     setLogs]     = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [logging,  setLogging]  = useState(null); // workoutId being logged
  const [success,  setSuccess]  = useState('');
  const [error,    setError]    = useState('');
  const [form,     setForm]     = useState({ duration_min:'', calories_burned:'', notes:'' });

  useEffect(() => {
    Promise.all([api.get('/workouts'), api.get('/workouts/logs?limit=5')])
      .then(([wRes, lRes]) => { setWorkouts(wRes.data); setLogs(lRes.data); })
      .catch(e => setError(e.response?.data?.message || 'Failed to load'))
      .finally(() => setLoading(false));
  }, []);

  const startLog = (w) => { setLogging(w); setForm({ duration_min: w.duration_min || '', calories_burned:'', notes:'' }); };

  const submitLog = async (e) => {
    e.preventDefault();
    try {
      await api.post('/workouts/logs', {
        workout_id: logging.id,
        name: logging.name,
        duration_min: Number(form.duration_min),
        calories_burned: Number(form.calories_burned),
        notes: form.notes,
      });
      setLogging(null);
      setSuccess(`✅ "${logging.name}" logged! XP awarded.`);
      const [lRes] = await Promise.all([api.get('/workouts/logs?limit=5')]);
      setLogs(lRes.data);
      setTimeout(() => setSuccess(''), 4000);
    } catch (e) { setError(e.response?.data?.message || 'Failed to log workout'); }
  };

  if (loading) return <div className="flex justify-center py-20"><Spinner /></div>;

  return (
    <div className="max-w-3xl mx-auto">
      <PageHeader title="Start Workout" subtitle="Select a template and log your session" />

      {error   && <ErrorBanner message={error} onRetry={() => setError('')} />}
      {success && <div className="mb-4 bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm rounded-xl px-4 py-3">{success}</div>}

      {/* Log form */}
      {logging && (
        <div className="card mb-6 border-brand-500 border-2">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-semibold text-ink">Logging: {logging.name}</h3>
              <p className="text-xs text-ink-muted capitalize">{logging.category}</p>
            </div>
            <button className="btn-ghost text-sm" onClick={() => setLogging(null)}>Cancel</button>
          </div>
          <form onSubmit={submitLog} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">Duration (min) *</label>
                <input className="input" type="number" required value={form.duration_min}
                  onChange={e => setForm({...form, duration_min:e.target.value})} />
              </div>
              <div>
                <label className="label">Calories Burned</label>
                <input className="input" type="number" value={form.calories_burned}
                  onChange={e => setForm({...form, calories_burned:e.target.value})} />
              </div>
            </div>
            <div>
              <label className="label">Notes</label>
              <textarea className="input" rows={2} value={form.notes}
                onChange={e => setForm({...form, notes:e.target.value})}
                placeholder="How did it go?" />
            </div>
            <div className="flex gap-3 justify-end">
              <button type="button" className="btn-ghost" onClick={() => setLogging(null)}>Cancel</button>
              <button type="submit" className="btn-primary"><CheckCircle size={16}/> Log Workout</button>
            </div>
          </form>
        </div>
      )}

      {/* Workout templates */}
      <h2 className="text-base font-semibold text-ink mb-3">Your Workouts</h2>
      {workouts.length === 0 ? (
        <Empty icon="🏋️" title="No workouts created" subtitle="Go to Workout Plan to create one first" />
      ) : (
        <div className="space-y-3 mb-8">
          {workouts.map(w => (
            <div key={w.id} className="card flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2 mb-0.5">
                  <h3 className="font-semibold text-ink">{w.name}</h3>
                  <span className="badge badge-brand capitalize">{w.category}</span>
                </div>
                <div className="flex gap-3 text-xs text-ink-muted">
                  {w.duration_min && <span className="flex items-center gap-1"><Clock size={11}/>{w.duration_min} min</span>}
                  <span className="flex items-center gap-1"><Zap size={11}/>{w.xp_reward} XP</span>
                  <span>{w.exercise_count} exercises</span>
                </div>
              </div>
              <button className="btn-primary text-sm" onClick={() => startLog(w)}>
                <Play size={15}/> Start
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Recent logs */}
      {logs.length > 0 && (
        <div>
          <h2 className="text-base font-semibold text-ink mb-3">Recent Sessions</h2>
          <div className="space-y-2">
            {logs.map(l => (
              <div key={l.id} className="card flex items-center justify-between py-3">
                <div>
                  <p className="text-sm font-medium text-ink">{l.name || 'Quick Workout'}</p>
                  <p className="text-xs text-ink-muted">
                    {new Date(l.completed_at).toLocaleDateString('en-IN', { weekday:'short', month:'short', day:'numeric' })}
                  </p>
                </div>
                <div className="flex gap-4 text-xs text-right">
                  {l.duration_min && (
                    <div>
                      <p className="font-semibold text-ink">{l.duration_min} min</p>
                      <p className="text-ink-subtle">Duration</p>
                    </div>
                  )}
                  {l.calories_burned && (
                    <div>
                      <p className="font-semibold text-ink">{l.calories_burned}</p>
                      <p className="text-ink-subtle">Calories</p>
                    </div>
                  )}
                  <div>
                    <p className="font-semibold text-xp">+{l.xp_earned}</p>
                    <p className="text-ink-subtle">XP</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
