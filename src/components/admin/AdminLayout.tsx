import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, Link2, Tags, User, Palette, BarChart3,
  LogOut, Menu, ChevronRight, BadgeCheck
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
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
              <p className="text-sm font-bold text-[var(--color-text)]">LinkSpace</p>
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

        {/* Page content */}
        <main className="flex-1 p-4 md:p-8 overflow-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
