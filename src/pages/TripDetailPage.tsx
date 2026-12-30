import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  MapPin,
  Star,
  Clock,
  Users,
  Calendar,
  Heart,
  Share2,
  CheckCircle2,
  ArrowLeft,
  ArrowRight,
  Wand2,
  ShieldCheck,
  Minus,
  Plus,
  Sparkles,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  formatDate,
  formatNumber,
  formatPrice,
  getItineraryTotalUSD,
} from '../utils/format';
import { Badge } from '../components/ui/Badge';
import { EmptyState } from '../components/ui/EmptyState';
import { ItineraryTimeline } from '../components/trips/ItineraryTimeline';
import { BudgetChart } from '../components/trips/BudgetChart';
import { TripCard } from '../components/trips/TripCard';

export const TripDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { lang, dir, t, pick } = useLanguage();
  const { trips, isFavorite, toggleFavorite } = useData();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [travelers, setTravelers] = useState(2);

  const trip = useMemo(() => trips.find((item) => item.id === id), [trips, id]);
  const relatedTrips = useMemo(() => {
    if (!trip) return [];
    return trips
      .filter((tr) => tr.id !== trip.id && !tr.isCustom)
      .sort((a, b) => (a.category === trip.category ? -1 : 0) - (b.category === trip.category ? -1 : 0))
      .slice(0, 3);
  }, [trips, trip]);

  const BackIcon = dir === 'rtl' ? ArrowRight : ArrowLeft;

  if (!trip) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20">
        <EmptyState
          title={t.tripDetail.notFound}
          action={
            <Link
              to="/explore"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-sm font-bold transition"
            >
              <BackIcon className="w-4 h-4" />
              <span>{t.tripDetail.backToExplore}</span>
            </Link>
          }
        />
      </div>
    );
  }

  const fav = isFavorite(user?.id, trip.id);
  const itineraryTotal = getItineraryTotalUSD(trip);
  const totalPriceUSD = trip.priceUSD * travelers;

  const handleFavorite = () => {
    if (!user) {
      showToast(
        lang === 'fa' ? 'برای افزودن به علاقه‌مندی‌ها ابتدا وارد شوید.' : 'Sign in to save favorites.',
        'info'
      );
      return;
    }
    const added = toggleFavorite(user.id, trip.id);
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

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      showToast(
        lang === 'fa' ? 'لینک سفر کپی شد!' : 'Trip link copied to clipboard!',
        'success'
      );
    } catch {
      showToast(lang === 'fa' ? 'کپی لینک ممکن نشد.' : 'Could not copy link.', 'error');
    }
  };

  return (
    <div className="animate-fade-in">
      {/* Immersive Hero */}
      <section className="relative h-[360px] sm:h-[460px] bg-slate-950 overflow-hidden">
        <img
          src={trip.coverImage}
          alt={pick(trip.title)}
          className="absolute inset-0 w-full h-full object-cover opacity-85"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/45 to-slate-950/25" />

        <div className="relative h-full max-w-[1680px] mx-auto px-4 sm:px-5 lg:px-6 flex flex-col justify-between py-6 sm:py-10">
          {/* Top Actions */}
          <div className="flex items-center justify-between gap-3">
            <Link
              to="/explore"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-black/40 hover:bg-black/60 backdrop-blur-md border border-white/20 text-white text-xs sm:text-sm font-semibold transition"
            >
              <BackIcon className="w-4 h-4" />
              <span>{t.tripDetail.backToExplore}</span>
            </Link>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleShare}
                aria-label="Share trip"
                className="p-2.5 rounded-xl bg-black/40 hover:bg-black/60 backdrop-blur-md border border-white/20 text-white transition cursor-pointer"
              >
                <Share2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleFavorite}
                aria-label={fav ? t.tripDetail.savedInFavorites : t.tripDetail.addToFavorites}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white/90 hover:bg-white text-slate-900 text-xs font-bold shadow-md transition cursor-pointer"
              >
                <Heart
                  className={`w-4 h-4 ${fav ? 'fill-rose-500 text-rose-500' : 'text-slate-600'}`}
                />
                <span className="hidden sm:inline">
                  {fav ? t.tripDetail.savedInFavorites : t.tripDetail.addToFavorites}
                </span>
              </button>
            </div>
          </div>

          {/* Bottom Title Block */}
          <div className="max-w-3xl text-white">
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <Badge variant="glass">{t.categories[trip.category]}</Badge>
              {trip.featured && (
                <Badge variant="amber">
                  <Sparkles className="w-3 h-3" />
                  {t.common.featured}
                </Badge>
              )}
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/45 backdrop-blur-md text-xs font-bold tabular-nums">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                {formatNumber(trip.rating, lang)} ({formatNumber(trip.reviewsCount, lang)}{' '}
                {t.tripDetail.reviews})
              </span>
            </div>
            <h1 className="text-2xl sm:text-4xl lg:text-[42px] font-extrabold leading-tight drop-shadow">
              {pick(trip.title)}
            </h1>
            <p className="mt-2.5 inline-flex items-center gap-1.5 text-sm sm:text-base text-slate-200 font-medium">
              <MapPin className="w-4 h-4 text-brand-300" />
              {pick(trip.destination)}، {pick(trip.country)}
            </p>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <div className="max-w-[1680px] mx-auto px-4 sm:px-5 lg:px-6 py-8 sm:py-12">
        {/* Quick Facts Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-10">
          {[
            {
              icon: Clock,
              label: t.tripDetail.duration,
              value: `${formatNumber(trip.durationDays, lang)} ${t.common.days}`,
            },
            {
              icon: Calendar,
              label: t.tripDetail.departure,
              value: formatDate(trip.startDate, lang),
            },
            {
              icon: Calendar,
              label: t.tripDetail.returnDate,
              value: formatDate(trip.endDate, lang),
            },
            {
              icon: Users,
              label: t.tripDetail.remainingCapacity,
              value: `${formatNumber(trip.capacity, lang)} ${t.common.people}`,
            },
          ].map((item, idx) => (
            <div key={idx} className="surface-card rounded-2xl p-4 flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-brand-50 text-brand-700 flex items-center justify-center shrink-0">
                <item.icon className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <span className="block text-[11px] font-medium text-slate-500">{item.label}</span>
                <span className="block text-sm font-extrabold text-slate-900 truncate tabular-nums">
                  {item.value}
                </span>
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Main Column */}
          <div className="lg:col-span-8 space-y-8">
            {/* Overview */}
            <section className="surface-card rounded-3xl p-6 sm:p-8">
              <h2 className="text-xl font-extrabold text-slate-900 mb-3">
                {t.tripDetail.overview}
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                {pick(trip.description)}
              </p>

              {trip.highlights.length > 0 && (
                <div className="mt-7 pt-6 border-t border-slate-100">
                  <h3 className="text-base font-extrabold text-slate-900 mb-4">
                    {t.tripDetail.highlights}
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {trip.highlights.map((h, i) => (
                      <div
                        key={i}
                        className="flex items-start gap-2.5 p-3 rounded-2xl bg-brand-50/60 border border-brand-100/80"
                      >
                        <CheckCircle2 className="w-4 h-4 text-brand-600 shrink-0 mt-0.5" />
                        <span className="text-xs sm:text-sm font-medium text-slate-700 leading-relaxed">
                          {pick(h)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </section>

            {/* Itinerary */}
            <section className="surface-card rounded-3xl p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
                <h2 className="text-xl font-extrabold text-slate-900">
                  {t.tripDetail.itinerary}
                </h2>
                <button
                  type="button"
                  onClick={() => navigate(`/planner?edit=${trip.id}`)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-brand-50 hover:bg-brand-100 text-brand-700 text-xs font-bold transition cursor-pointer"
                >
                  <Wand2 className="w-3.5 h-3.5" />
                  <span>{t.tripDetail.customizeInPlanner}</span>
                </button>
              </div>
              <ItineraryTimeline itinerary={trip.itinerary} />
            </section>

            {/* Budget Breakdown */}
            <section className="surface-card rounded-3xl p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-6">
                <h2 className="text-xl font-extrabold text-slate-900">
                  {t.tripDetail.budgetBreakdown}
                </h2>
                <span className="text-xs font-semibold text-slate-500">
                  {t.tripDetail.totalEstimatedActivityCost}:{' '}
                  <strong className="text-slate-900 tabular-nums">
                    {formatPrice(itineraryTotal, lang)}
                  </strong>
                </span>
              </div>
              <BudgetChart trip={trip} />
            </section>
          </div>

          {/* Right Sticky Booking Sidebar */}
          <aside className="lg:col-span-4 sticky top-24 space-y-4">
            <div className="surface-card rounded-3xl p-6 shadow-lg shadow-slate-900/5">
              <div className="pb-5 border-b border-slate-100">
                <span className="text-xs font-semibold text-slate-500">
                  {t.tripDetail.tourPrice}
                </span>
                <div className="flex items-baseline gap-2 mt-1">
                  <span className="text-3xl font-extrabold text-slate-900 tabular-nums">
                    {formatPrice(trip.priceUSD, lang)}
                  </span>
                  <span className="text-xs text-slate-500">/ {t.common.person}</span>
                </div>
              </div>

              {/* Traveler Stepper */}
              <div className="py-5 border-b border-slate-100">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <span className="block text-sm font-bold text-slate-900">
                      {t.checkout.travelers}
                    </span>
                    <span className="text-xs text-slate-500">
                      {lang === 'fa' ? 'حداکثر مطابق ظرفیت تور' : 'Up to tour capacity'}
                    </span>
                  </div>
                  <div className="inline-flex items-center gap-2 p-1 rounded-xl bg-slate-100 border border-slate-200">
                    <button
                      type="button"
                      onClick={() => setTravelers((v) => Math.max(1, v - 1))}
                      aria-label="Decrease travelers"
                      className="w-8 h-8 rounded-lg bg-white hover:bg-brand-50 text-slate-700 flex items-center justify-center shadow-xs transition cursor-pointer"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="w-7 text-center text-sm font-extrabold text-slate-900 tabular-nums">
                      {formatNumber(travelers, lang)}
                    </span>
                    <button
                      type="button"
                      onClick={() => setTravelers((v) => Math.min(trip.capacity, v + 1))}
                      aria-label="Increase travelers"
                      className="w-8 h-8 rounded-lg bg-white hover:bg-brand-50 text-slate-700 flex items-center justify-center shadow-xs transition cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="mt-5 p-3.5 rounded-2xl bg-slate-50 flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-600">{t.common.total}</span>
                  <span className="text-lg font-extrabold text-brand-700 tabular-nums">
                    {formatPrice(totalPriceUSD, lang)}
                  </span>
                </div>
              </div>

              <div className="pt-5 space-y-2.5">
                <Link
                  to={`/checkout/${trip.id}?travelers=${travelers}`}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl bg-gradient-to-r from-brand-600 to-brand-700 hover:from-brand-700 hover:to-brand-800 text-white text-sm font-extrabold shadow-lg shadow-brand-600/25 transition"
                >
                  <span>{t.tripDetail.bookThisTrip}</span>
                </Link>
                <button
                  type="button"
                  onClick={() => navigate(`/planner?edit=${trip.id}`)}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-bold transition cursor-pointer"
                >
                  <Wand2 className="w-4 h-4 text-brand-600" />
                  <span>{t.tripDetail.customizeInPlanner}</span>
                </button>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100 flex items-center gap-2 text-xs text-slate-500">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>
                  {lang === 'fa'
                    ? 'لغو آسان و پشتیبانی ۲۴ ساعته در تمام طول سفر.'
                    : 'Flexible cancellation & 24/7 support during your trip.'}
                </span>
              </div>
            </div>
          </aside>
        </div>

        {/* Related Tours */}
        {relatedTrips.length > 0 && (
          <section className="mt-16 pt-12 border-t border-slate-200/80">
            <h2 className="text-2xl font-extrabold text-slate-900 mb-6">
              {lang === 'fa' ? 'تورهای مشابه که شاید بپسندید' : 'Similar Tours You Might Like'}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {relatedTrips.map((item) => (
                <TripCard key={item.id} trip={item} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};
