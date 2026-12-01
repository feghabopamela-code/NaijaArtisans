import type { Timestamp } from 'firebase/firestore';
import type { ArtisanProfile } from '../types';

export function formatNigerianInternationalPhone(rawPhone: string): string {
  const digits = rawPhone.replace(/[^\d+]/g, '');
  if (!digits) return '';
  if (digits.startsWith('+234')) {
    return digits.replace('+', '');
  }
  if (digits.startsWith('234') && digits.length >= 13) {
    return digits;
  }
  if (digits.startsWith('0') && digits.length === 11) {
    return `234${digits.slice(1)}`;
  }
  const cleanDigits = digits.replace(/\+/g, '');
  return cleanDigits.startsWith('234') ? cleanDigits : `234${cleanDigits}`;
}

export function toTelLink(phone: string): string {
  const cleaned = phone.replace(/[^\d+]/g, '');
  return cleaned ? `tel:${cleaned}` : '#';
}

export function toWhatsAppLink(phone: string, artisanName?: string): string {
  const intl = formatNigerianInternationalPhone(phone);
  if (!intl) return '#';
  const greeting = artisanName
    ? `Hello ${artisanName}, I found your profile on NaijaArtisans and would like to inquire about your service.`
    : 'Hello, I found your profile on NaijaArtisans and would like to inquire about your service.';
  return `https://wa.me/${intl}?text=${encodeURIComponent(greeting)}`;
}

export function isSafeImageUrl(url?: string): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  return (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('/')
  );
}

export function isSafeExternalUrl(url?: string): boolean {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function formatTimestamp(ts?: Timestamp | Date | null): string {
  if (!ts) return '—';
  const date = ts instanceof Date ? ts : typeof (ts as Timestamp).toDate === 'function' ? (ts as Timestamp).toDate() : null;
  if (!date) return '—';
  return new Intl.DateTimeFormat('en-NG', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function formatDateTime(ts?: Timestamp | Date | null): string {
  if (!ts) return '—';
  const date = ts instanceof Date ? ts : typeof (ts as Timestamp).toDate === 'function' ? (ts as Timestamp).toDate() : null;
  if (!date) return '—';
  return new Intl.DateTimeFormat('en-NG', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function computeProfileCompletion(profile: Partial<ArtisanProfile> | null): {
  percent: number;
  missing: string[];
} {
  if (!profile) {
    return { percent: 0, missing: ['Complete your artisan profile'] };
  }
  const checks: Array<{ ok: boolean; label: string }> = [
    { ok: Boolean(profile.fullName?.trim()), label: 'Full name' },
    { ok: Boolean(profile.phoneNumber?.trim()), label: 'Phone number' },
    { ok: Boolean(profile.whatsappNumber?.trim()), label: 'WhatsApp number' },
    { ok: Boolean(profile.categoryId && profile.occupation?.trim()), label: 'Trade & occupation' },
    { ok: Boolean(profile.description && profile.description.trim().length >= 20), label: 'Professional bio' },
    { ok: Boolean(profile.state && profile.lga && profile.neighbourhood), label: 'Structured location' },
    { ok: Boolean(profile.profileImage), label: 'Profile photograph' },
    { ok: Boolean(profile.portfolioImages && profile.portfolioImages.length > 0), label: 'Work portfolio photo' },
  ];
  const completed = checks.filter((c) => c.ok).length;
  return {
    percent: Math.round((completed / checks.length) * 100),
    missing: checks.filter((c) => !c.ok).map((c) => c.label),
  };
}

export function slugifyId(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
}
