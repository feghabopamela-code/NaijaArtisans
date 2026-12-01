import { useLocation } from 'react-router-dom';
import {
  ArtisanProfileForm,
  type ArtisanProfilePrefill,
} from '../../components/ArtisanProfileForm';
import { DashboardLayout } from '../../components/DashboardLayout';
import { SEO } from '../../components/SEO';
import { useArtisanWorkspace } from '../../hooks/useArtisanWorkspace';

export function ArtisanProfilePage() {
  const { artisan, categories, loading, reload } = useArtisanWorkspace();
  const location = useLocation();
  const prefill = (location.state as { prefill?: ArtisanProfilePrefill } | null)?.prefill || null;

  return (
    <DashboardLayout
      roleScope="artisan"
      title="My Artisan Profile"
      subtitle="Submit or update your professional trade details and service coverage"
    >
      <SEO title="My Artisan Profile" />

      {loading ? (
        <div className="h-96 bg-white border border-slate-200 rounded-xl animate-pulse" />
      ) : (
        <ArtisanProfileForm
          categories={categories}
          existingProfile={artisan}
          prefill={prefill}
          onSubmitted={reload}
        />
      )}
    </DashboardLayout>
  );
}
