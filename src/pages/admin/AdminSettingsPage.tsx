import { useState } from 'react';
import { DashboardLayout } from '../../components/DashboardLayout';
import { SEO } from '../../components/SEO';
import { useAuth } from '../../context/AuthContext';
import { BOOTSTRAP_ADMIN_EMAIL } from '../../lib/firebase';
import { seedDefaultCategories } from '../../services/firestoreService';

export function AdminSettingsPage() {
  const { firebaseUser } = useAuth();
  const [seeding, setSeeding] = useState(false);
  const [seedMessage, setSeedMessage] = useState('');

  const handleSeedCategories = async () => {
    setSeeding(true);
    setSeedMessage('');
    try {
      const added = await seedDefaultCategories();
      setSeedMessage(
        added > 0
          ? `Successfully created ${added} missing default categories.`
          : 'All 12 default trade categories are already present in Firestore.'
      );
    } finally {
      setSeeding(false);
    }
  };

  return (
    <DashboardLayout
      roleScope="admin"
      title="Administrator Settings"
      subtitle="Platform configuration, security rules posture, and future-phase readiness"
    >
      <SEO title="Administrator Settings" />

      <div className="space-y-6 max-w-3xl">
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
          <h2 className="text-base font-bold text-navy-900">Administrator Identity</h2>
          <p className="text-sm text-slate-700">
            Signed in as: <span className="font-semibold">{firebaseUser?.email}</span>
          </p>
          <p className="text-xs text-slate-500">
            Primary bootstrap administrator: {BOOTSTRAP_ADMIN_EMAIL}. Additional admins are
            managed securely via the <code className="font-mono">/admins</code> collection, never
            through public signup.
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
          <h2 className="text-base font-bold text-navy-900">Trade Categories Initialization</h2>
          <p className="text-sm text-slate-600">
            Ensure all 12 core Nigerian trade categories are populated in Firestore so artisans can
            select them during registration.
          </p>
          {seedMessage && (
            <p className="text-xs font-medium text-teal-800 bg-teal-50 border border-teal-200 p-2.5 rounded-lg">
              {seedMessage}
            </p>
          )}
          <button
            type="button"
            onClick={() => void handleSeedCategories()}
            disabled={seeding}
            className="px-4 py-2 text-xs font-semibold bg-navy-900 text-white rounded-lg hover:bg-navy-800 cursor-pointer"
          >
            {seeding ? 'Syncing...' : 'Sync 12 Default Categories'}
          </button>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-2">
          <h2 className="text-base font-bold text-navy-900">
            Future Monetisation &amp; Bookings Architecture
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Standard artisan registration and ordinary listings remain free. Data schemas for
            scheduled bookings (<code className="font-mono">/bookings</code>) and time-bounded
            featured placements (<code className="font-mono">/featuredArtisans</code>) are active in
            Firestore rules and blueprints without collecting unconfigured payments.
          </p>
        </div>
      </div>
    </DashboardLayout>
  );
}
