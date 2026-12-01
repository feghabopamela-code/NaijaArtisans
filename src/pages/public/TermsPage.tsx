import { PublicLayout } from '../../components/PublicLayout';
import { SEO } from '../../components/SEO';

export function TermsPage() {
  return (
    <PublicLayout>
      <SEO
        title="Terms & Conditions"
        description="Terms governing the use of NaijaArtisans by customers, skilled artisans, and visitors."
      />
      <div className="bg-navy-900 text-white py-10 border-b border-navy-800">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="font-display text-2xl sm:text-3xl font-bold">Terms and Conditions</h1>
          <p className="mt-1.5 text-xs text-slate-300">Effective Date: December 1, 2026</p>
        </div>
      </div>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-6 text-sm text-slate-700 leading-relaxed">
        <section>
          <h2 className="text-lg font-bold text-navy-900 mb-2">1. Platform Role</h2>
          <p>
            NaijaArtisans is a discovery platform connecting customers with independent skilled
            artisans. Service agreements, pricing, timelines, and warranties are agreed directly
            between the customer and the artisan.
          </p>
        </section>
        <section>
          <h2 className="text-lg font-bold text-navy-900 mb-2">2. Artisan Application Review</h2>
          <p>
            Submitting an artisan profile does not guarantee immediate listing. Administrators
            review applications and reserve the right to approve, reject, or suspend profiles that
            contain misleading claims, invalid contact numbers, or policy violations.
          </p>
        </section>
        <section>
          <h2 className="text-lg font-bold text-navy-900 mb-2">3. Reviews &amp; Conduct</h2>
          <p>
            Customers must submit honest, firsthand reviews and must not abuse reporting tools.
            Artisans may not submit reviews on their own profiles or upload unrelated images.
          </p>
        </section>
      </div>
    </PublicLayout>
  );
}
