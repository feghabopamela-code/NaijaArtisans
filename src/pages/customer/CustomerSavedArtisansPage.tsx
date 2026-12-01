import { Link } from 'react-router-dom';
import { Trash2 } from 'lucide-react';
import { ArtisanCard } from '../../components/ArtisanCard';
import { DashboardLayout } from '../../components/DashboardLayout';
import { SEO } from '../../components/SEO';
import { useAuth } from '../../context/AuthContext';
import { useCustomerWorkspace } from '../../hooks/useCustomerWorkspace';
import { removeSavedArtisan } from '../../services/firestoreService';

export function CustomerSavedArtisansPage() {
  const { firebaseUser } = useAuth();
  const { savedArtisans, loading, reload } = useCustomerWorkspace();

  const handleRemove = async (artisanId: string) => {
    if (!firebaseUser) return;
    await removeSavedArtisan(firebaseUser.uid, artisanId);
    await reload();
  };

  return (
    <DashboardLayout
      roleScope="customer"
      title="Saved Artisans"
      subtitle="Your private shortlist of approved professionals"
    >
      <SEO title="Saved Artisans" />

      {loading ? (
        <div className="h-64 bg-white border border-slate-200 rounded-xl animate-pulse" />
      ) : savedArtisans.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
          <p className="text-sm text-slate-600 mb-4">No saved artisans in your favourites list yet.</p>
          <Link
            to="/find-artisans"
            className="inline-flex px-4 py-2 text-sm font-semibold bg-navy-900 text-white rounded-lg"
          >
            Browse Artisans
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {savedArtisans.map((artisan) => (
            <div key={artisan.artisanId} className="space-y-2">
              <ArtisanCard artisan={artisan} />
              <button
                type="button"
                onClick={() => void handleRemove(artisan.artisanId)}
                className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-rose-700 bg-white border border-slate-200 hover:bg-rose-50 rounded-lg cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Remove from Saved
              </button>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
