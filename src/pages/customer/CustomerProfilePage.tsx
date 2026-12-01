import React, { useState } from 'react';
import { Upload } from 'lucide-react';
import { DashboardLayout } from '../../components/DashboardLayout';
import { SEO } from '../../components/SEO';
import { useAuth } from '../../context/AuthContext';
import { updateOwnUserProfile } from '../../services/firestoreService';
import { uploadValidatedImage } from '../../services/storageService';

export function CustomerProfilePage() {
  const { firebaseUser, userProfile, emailVerified, refreshAuthAndProfile } = useAuth();
  const [fullName, setFullName] = useState(userProfile?.fullName || '');
  const [phoneNumber, setPhoneNumber] = useState(userProfile?.phoneNumber || '');
  const [profileImage, setProfileImage] = useState(userProfile?.profileImage || '');
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !firebaseUser) return;
    setUploading(true);
    setError('');
    try {
      const res = await uploadValidatedImage(file, 'profiles', firebaseUser.uid);
      setProfileImage(res.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Photo upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser || !emailVerified) return;
    setSaving(true);
    setMessage('');
    setError('');
    try {
      await updateOwnUserProfile(firebaseUser.uid, {
        fullName,
        phoneNumber,
        profileImage,
      });
      await refreshAuthAndProfile();
      setMessage('Customer profile saved.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout
      roleScope="customer"
      title="My Profile"
      subtitle="Keep your contact details up to date"
    >
      <SEO title="Customer Profile" />

      <form
        onSubmit={handleSave}
        className="max-w-xl bg-white border border-slate-200 rounded-xl p-6 space-y-5"
      >
        {message && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs rounded-lg">
            {message}
          </div>
        )}
        {error && (
          <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-lg">
            {error}
          </div>
        )}

        <div className="flex items-center gap-4">
          {profileImage ? (
            <img
              src={profileImage}
              alt="Customer profile"
              className="w-16 h-16 rounded-full object-cover border border-slate-200"
            />
          ) : (
            <div className="w-16 h-16 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-xs text-slate-400">
              Photo
            </div>
          )}
          <label className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-navy-900 border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer">
            <Upload className="w-4 h-4" />
            {uploading ? 'Uploading...' : 'Upload Photo'}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handlePhotoUpload}
              disabled={uploading || !emailVerified}
              className="sr-only"
            />
          </label>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
          <input
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Phone Number</label>
          <input
            type="tel"
            required
            value={phoneNumber}
            onChange={(e) => setPhoneNumber(e.target.value)}
            className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg"
          />
        </div>

        <button
          type="submit"
          disabled={saving || uploading || !emailVerified}
          className="px-5 py-2.5 text-sm font-semibold bg-navy-900 text-white rounded-lg hover:bg-navy-800 cursor-pointer disabled:opacity-60"
        >
          {saving ? 'Saving...' : 'Save Profile'}
        </button>
      </form>
    </DashboardLayout>
  );
}
