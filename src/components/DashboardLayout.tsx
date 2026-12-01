import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Bell,
  Briefcase,
  CheckSquare,
  FolderKanban,
  Heart,
  Home,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Menu,
  MessageSquareWarning,
  Settings,
  ShieldCheck,
  Star,
  UserCheck,
  UserCog,
  Users,
  Wrench,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import type { UserRole } from '../types';
import { EmailVerificationBanner } from './EmailVerificationBanner';

interface NavItem {
  label: string;
  to: string;
  icon: React.ComponentType<{ className?: string }>;
}

const ARTISAN_NAV: NavItem[] = [
  { label: 'Overview', to: '/artisan/dashboard', icon: LayoutDashboard },
  { label: 'My Profile', to: '/artisan/profile', icon: UserCog },
  { label: 'Portfolio', to: '/artisan/portfolio', icon: FolderKanban },
  { label: 'Services & Availability', to: '/artisan/services', icon: Wrench },
  { label: 'Application Status', to: '/artisan/application-status', icon: CheckSquare },
  { label: 'Notifications', to: '/artisan/notifications', icon: Bell },
  { label: 'Settings', to: '/artisan/settings', icon: Settings },
];

const CUSTOMER_NAV: NavItem[] = [
  { label: 'Overview', to: '/customer/dashboard', icon: LayoutDashboard },
  { label: 'Saved Artisans', to: '/customer/saved-artisans', icon: Heart },
  { label: 'My Reviews', to: '/customer/reviews', icon: Star },
  { label: 'My Reports', to: '/customer/reports', icon: MessageSquareWarning },
  { label: 'Notifications', to: '/customer/notifications', icon: Bell },
  { label: 'My Profile', to: '/customer/profile', icon: UserCog },
  { label: 'Settings', to: '/customer/settings', icon: Settings },
];

const ADMIN_NAV: NavItem[] = [
  { label: 'Overview', to: '/admin/dashboard', icon: LayoutDashboard },
  { label: 'Applications', to: '/admin/applications', icon: UserCheck },
  { label: 'Artisans', to: '/admin/artisans', icon: Briefcase },
  { label: 'Customers', to: '/admin/customers', icon: Users },
  { label: 'Categories', to: '/admin/categories', icon: FolderKanban },
  { label: 'Reviews', to: '/admin/reviews', icon: Star },
  { label: 'Reports', to: '/admin/reports', icon: MessageSquareWarning },
  { label: 'Featured Artisans', to: '/admin/featured-artisans', icon: ShieldCheck },
  { label: 'Announcements', to: '/admin/announcements', icon: Megaphone },
  { label: 'Analytics', to: '/admin/analytics', icon: BarChart3 },
  { label: 'Settings', to: '/admin/settings', icon: Settings },
];

interface DashboardLayoutProps {
  roleScope: UserRole;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}

export function DashboardLayout({
  roleScope,
  title,
  subtitle,
  children,
}: DashboardLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { userProfile, logout } = useAuth();
  const navigate = useNavigate();

  const navItems =
    roleScope === 'admin'
      ? ADMIN_NAV
      : roleScope === 'artisan'
        ? ARTISAN_NAV
        : CUSTOMER_NAV;

  const isDarkSidebar = roleScope === 'admin' || roleScope === 'artisan';
  const sidebarBg =
    roleScope === 'admin'
      ? 'bg-navy-950 text-slate-200 border-navy-900'
      : roleScope === 'artisan'
        ? 'bg-navy-900 text-slate-200 border-navy-800'
        : 'bg-white text-slate-800 border-slate-200';

  const workspaceLabel =
    roleScope === 'admin'
      ? 'Administrator Console'
      : roleScope === 'artisan'
        ? 'Artisan Workspace'
        : 'Customer Account';

  const renderNav = () => (
    <nav className="space-y-1" aria-label={`${workspaceLabel} Navigation`}>
      {navItems.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg transition-colors whitespace-nowrap ${
                isDarkSidebar
                  ? isActive
                    ? 'bg-teal-600 text-white'
                    : 'text-slate-300 hover:bg-white/10 hover:text-white'
                  : isActive
                    ? 'bg-navy-900 text-white'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-navy-900'
              }`
            }
          >
            <Icon className="w-4 h-4 shrink-0" />
            <span className="truncate">{item.label}</span>
          </NavLink>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 border-r ${sidebarBg}`}
      >
        <div className="h-16 px-4 flex items-center justify-between border-b border-current/10">
          <Link
            to="/"
            aria-label="NaijaArtisans Home"
            className={`inline-flex items-center ${
              isDarkSidebar ? 'bg-white rounded-lg px-2.5 py-1' : ''
            }`}
          >
            <img
              src="/assets/images/naijaartisans_logo_teal.png"
              alt="NaijaArtisans"
              className="h-9 w-auto object-contain"
            />
          </Link>
        </div>

        <div className="px-4 py-3 border-b border-current/10">
          <p
            className={`text-xs font-semibold ${
              isDarkSidebar ? 'text-teal-400' : 'text-teal-700'
            }`}
          >
            {workspaceLabel}
          </p>
          <p
            className={`text-sm font-medium truncate mt-0.5 ${
              isDarkSidebar ? 'text-white' : 'text-navy-900'
            }`}
          >
            {userProfile?.fullName || 'Account'}
          </p>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-4">{renderNav()}</div>

        <div className="p-3 border-t border-current/10 space-y-1">
          <Link
            to="/find-artisans"
            className={`flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
              isDarkSidebar
                ? 'text-slate-300 hover:bg-white/10 hover:text-white'
                : 'text-slate-600 hover:bg-slate-100 hover:text-navy-900'
            }`}
          >
            <Home className="w-4 h-4 shrink-0" />
            <span>Public Directory</span>
          </Link>
          <button
            type="button"
            onClick={() => void logout().then(() => navigate('/login'))}
            className={`w-full flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-lg transition-colors cursor-pointer ${
              isDarkSidebar
                ? 'text-rose-300 hover:bg-rose-500/15'
                : 'text-rose-700 hover:bg-rose-50'
            }`}
          >
            <LogOut className="w-4 h-4 shrink-0" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/60"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className={`relative w-72 max-w-full flex flex-col h-full border-r ${sidebarBg}`}>
            <div className="h-16 px-4 flex items-center justify-between border-b border-current/10">
              <Link
                to="/"
                onClick={() => setSidebarOpen(false)}
                aria-label="NaijaArtisans Home"
                className={`inline-flex items-center ${
                  isDarkSidebar ? 'bg-white rounded-lg px-2.5 py-1' : ''
                }`}
              >
                <img
                  src="/assets/images/naijaartisans_logo_teal.png"
                  alt="NaijaArtisans"
                  className="h-9 w-auto object-contain"
                />
              </Link>
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className="p-1.5 rounded-lg cursor-pointer"
                aria-label="Close sidebar"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-3 py-4">{renderNav()}</div>
            <div className="p-3 border-t border-current/10 space-y-1">
              <Link
                to="/"
                onClick={() => setSidebarOpen(false)}
                className="flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-lg"
              >
                <Home className="w-4 h-4" />
                <span>Public Website</span>
              </Link>
              <button
                type="button"
                onClick={() => {
                  setSidebarOpen(false);
                  void logout().then(() => navigate('/login'));
                }}
                className="w-full flex items-center gap-3 px-3 py-2 text-sm font-medium text-rose-400 rounded-lg cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-16 bg-white border-b border-slate-200 px-4 sm:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 text-slate-700 hover:bg-slate-100 rounded-lg cursor-pointer"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-bold text-navy-900 truncate">{title}</h1>
              {subtitle && <p className="text-xs text-slate-500 truncate">{subtitle}</p>}
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <Link
              to="/"
              className="hidden sm:inline-flex px-3 py-1.5 text-xs font-medium text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50 whitespace-nowrap"
            >
              Public Home
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <EmailVerificationBanner />
          {children}
        </main>
      </div>
    </div>
  );
}
