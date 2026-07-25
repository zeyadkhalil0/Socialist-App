import { useState, useEffect } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, Link2, Tags, User, Palette, BarChart3,
  LogOut, Menu, ChevronRight, BadgeCheck, AlertTriangle, Copy, CheckCheck
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../lib/supabase';
import { Button } from '../ui/Button';
import toast from 'react-hot-toast';

const navItems = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/platforms', label: 'Platforms', icon: Link2 },
  { to: '/admin/categories', label: 'Categories', icon: Tags },
  { to: '/admin/profile', label: 'Profile', icon: User },
  { to: '/admin/theme', label: 'Theme', icon: Palette },
  { to: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
];

export function AdminLayout() {
  const { signOut } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [migrationNeeded, setMigrationNeeded] = useState(false);
  const [sqlCopied, setSqlCopied] = useState(false);

  // Probe the DB once on mount to detect missing migration columns
  useEffect(() => {
    const checkMigration = async () => {
      // Try fetching a single category with is_visible column
      const { error } = await supabase
        .from('categories')
        .select('is_visible')
        .limit(1);
      // Supabase returns code 42703 (undefined_column) when the column is missing
      if (error && (error.code === '42703' || error.message?.includes('is_visible'))) {
        setMigrationNeeded(true);
      }
    };
    checkMigration();
  }, []);

  const MIGRATION_SQL =
`-- Run this in your Supabase SQL Editor
alter table public.categories
  add column if not exists is_visible boolean default true;

alter table public.platforms
  add column if not exists icon_url text default null;`;

  const handleCopySQL = () => {
    navigator.clipboard.writeText(MIGRATION_SQL).then(() => {
      setSqlCopied(true);
      setTimeout(() => setSqlCopied(false), 2500);
    });
  };

  const handleSignOut = async () => {
    await signOut();
    toast.success('Signed out');
    navigate('/admin/login');
  };

  return (
    <div className="min-h-screen bg-[var(--color-bg)] flex">
      {/* Mobile overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            className="fixed inset-0 bg-black/50 z-40 lg:hidden"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={() => setSidebarOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <motion.aside
        className={`fixed top-0 left-0 h-full w-64 z-50 lg:relative lg:z-auto bg-white/80 dark:bg-white/5 backdrop-blur-xl border-r border-black/10 dark:border-white/10 flex flex-col ${sidebarOpen ? '' : '-translate-x-full lg:translate-x-0'}`}
        style={{ transition: 'transform 0.3s ease' }}
      >
        {/* Logo */}
        <div className="px-6 py-5 border-b border-black/10 dark:border-white/10">
          <div className="flex items-center gap-3">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center shadow-md"
              style={{ background: 'linear-gradient(135deg, var(--color-primary), var(--color-accent))' }}
            >
              <BadgeCheck className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-sm font-bold text-[var(--color-text)]">ZeYad.Tech</p>
              <p className="text-xs text-[var(--color-text)] opacity-40">Admin Panel</p>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {navItems.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-[var(--color-primary)]/10 text-[var(--color-primary)]'
                    : 'text-[var(--color-text)] opacity-60 hover:opacity-100 hover:bg-black/5 dark:hover:bg-white/5'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <item.icon className="w-4 h-4" />
                  {item.label}
                  {isActive && <ChevronRight className="w-3 h-3 ml-auto" />}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Footer */}
        <div className="px-3 py-4 border-t border-black/10 dark:border-white/10">
          <Button variant="ghost" size="sm" onClick={handleSignOut} className="w-full justify-start gap-3 text-[var(--color-accent)]">
            <LogOut className="w-4 h-4" />
            Sign Out
          </Button>
          <a
            href="/"
            className="flex items-center gap-2 mt-2 px-3 py-2 text-xs text-[var(--color-text)] opacity-40 hover:opacity-70 transition-opacity"
          >
            ← View public page
          </a>
        </div>
      </motion.aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar (mobile) */}
        <header className="lg:hidden flex items-center justify-between px-4 py-3 border-b border-black/10 dark:border-white/10 bg-[var(--color-bg)]">
          <button onClick={() => setSidebarOpen(true)} className="p-2 rounded-lg hover:bg-black/5 dark:hover:bg-white/5">
            <Menu className="w-5 h-5" />
          </button>
          <p className="text-sm font-bold text-[var(--color-text)]">LinkSpace Admin</p>
          <div className="w-9" />
        </header>

        {/* Migration banner */}
        {migrationNeeded && (
          <div className="mx-4 md:mx-8 mt-4 p-4 rounded-2xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700/50">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-amber-800 dark:text-amber-300">Database migration required</p>
                <p className="text-xs text-amber-700 dark:text-amber-400 mt-0.5 mb-2">
                  New columns are missing. Category visibility and custom icon uploads won't work until you run this SQL in your{' '}
                  <a href="https://supabase.com/dashboard" target="_blank" rel="noopener noreferrer" className="underline font-medium">Supabase SQL Editor</a>.
                </p>
                <pre className="text-xs bg-amber-100 dark:bg-amber-900/40 rounded-lg p-3 overflow-x-auto text-amber-900 dark:text-amber-200 whitespace-pre">{MIGRATION_SQL}</pre>
              </div>
              <button
                onClick={handleCopySQL}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-200 dark:bg-amber-700/50 hover:bg-amber-300 dark:hover:bg-amber-700 transition-colors text-xs font-medium text-amber-900 dark:text-amber-100 flex-shrink-0"
              >
                {sqlCopied ? <CheckCheck className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {sqlCopied ? 'Copied!' : 'Copy SQL'}
              </button>
            </div>
          </div>
        )}

        {/* Page content */}
        <main className="flex-1 p-4 md:p-8 overflow-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
