import { useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, MessageCircle, Phone, Star, User } from 'lucide-react';
import type { ArtisanProfile } from '../types';
import { isSafeImageUrl, toTelLink, toWhatsAppLink } from '../lib/utils';

interface ArtisanCardProps {
  artisan: ArtisanProfile;
  isFeatured?: boolean;
  onContactClick?: (artisan: ArtisanProfile) => void;
}

const AVAILABILITY_LABEL: Record<ArtisanProfile['availabilityStatus'], string> = {
  available: 'Available now',
  busy: 'Currently busy',
  unavailable: 'Unavailable',
};

export function ArtisanCard({ artisan, isFeatured, onContactClick }: ArtisanCardProps) {
  const [imgError, setImgError] = useState(false);
  const showImage = isSafeImageUrl(artisan.profileImage) && !imgError;

  const initials = artisan.fullName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');

  return (
    <article className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col justify-between transition-colors hover:border-slate-300">
      <div>
        <div className="aspect-[4/3] bg-slate-100 relative overflow-hidden">
          {showImage ? (
            <img
              src={artisan.profileImage}
              alt={`${artisan.fullName} — ${artisan.occupation}`}
              referrerPolicy="no-referrer"
              loading="lazy"
              onError={() => setImgError(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-navy-900 to-navy-700 flex flex-col items-center justify-center text-white p-4">
              {initials ? (
                <span className="text-2xl font-display font-bold tracking-tight">{initials}</span>
              ) : (
                <User className="w-10 h-10 text-slate-300" />
              )}
              <span className="text-xs text-slate-300 mt-1">{artisan.occupation}</span>
            </div>
          )}
        </div>

        <div className="p-5">
          {/* Unboxed metadata kicker */}
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 mb-1.5">
            {isFeatured && (
              <>
                <span className="font-semibold text-teal-700">Featured</span>
                <span aria-hidden="true">·</span>
              </>
            )}
            <span>{artisan.categoryName || artisan.occupation}</span>
            <span aria-hidden="true">·</span>
            <span
              className={
                artisan.availabilityStatus === 'available'
                  ? 'text-emerald-700 font-medium'
                  : artisan.availabilityStatus === 'busy'
                    ? 'text-amber-700 font-medium'
                    : 'text-slate-500'
              }
            >
              {AVAILABILITY_LABEL[artisan.availabilityStatus]}
            </span>
          </div>

          <h3 className="text-lg font-bold text-navy-900 leading-snug mb-1">
            <Link to={`/artisan/${artisan.artisanId}`} className="hover:text-teal-700 transition-colors">
              {artisan.fullName}
            </Link>
          </h3>

          <p className="text-sm font-medium text-slate-700 mb-3">{artisan.occupation}</p>

          <div className="space-y-1.5 text-xs text-slate-600 mb-4">
            <div className="flex items-start gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                {artisan.neighbourhood}, {artisan.lga}, {artisan.state}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-x-2 text-slate-500 tabular-nums">
              {typeof artisan.experienceYears === 'number' && (
                <span>
                  {artisan.experienceYears} {artisan.experienceYears === 1 ? 'yr' : 'yrs'} experience
                </span>
              )}
              {typeof artisan.reviewCount === 'number' &&
                artisan.reviewCount > 0 &&
                typeof artisan.averageRating === 'number' && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 text-slate-700 font-medium">
                      <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" aria-hidden="true" />
                      {artisan.averageRating.toFixed(1)} ({artisan.reviewCount})
                    </span>
                  </>
                )}
            </div>
          </div>
        </div>
      </div>

      <div className="px-5 pb-5 pt-3 border-t border-slate-100 space-y-2.5">
        <div className="grid grid-cols-2 gap-2">
          <a
            href={toTelLink(artisan.phoneNumber)}
            onClick={() => onContactClick?.(artisan)}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-navy-900 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap"
          >
            <Phone className="w-3.5 h-3.5" aria-hidden="true" />
            Call
          </a>
          <a
            href={toWhatsAppLink(artisan.whatsappNumber || artisan.phoneNumber, artisan.fullName)}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => onContactClick?.(artisan)}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-teal-600 hover:bg-teal-700 rounded-lg transition-colors whitespace-nowrap"
          >
            <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
            WhatsApp
          </a>
        </div>
        <Link
          to={`/artisan/${artisan.artisanId}`}
          className="block w-full text-center px-3 py-2 text-xs font-semibold text-navy-900 border border-slate-200 hover:border-navy-900 rounded-lg transition-colors whitespace-nowrap"
        >
          View Profile Details
        </Link>
      </div>
    </article>
  );
}
