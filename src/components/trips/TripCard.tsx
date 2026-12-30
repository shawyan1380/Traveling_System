import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, MapPin, Star, Clock, Users, ArrowLeft, ArrowRight, Sparkles } from 'lucide-react';
import type { Trip } from '../../types';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import { formatPrice, formatNumber } from '../../utils/format';
import { Badge } from '../ui/Badge';

interface TripCardProps {
  trip: Trip;
  layout?: 'grid' | 'list';
}

export const TripCard: React.FC<TripCardProps> = ({ trip, layout = 'grid' }) => {
  const { lang, dir, t, pick } = useLanguage();
  const { user } = useAuth();
  const { isFavorite, toggleFavorite } = useData();
  const { showToast } = useToast();
  const [popping, setPopping] = useState(false);

  const fav = isFavorite(user?.id, trip.id);
  const ArrowIcon = dir === 'rtl' ? ArrowLeft : ArrowRight;

  const handleFavorite = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      showToast(
        lang === 'fa' ? 'برای افزودن به علاقه‌مندی‌ها ابتدا وارد شوید.' : 'Please sign in to save favorites.',
        'info'
      );
      return;
    }
    const added = toggleFavorite(user.id, trip.id);
    setPopping(true);
    window.setTimeout(() => setPopping(false), 320);
    showToast(
      added
        ? lang === 'fa'
          ? 'به علاقه‌مندی‌ها اضافه شد.'
          : 'Added to favorites.'
        : lang === 'fa'
          ? 'از علاقه‌مندی‌ها حذف شد.'
          : 'Removed from favorites.',
      added ? 'success' : 'info'
    );
  };

  if (layout === 'list') {
    return (
      <article className="group surface-card rounded-3xl overflow-hidden flex flex-col sm:flex-row transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-slate-900/10">
        <Link
          to={`/trip/${trip.id}`}
          className="relative sm:w-72 md:w-80 aspect-[16/10] sm:aspect-auto shrink-0 overflow-hidden bg-slate-200"
        >
          <img
            src={trip.coverImage}
            alt={pick(trip.title)}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent" />
          <div className="absolute top-3 start-3 flex flex-wrap gap-1.5">
            <Badge variant="glass">{t.categories[trip.category]}</Badge>
            {trip.featured && (
              <Badge variant="amber">
                <Sparkles className="w-3 h-3" />
                {t.common.featured}
              </Badge>
            )}
          </div>
          <button
            type="button"
            onClick={handleFavorite}
            aria-label={fav ? t.tripDetail.savedInFavorites : t.tripDetail.addToFavorites}
            className={`absolute top-3 end-3 w-9 h-9 rounded-full bg-white/90 backdrop-blur-md flex items-center justify-center shadow-md hover:bg-white transition cursor-pointer ${
              popping ? 'animate-heart-pop' : ''
            }`}
          >
            <Heart
              className={`w-4 h-4 transition-colors ${
                fav ? 'fill-rose-500 text-rose-500' : 'text-slate-600'
              }`}
            />
          </button>
        </Link>

        <div className="flex-1 p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-center justify-between gap-3 mb-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-700">
                <MapPin className="w-3.5 h-3.5" />
                {pick(trip.destination)}، {pick(trip.country)}
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200/70 text-xs font-bold text-amber-800 tabular-nums">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                {formatNumber(trip.rating, lang)}
              </span>
            </div>
            <Link to={`/trip/${trip.id}`}>
              <h3 className="text-lg font-extrabold text-slate-900 group-hover:text-brand-700 transition-colors leading-snug">
                {pick(trip.title)}
              </h3>
            </Link>
            <p className="text-sm text-slate-600 mt-2 line-clamp-2 leading-relaxed">
              {pick(trip.description)}
            </p>
            <div className="flex flex-wrap items-center gap-4 mt-4 text-xs font-medium text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-brand-600" />
                {formatNumber(trip.durationDays, lang)} {t.common.days}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-brand-600" />
                {formatNumber(trip.capacity, lang)} {t.common.people}
              </span>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-4">
            <div>
              <span className="block text-[11px] font-medium text-slate-500">{t.common.perPerson}</span>
              <span className="text-lg font-extrabold text-slate-900 tabular-nums">
                {formatPrice(trip.priceUSD, lang)}
              </span>
            </div>
            <Link
              to={`/trip/${trip.id}`}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-brand-600 text-white text-xs sm:text-sm font-bold transition-colors"
            >
              <span>{t.common.viewDetails}</span>
              <ArrowIcon className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="group surface-card rounded-3xl overflow-hidden flex flex-col transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-900/10">
      {/* Image Container */}
      <Link
        to={`/trip/${trip.id}`}
        className="relative aspect-[4/3] overflow-hidden bg-slate-200 block"
      >
        <img
          src={trip.coverImage}
          alt={pick(trip.title)}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-slate-950/10 to-transparent" />

        {/* Top badges */}
        <div className="absolute top-3 start-3 flex flex-wrap items-center gap-1.5">
          <Badge variant="glass">{t.categories[trip.category]}</Badge>
          {trip.featured && (
            <Badge variant="amber">
              <Sparkles className="w-3 h-3" />
              {t.common.featured}
            </Badge>
          )}
        </div>

        {/* Favorite button */}
        <button
          type="button"
          onClick={handleFavorite}
          aria-label={fav ? t.tripDetail.savedInFavorites : t.tripDetail.addToFavorites}
          className={`absolute top-3 end-3 w-9 h-9 rounded-full bg-white/90 backdrop-blur-md flex items-center justify-center shadow-md hover:bg-white transition cursor-pointer ${
            popping ? 'animate-heart-pop' : ''
          }`}
        >
          <Heart
            className={`w-4 h-4 transition-colors ${
              fav ? 'fill-rose-500 text-rose-500' : 'text-slate-600'
            }`}
          />
        </button>

        {/* Bottom image overlay info */}
        <div className="absolute bottom-3 start-3 end-3 flex items-center justify-between gap-2 text-white">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold drop-shadow">
            <MapPin className="w-3.5 h-3.5 text-brand-300" />
            {pick(trip.destination)} · {pick(trip.country)}
          </span>
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-black/45 backdrop-blur-md text-xs font-bold tabular-nums">
            <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
            {formatNumber(trip.rating, lang)}
          </span>
        </div>
      </Link>

      {/* Body */}
      <div className="p-5 flex-1 flex flex-col">
        <Link to={`/trip/${trip.id}`} className="block">
          <h3 className="text-base sm:text-[17px] font-extrabold text-slate-900 group-hover:text-brand-700 transition-colors leading-snug line-clamp-2 min-h-[2.75rem]">
            {pick(trip.title)}
          </h3>
        </Link>

        <p className="text-xs sm:text-sm text-slate-500 mt-2 line-clamp-2 leading-relaxed">
          {pick(trip.description)}
        </p>

        <div className="flex items-center gap-4 mt-4 text-xs font-medium text-slate-500">
          <span className="inline-flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-brand-600" />
            {formatNumber(trip.durationDays, lang)} {t.common.days}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Users className="w-3.5 h-3.5 text-brand-600" />
            {formatNumber(trip.capacity, lang)} {t.common.people}
          </span>
        </div>

        {/* Footer */}
        <div className="mt-auto pt-4 border-t border-slate-100 flex items-end justify-between gap-3">
          <div>
            <span className="block text-[11px] font-medium text-slate-500">
              {t.common.perPerson}
            </span>
            <span className="text-base sm:text-lg font-extrabold text-slate-900 tabular-nums">
              {formatPrice(trip.priceUSD, lang)}
            </span>
          </div>
          <Link
            to={`/trip/${trip.id}`}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-brand-50 hover:bg-brand-600 text-brand-700 hover:text-white text-xs font-bold transition-colors shrink-0"
          >
            <span>{t.common.viewDetails}</span>
            <ArrowIcon className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </article>
  );
};
