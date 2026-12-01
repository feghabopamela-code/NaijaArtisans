import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Filter, Search, X } from 'lucide-react';
import { ArtisanCard } from '../../components/ArtisanCard';
import { PublicLayout } from '../../components/PublicLayout';
import { SEO } from '../../components/SEO';
import { useAuth } from '../../context/AuthContext';
import {
  fetchApprovedArtisans,
  fetchCategories,
  recordArtisanInteraction,
} from '../../services/firestoreService';
import {
  DEFAULT_CATEGORIES,
  NIGERIA_LOCATIONS,
  type ArtisanProfile,
  type Category,
} from '../../types';

const PAGE_SIZE = 9;

export function FindArtisansPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { emailVerified } = useAuth();

  const [keyword, setKeyword] = useState(searchParams.get('q') || '');
  const [categoryId, setCategoryId] = useState(searchParams.get('category') || '');
  const [stateName, setStateName] = useState(searchParams.get('state') || 'Rivers State');
  const [lga, setLga] = useState(searchParams.get('lga') || '');
  const [areaFilter, setAreaFilter] = useState(searchParams.get('neighbourhood') || '');
  const [availability, setAvailability] = useState(searchParams.get('availability') || '');
  const [sortBy, setSortBy] = useState<'relevance' | 'experience' | 'rating' | 'recent'>('relevance');
  const [page, setPage] = useState(1);

  const [artisans, setArtisans] = useState<ArtisanProfile[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError('');
      try {
        const [approvedList, catList] = await Promise.all([
          fetchApprovedArtisans(),
          fetchCategories(true).catch(() => []),
        ]);
        if (!active) return;
        setArtisans(approvedList);
        setCategories(catList);
      } catch (err) {
        if (!active) return;
        setError(
          err instanceof Error
            ? 'Unable to load artisan directory. Please verify your connection.'
            : 'Error loading directory.'
        );
      } finally {
        if (active) setLoading(false);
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

  const stateObj = useMemo(
    () => NIGERIA_LOCATIONS.find((s) => s.name === stateName) || null,
    [stateName]
  );

  const lgaOptions = useMemo(() => {
    if (stateObj) return stateObj.lgas;
    return NIGERIA_LOCATIONS.flatMap((s) => s.lgas);
  }, [stateObj]);

  const neighbourhoodSuggestions = useMemo(() => {
    if (lga) {
      const found = lgaOptions.find((item) => item.name === lga);
      return found ? [...found.neighbourhoods].sort((a, b) => a.localeCompare(b)) : [];
    }
    return Array.from(new Set(lgaOptions.flatMap((item) => item.neighbourhoods))).sort((a, b) =>
      a.localeCompare(b)
    );
  }, [lga, lgaOptions]);

  const filteredArtisans = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    const areaQ = areaFilter.trim().toLowerCase();

    const matched = artisans.filter((a) => {
      if (a.approvalStatus !== 'approved') return false;
      if (categoryId && a.categoryId !== categoryId) return false;
      if (stateName && a.state.toLowerCase() !== stateName.toLowerCase()) return false;
      if (lga && a.lga.toLowerCase() !== lga.toLowerCase()) return false;
      if (availability && a.availabilityStatus !== availability) return false;

      if (areaQ) {
        const areaMatch =
          a.neighbourhood.toLowerCase().includes(areaQ) ||
          a.city.toLowerCase().includes(areaQ);
        if (!areaMatch) return false;
      }

      if (q) {
        const searchable = [
          a.fullName,
          a.occupation,
          a.categoryName || '',
          a.description,
          a.neighbourhood,
          a.city,
          a.lga,
          ...(a.additionalSkills || []),
        ]
          .join(' ')
          .toLowerCase();
        if (!searchable.includes(q)) return false;
      }
      return true;
    });

    return [...matched].sort((a, b) => {
      // Prioritise exact neighbourhood match first
      if (areaQ) {
        const aExact = a.neighbourhood.toLowerCase() === areaQ ? 1 : 0;
        const bExact = b.neighbourhood.toLowerCase() === areaQ ? 1 : 0;
        if (aExact !== bExact) return bExact - aExact;
      }

      if (sortBy === 'experience') {
        return (b.experienceYears || 0) - (a.experienceYears || 0);
      }
      if (sortBy === 'rating') {
        return (b.averageRating || 0) - (a.averageRating || 0);
      }
      if (sortBy === 'recent') {
        return (b.updatedAt?.toMillis?.() || 0) - (a.updatedAt?.toMillis?.() || 0);
      }
      // relevance: available first, then rating, then experience
      const availScore = (status: ArtisanProfile['availabilityStatus']) =>
        status === 'available' ? 2 : status === 'busy' ? 1 : 0;
      const diffAvail = availScore(b.availabilityStatus) - availScore(a.availabilityStatus);
      if (diffAvail !== 0) return diffAvail;
      return (b.averageRating || 0) - (a.averageRating || 0);
    });
  }, [artisans, keyword, categoryId, stateName, lga, areaFilter, availability, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredArtisans.length / PAGE_SIZE));
  const paginated = filteredArtisans.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const clearFilters = () => {
    setKeyword('');
    setCategoryId('');
    setStateName('Rivers State');
    setLga('');
    setAreaFilter('');
    setAvailability('');
    setSortBy('relevance');
    setPage(1);
    setSearchParams({});
  };

  const handleContactClick = (artisan: ArtisanProfile) => {
    if (emailVerified) {
      void recordArtisanInteraction(artisan.artisanId, 'contactClicks', artisan.contactClicks || 0);
    }
  };

  return (
    <PublicLayout>
      <SEO
        title="Find Artisans Directory"
        description="Search verified and approved electricians, plumbers, carpenters, mechanics, and local tradespeople across Rivers State."
      />

      <div className="bg-navy-900 text-white py-10 border-b border-navy-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="font-display text-2xl sm:text-3xl font-bold">Find Artisans Directory</h1>
          <p className="mt-1.5 text-sm text-slate-300">
            Browse administrator-approved artisans across Rivers State by trade, skills, LGA, and neighbourhood.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Filter Panel */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 mb-8 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-sm font-bold text-navy-900">
              <Filter className="w-4 h-4 text-teal-600" />
              <span>Filter Directory</span>
            </div>
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-rose-700 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              Clear filters
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="lg:col-span-2 relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={keyword}
                onChange={(e) => {
                  setKeyword(e.target.value);
                  setPage(1);
                }}
                placeholder="Search by artisan name, occupation, or skill..."
                aria-label="Search by name, occupation, or skill"
                className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-600 focus:outline-none"
              />
            </div>

            <select
              value={categoryId}
              onChange={(e) => {
                setCategoryId(e.target.value);
                setPage(1);
              }}
              aria-label="Filter by category"
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:ring-2 focus:ring-teal-600 focus:outline-none"
            >
              <option value="">All Categories</option>
              {displayCategories.map((c) => (
                <option key={c.categoryId} value={c.categoryId}>
                  {c.name}
                </option>
              ))}
            </select>

            <select
              value={availability}
              onChange={(e) => {
                setAvailability(e.target.value);
                setPage(1);
              }}
              aria-label="Filter by availability"
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:ring-2 focus:ring-teal-600 focus:outline-none"
            >
              <option value="">Any Availability</option>
              <option value="available">Available now</option>
              <option value="busy">Currently busy</option>
              <option value="unavailable">Unavailable</option>
            </select>

            <select
              value={stateName}
              onChange={(e) => {
                setStateName(e.target.value);
                setLga('');
                setAreaFilter('');
                setPage(1);
              }}
              aria-label="Filter by state"
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:ring-2 focus:ring-teal-600 focus:outline-none"
            >
              {NIGERIA_LOCATIONS.map((s) => (
                <option key={s.name} value={s.name}>
                  {s.name}
                </option>
              ))}
            </select>

            <select
              value={lga}
              onChange={(e) => {
                setLga(e.target.value);
                setPage(1);
              }}
              aria-label="Filter by LGA"
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:ring-2 focus:ring-teal-600 focus:outline-none"
            >
              <option value="">All LGAs</option>
              {lgaOptions.map((item) => (
                <option key={item.name} value={item.name}>
                  {item.name}
                </option>
              ))}
            </select>

            <div>
              <input
                type="text"
                value={areaFilter}
                onChange={(e) => {
                  setAreaFilter(e.target.value);
                  setPage(1);
                }}
                list="directory-areas"
                placeholder="City or neighbourhood (e.g. Woji, GRA)"
                aria-label="Filter by city or neighbourhood"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-600 focus:outline-none"
              />
              <datalist id="directory-areas">
                {neighbourhoodSuggestions.map((n) => (
                  <option key={n} value={n} />
                ))}
              </datalist>
            </div>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              aria-label="Sort results"
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:ring-2 focus:ring-teal-600 focus:outline-none"
            >
              <option value="relevance">Sort: Neighbourhood &amp; Availability</option>
              <option value="experience">Sort: Most Experienced</option>
              <option value="rating">Sort: Highest Rated</option>
              <option value="recent">Sort: Recently Updated</option>
            </select>
          </div>
        </div>

        {/* Results Meta */}
        <div className="flex items-center justify-between mb-6 text-sm text-slate-600">
          <p className="tabular-nums">
            Showing <span className="font-semibold text-navy-900">{filteredArtisans.length}</span>{' '}
            approved {filteredArtisans.length === 1 ? 'artisan' : 'artisans'}
          </p>
        </div>

        {/* States */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className="bg-white border border-slate-200 rounded-xl h-80 animate-pulse" />
            ))}
          </div>
        ) : error ? (
          <div className="bg-rose-50 border border-rose-200 rounded-xl p-6 text-sm text-rose-800">
            {error}
          </div>
        ) : paginated.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-12 text-center">
            <h2 className="text-lg font-bold text-navy-900">No Matching Artisans Found</h2>
            <p className="text-sm text-slate-600 mt-1.5 max-w-md mx-auto">
              No approved artisans matched your current filters. Try clearing one or more filters
              or searching a neighbouring area.
            </p>
            <button
              type="button"
              onClick={clearFilters}
              className="mt-5 px-4 py-2 text-sm font-semibold bg-navy-900 text-white rounded-lg hover:bg-navy-800 cursor-pointer"
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {paginated.map((artisan) => (
                <ArtisanCard
                  key={artisan.artisanId}
                  artisan={artisan}
                  onContactClick={handleContactClick}
                />
              ))}
            </div>

            {totalPages > 1 && (
              <div className="mt-10 flex items-center justify-center gap-2">
                <button
                  type="button"
                  disabled={page === 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="px-3.5 py-2 text-xs font-semibold border border-slate-300 rounded-lg bg-white disabled:opacity-50 cursor-pointer"
                >
                  Previous
                </button>
                <span className="px-3 text-xs text-slate-600 tabular-nums">
                  Page {page} of {totalPages}
                </span>
                <button
                  type="button"
                  disabled={page === totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="px-3.5 py-2 text-xs font-semibold border border-slate-300 rounded-lg bg-white disabled:opacity-50 cursor-pointer"
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </PublicLayout>
  );
}
