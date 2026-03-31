// src/components/layout/AppLayout.jsx
import React, { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard, Dumbbell, Play, Salad, ChefHat,
  ShoppingCart, BarChart2, Trophy, Users, Settings, LogOut, Menu, X,
} from 'lucide-react';

const NAV_ITEMS = [
  { to: '/dashboard',    label: 'Dashboard',          icon: LayoutDashboard },
  { to: '/workouts',     label: 'Workout Plan',        icon: Dumbbell },
  { to: '/start',        label: 'Start Workout',       icon: Play },
  { to: '/diet',         label: 'Diet Planner',        icon: Salad },
  { to: '/recipes',      label: 'Recipes',             icon: ChefHat },
  { to: '/grocery',      label: 'Grocery List',        icon: ShoppingCart },
  { to: '/analytics',    label: 'Progress & Analytics',icon: BarChart2 },
  { to: '/gamification', label: 'Gamification',        icon: Trophy },
  { to: '/social',       label: 'Social',              icon: Users },
  { to: '/profile',      label: 'Profile & Settings',  icon: Settings },
];

export default function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Brand */}
      <div className="px-4 py-5 border-b border-surface-border">
        <span className="font-display font-bold text-xl text-brand-600 tracking-tight">
          FitQuest
        </span>
      </div>

      {/* Nav links */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              `nav-link ${isActive ? 'active' : ''}`
            }
          >
            <Icon size={17} strokeWidth={1.75} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      {/* User + logout */}
      <div className="px-3 pb-4 pt-2 border-t border-surface-border">
        <div className="flex items-center gap-2 px-3 py-2 mb-1">
          <div className="w-8 h-8 rounded-full bg-brand-600 flex items-center justify-center
                          text-white text-xs font-bold flex-shrink-0">
            {user?.username?.[0]?.toUpperCase() || 'U'}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-ink truncate">{user?.username}</p>
            <p className="text-xs text-ink-subtle truncate">Level {user?.level}</p>
          </div>
        </div>
        <button onClick={handleLogout} className="nav-link w-full text-red-500 hover:text-red-600 hover:bg-red-50">
          <LogOut size={17} strokeWidth={1.75} />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen overflow-hidden bg-surface-muted">
      {/* Desktop sidebar */}
      <aside className="hidden md:flex flex-col w-56 bg-white border-r border-surface-border flex-shrink-0 overflow-hidden">
        <SidebarContent />
      </aside>

      {/* Mobile sidebar overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setMobileOpen(false)} />
          <aside className="absolute left-0 top-0 bottom-0 w-64 bg-white flex flex-col shadow-xl">
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main content */}
      <div className="flex flex-col flex-1 overflow-hidden">
        {/* Mobile top bar */}
        <header className="md:hidden flex items-center gap-3 px-4 py-3 bg-white border-b border-surface-border">
          <button onClick={() => setMobileOpen(true)} className="text-ink-muted">
            <Menu size={22} />
          </button>
          <span className="font-display font-bold text-brand-600">FitQuest</span>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
