import { useState } from 'react';
import { NavLink, Link, useNavigate, useLocation } from 'react-router-dom';
import {
  ShieldCheck,
  LayoutDashboard,
  ScanSearch,
  History,
  Share2,
  ShieldAlert,
  Settings,
  Bell,
  Search,
  Plus,
  LogOut,
  Menu,
  X,
  ChevronRight,
  Shield,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

const BASE_NAV_ITEMS = [
  { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard, end: true },
  { label: 'DLP Scanner', to: '/dashboard/scanner', icon: ScanSearch },
  { label: 'Scan History', to: '/dashboard/history', icon: History },
  { label: 'Shared Links', to: '/dashboard/shared', icon: Share2 },
  { label: 'Security Alerts', to: '/dashboard/alerts', icon: ShieldAlert },
  { label: 'Policy & Settings', to: '/dashboard/settings', icon: Settings },
];

const ROUTE_TITLES = {
  '/dashboard': 'Security Overview',
  '/dashboard/scanner': 'DLP Content Scanner',
  '/dashboard/history': 'Scan History',
  '/dashboard/shared': 'SecureShare Links',
  '/dashboard/alerts': 'Security Alerts',
  '/dashboard/settings': 'Policy & Settings',
  '/dashboard/admin': 'Admin Security Console',
};

function getInitials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function DashboardLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();

  const currentTitle = ROUTE_TITLES[location.pathname] || 'Dashboard';
  const navItems =
    user?.role === 'admin'
      ? [...BASE_NAV_ITEMS, { label: 'Admin Console', to: '/dashboard/admin', icon: Shield }]
      : BASE_NAV_ITEMS;

  const handleSignOut = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-navy-900 text-slate-300">
      <div className="h-16 px-5 flex items-center justify-between border-b border-navy-800">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="h-9 w-9 rounded-lg bg-teal-500/15 border border-teal-400/30 flex items-center justify-center">
            <ShieldCheck className="h-5 w-5 text-teal-400" />
          </div>
          <div>
            <span className="text-base font-bold tracking-tight text-white block leading-none">
              SecureShare
            </span>
            <span className="text-[10px] font-semibold uppercase tracking-widest text-teal-400 mt-1 block">
              DLP Console
            </span>
          </div>
        </Link>

        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-navy-800"
          aria-label="Close sidebar"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-5 space-y-6">
        <div>
          <p className="px-3 mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Workspace
          </p>
          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setSidebarOpen(false)}
                  className={({ isActive }) =>
                    `group flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                      isActive
                        ? 'bg-navy-800 text-white shadow-sm ring-1 ring-teal-500/30'
                        : 'text-slate-300 hover:bg-navy-800/60 hover:text-white'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <span className="flex items-center gap-3">
                        <Icon
                          className={`h-4 w-4 transition-colors ${
                            isActive ? 'text-teal-400' : 'text-slate-400 group-hover:text-teal-400'
                          }`}
                        />
                        <span>{item.label}</span>
                      </span>
                      {isActive && <ChevronRight className="h-4 w-4 text-teal-400" />}
                    </>
                  )}
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div className="mx-1 rounded-xl bg-navy-800/90 border border-navy-700 p-3.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-white">Detection Engine</span>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-teal-400">
              <span className="h-2 w-2 rounded-full bg-teal-400 animate-pulse" />
              Active
            </span>
          </div>
          <p className="mt-1.5 text-[11px] text-slate-400 leading-relaxed">
            Regex, Luhn checksum &amp; Shannon entropy detectors ready.
          </p>
        </div>
      </div>

      <div className="p-3 border-t border-navy-800">
        <div className="flex items-center gap-3 px-2 py-2 rounded-lg bg-navy-800/50">
          <div className="h-9 w-9 rounded-full bg-teal-600 text-white font-semibold text-sm flex items-center justify-center shrink-0">
            {getInitials(user?.fullName)}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-white truncate">
              {user?.fullName || 'Authenticated User'}
            </p>
            <p className="text-xs text-slate-400 truncate">
              {user?.department || user?.role || 'Member'}
            </p>
          </div>
          <button
            type="button"
            onClick={handleSignOut}
            title="Sign out"
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-navy-700 transition-colors"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 flex">
      <aside className="hidden lg:block lg:w-64 lg:shrink-0 lg:fixed lg:inset-y-0 lg:left-0 z-30">
        <SidebarContent />
      </aside>

      {sidebarOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div
            className="fixed inset-0 bg-navy-950/60 backdrop-blur-xs"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative w-64 max-w-xs h-full z-50 shadow-xl">
            <SidebarContent />
          </aside>
        </div>
      )}

      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        <header className="sticky top-0 z-20 h-16 bg-white border-b border-slate-200 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
              aria-label="Open sidebar"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h1 className="text-base sm:text-lg font-semibold text-slate-900">{currentTitle}</h1>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden md:flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 w-64 focus-within:border-teal-500 focus-within:ring-2 focus-within:ring-teal-500/20 transition-all">
              <Search className="h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search scan history..."
                onKeyDown={(e) => {
                  if (e.key === 'Enter') navigate('/dashboard/history');
                }}
                className="bg-transparent text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none w-full"
              />
            </div>

            <button
              type="button"
              onClick={() => navigate('/dashboard/alerts')}
              className="relative p-2 rounded-lg border border-slate-200 bg-white text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors"
              aria-label="Security Alerts"
            >
              <Bell className="h-4 w-4" />
            </button>

            <Link
              to="/dashboard/scanner"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-sm font-medium shadow-xs transition-colors"
            >
              <Plus className="h-4 w-4" />
              <span className="hidden sm:inline">New Scan</span>
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
