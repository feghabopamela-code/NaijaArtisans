import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bell, Briefcase, Heart, Megaphone, Search, Star } from 'lucide-react';
import { ArtisanCard } from '../../components/ArtisanCard';
import { DashboardLayout } from '../../components/DashboardLayout';
import { SEO } from '../../components/SEO';
import { useAuth } from '../../context/AuthContext';
import { useCustomerWorkspace } from '../../hooks/useCustomerWorkspace';

export function CustomerDashboardPage() {
  const { userProfile, upgradeToArtisan } = useAuth();
  const { savedArtisans, reviews, notifications, announcements, loading } =
    useCustomerWorkspace();
  const [quickQuery, setQuickQuery] = useState('');
  const [switching, setSwitching] = useState(false);
  const [switchError, setSwitchError] = useState('');
  const navigate = useNavigate();

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = quickQuery.trim();
    navigate(q ? `/find-artisans?q=${encodeURIComponent(q)}` : '/find-artisans');
  };

  const handleBecomeArtisan = async () => {
    setSwitching(true);
    setSwitchError('');
    try {
      const updated = await upgradeToArtisan();
      if (updated.role === 'artisan') {
        navigate('/artisan/profile');
      }
    } catch (err) {
      setSwitchError(
        err instanceof Error ? err.message : 'Unable to switch to an Artisan account.'
      );
    } finally {
      setSwitching(false);
    }
  };

  return (
    <DashboardLayout
      roleScope="customer"
      title="Customer Dashboard"
      subtitle={`Welcome, ${userProfile?.fullName || 'Customer'}`}
    >
      <SEO title="Customer Dashboard" />

      <div className="space-y-6">
        {/* Artisan Onboarding Prompt */}
        <div className="bg-teal-50 border border-teal-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-start gap-3">
            <Briefcase className="w-5 h-5 text-teal-700 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-bold text-navy-900">
                Are you a skilled artisan looking to get listed?
              </p>
              <p className="text-xs text-slate-600 mt-0.5">
                Switch your account to Skilled Artisan to create your trade profile and submit it for approval.
              </p>
              {switchError && <p className="text-xs text-rose-700 mt-1">{switchError}</p>}
            </div>
          </div>
          <button
            type="button"
            onClick={() => void handleBecomeArtisan()}
            disabled={switching}
            className="px-4 py-2 text-xs font-semibold bg-teal-600 hover:bg-teal-700 text-white rounded-lg whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
          >
            {switching ? 'Switching...' : 'Create Artisan Profile'}
          </button>
        </div>

        {/* Quick Search */}
        <form
          onSubmit={handleQuickSearch}
          className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col sm:flex-row gap-3"
        >
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={quickQuery}
              onChange={(e) => setQuickQuery(e.target.value)}
              placeholder="Quick search: Plumber in Woji, Electrician in GRA..."
              className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-600 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="px-5 py-2.5 text-sm font-semibold bg-navy-900 hover:bg-navy-800 text-white rounded-lg whitespace-nowrap cursor-pointer"
          >
            Find Artisans
          </button>
        </form>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Link
            to="/customer/saved-artisans"
            className="bg-white border border-slate-200 rounded-xl p-5 hover:border-teal-600 transition-colors"
          >
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-slate-500">Saved Artisans</p>
              <Heart className="w-4 h-4 text-teal-600" />
            </div>
            <p className="text-2xl font-bold text-navy-900 mt-2 tabular-nums">
              {loading ? '—' : savedArtisans.length}
            </p>
          </Link>

          <Link
            to="/customer/reviews"
            className="bg-white border border-slate-200 rounded-xl p-5 hover:border-teal-600 transition-colors"
          >
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-slate-500">Reviews Submitted</p>
              <Star className="w-4 h-4 text-amber-500" />
            </div>
            <p className="text-2xl font-bold text-navy-900 mt-2 tabular-nums">
              {loading ? '—' : reviews.length}
            </p>
          </Link>

          <Link
            to="/customer/notifications"
            className="bg-white border border-slate-200 rounded-xl p-5 hover:border-teal-600 transition-colors"
          >
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-slate-500">Notifications</p>
              <Bell className="w-4 h-4 text-navy-900" />
            </div>
            <p className="text-2xl font-bold text-navy-900 mt-2 tabular-nums">
              {loading ? '—' : notifications.filter((n) => !n.read).length} unread
            </p>
          </Link>
        </div>

        {/* Saved Artisans Preview */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-navy-900">Your Saved Artisans</h2>
            <Link to="/customer/saved-artisans" className="text-xs font-semibold text-teal-700">
              Manage favourites
            </Link>
          </div>

          {loading ? (
            <div className="h-64 bg-white border border-slate-200 rounded-xl animate-pulse" />
          ) : savedArtisans.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-8 text-center">
              <p className="text-sm text-slate-600 mb-4">
                You haven&apos;t saved any artisans yet. Browse the directory to bookmark trusted
                professionals.
              </p>
              <Link
                to="/find-artisans"
                className="inline-flex px-4 py-2 text-xs font-semibold bg-teal-600 text-white rounded-lg"
              >
                Explore Directory
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {savedArtisans.slice(0, 3).map((artisan) => (
                <ArtisanCard key={artisan.artisanId} artisan={artisan} />
              ))}
            </div>
          )}
        </div>

        {announcements.length > 0 && (
          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <h2 className="text-base font-bold text-navy-900 flex items-center gap-2 mb-3">
              <Megaphone className="w-4 h-4 text-teal-600" />
              Announcements
            </h2>
            <div className="space-y-3">
              {announcements.map((a) => (
                <div key={a.announcementId} className="p-3.5 bg-slate-50 rounded-lg border border-slate-100">
                  <p className="text-sm font-bold text-navy-900">{a.title}</p>
                  <p className="text-xs text-slate-600 mt-1">{a.message}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
