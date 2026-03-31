// src/pages/GamificationPage.jsx
import React, { useEffect, useState, useCallback } from 'react';
import api from '../utils/api';
import { PageHeader, Spinner, ErrorBanner } from '../components/ui';
import { Trophy, Zap, Star } from 'lucide-react';

const calcLevel = (totalXP) => {
  const XP_PER_LEVEL = 200;
  let level = 1, required = 0;
  while (required + level * XP_PER_LEVEL <= totalXP) {
    required += level * XP_PER_LEVEL;
    level++;
  }
  return { level, xpIntoLevel: totalXP - required, xpForNextLevel: level * XP_PER_LEVEL };
};

export default function GamificationPage() {
  const [stats,   setStats]   = useState(null);
  const [achievements, setAchievements] = useState([]);
  const [xpLogs,  setXpLogs]  = useState([]);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState('');

  const fetchAll = useCallback(async () => {
    try {
      const [sRes, aRes, lRes] = await Promise.all([
        api.get('/gamification/stats'),
        api.get('/gamification/achievements'),
        api.get('/gamification/xp-logs'),
      ]);
      setStats(sRes.data);
      setAchievements(aRes.data);
      setXpLogs(lRes.data);
    } catch (e) { setError('Failed to load gamification data'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  if (loading) return <div className="flex justify-center py-20"><Spinner /></div>;
  if (error)   return <ErrorBanner message={error} onRetry={fetchAll} />;

  const { level, xpIntoLevel, xpForNextLevel } = calcLevel(stats.total_xp);
  const xpPct = Math.min((xpIntoLevel / xpForNextLevel) * 100, 100);
  const earned = achievements.filter(a => a.earned_at);
  const notEarned = achievements.filter(a => !a.earned_at);

  return (
    <div className="max-w-3xl mx-auto">
      <PageHeader title="Gamification" subtitle="Your achievements, XP, and level progression" />

      {/* Level card */}
      <div className="card mb-6 bg-gradient-to-br from-brand-600 to-xp text-white">
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-sm font-medium opacity-80">Current Level</p>
            <p className="text-5xl font-bold font-display">{level}</p>
          </div>
          <div className="text-right">
            <div className="flex items-center gap-1 justify-end mb-1">
              <Star size={16} className="opacity-80" />
              <span className="font-semibold">{stats.total_xp.toLocaleString()} XP</span>
            </div>
            <div className="flex items-center gap-1 justify-end">
              <Zap size={16} className="opacity-80" />
              <span className="text-sm opacity-80">{stats.streak} day streak</span>
            </div>
          </div>
        </div>
        <div>
          <div className="flex justify-between text-xs opacity-80 mb-1">
            <span>{xpIntoLevel} XP into level {level}</span>
            <span>{xpForNextLevel} XP to level {level + 1}</span>
          </div>
          <div className="h-2.5 rounded-full bg-white/20 overflow-hidden">
            <div
              className="h-full rounded-full bg-white transition-all duration-700"
              style={{ width: `${xpPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Earned achievements */}
      {earned.length > 0 && (
        <div className="mb-6">
          <h2 className="text-sm font-semibold text-ink mb-3 flex items-center gap-2">
            <Trophy size={15} className="text-streak" />
            Earned ({earned.length})
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {earned.map(a => (
              <div key={a.id} className="card flex items-center gap-3 border-amber-200 bg-amber-50">
                <span className="text-3xl">{a.icon}</span>
                <div>
                  <p className="font-semibold text-ink text-sm">{a.name}</p>
                  <p className="text-xs text-ink-muted">{a.description}</p>
                  <p className="text-xs text-streak mt-0.5">
                    +{a.xp_reward} XP · {new Date(a.earned_at).toLocaleDateString('en-IN', { month:'short', day:'numeric', year:'numeric' })}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Locked achievements */}
      {notEarned.length > 0 && (
        <div className="mb-6">
          <h2 className="text-sm font-semibold text-ink-muted mb-3">Locked ({notEarned.length})</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {notEarned.map(a => (
              <div key={a.id} className="card flex items-center gap-3 opacity-60">
                <span className="text-3xl grayscale">{a.icon}</span>
                <div>
                  <p className="font-semibold text-ink text-sm">{a.name}</p>
                  <p className="text-xs text-ink-muted">{a.description}</p>
                  <p className="text-xs text-ink-subtle mt-0.5">+{a.xp_reward} XP reward</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent XP log */}
      {xpLogs.length > 0 && (
        <div>
          <h2 className="text-sm font-semibold text-ink mb-3 flex items-center gap-2">
            <Zap size={15} className="text-xp" /> Recent XP Activity
          </h2>
          <div className="card divide-y divide-surface-border p-0 overflow-hidden">
            {xpLogs.map(log => (
              <div key={log.id} className="flex items-center justify-between px-4 py-3">
                <div>
                  <p className="text-sm font-medium text-ink">{log.reason}</p>
                  <p className="text-xs text-ink-muted">
                    {new Date(log.created_at).toLocaleDateString('en-IN', { month:'short', day:'numeric', hour:'2-digit', minute:'2-digit' })}
                  </p>
                </div>
                <span className="font-bold text-xp text-sm">+{log.amount} XP</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
