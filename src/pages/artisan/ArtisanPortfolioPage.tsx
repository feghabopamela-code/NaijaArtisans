import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Trash2, Upload } from 'lucide-react';
import { DashboardLayout } from '../../components/DashboardLayout';
import { SEO } from '../../components/SEO';
import { useAuth } from '../../context/AuthContext';
import { useArtisanWorkspace } from '../../hooks/useArtisanWorkspace';
import { updateArtisanPhotos } from '../../services/firestoreService';
import { uploadValidatedImage } from '../../services/storageService';

export function ArtisanPortfolioPage() {
  const { firebaseUser, emailVerified } = useAuth();
  const { artisan, loading, reload } = useArtisanWorkspace();
  const [profileImage, setProfileImage] = useState('');
  const [portfolioImages, setPortfolioImages] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (artisan) {
      setProfileImage(artisan.profileImage || '');
      setPortfolioImages(artisan.portfolioImages || []);
    }
  }, [artisan]);

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !firebaseUser) return;
    setError('');
    setMessage('');
    setUploading(true);
    try {
      const res = await uploadValidatedImage(file, 'profiles', firebaseUser.uid);
      setProfileImage(res.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const handlePortfolioUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length || !firebaseUser) return;
    setError('');
    setMessage('');
    setUploading(true);
    try {
      const added: string[] = [];
      for (const f of files.slice(0, 12 - portfolioImages.length)) {
        const res = await uploadValidatedImage(f, 'portfolios', firebaseUser.uid);
        added.push(res.url);
      }
      setPortfolioImages((prev) => [...prev, ...added].slice(0, 12));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Portfolio upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async () => {
    if (!artisan || !emailVerified) return;
    setSaving(true);
    setError('');
    setMessage('');
    try {
      await updateArtisanPhotos(artisan.artisanId, profileImage, portfolioImages);
      setMessage('Profile and portfolio images saved successfully.');
      await reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save images.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout
      roleScope="artisan"
      title="Portfolio & Photos"
      subtitle="Upload profile photo and completed project photographs (JPEG, PNG, WebP · max 3 MB)"
    >
      <SEO title="Artisan Portfolio" />

      {loading ? (
        <div className="h-64 bg-white border border-slate-200 rounded-xl animate-pulse" />
      ) : !artisan ? (
        <div className="bg-white border border-slate-200 rounded-xl p-8 text-center">
          <p className="text-sm text-slate-600 mb-4">
            Create and submit your artisan profile first before managing your portfolio gallery.
          </p>
          <Link
            to="/artisan/profile"
            className="inline-flex px-4 py-2 text-sm font-semibold bg-navy-900 text-white rounded-lg"
          >
            Go to My Profile
          </Link>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-6">
          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-lg">
              {error}
            </div>
          )}
          {message && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs rounded-lg">
              {message}
            </div>
          )}

          <div>
            <h2 className="text-sm font-bold text-navy-900 mb-3">Profile Photograph</h2>
            <div className="flex items-center gap-4">
              {profileImage ? (
                <img
                  src={profileImage}
                  alt="Artisan profile"
                  className="w-24 h-24 rounded-xl object-cover border border-slate-200"
                />
              ) : (
                <div className="w-24 h-24 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center text-xs text-slate-400">
                  No photo
                </div>
              )}
              <label className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-navy-900 border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer">
                <Upload className="w-4 h-4" />
                {uploading ? 'Uploading...' : 'Change Profile Photo'}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleAvatarUpload}
                  disabled={uploading || !emailVerified}
                  className="sr-only"
                />
              </label>
            </div>
          </div>

          <div className="border-t border-slate-100 pt-6">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-bold text-navy-900">
                Work Portfolio ({portfolioImages.length}/12)
              </h2>
              <label className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-navy-900 text-white rounded-lg hover:bg-navy-800 cursor-pointer">
                <Upload className="w-4 h-4" />
                Add Work Photos
                <input
                  type="file"
                  multiple
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handlePortfolioUpload}
                  disabled={uploading || portfolioImages.length >= 12 || !emailVerified}
                  className="sr-only"
                />
              </label>
            </div>

            {portfolioImages.length === 0 ? (
              <p className="text-sm text-slate-500">
                No portfolio images uploaded yet. Clear photos of completed jobs build customer
                trust.
              </p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {portfolioImages.map((img, idx) => (
                  <div key={img + idx} className="relative rounded-xl overflow-hidden border border-slate-200 aspect-[4/3]">
                    <img
                      src={img}
                      alt={`Work sample ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setPortfolioImages((prev) => prev.filter((_, i) => i !== idx))
                      }
                      className="absolute top-2 right-2 bg-rose-600 text-white p-1.5 rounded-lg cursor-pointer"
                      aria-label="Delete photo"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex justify-end pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={() => void handleSave()}
              disabled={saving || uploading || !emailVerified}
              className="px-5 py-2.5 text-sm font-semibold bg-teal-600 hover:bg-teal-700 text-white rounded-lg cursor-pointer disabled:opacity-60"
            >
              {saving ? 'Saving...' : 'Save Media Changes'}
            </button>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
