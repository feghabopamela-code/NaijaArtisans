import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { PublicLayout } from '../../components/PublicLayout';
import { SEO } from '../../components/SEO';

const FAQS = [
  {
    q: 'Do I need an account to browse artisans on NaijaArtisans?',
    a: 'No. Visitors can search the directory, filter by category and Rivers State neighbourhood, view approved profiles, and contact artisans by telephone or WhatsApp without creating an account. Creating a customer account lets you save favourites, submit reviews, and file reports.',
  },
  {
    q: 'How are artisan profiles approved before appearing in search?',
    a: 'Every new artisan application starts in a Pending state and is hidden from public search. An authorised administrator reviews the submitted trade details, location, and portfolio photos before approving the listing.',
  },
  {
    q: 'Is it free for artisans to register?',
    a: 'Yes. Standard artisan registration and profile listings are free. Optional future featured placements or business promotions will be clearly marked when introduced.',
  },
  {
    q: 'What happens if my artisan application is rejected?',
    a: 'You will see the exact administrator rejection reason inside your Artisan Dashboard under Application Status. You can edit your information and resubmit for another review.',
  },
  {
    q: 'Which locations does NaijaArtisans currently cover?',
    a: 'NaijaArtisans is focused initially on Port Harcourt and Obio/Akpor in Rivers State—including Rumuokoro, Rumuodumaya, Choba, Woji, Elelenwo, Ada George, Trans Amadi, Rumuola, GRA, Eliozu, and Rumuepirikom—and is architected to expand across all Nigerian states.',
  },
  {
    q: 'How do I report a suspicious or unprofessional profile?',
    a: 'Sign in with a verified customer account, open the artisan public profile, and click Report Profile. Reports go directly to our administrator moderation queue.',
  },
];

export function FaqPage() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <PublicLayout>
      <SEO
        title="Frequently Asked Questions"
        description="Answers to common questions about finding skilled artisans, registration, verification, and safety on NaijaArtisans."
      />

      <div className="bg-navy-900 text-white py-10 border-b border-navy-800">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="font-display text-2xl sm:text-3xl font-bold">
            Frequently Asked Questions
          </h1>
          <p className="mt-1.5 text-sm text-slate-300">
            Clear answers for customers and skilled tradespeople using NaijaArtisans.
          </p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-3">
        {FAQS.map((item, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div key={item.q} className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <button
                type="button"
                onClick={() => setOpenIndex(isOpen ? null : idx)}
                className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 cursor-pointer"
                aria-expanded={isOpen}
              >
                <span className="text-sm sm:text-base font-bold text-navy-900">{item.q}</span>
                <ChevronDown
                  className={`w-4 h-4 text-slate-500 shrink-0 transition-transform ${
                    isOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {isOpen && (
                <div className="px-6 pb-5 text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                  {item.a}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </PublicLayout>
  );
}
