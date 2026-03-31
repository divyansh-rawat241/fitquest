// src/pages/LoginPage.jsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Dumbbell, AlertCircle } from 'lucide-react';

export default function LoginPage() {
  const [tab,      setTab]      = useState('login'); // 'login' | 'register'
  const [email,    setEmail]    = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [error,    setError]    = useState('');
  const [loading,  setLoading]  = useState(false);

  const { login, register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (tab === 'login') {
        await login(email, password);
      } else {
        if (!username.trim()) { setError('Username is required'); setLoading(false); return; }
        await register(username, email, password);
      }
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = () => {
    setEmail('rohit@example.com');
    setPassword('password123');
    setTab('login');
  };

  return (
    <div className="login-page">
      <div className="w-full max-w-md px-4">
        {/* Logo area */}
        <div className="flex flex-col items-center mb-8">
          <div className="mb-4 text-[#3b9edb]">
            <Dumbbell size={44} strokeWidth={2} />
          </div>
          <h1 className="text-3xl font-bold text-white font-display tracking-tight">
            FitQuest
          </h1>
          <p className="text-[#888] mt-1 text-sm">Gamified fitness &amp; diet planning</p>
        </div>

        {/* Card */}
        <div
          className="rounded-2xl p-8"
          style={{ backgroundColor: '#242424', border: '1px solid #333' }}
        >
          {/* Tab switcher */}
          <div className="flex rounded-xl mb-6 p-1" style={{ backgroundColor: '#1a1a1a' }}>
            {['login', 'register'].map(t => (
              <button
                key={t}
                onClick={() => { setTab(t); setError(''); }}
                className="flex-1 py-2 rounded-lg text-sm font-semibold transition-all duration-200"
                style={tab === t
                  ? { backgroundColor: '#3b9edb', color: '#fff' }
                  : { backgroundColor: 'transparent', color: '#888' }
                }
              >
                {t.charAt(0).toUpperCase() + t.slice(1)}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {tab === 'register' && (
              <div>
                <label className="block text-sm text-[#aaa] mb-1">Username</label>
                <input
                  type="text"
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                  placeholder="Choose a username"
                  required
                  className="w-full rounded-lg px-3 py-2.5 text-sm text-white placeholder-[#555] outline-none
                             focus:ring-2 focus:ring-[#3b9edb]"
                  style={{ backgroundColor: '#2a2a2a', border: '1px solid #444' }}
                />
              </div>
            )}

            <div>
              <label className="block text-sm text-[#aaa] mb-1">Email</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="rohit@example.com"
                required
                className="w-full rounded-lg px-3 py-2.5 text-sm text-white placeholder-[#555] outline-none
                           focus:ring-2 focus:ring-[#3b9edb]"
                style={{ backgroundColor: '#2a2a2a', border: '1px solid #444' }}
              />
            </div>

            <div>
              <label className="block text-sm text-[#aaa] mb-1">Password</label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••••"
                required
                minLength={6}
                className="w-full rounded-lg px-3 py-2.5 text-sm text-white placeholder-[#555] outline-none
                           focus:ring-2 focus:ring-[#3b9edb]"
                style={{ backgroundColor: '#2a2a2a', border: '1px solid #444' }}
              />
            </div>

            {error && (
              <div className="flex items-center gap-2 text-red-400 text-sm bg-red-900/20 rounded-lg px-3 py-2">
                <AlertCircle size={14} />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-lg font-semibold text-white text-sm
                         transition-all duration-150 disabled:opacity-60"
              style={{ backgroundColor: '#3b9edb' }}
            >
              {loading ? 'Please wait…' : tab === 'login' ? 'Login' : 'Create Account'}
            </button>
          </form>

          {/* Demo credentials */}
          {tab === 'login' && (
            <div className="mt-5 pt-5 text-center" style={{ borderTop: '1px solid #333' }}>
              <p className="text-[#666] text-xs mb-1">Demo credentials:</p>
              <p className="text-[#888] text-xs font-mono">Email: rohit@example.com</p>
              <p className="text-[#888] text-xs font-mono">Password: password123</p>
              <button
                onClick={fillDemo}
                className="mt-3 text-xs text-[#3b9edb] hover:underline"
              >
                Fill demo credentials
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
