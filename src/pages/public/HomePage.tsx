import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, CheckCircle2, MapPin, Search, ShieldCheck, Wrench } from 'lucide-react';
import { ArtisanCard } from '../../components/ArtisanCard';
import { CategoryIcon } from '../../components/CategoryIcon';
import { PublicLayout } from '../../components/PublicLayout';
import { SEO } from '../../components/SEO';
import {
  fetchActiveFeaturedPlacements,
  fetchApprovedArtisans,
  fetchCategories,
} from '../../services/firestoreService';
import {
  DEFAULT_CATEGORIES,
  NIGERIA_LOCATIONS,
  type ArtisanProfile,
  type Category,
} from '../../types';

export function HomePage() {
  const navigate = useNavigate();
  const [keyword, setKeyword] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [stateName, setStateName] = useState('Rivers State');
  const [lga, setLga] = useState('');
  const [neighbourhood, setNeighbourhood] = useState('');

  const [categories, setCategories] = useState<Category[]>([]);
  const [featuredArtisans, setFeaturedArtisans] = useState<ArtisanProfile[]>([]);
  const [loadingFeatured, setLoadingFeatured] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [cats, placements, approved] = await Promise.all([
          fetchCategories(true).catch(() => []),
          fetchActiveFeaturedPlacements().catch(() => []),
          fetchApprovedArtisans().catch(() => []),
        ]);
        if (!active) return;
        setCategories(cats);
        const approvedMap = new Map(approved.map((a) => [a.artisanId, a]));
        const featuredList = placements
          .map((p) => approvedMap.get(p.artisanId))
          .filter((a): a is ArtisanProfile => Boolean(a && a.approvalStatus === 'approved'));
        setFeaturedArtisans(featuredList);
      } finally {
        if (active) setLoadingFeatured(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, []);

  const displayCategories = useMemo(() => {
    if (categories.length > 0) return categories;
    return DEFAULT_CATEGORIES.map((c) => ({ ...c, active: true }));
  }, [categories]);

  const selectedStateObj = useMemo(
    () => NIGERIA_LOCATIONS.find((s) => s.name === stateName) || NIGERIA_LOCATIONS[0],
    [stateName]
  );

  const lgaOptions = selectedStateObj.lgas;
  const neighbourhoodOptions = useMemo(() => {
    if (!lga) {
      return Array.from(new Set(lgaOptions.flatMap((item) => item.neighbourhoods))).sort((a, b) =>
        a.localeCompare(b)
      );
    }
    const found = lgaOptions.find((item) => item.name === lga);
    return found ? [...found.neighbourhoods].sort((a, b) => a.localeCompare(b)) : [];
  }, [lga, lgaOptions]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (keyword.trim()) params.set('q', keyword.trim());
    if (categoryId) params.set('category', categoryId);
    if (stateName) params.set('state', stateName);
    if (lga) params.set('lga', lga);
    if (neighbourhood) params.set('neighbourhood', neighbourhood);
    navigate(`/find-artisans?${params.toString()}`);
  };

  return (
    <PublicLayout>
      <SEO
        title="Find Skilled Artisans Around You, Anytime, Anywhere"
        description="Discover reliable electricians, plumbers, carpenters, mechanics, tailors, and vetted tradespeople across Port Harcourt, Rivers State, and Nigeria."
      />

      {/* Hero Section */}
      <section className="bg-navy-950 text-white border-b border-navy-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-7 flex flex-col justify-center">
              <p className="text-xs font-semibold tracking-wide text-teal-400 mb-3">
                Port Harcourt, Rivers State · Expanding Across Nigeria
              </p>
              <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight text-white [text-wrap:balance]">
                Find Skilled Artisans Around You, Anytime, Anywhere.
              </h1>
              <p className="mt-4 text-base sm:text-lg text-slate-300 max-w-2xl leading-relaxed">
                Looking for a reliable electrician, plumber, carpenter, mechanic, tailor or other
                skilled professional? NaijaArtisans helps you discover artisans within your
                neighbourhood and connect with them directly.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link
                  to="/find-artisans"
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold bg-teal-600 hover:bg-teal-500 text-white rounded-lg transition-colors whitespace-nowrap"
                >
                  Find an Artisan
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/register?role=artisan"
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold bg-white/10 hover:bg-white/15 text-white border border-white/20 rounded-lg transition-colors whitespace-nowrap"
                >
                  Join as an Artisan
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="relative h-full min-h-[260px] rounded-xl overflow-hidden border border-white/10 bg-navy-900">
                <img
                  src="/src/assets/images/hero_nigerian_electrician_1796123762308.jpg"
                  alt="Skilled Nigerian electrical professional inspecting a residential panel"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-navy-950/85 via-navy-950/20 to-transparent flex items-end p-5">
                  <div className="text-xs text-slate-200 flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-teal-400 shrink-0" />
                    <span>Every listed artisan profile is reviewed by an administrator before going live.</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Search Interface */}
          <form
            onSubmit={handleSearch}
            className="mt-10 bg-white text-slate-900 rounded-xl p-4 sm:p-5 border border-slate-200 shadow-lg"
            aria-label="Search for skilled artisans"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
              <div className="lg:col-span-2">
                <label htmlFor="hero-service" className="block text-xs font-semibold text-slate-600 mb-1">
                  What service are you looking for?
                </label>
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    id="hero-service"
                    type="text"
                    value={keyword}
                    onChange={(e) => setKeyword(e.target.value)}
                    placeholder="Electrician, POP, Mechanic, Tailor..."
                    className="w-full pl-9 pr-3 py-2.5 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-600 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="hero-category" className="block text-xs font-semibold text-slate-600 mb-1">
                  Select a category
                </label>
                <select
                  id="hero-category"
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full px-3 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:ring-2 focus:ring-teal-600 focus:outline-none"
                >
                  <option value="">All Categories</option>
                  {displayCategories.map((c) => (
                    <option key={c.categoryId} value={c.categoryId}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="hero-state" className="block text-xs font-semibold text-slate-600 mb-1">
                  Select a state
                </label>
                <select
                  id="hero-state"
                  value={stateName}
                  onChange={(e) => {
                    setStateName(e.target.value);
                    setLga('');
                    setNeighbourhood('');
                  }}
                  className="w-full px-3 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:ring-2 focus:ring-teal-600 focus:outline-none"
                >
                  {NIGERIA_LOCATIONS.map((st) => (
                    <option key={st.name} value={st.name}>
                      {st.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="hero-lga" className="block text-xs font-semibold text-slate-600 mb-1">
                  Select an LGA
                </label>
                <select
                  id="hero-lga"
                  value={lga}
                  onChange={(e) => {
                    setLga(e.target.value);
                    setNeighbourhood('');
                  }}
                  className="w-full px-3 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:ring-2 focus:ring-teal-600 focus:outline-none"
                >
                  <option value="">All LGAs</option>
                  {lgaOptions.map((item) => (
                    <option key={item.name} value={item.name}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col justify-between">
                <label htmlFor="hero-area" className="block text-xs font-semibold text-slate-600 mb-1">
                  City or neighbourhood
                </label>
                <div className="flex gap-2">
                  <select
                    id="hero-area"
                    value={neighbourhood}
                    onChange={(e) => setNeighbourhood(e.target.value)}
                    className="w-full px-3 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:ring-2 focus:ring-teal-600 focus:outline-none"
                  >
                    <option value="">All Areas</option>
                    {neighbourhoodOptions.map((n) => (
                      <option key={n} value={n}>
                        {n}
                      </option>
                    ))}
                  </select>
                  <button
                    type="submit"
                    className="px-4 py-2.5 text-sm font-semibold bg-navy-900 hover:bg-navy-800 text-white rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Search
                  </button>
                </div>
              </div>
            </div>
          </form>
        </div>
      </section>

      {/* Popular Categories */}
      <section className="py-16 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-navy-900">
                Popular Categories
              </h2>
              <p className="mt-1.5 text-sm text-slate-600">
                Select a trade to browse approved professionals in your area.
              </p>
            </div>
            <Link
              to="/categories"
              className="text-sm font-semibold text-teal-700 hover:text-teal-800 inline-flex items-center gap-1 whitespace-nowrap"
            >
              View all categories
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {displayCategories.map((cat) => (
              <Link
                key={cat.categoryId}
                to={`/find-artisans?category=${encodeURIComponent(cat.categoryId)}`}
                className="group p-5 bg-slate-50 border border-slate-200 rounded-xl hover:bg-white hover:border-teal-600 transition-colors flex items-start gap-4"
              >
                <div className="w-10 h-10 rounded-lg bg-navy-900 text-white flex items-center justify-center shrink-0 group-hover:bg-teal-600 transition-colors">
                  <CategoryIcon name={cat.icon} className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-navy-900 group-hover:text-teal-700">
                    {cat.name}
                  </h3>
                  <p className="text-xs text-slate-600 mt-1 line-clamp-2">{cat.description}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Artisans (Real Firestore Query Only) */}
      <section className="py-16 bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-navy-900">
                Featured Artisans
              </h2>
              <p className="mt-1.5 text-sm text-slate-600">
                Active, administrator-approved professionals currently highlighted on NaijaArtisans.
              </p>
            </div>
            <Link
              to="/find-artisans"
              className="text-sm font-semibold text-navy-900 hover:text-teal-700 inline-flex items-center gap-1 whitespace-nowrap"
            >
              Browse full directory
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {loadingFeatured ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="bg-white border border-slate-200 rounded-xl h-80 animate-pulse"
                />
              ))}
            </div>
          ) : featuredArtisans.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredArtisans.map((artisan) => (
                <ArtisanCard key={artisan.artisanId} artisan={artisan} isFeatured />
              ))}
            </div>
          ) : (
            <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
              <Wrench className="w-8 h-8 text-slate-400 mx-auto mb-3" />
              <h3 className="text-base font-bold text-navy-900">
                No Featured Artisans Active Right Now
              </h3>
              <p className="text-sm text-slate-600 mt-1 max-w-md mx-auto">
                Search the live directory to discover all approved artisans in Port Harcourt and
                surrounding areas, or register your trade to get listed.
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-3">
                <Link
                  to="/find-artisans"
                  className="px-4 py-2 text-sm font-semibold bg-navy-900 text-white rounded-lg hover:bg-navy-800"
                >
                  Search Directory
                </Link>
                <Link
                  to="/register?role=artisan"
                  className="px-4 py-2 text-sm font-semibold border border-slate-300 text-navy-900 rounded-lg hover:bg-slate-50"
                >
                  Join as an Artisan
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* How It Works & Craft Showcase */}
      <section className="py-16 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-navy-900">
              How NaijaArtisans Works
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Three direct steps from searching your neighbourhood to getting the job done.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-6 bg-slate-50 border border-slate-200 rounded-xl">
              <p className="font-mono text-xs font-semibold text-teal-700 mb-2">Step 01</p>
              <h3 className="text-lg font-bold text-navy-900 mb-2">Search for a Service</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Pick a trade category and filter by Rivers State, LGA, and exact neighbourhood such
                as Woji, GRA, Rumuokoro, Choba, or Ada George.
              </p>
            </div>

            <div className="p-6 bg-slate-50 border border-slate-200 rounded-xl">
              <p className="font-mono text-xs font-semibold text-teal-700 mb-2">Step 02</p>
              <h3 className="text-lg font-bold text-navy-900 mb-2">Find an Artisan</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Compare administrator-approved profiles, portfolio work photos, years of
                experience, availability status, and verified customer reviews.
              </p>
            </div>

            <div className="p-6 bg-slate-50 border border-slate-200 rounded-xl">
              <p className="font-mono text-xs font-semibold text-teal-700 mb-2">Step 03</p>
              <h3 className="text-lg font-bold text-navy-900 mb-2">Contact the Artisan</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Reach out directly via telephone call or WhatsApp, save trusted professionals to
                your customer favourites, and leave honest feedback after completion.
              </p>
            </div>
          </div>

          {/* Editorial Craft Scenes */}
          <div className="mt-14 grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                src: '/src/assets/images/craft_nigerian_plumber_1796123761854.jpg',
                label: 'Plumbing & Pipework',
              },
              {
                src: '/src/assets/images/craft_nigerian_carpenter_1796123761974.jpg',
                label: 'Carpentry & Woodcraft',
              },
              {
                src: '/src/assets/images/craft_nigerian_mechanic_1796123762865.jpg',
                label: 'Automobile Diagnostics',
              },
              {
                src: '/src/assets/images/craft_nigerian_tailor_1796123762031.jpg',
                label: 'Fashion & Bespoke Tailoring',
              },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-xl overflow-hidden border border-slate-200 bg-slate-100"
              >
                <div className="aspect-[4/3]">
                  <img
                    src={item.src}
                    alt={`${item.label} trade illustration`}
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                </div>
                <p className="px-3.5 py-2.5 text-xs font-semibold text-navy-900 bg-white">
                  {item.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Artisan Registration Callout */}
      <section className="py-16 bg-navy-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8">
            <h2 className="font-display text-2xl sm:text-3xl font-bold">
              Are you a skilled artisan in Port Harcourt or across Nigeria?
            </h2>
            <p className="mt-3 text-slate-300 text-sm sm:text-base max-w-2xl leading-relaxed">
              Create your free NaijaArtisans profile, showcase photos of your completed work, list
              your neighbourhood coverage, and connect directly with nearby customers once approved.
            </p>
            <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-xs text-slate-300">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-teal-400" />
                Free standard profile listing
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-teal-400" />
                Direct phone &amp; WhatsApp inquiries
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-teal-400" />
                Neighbourhood-level discovery
              </span>
            </div>
          </div>
          <div className="lg:col-span-4 lg:text-right">
            <Link
              to="/register?role=artisan"
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold bg-teal-600 hover:bg-teal-500 text-white rounded-lg transition-colors whitespace-nowrap"
            >
              Register as an Artisan
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
