import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { DashboardLayout } from '../../components/DashboardLayout';
import { SEO } from '../../components/SEO';
import { useAuth } from '../../context/AuthContext';
import { useArtisanWorkspace } from '../../hooks/useArtisanWorkspace';
import { updateArtisanAvailability } from '../../services/firestoreService';
import type { AvailabilityStatus } from '../../types';

const STATUS_OPTIONS: Array<{
  value: AvailabilityStatus;
  label: string;
  desc: string;
}> = [
  {
    value: 'available',
    label: 'Available',
    desc: 'Ready to take new customer calls and neighbourhood jobs right away.',
  },
  {
    value: 'busy',
    label: 'Busy',
    desc: 'Currently on a project, but open to scheduling upcoming work.',
  },
  {
    value: 'unavailable',
    label: 'Unavailable',
    desc: 'Temporarily away or not accepting new inquiries right now.',
  },
];

export function ArtisanServicesPage() {
  const { emailVerified } = useAuth();
  const { artisan, loading, reload } = useArtisanWorkspace();
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState('');

  const handleSelectAvailability = async (status: AvailabilityStatus) => {
    if (!artisan || !emailVerified) return;
    setSaving(true);
    setFeedback('');
    try {
      await updateArtisanAvailability(artisan.artisanId, status);
      setFeedback(`Availability updated to "${status}".`);
      await reload();
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout
      roleScope="artisan"
      title="Services & Availability"
      subtitle="Control your live availability status and review listed trade skills"
    >
      <SEO title="Services & Availability" />

      {loading ? (
        <div className="h-64 bg-white border border-slate-200 rounded-xl animate-pulse" />
      ) : !artisan ? (
        <div className="bg-white border border-slate-200 rounded-xl p-8 text-center">
          <p className="text-sm text-slate-600 mb-4">
            Complete your artisan profile to set your availability status.
          </p>
          <Link
            to="/artisan/profile"
            className="inline-flex px-4 py-2 text-sm font-semibold bg-navy-900 text-white rounded-lg"
          >
            Create Profile
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <h2 className="text-base font-bold text-navy-900 mb-1">Availability Status</h2>
            <p className="text-xs text-slate-500 mb-4">
              Customers can filter by availability in the directory.
            </p>

            {feedback && (
              <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs rounded-lg flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" />
                {feedback}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {STATUS_OPTIONS.map((opt) => {
                const selected = artisan.availabilityStatus === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    disabled={saving || !emailVerified}
                    onClick={() => void handleSelectAvailability(opt.value)}
                    className={`p-4 rounded-xl border text-left transition-colors cursor-pointer ${
                      selected
                        ? 'border-teal-600 bg-teal-50/50'
                        : 'border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <p className="text-sm font-bold text-navy-900">{opt.label}</p>
                    <p className="text-xs text-slate-600 mt-1">{opt.desc}</p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-navy-900">Listed Trade &amp; Skills</h2>
              <Link to="/artisan/profile" className="text-xs font-semibold text-teal-700">
                Edit Skills &amp; Bio
              </Link>
            </div>
            <div className="space-y-2 text-sm">
              <p>
                <span className="text-slate-500">Category:</span>{' '}
                <span className="font-semibold text-navy-900">
                  {artisan.categoryName || artisan.categoryId}
                </span>
              </p>
              <p>
                <span className="text-slate-500">Primary Occupation:</span>{' '}
                <span className="font-semibold text-navy-900">{artisan.occupation}</span>
              </p>
              <p>
                <span className="text-slate-500">Additional Skills:</span>{' '}
                <span className="text-slate-800">
                  {artisan.additionalSkills?.length
                    ? artisan.additionalSkills.join(', ')
                    : 'None added'}
                </span>
              </p>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
