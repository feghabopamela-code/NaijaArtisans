import React, { useState } from 'react';
import { Plus, Upload } from 'lucide-react';
import { CategoryIcon } from '../../components/CategoryIcon';
import { DashboardLayout } from '../../components/DashboardLayout';
import { SEO } from '../../components/SEO';
import { useAuth } from '../../context/AuthContext';
import { useAdminWorkspace } from '../../hooks/useAdminWorkspace';
import { slugifyId } from '../../lib/utils';
import { saveCategory, seedDefaultCategories } from '../../services/firestoreService';
import { uploadValidatedImage } from '../../services/storageService';
import type { Category } from '../../types';

const AVAILABLE_ICONS = [
  'Zap',
  'Droplets',
  'Hammer',
  'HardHat',
  'Paintbrush',
  'Car',
  'Wind',
  'Sparkles',
  'Scissors',
  'Flame',
  'Sprout',
  'Wrench',
];

export function AdminCategoriesPage() {
  const { firebaseUser } = useAuth();
  const { categories, loading, reload } = useAdminWorkspace();

  const [editing, setEditing] = useState<Category | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [icon, setIcon] = useState('Wrench');
  const [image, setImage] = useState('');
  const [active, setActive] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [msg, setMsg] = useState('');

  const startNew = () => {
    setEditing(null);
    setName('');
    setDescription('');
    setIcon('Wrench');
    setImage('');
    setActive(true);
  };

  const startEdit = (c: Category) => {
    setEditing(c);
    setName(c.name);
    setDescription(c.description);
    setIcon(c.icon);
    setImage(c.image || '');
    setActive(c.active);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !firebaseUser) return;
    setUploading(true);
    try {
      const res = await uploadValidatedImage(file, 'categories', firebaseUser.uid);
      setImage(res.url);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg('');
    try {
      const catId = editing ? editing.categoryId : slugifyId(name) || `cat_${Date.now()}`;
      await saveCategory(
        {
          categoryId: catId,
          name,
          description,
          icon,
          image,
          active,
        },
        !editing
      );
      setMsg(editing ? 'Category updated.' : 'Category created.');
      startNew();
      await reload();
    } finally {
      setSaving(false);
    }
  };

  const handleSeed = async () => {
    setSaving(true);
    try {
      const added = await seedDefaultCategories();
      setMsg(`Initialized ${added} default categories in Firestore.`);
      await reload();
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout
      roleScope="admin"
      title="Category Management"
      subtitle="Create, edit, activate, or deactivate trade categories"
    >
      <SEO title="Category Management" />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5">
          <form
            onSubmit={handleSubmit}
            className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-navy-900">
                {editing ? `Edit: ${editing.name}` : 'Create Category'}
              </h2>
              {editing && (
                <button
                  type="button"
                  onClick={startNew}
                  className="text-xs font-semibold text-teal-700 cursor-pointer"
                >
                  + New
                </button>
              )}
            </div>

            {msg && (
              <div className="p-2.5 bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs rounded-lg">
                {msg}
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Category Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Description</label>
              <textarea
                rows={3}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Icon</label>
              <select
                value={icon}
                onChange={(e) => setIcon(e.target.value)}
                className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg bg-white"
              >
                {AVAILABLE_ICONS.map((ic) => (
                  <option key={ic} value={ic}>
                    {ic}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Category Image (Optional)
              </label>
              <label className="inline-flex items-center gap-2 px-3 py-2 text-xs font-semibold border border-slate-300 rounded-lg cursor-pointer hover:bg-slate-50">
                <Upload className="w-3.5 h-3.5" />
                {uploading ? 'Uploading...' : 'Upload Image'}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleImageUpload}
                  className="sr-only"
                />
              </label>
            </div>

            <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700">
              <input
                type="checkbox"
                checked={active}
                onChange={(e) => setActive(e.target.checked)}
              />
              Category is active and visible in public search
            </label>

            <button
              type="submit"
              disabled={saving || uploading}
              className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 text-sm font-semibold bg-navy-900 text-white rounded-lg hover:bg-navy-800 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              {saving ? 'Saving...' : editing ? 'Update Category' : 'Create Category'}
            </button>
          </form>
        </div>

        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-navy-900">
              All Categories ({categories.length})
            </h2>
            <button
              type="button"
              onClick={() => void handleSeed()}
              disabled={saving}
              className="px-3 py-1.5 text-xs font-semibold bg-teal-600 text-white rounded-lg hover:bg-teal-700 cursor-pointer"
            >
              Seed 12 Default Categories
            </button>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
            {loading ? (
              <div className="h-40 animate-pulse bg-slate-100" />
            ) : categories.length === 0 ? (
              <p className="p-8 text-sm text-slate-500 text-center">
                No categories in Firestore yet. Click &ldquo;Seed 12 Default Categories&rdquo; above
                to initialize them.
              </p>
            ) : (
              categories.map((cat) => (
                <div key={cat.categoryId} className="p-4 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-lg bg-navy-900 text-white flex items-center justify-center shrink-0">
                      <CategoryIcon name={cat.icon} className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-navy-900 truncate">
                        {cat.name}{' '}
                        <span
                          className={`text-xs font-medium ${
                            cat.active ? 'text-emerald-700' : 'text-slate-400'
                          }`}
                        >
                          · {cat.active ? 'Active' : 'Inactive'}
                        </span>
                      </p>
                      <p className="text-xs text-slate-500 truncate">{cat.description}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => startEdit(cat)}
                      className="px-3 py-1.5 text-xs font-medium border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        void saveCategory(
                          {
                            categoryId: cat.categoryId,
                            name: cat.name,
                            description: cat.description,
                            icon: cat.icon,
                            image: cat.image,
                            active: !cat.active,
                          },
                          false
                        ).then(reload)
                      }
                      className="px-3 py-1.5 text-xs font-medium border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer"
                    >
                      {cat.active ? 'Deactivate' : 'Activate'}
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
