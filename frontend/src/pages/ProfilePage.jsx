// src/pages/ProfilePage.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import { PageHeader, Spinner, ErrorBanner } from '../components/ui';
import { LogOut, Save } from 'lucide-react';

const GOALS = [
  { value: 'lose_weight',    label: 'Lose Weight' },
  { value: 'build_muscle',   label: 'Build Muscle' },
  { value: 'general_fitness',label: 'General Fitness' },
];

export default function ProfilePage() {
  const { user, logout, refreshUser } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    username: '', weight_kg: '', height_cm: '', goal: 'general_fitness',
  });
  const [loading, setLoading] = useState(true);
  const [saving,  setSaving]  = useState(false);
  const [success, setSuccess] = useState('');
  const [error,   setError]   = useState('');

  useEffect(() => {
    api.get('/users/profile')
      .then(res => {
        const u = res.data;
        setForm({
          username:  u.username  || '',
          weight_kg: u.weight_kg || '',
          height_cm: u.height_cm || '',
          goal:      u.goal      || 'general_fitness',
        });
      })
      .catch(() => setError('Failed to load profile'))
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await api.put('/users/profile', {
        ...form,
        weight_kg: form.weight_kg ? Number(form.weight_kg) : null,
        height_cm: form.height_cm ? Number(form.height_cm) : null,
      });
      await refreshUser();
      setSuccess('Profile updated successfully!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (e) { setError(e.response?.data?.message || 'Failed to update profile'); }
    finally { setSaving(false); }
  };

  const handleLogout = () => { logout(); navigate('/login'); };

  if (loading) return <div className="flex justify-center py-20"><Spinner /></div>;

  const bmi = (form.weight_kg && form.height_cm)
    ? (form.weight_kg / ((form.height_cm / 100) ** 2)).toFixed(1)
    : null;

  return (
    <div className="max-w-2xl mx-auto">
      <PageHeader title="Profile & Settings" subtitle="Manage your account information" />

      {/* Account overview */}
      <div className="card mb-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-brand-600 flex items-center justify-center text-white text-2xl font-bold font-display">
            {user?.username?.[0]?.toUpperCase()}
          </div>
          <div>
            <p className="font-bold text-lg text-ink">{user?.username}</p>
            <p className="text-sm text-ink-muted">{user?.email}</p>
            <div className="flex gap-2 mt-1">
              <span className="badge badge-brand">Level {user?.level}</span>
              <span className="badge badge-xp">{user?.total_xp?.toLocaleString()} XP</span>
              <span className="badge badge-streak">🔥 {user?.streak}d streak</span>
            </div>
          </div>
        </div>
      </div>

      {/* Edit form */}
      <form onSubmit={handleSave} className="card space-y-5">
        <h3 className="font-semibold text-ink">Edit Profile</h3>

        {error   && <ErrorBanner message={error} />}
        {success && (
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm rounded-xl px-4 py-3">
            ✅ {success}
          </div>
        )}

        <div>
          <label className="label">Username</label>
          <input className="input" value={form.username} onChange={e => setForm({...form, username: e.target.value})} />
        </div>

        <div>
          <label className="label">Fitness Goal</label>
          <select className="input" value={form.goal} onChange={e => setForm({...form, goal: e.target.value})}>
            {GOALS.map(g => <option key={g.value} value={g.value}>{g.label}</option>)}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label">Weight (kg)</label>
            <input className="input" type="number" step="0.1" value={form.weight_kg}
              onChange={e => setForm({...form, weight_kg: e.target.value})} placeholder="e.g. 75.5" />
          </div>
          <div>
            <label className="label">Height (cm)</label>
            <input className="input" type="number" value={form.height_cm}
              onChange={e => setForm({...form, height_cm: e.target.value})} placeholder="e.g. 178" />
          </div>
        </div>

        {bmi && (
          <div className="bg-surface-subtle rounded-xl p-4">
            <p className="text-sm font-semibold text-ink">BMI: <span className="text-brand-600">{bmi}</span></p>
            <p className="text-xs text-ink-muted mt-0.5">
              {bmi < 18.5 ? 'Underweight' : bmi < 25 ? 'Normal weight' : bmi < 30 ? 'Overweight' : 'Obese'}
            </p>
          </div>
        )}

        <div className="flex justify-end">
          <button type="submit" className="btn-primary" disabled={saving}>
            <Save size={16}/> {saving ? 'Saving…' : 'Save Changes'}
          </button>
        </div>
      </form>

      {/* Account stats */}
      <div className="card mt-6">
        <h3 className="font-semibold text-ink mb-4">Account Stats</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label:'Level',      val: user?.level },
            { label:'Total XP',   val: user?.total_xp?.toLocaleString() },
            { label:'Streak',     val: `${user?.streak}d` },
            { label:'Member Since',val: user?.created_at ? new Date(user.created_at).getFullYear() : '—' },
          ].map(({ label, val }) => (
            <div key={label} className="bg-surface-muted rounded-xl p-3 text-center">
              <p className="text-lg font-bold text-ink font-display">{val}</p>
              <p className="text-xs text-ink-muted">{label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Danger zone */}
      <div className="card mt-6 border-red-100">
        <h3 className="font-semibold text-ink mb-3">Account</h3>
        <button
          onClick={handleLogout}
          className="btn-danger w-full sm:w-auto"
        >
          <LogOut size={16}/> Sign Out
        </button>
      </div>
    </div>
  );
}
