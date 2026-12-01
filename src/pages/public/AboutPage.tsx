import { Link } from 'react-router-dom';
import { CheckCircle2, MapPin, ShieldCheck, Users } from 'lucide-react';
import { PublicLayout } from '../../components/PublicLayout';
import { SEO } from '../../components/SEO';

export function AboutPage() {
  return (
    <PublicLayout>
      <SEO
        title="About NaijaArtisans"
        description="Learn how NaijaArtisans connects households and businesses in Port Harcourt, Rivers State, and across Nigeria with vetted skilled tradespeople."
      />

      <div className="bg-navy-900 text-white py-12 border-b border-navy-800">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="font-display text-3xl sm:text-4xl font-bold">About NaijaArtisans</h1>
          <p className="mt-3 text-slate-300 max-w-2xl text-base leading-relaxed">
            Built to bring trust, structured neighbourhood discovery, and direct contact to Nigeria&apos;s
            skilled trade economy—starting in Port Harcourt, Rivers State.
          </p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-12">
        <section className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          <div>
            <h2 className="font-display text-2xl font-bold text-navy-900 mb-3">Our Mission</h2>
            <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
              Finding a dependable electrician, plumber, carpenter, AC technician, or mechanic often
              depends on luck or scattered word-of-mouth referrals. NaijaArtisans replaces guesswork
              with a structured directory where every artisan profile is submitted with clear trade
              details, work samples, and neighbourhood coverage—and reviewed by an administrator
              before going live.
            </p>
          </div>
          <div className="rounded-xl overflow-hidden border border-slate-200 aspect-[4/3]">
            <img
              src="/src/assets/images/craft_nigerian_carpenter_1796123761974.jpg"
              alt="Nigerian carpenter crafting wood furniture in workshop"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        </section>

        <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <ShieldCheck className="w-6 h-6 text-teal-600 mb-3" />
            <h3 className="text-base font-bold text-navy-900 mb-1.5">Administrator Vetting</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Pending, rejected, and suspended profiles never appear in public search results.
            </p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <MapPin className="w-6 h-6 text-teal-600 mb-3" />
            <h3 className="text-base font-bold text-navy-900 mb-1.5">Rivers State First</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Structured coverage across Port Harcourt, Obio/Akpor, Woji, GRA, Rumuokoro, Choba,
              Trans Amadi, Ada George, and more.
            </p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <Users className="w-6 h-6 text-teal-600 mb-3" />
            <h3 className="text-base font-bold text-navy-900 mb-1.5">Direct Connection</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Customers contact artisans directly by telephone or WhatsApp with zero hidden hurdles.
            </p>
          </div>
        </section>

        <section className="bg-navy-50 border border-navy-100 rounded-xl p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <h2 className="text-xl font-bold text-navy-900">Ready to get started?</h2>
            <p className="text-sm text-slate-700 mt-1 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-teal-600" />
              Browse approved tradespeople or register your trade profile for free.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/find-artisans"
              className="px-4 py-2.5 text-sm font-semibold bg-navy-900 text-white rounded-lg hover:bg-navy-800"
            >
              Find Artisans
            </Link>
            <Link
              to="/register?role=artisan"
              className="px-4 py-2.5 text-sm font-semibold bg-teal-600 text-white rounded-lg hover:bg-teal-700"
            >
              Join as an Artisan
            </Link>
          </div>
        </section>
      </div>
    </PublicLayout>
  );
}
