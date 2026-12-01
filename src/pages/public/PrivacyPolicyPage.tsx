import { PublicLayout } from '../../components/PublicLayout';
import { SEO } from '../../components/SEO';

export function PrivacyPolicyPage() {
  return (
    <PublicLayout>
      <SEO
        title="Privacy Policy"
        description="How NaijaArtisans collects, stores, and protects customer and artisan information."
      />
      <div className="bg-navy-900 text-white py-10 border-b border-navy-800">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="font-display text-2xl sm:text-3xl font-bold">Privacy Policy</h1>
          <p className="mt-1.5 text-xs text-slate-300">Effective Date: December 1, 2026</p>
        </div>
      </div>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-6 text-sm text-slate-700 leading-relaxed">
        <section>
          <h2 className="text-lg font-bold text-navy-900 mb-2">1. Information We Collect</h2>
          <p>
            NaijaArtisans collects account details (full name, email address, phone number) during
            registration, as well as professional trade details, service areas, and work portfolio
            images voluntarily submitted by artisans for directory approval.
          </p>
        </section>
        <section>
          <h2 className="text-lg font-bold text-navy-900 mb-2">2. Public Visibility &amp; Privacy</h2>
          <p>
            Customer account records, saved artisans, and submitted reports are private and never
            exposed publicly. Only approved, active artisan profiles appear in public search
            listings. Private artisan email addresses remain hidden unless the artisan explicitly
            opts in to display them.
          </p>
        </section>
        <section>
          <h2 className="text-lg font-bold text-navy-900 mb-2">3. Security &amp; Access Control</h2>
          <p>
            Authentication, database access rules, and file storage permissions restrict account
            modifications to authenticated owners and authorised platform administrators.
          </p>
        </section>
      </div>
    </PublicLayout>
  );
}
