// src/components/ui/index.jsx – Shared UI primitives

import React from 'react';

/** Skeleton placeholder */
export const Skeleton = ({ className = '' }) => (
  <div className={`skeleton ${className}`} />
);

/** Loading spinner */
export const Spinner = ({ size = 20 }) => (
  <div
    className="border-[3px] border-surface-border border-t-brand-600 rounded-full animate-spin"
    style={{ width: size, height: size }}
  />
);

/** Empty state */
export const Empty = ({ icon, title, subtitle, action }) => (
  <div className="flex flex-col items-center justify-center py-16 text-center">
    {icon && <div className="text-4xl mb-3">{icon}</div>}
    <p className="font-semibold text-ink mb-1">{title}</p>
    {subtitle && <p className="text-sm text-ink-muted mb-4">{subtitle}</p>}
    {action}
  </div>
);

/** Page header */
export const PageHeader = ({ title, subtitle, action }) => (
  <div className="flex items-start justify-between mb-6">
    <div>
      <h1 className="text-2xl font-bold text-ink font-display">{title}</h1>
      {subtitle && <p className="text-sm text-ink-muted mt-0.5">{subtitle}</p>}
    </div>
    {action && <div className="flex-shrink-0">{action}</div>}
  </div>
);

/** Modal wrapper */
export const Modal = ({ open, onClose, title, children }) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-panel w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-bold text-ink font-display">{title}</h2>
          <button onClick={onClose} className="text-ink-subtle hover:text-ink text-xl leading-none">&times;</button>
        </div>
        {children}
      </div>
    </div>
  );
};

/** XP progress bar */
export const XPBar = ({ xp, xpForNextLevel, level }) => {
  const pct = Math.min((xp / xpForNextLevel) * 100, 100);
  return (
    <div className="card">
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-semibold text-ink">
          Level <span className="text-brand-600">{level}</span>
        </span>
        <span className="text-xs text-ink-muted font-mono">
          {xp} / {xpForNextLevel} XP
        </span>
      </div>
      <div className="xp-bar">
        <div className="xp-bar-fill" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
};

/** Stat card */
export const StatCard = ({ value, label, icon, accent }) => (
  <div className="stat-card">
    <div className="flex items-start justify-between">
      <span className="stat-value" style={accent ? { color: accent } : {}}>{value}</span>
      {icon && <span className="text-xl">{icon}</span>}
    </div>
    <span className="stat-label">{label}</span>
  </div>
);

/** Error banner */
export const ErrorBanner = ({ message, onRetry }) => (
  <div className="flex items-center justify-between gap-4 bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-red-700 text-sm">
    <span>⚠️ {message}</span>
    {onRetry && (
      <button onClick={onRetry} className="text-xs underline hover:no-underline">Retry</button>
    )}
  </div>
);
