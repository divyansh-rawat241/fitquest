// src/pages/SocialPage.jsx
import React, { useEffect, useState, useCallback } from 'react';
import api from '../utils/api';
import { PageHeader, Empty, Spinner, ErrorBanner } from '../components/ui';
import { UserPlus, Trophy, Users } from 'lucide-react';

export default function SocialPage() {
  const [friends,     setFriends]     = useState([]);
  const [pending,     setPending]     = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading,     setLoading]     = useState(true);
  const [error,       setError]       = useState('');
  const [targetEmail, setTargetEmail] = useState('');
  const [sending,     setSending]     = useState(false);
  const [tab,         setTab]         = useState('friends'); // friends | leaderboard

  const fetchAll = useCallback(async () => {
    try {
      const [fRes, pRes, lRes] = await Promise.all([
        api.get('/social/friends'),
        api.get('/social/friends/pending'),
        api.get('/users/leaderboard'),
      ]);
      setFriends(fRes.data);
      setPending(pRes.data);
      setLeaderboard(lRes.data);
    } catch (e) { setError('Failed to load social data'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const sendRequest = async (e) => {
    e.preventDefault();
    if (!targetEmail.trim()) return;
    setSending(true);
    try {
      await api.post('/social/friends/request', { target_email: targetEmail });
      setTargetEmail('');
      alert('Friend request sent!');
    } catch (e) { alert(e.response?.data?.message || 'Failed to send request'); }
    finally { setSending(false); }
  };

  const acceptFriend = async (id) => {
    await api.patch(`/social/friends/${id}/accept`);
    fetchAll();
  };

  const removeFriend = async (id) => {
    if (!confirm('Remove this friend?')) return;
    await api.delete(`/social/friends/${id}`);
    setFriends(f => f.filter(x => x.id !== id));
  };

  const getMedalColor = (i) => ['text-yellow-500', 'text-slate-400', 'text-amber-700'][i] || 'text-ink-subtle';
  const getMedalEmoji = (i) => ['🥇','🥈','🥉'][i] || `#${i+1}`;

  return (
    <div className="max-w-3xl mx-auto">
      <PageHeader title="Social" subtitle="Connect with friends and see the leaderboard" />

      {error && <ErrorBanner message={error} onRetry={fetchAll} />}

      {/* Add friend */}
      <div className="card mb-6">
        <p className="text-sm font-semibold text-ink mb-3 flex items-center gap-2">
          <UserPlus size={15}/> Add Friend
        </p>
        <form onSubmit={sendRequest} className="flex gap-2">
          <input
            className="input flex-1"
            type="email"
            placeholder="Friend's email address"
            value={targetEmail}
            onChange={e => setTargetEmail(e.target.value)}
          />
          <button type="submit" className="btn-primary" disabled={sending}>
            {sending ? 'Sending…' : 'Send Request'}
          </button>
        </form>
      </div>

      {/* Pending requests */}
      {pending.length > 0 && (
        <div className="card mb-6 border-brand-200 bg-blue-50">
          <p className="text-sm font-semibold text-ink mb-3">Pending Requests ({pending.length})</p>
          <div className="space-y-2">
            {pending.map(p => (
              <div key={p.id} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-brand-600 flex items-center justify-center text-white text-xs font-bold">
                    {p.username?.[0]?.toUpperCase()}
                  </div>
                  <span className="text-sm font-medium text-ink">{p.username}</span>
                </div>
                <button className="btn-primary text-xs py-1.5 px-3" onClick={() => acceptFriend(p.id)}>
                  Accept
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab switcher */}
      <div className="flex gap-1 mb-5 bg-surface-subtle rounded-xl p-1 w-fit">
        {['friends', 'leaderboard'].map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all capitalize
              ${tab === t ? 'bg-white text-ink shadow-card' : 'text-ink-muted hover:text-ink'}`}
          >
            {t === 'friends' ? <><Users size={14} className="inline mr-1.5"/>Friends</> : <><Trophy size={14} className="inline mr-1.5"/>Leaderboard</>}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><Spinner /></div>
      ) : tab === 'friends' ? (
        friends.length === 0 ? (
          <Empty icon="👥" title="No friends yet" subtitle="Add friends using their email address above" />
        ) : (
          <div className="space-y-3">
            {friends.map((f, i) => (
              <div key={f.id} className="card flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-brand-600 flex items-center justify-center text-white font-bold">
                    {f.username?.[0]?.toUpperCase()}
                  </div>
                  <div>
                    <p className="font-semibold text-ink">{f.username}</p>
                    <p className="text-xs text-ink-muted">Level {f.level} · {f.total_xp.toLocaleString()} XP · {f.streak}d streak</p>
                  </div>
                </div>
                <button className="btn-ghost text-sm text-danger" onClick={() => removeFriend(f.id)}>Remove</button>
              </div>
            ))}
          </div>
        )
      ) : (
        <div className="card divide-y divide-surface-border p-0 overflow-hidden">
          {leaderboard.map((u, i) => (
            <div key={u.id} className={`flex items-center justify-between px-4 py-3
              ${i < 3 ? 'bg-amber-50' : ''}`}
            >
              <div className="flex items-center gap-3">
                <span className="text-xl w-8 text-center">{getMedalEmoji(i)}</span>
                <div className="w-9 h-9 rounded-full bg-brand-600 flex items-center justify-center text-white text-sm font-bold">
                  {u.username?.[0]?.toUpperCase()}
                </div>
                <div>
                  <p className="font-semibold text-ink text-sm">{u.username}</p>
                  <p className="text-xs text-ink-muted">Level {u.level} · {u.streak}d streak</p>
                </div>
              </div>
              <span className="font-bold text-xp text-sm">{u.total_xp.toLocaleString()} XP</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
