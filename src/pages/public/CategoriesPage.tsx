import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { CategoryIcon } from '../../components/CategoryIcon';
import { PublicLayout } from '../../components/PublicLayout';
import { SEO } from '../../components/SEO';
import { fetchCategories } from '../../services/firestoreService';
import { DEFAULT_CATEGORIES, type Category } from '../../types';

export function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCategories(true)
      .then((res) => setCategories(res))
      .catch(() => setCategories([]))
      .finally(() => setLoading(false));
  }, []);

  const list =
    categories.length > 0
      ? categories
      : DEFAULT_CATEGORIES.map((c) => ({ ...c, active: true }));

  return (
    <PublicLayout>
      <SEO
        title="Service Categories"
        description="Explore all skilled trade categories available on NaijaArtisans across Port Harcourt, Rivers State, and Nigeria."
      />

      <div className="bg-navy-900 text-white py-10 border-b border-navy-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="font-display text-2xl sm:text-3xl font-bold">Service Categories</h1>
          <p className="mt-1.5 text-sm text-slate-300">
            Browse trade categories to discover vetted professionals near your neighbourhood.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className="h-36 bg-white border border-slate-200 rounded-xl animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {list.map((cat) => (
              <Link
                key={cat.categoryId}
                to={`/find-artisans?category=${encodeURIComponent(cat.categoryId)}`}
                className="group bg-white border border-slate-200 rounded-xl p-6 hover:border-teal-600 transition-colors flex flex-col justify-between"
              >
                <div>
                  <div className="w-11 h-11 rounded-lg bg-navy-900 text-white flex items-center justify-center mb-4 group-hover:bg-teal-600 transition-colors">
                    <CategoryIcon name={cat.icon} className="w-5 h-5" />
                  </div>
                  <h2 className="text-lg font-bold text-navy-900 group-hover:text-teal-700">
                    {cat.name}
                  </h2>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">{cat.description}</p>
                </div>
                <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700">
                  Find professionals
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </PublicLayout>
  );
}
