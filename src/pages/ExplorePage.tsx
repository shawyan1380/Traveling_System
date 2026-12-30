import React, { useMemo, useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Search,
  SlidersHorizontal,
  X,
  LayoutGrid,
  List,
  RotateCcw,
  Star,
  Clock,
  Users,
  MapPin,
  Calendar,
  Check,
  ChevronDown,
  ArrowLeft,
  ArrowRight,
  Compass,
} from 'lucide-react';
import type { TripCategory } from '../types';
import { useLanguage } from '../context/LanguageContext';
import { useData } from '../context/DataContext';
import { formatDate, formatNumber, formatPrice } from '../utils/format';
import { TripCard } from '../components/trips/TripCard';
import { EmptyState } from '../components/ui/EmptyState';
import { Modal } from '../components/ui/Modal';
import { Select2 } from '../components/ui/Select2';

type SortOption = 'featured' | 'priceAsc' | 'priceDesc' | 'rating' | 'duration';
type DurationFilter = 'all' | 'short' | 'medium' | 'long';

interface FaqItem {
  q: { fa: string; en: string };
  a: { fa: string; en: string };
}

const EXPLORE_FAQS: FaqItem[] = [
  {
    q: {
      fa: 'آیا امکان تغییر برنامه روزانه تورها وجود دارد؟',
      en: 'Can I customize the daily itinerary of a tour?',
    },
    a: {
      fa: 'بله؛ می‌توانید از بخش برنامه‌ریز سفر، یک برنامه‌ی اختصاصی بسازید یا روزها و فعالیت‌های پیشنهادی را مطابق با سلیقه و بودجه‌ی خودتان تغییر دهید.',
      en: 'Yes. Open the interactive Trip Planner to adjust days, swap activities, or build a custom schedule around your budget.',
    },
  },
  {
    q: {
      fa: 'قیمت نمایش‌داده‌شده شامل چه مواردی است؟',
      en: 'What is typically included in the listed tour price?',
    },
    a: {
      fa: 'در صفحه‌ی جزئیات هر تور، ریز فعالیت‌ها، اقامت‌ها، هزینه‌ی برآوردشده و نمودار تفکیک بودجه به‌صورت شفاف نمایش داده می‌شود.',
      en: 'Each tour detail page lists day-by-day activities, stays, estimated costs, and a live budget breakdown chart.',
    },
  },
  {
    q: {
      fa: 'چگونه تور مناسب بودجه‌ام را سریع‌تر پیدا کنم؟',
      en: 'How can I quickly find a tour that fits my budget?',
    },
    a: {
      fa: 'از دکمه‌های بازه‌ی قیمتی سریع در نوار بالای لیست یا فیلتر حداقل/حداکثر قیمت در ستون کناری استفاده کرده و مرتب‌سازی را روی «ارزان‌ترین» بگذارید.',
      en: 'Use the quick budget presets above the results or the min/max price filters in the sidebar, then sort by lowest price.',
    },
  },
  {
    q: {
      fa: 'بعد از ثبت رزرو چطور می‌توانم آن را پیگیری کنم؟',
      en: 'How do I track my booking after confirmation?',
    },
    a: {
      fa: 'پس از تکمیل رزرو، یک کد پیگیری دریافت می‌کنید و تمامی رزروها و تورهای ذخیره‌شده در پنل کاربری قابل مشاهده و مدیریت هستند.',
      en: 'After checkout you receive a booking reference code, and all reservations and saved trips remain accessible in your dashboard.',
    },
  },
];

export const ExplorePage: React.FC = () => {
  const { lang, dir, t, pick } = useLanguage();
  const { trips } = useData();
  const [searchParams, setSearchParams] = useSearchParams();

  const ArrowIcon = dir === 'rtl' ? ArrowLeft : ArrowRight;

  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [category, setCategory] = useState<string>(searchParams.get('category') || 'all');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [durationFilter, setDurationFilter] = useState<DurationFilter>('all');
  const [minRating, setMinRating] = useState<number>(0);
  const [onlyFeatured, setOnlyFeatured] = useState(false);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  useEffect(() => {
    const q = searchParams.get('q');
    const c = searchParams.get('category');
    if (q !== null) setQuery(q);
    if (c !== null) setCategory(c);
  }, [searchParams]);

  const publicTrips = useMemo(() => trips.filter((tr) => !tr.isCustom), [trips]);

  const categories: ('all' | TripCategory)[] = [
    'all',
    'nature',
    'cultural',
    'city',
    'adventure',
    'beach',
  ];

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: publicTrips.length };
    for (const tr of publicTrips) {
      counts[tr.category] = (counts[tr.category] || 0) + 1;
    }
    return counts;
  }, [publicTrips]);

  const catalogMetrics = useMemo(() => {
    if (publicTrips.length === 0) {
      return { total: 0, countries: 0, minPrice: 0, avgRating: 0 };
    }
    const countrySet = new Set(publicTrips.map((tr) => tr.country.en.toLowerCase()));
    const minP = Math.min(...publicTrips.map((tr) => tr.priceUSD));
    const avgR = publicTrips.reduce((sum, tr) => sum + tr.rating, 0) / publicTrips.length;
    return {
      total: publicTrips.length,
      countries: countrySet.size,
      minPrice: minP,
      avgRating: Number(avgR.toFixed(1)),
    };
  }, [publicTrips]);

  const countryDirectory = useMemo(() => {
    const map = new Map<
      string,
      { key: string; name: { fa: string; en: string }; count: number; minPrice: number; image: string }
    >();
    for (const tr of publicTrips) {
      const key = tr.country.en.toLowerCase();
      const existing = map.get(key);
      if (existing) {
        existing.count += 1;
        existing.minPrice = Math.min(existing.minPrice, tr.priceUSD);
      } else {
        map.set(key, {
          key,
          name: tr.country,
          count: 1,
          minPrice: tr.priceUSD,
          image: tr.coverImage,
        });
      }
    }
    return Array.from(map.values()).sort((a, b) => b.count - a.count);
  }, [publicTrips]);

  const spotlightTrip = useMemo(() => {
    const featured = publicTrips.filter((tr) => tr.featured);
    const pool = featured.length > 0 ? featured : publicTrips;
    return [...pool].sort((a, b) => b.rating - a.rating || b.reviewsCount - a.reviewsCount)[0] || null;
  }, [publicTrips]);

  const filteredTrips = useMemo(() => {
    const q = query.trim().toLowerCase();
    const min = minPrice ? Number(minPrice) : null;
    const max = maxPrice ? Number(maxPrice) : null;

    const result = publicTrips.filter((trip) => {
      if (category !== 'all' && trip.category !== category) return false;
      if (onlyFeatured && !trip.featured) return false;
      if (minRating > 0 && trip.rating < minRating) return false;
      if (durationFilter === 'short' && trip.durationDays > 4) return false;
      if (durationFilter === 'medium' && (trip.durationDays < 5 || trip.durationDays > 7)) return false;
      if (durationFilter === 'long' && trip.durationDays < 8) return false;
      if (q) {
        const haystack = [
          trip.title.fa,
          trip.title.en,
          trip.destination.fa,
          trip.destination.en,
          trip.country.fa,
          trip.country.en,
          trip.description.fa,
          trip.description.en,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      if (min !== null && !Number.isNaN(min) && trip.priceUSD < min) return false;
      if (max !== null && !Number.isNaN(max) && trip.priceUSD > max) return false;
      if (startDate && trip.startDate < startDate) return false;
      if (endDate && trip.endDate > endDate) return false;
      return true;
    });

    return [...result].sort((a, b) => {
      if (sortBy === 'priceAsc') return a.priceUSD - b.priceUSD;
      if (sortBy === 'priceDesc') return b.priceUSD - a.priceUSD;
      if (sortBy === 'rating') return b.rating - a.rating;
      if (sortBy === 'duration') return a.durationDays - b.durationDays;
      return (b.featured ? 1 : 0) - (a.featured ? 1 : 0) || b.rating - a.rating;
    });
  }, [
    publicTrips,
    query,
    category,
    minPrice,
    maxPrice,
    durationFilter,
    minRating,
    onlyFeatured,
    startDate,
    endDate,
    sortBy,
  ]);

  const activeFilterCount = [
    query.trim(),
    category !== 'all',
    minPrice,
    maxPrice,
    durationFilter !== 'all',
    minRating > 0,
    onlyFeatured,
    startDate,
    endDate,
  ].filter(Boolean).length;

  const hasActiveFilters = activeFilterCount > 0;

  const resetFilters = () => {
    setQuery('');
    setCategory('all');
    setMinPrice('');
    setMaxPrice('');
    setDurationFilter('all');
    setMinRating(0);
    setOnlyFeatured(false);
    setStartDate('');
    setEndDate('');
    setSortBy('featured');
    setSearchParams({});
  };

  const applyBudgetPreset = (min: string, max: string) => {
    if (minPrice === min && maxPrice === max) {
      setMinPrice('');
      setMaxPrice('');
    } else {
      setMinPrice(min);
      setMaxPrice(max);
    }
  };

  const durationLabels: Record<DurationFilter, string> = {
    all: lang === 'fa' ? 'همه' : 'Any',
    short: lang === 'fa' ? '۳ تا ۴ روز' : '3–4 days',
    medium: lang === 'fa' ? '۵ تا ۷ روز' : '5–7 days',
    long: lang === 'fa' ? '۸+ روز' : '8+ days',
  };

  const FilterFormContent = (
    <div className="space-y-6">
      {/* Category List */}
      <div>
        <label className="block text-xs font-bold text-[#243030] mb-2.5">
          {t.explore.categoryLabel}
        </label>
        <div className="space-y-1">
          {categories.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#243030] text-white'
                    : 'text-[#52605f] hover:bg-[#f3f6f4] hover:text-[#243030]'
                }`}
              >
                <span>{t.categories[cat]}</span>
                <span
                  className={`tabular-nums px-1.5 py-0.5 rounded text-[11px] ${
                    active ? 'bg-white/15 text-white' : 'bg-[#f3f6f4] text-[#667372]'
                  }`}
                >
                  {formatNumber(categoryCounts[cat] || 0, lang)}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Price Range */}
      <div className="pt-5 border-t border-[#eaeef0]">
        <label className="block text-xs font-bold text-[#243030] mb-2.5">
          {t.common.price} (USD)
        </label>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            min={0}
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            placeholder={t.explore.minPrice}
            aria-label={t.explore.minPrice}
            className="w-full px-3 py-2 rounded-lg bg-[#f6f8f7] border border-[#dfe4e1] text-sm text-[#243030] focus:outline-none focus:border-[#7ea696] focus:bg-white"
          />
          <input
            type="number"
            min={0}
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            placeholder={t.explore.maxPrice}
            aria-label={t.explore.maxPrice}
            className="w-full px-3 py-2 rounded-lg bg-[#f6f8f7] border border-[#dfe4e1] text-sm text-[#243030] focus:outline-none focus:border-[#7ea696] focus:bg-white"
          />
        </div>
        <div className="flex flex-wrap gap-1.5 mt-2.5">
          {[
            { label: lang === 'fa' ? 'زیر $600' : 'Under $600', min: '', max: '600' },
            { label: '$600 – $1000', min: '600', max: '1000' },
            { label: lang === 'fa' ? 'بالای $1000' : '$1000+', min: '1000', max: '' },
          ].map((preset) => {
            const active = minPrice === preset.min && maxPrice === preset.max;
            return (
              <button
                key={preset.label}
                type="button"
                onClick={() => applyBudgetPreset(preset.min, preset.max)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-semibold border transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#e7efeb] text-[#375549] border-[#7ea696]'
                    : 'bg-white text-[#667372] border-[#dfe4e1] hover:border-[#7ea696]'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Trip Duration */}
      <div className="pt-5 border-t border-[#eaeef0]">
        <label className="block text-xs font-bold text-[#243030] mb-2.5">
          {lang === 'fa' ? 'مدت زمان سفر' : 'Trip Duration'}
        </label>
        <div className="grid grid-cols-2 gap-1.5">
          {(['all', 'short', 'medium', 'long'] as DurationFilter[]).map((d) => {
            const active = durationFilter === d;
            return (
              <button
                key={d}
                type="button"
                onClick={() => setDurationFilter(d)}
                className={`px-2.5 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#243030] text-white border-[#243030]'
                    : 'bg-white text-[#52605f] border-[#dfe4e1] hover:border-[#7ea696]'
                }`}
              >
                {durationLabels[d]}
              </button>
            );
          })}
        </div>
      </div>

      {/* Minimum Rating */}
      <div className="pt-5 border-t border-[#eaeef0]">
        <label className="block text-xs font-bold text-[#243030] mb-2.5">
          {lang === 'fa' ? 'حداقل امتیاز مسافران' : 'Minimum Rating'}
        </label>
        <div className="flex gap-1.5">
          {[0, 4.5, 4.8].map((val) => {
            const active = minRating === val;
            return (
              <button
                key={val}
                type="button"
                onClick={() => setMinRating(val)}
                className={`flex-1 inline-flex items-center justify-center gap-1 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#243030] text-white border-[#243030]'
                    : 'bg-white text-[#52605f] border-[#dfe4e1] hover:border-[#7ea696]'
                }`}
              >
                {val === 0 ? (
                  <span>{lang === 'fa' ? 'همه' : 'All'}</span>
                ) : (
                  <>
                    <Star className={`w-3 h-3 ${active ? 'fill-[#d4b895] text-[#d4b895]' : 'fill-amber-400 text-amber-400'}`} />
                    <span className="tabular-nums">{formatNumber(val, lang)}+</span>
                  </>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Featured Toggle */}
      <div className="pt-5 border-t border-[#eaeef0]">
        <label className="flex items-center justify-between gap-3 cursor-pointer select-none">
          <span className="text-xs font-bold text-[#243030]">
            {lang === 'fa' ? 'فقط تورهای منتخب' : 'Featured tours only'}
          </span>
          <input
            type="checkbox"
            checked={onlyFeatured}
            onChange={(e) => setOnlyFeatured(e.target.checked)}
            className="w-4 h-4 accent-[#7ea696] rounded cursor-pointer"
          />
        </label>
      </div>

      {/* Date Range */}
      <div className="pt-5 border-t border-[#eaeef0] space-y-3">
        <div>
          <label className="block text-xs font-bold text-[#243030] mb-1.5">
            {t.explore.startDate}
          </label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="w-full px-3 py-2 rounded-lg bg-[#f6f8f7] border border-[#dfe4e1] text-sm text-[#243030] focus:outline-none focus:border-[#7ea696] focus:bg-white"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-[#243030] mb-1.5">
            {t.explore.endDate}
          </label>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="w-full px-3 py-2 rounded-lg bg-[#f6f8f7] border border-[#dfe4e1] text-sm text-[#243030] focus:outline-none focus:border-[#7ea696] focus:bg-white"
          />
        </div>
      </div>

      {hasActiveFilters && (
        <button
          type="button"
          onClick={resetFilters}
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#f3f6f4] hover:bg-rose-50 text-[#243030] hover:text-rose-700 text-xs font-bold border border-[#dfe4e1] transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>{t.explore.resetFilters}</span>
        </button>
      )}
    </div>
  );

  return (
    <div className="animate-fade-in bg-[#fcfcfb]">
      {/* Editorial Header Banner */}
      <section className="bg-[#243030] text-white py-10 sm:py-14 border-b border-[#1b2424]">
        <div className="max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-wide text-[#d4b895] mb-2">
                {t.nav.explore}
              </p>
              <h1 className="text-2xl sm:text-4xl font-bold tracking-tight">
                {t.explore.title}
              </h1>
              <p className="mt-2.5 text-sm sm:text-base text-[#d5ded9] leading-relaxed">
                {t.explore.subtitle}
              </p>

              {/* Search Bar */}
              <div className="mt-6 max-w-xl relative">
                <Search className="w-4 h-4 text-[#667372] absolute start-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t.explore.searchPlaceholder}
                  aria-label={t.explore.searchLabel}
                  className="w-full ps-11 pe-10 py-3 rounded-lg bg-white text-[#243030] placeholder:text-[#7c8887] text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#7ea696]"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    aria-label="Clear search"
                    className="absolute end-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-md text-[#667372] hover:text-[#243030] hover:bg-[#f3f6f4] transition cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            {/* Live Catalog Summary */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-8 gap-y-4 pt-4 lg:pt-0 border-t lg:border-t-0 border-white/12 shrink-0">
              <div>
                <div className="text-xl sm:text-2xl font-bold text-white tabular-nums">
                  {formatNumber(catalogMetrics.total, lang)}
                </div>
                <div className="text-xs text-[#b7c4be] mt-0.5">
                  {lang === 'fa' ? 'تور فعال' : 'Active tours'}
                </div>
              </div>
              <div>
                <div className="text-xl sm:text-2xl font-bold text-white tabular-nums">
                  {formatNumber(catalogMetrics.countries, lang)}
                </div>
                <div className="text-xs text-[#b7c4be] mt-0.5">
                  {lang === 'fa' ? 'کشور مقصد' : 'Countries'}
                </div>
              </div>
              <div>
                <div className="text-xl sm:text-2xl font-bold text-[#d4b895] tabular-nums">
                  {formatPrice(catalogMetrics.minPrice, lang)}
                </div>
                <div className="text-xs text-[#b7c4be] mt-0.5">
                  {lang === 'fa' ? 'شروع قیمت از' : 'Starting from'}
                </div>
              </div>
              <div>
                <div className="text-xl sm:text-2xl font-bold text-white tabular-nums inline-flex items-center gap-1">
                  {formatNumber(catalogMetrics.avgRating, lang)}
                  <Star className="w-4 h-4 fill-[#d4b895] text-[#d4b895]" />
                </div>
                <div className="text-xs text-[#b7c4be] mt-0.5">
                  {lang === 'fa' ? 'میانگین امتیاز' : 'Avg. rating'}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Category Tabs Strip */}
      <div className="bg-white border-b border-[#e4e9e6]">
        <div className="max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-4 overflow-x-auto py-3">
            <div className="flex items-center gap-1.5 shrink-0">
              {categories.map((cat) => {
                const active = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#243030] text-white'
                        : 'text-[#52605f] hover:bg-[#f3f6f4] hover:text-[#243030]'
                    }`}
                  >
                    {t.categories[cat]}{' '}
                    <span className={active ? 'text-[#d4b895] tabular-nums' : 'text-[#859190] tabular-nums'}>
                      ({formatNumber(categoryCounts[cat] || 0, lang)})
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="hidden xl:flex items-center gap-2 shrink-0 text-xs">
              <button
                type="button"
                onClick={() => setOnlyFeatured((v) => !v)}
                className={`px-3 py-1.5 rounded-lg border font-semibold transition-colors cursor-pointer ${
                  onlyFeatured
                    ? 'bg-[#e7efeb] border-[#7ea696] text-[#375549]'
                    : 'bg-white border-[#dfe4e1] text-[#52605f] hover:border-[#7ea696]'
                }`}
              >
                {lang === 'fa' ? 'منتخب سردبیر' : 'Featured'}
              </button>
              <button
                type="button"
                onClick={() => applyBudgetPreset('', '700')}
                className={`px-3 py-1.5 rounded-lg border font-semibold transition-colors cursor-pointer ${
                  minPrice === '' && maxPrice === '700'
                    ? 'bg-[#e7efeb] border-[#7ea696] text-[#375549]'
                    : 'bg-white border-[#dfe4e1] text-[#52605f] hover:border-[#7ea696]'
                }`}
              >
                {lang === 'fa' ? 'اقتصادی (زیر $700)' : 'Budget (< $700)'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-12">
        {/* Editorial Spotlight (shown when no filters narrow the view) */}
        {!hasActiveFilters && spotlightTrip && (
          <section className="bg-white border border-[#dfe4e1] rounded-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12">
            <Link
              to={`/trip/${spotlightTrip.id}`}
              className="lg:col-span-5 relative aspect-[16/10] lg:aspect-auto min-h-[260px] overflow-hidden bg-[#eaeef0]"
            >
              <img
                src={spotlightTrip.coverImage}
                alt={pick(spotlightTrip.title)}
                className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
              />
              <span className="absolute top-4 start-4 px-3 py-1 rounded-md bg-[#243030]/90 text-[#d4b895] text-xs font-semibold">
                {lang === 'fa' ? 'پیشنهاد ویژه این فصل' : 'Editor Spotlight'}
              </span>
            </Link>

            <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6">
              <div>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#667372] mb-2.5">
                  <span className="inline-flex items-center gap-1 font-semibold text-[#4c7364]">
                    <MapPin className="w-3.5 h-3.5" />
                    {pick(spotlightTrip.destination)}، {pick(spotlightTrip.country)}
                  </span>
                  <span className="inline-flex items-center gap-1 font-semibold text-[#243030] tabular-nums">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    {formatNumber(spotlightTrip.rating, lang)} ({formatNumber(spotlightTrip.reviewsCount, lang)})
                  </span>
                  <span className="inline-flex items-center gap-1 tabular-nums">
                    <Calendar className="w-3.5 h-3.5 text-[#7ea696]" />
                    {formatDate(spotlightTrip.startDate, lang)}
                  </span>
                </div>

                <Link to={`/trip/${spotlightTrip.id}`}>
                  <h2 className="text-xl sm:text-2xl font-bold text-[#243030] hover:text-[#4c7364] transition-colors">
                    {pick(spotlightTrip.title)}
                  </h2>
                </Link>
                <p className="mt-2.5 text-sm text-[#52605f] leading-relaxed max-w-2xl">
                  {pick(spotlightTrip.description)}
                </p>

                {spotlightTrip.highlights.length > 0 && (
                  <ul className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {spotlightTrip.highlights.slice(0, 4).map((hl, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-xs text-[#243030]">
                        <Check className="w-3.5 h-3.5 text-[#7ea696] shrink-0 mt-0.5" />
                        <span>{pick(hl)}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="pt-4 border-t border-[#eaeef0] flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-6">
                  <div>
                    <span className="block text-[11px] text-[#667372]">{t.common.perPerson}</span>
                    <span className="text-xl font-bold text-[#243030] tabular-nums">
                      {formatPrice(spotlightTrip.priceUSD, lang)}
                    </span>
                  </div>
                  <div className="flex items-center gap-4 text-xs text-[#667372]">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-[#7ea696]" />
                      {formatNumber(spotlightTrip.durationDays, lang)} {t.common.days}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Users className="w-3.5 h-3.5 text-[#7ea696]" />
                      {formatNumber(spotlightTrip.capacity, lang)} {t.common.people}
                    </span>
                  </div>
                </div>

                <Link
                  to={`/trip/${spotlightTrip.id}`}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#243030] hover:bg-[#7ea696] text-white text-sm font-semibold transition-colors"
                >
                  <span>{t.common.viewDetails}</span>
                  <ArrowIcon className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </section>
        )}

        {/* Filter Sidebar + Results Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Desktop Sidebar */}
          <aside className="hidden lg:block lg:col-span-3 sticky top-24">
            <div className="bg-white border border-[#dfe4e1] rounded-xl p-6">
              <div className="flex items-center justify-between mb-5 pb-4 border-b border-[#eaeef0]">
                <h2 className="text-sm font-bold text-[#243030] inline-flex items-center gap-2">
                  <SlidersHorizontal className="w-4 h-4 text-[#7ea696]" />
                  <span>{t.common.filter}</span>
                  {activeFilterCount > 0 && (
                    <span className="px-1.5 py-0.5 rounded-md bg-[#e7efeb] text-[#375549] text-[11px] tabular-nums">
                      {formatNumber(activeFilterCount, lang)}
                    </span>
                  )}
                </h2>
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="text-xs font-semibold text-[#4c7364] hover:text-[#243030] cursor-pointer"
                  >
                    {t.common.reset}
                  </button>
                )}
              </div>
              {FilterFormContent}
            </div>
          </aside>

          {/* Results Area */}
          <div className="lg:col-span-9 space-y-5">
            {/* Toolbar */}
            <div className="bg-white border border-[#dfe4e1] rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setMobileFilterOpen(true)}
                  className="lg:hidden inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-[#f3f6f4] text-[#243030] text-xs font-bold border border-[#dfe4e1] cursor-pointer"
                >
                  <SlidersHorizontal className="w-4 h-4 text-[#7ea696]" />
                  <span>
                    {t.common.filter}
                    {activeFilterCount > 0 ? ` (${formatNumber(activeFilterCount, lang)})` : ''}
                  </span>
                </button>
                <p className="text-sm text-[#52605f] font-medium">
                  <strong className="text-[#243030] font-bold tabular-nums">
                    {formatNumber(filteredTrips.length, lang)}
                  </strong>{' '}
                  {t.explore.resultsCount}
                </p>
              </div>

              <div className="flex items-center gap-2.5">
                <div className="w-44 sm:w-48">
                  <Select2
                    value={sortBy}
                    onChange={(v) => setSortBy(v as SortOption)}
                    ariaLabel={t.explore.sortBy}
                    size="sm"
                    options={[
                      { value: 'featured', label: t.explore.sortFeatured },
                      { value: 'priceAsc', label: t.explore.sortPriceAsc },
                      { value: 'priceDesc', label: t.explore.sortPriceDesc },
                      { value: 'rating', label: t.explore.sortRating },
                      { value: 'duration', label: t.explore.sortDuration },
                    ]}
                  />
                </div>

                <div className="hidden sm:flex items-center p-1 rounded-lg bg-[#f3f6f4] border border-[#e3eae6]">
                  <button
                    type="button"
                    onClick={() => setViewMode('grid')}
                    aria-label="Grid view"
                    className={`p-1.5 rounded-md transition cursor-pointer ${
                      viewMode === 'grid'
                        ? 'bg-white text-[#243030] shadow-xs'
                        : 'text-[#667372] hover:text-[#243030]'
                    }`}
                  >
                    <LayoutGrid className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('list')}
                    aria-label="List view"
                    className={`p-1.5 rounded-md transition cursor-pointer ${
                      viewMode === 'list'
                        ? 'bg-white text-[#243030] shadow-xs'
                        : 'text-[#667372] hover:text-[#243030]'
                    }`}
                  >
                    <List className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Active Filter Chips */}
            {hasActiveFilters && (
              <div className="flex flex-wrap items-center gap-2">
                {category !== 'all' && (
                  <button
                    type="button"
                    onClick={() => setCategory('all')}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-[#e7efeb] text-[#375549] border border-[#c8dcd2] text-xs font-semibold cursor-pointer hover:bg-[#dce7e1]"
                  >
                    <span>{t.categories[category as TripCategory]}</span>
                    <X className="w-3 h-3" />
                  </button>
                )}
                {onlyFeatured && (
                  <button
                    type="button"
                    onClick={() => setOnlyFeatured(false)}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-[#e7efeb] text-[#375549] border border-[#c8dcd2] text-xs font-semibold cursor-pointer"
                  >
                    <span>{lang === 'fa' ? 'منتخب' : 'Featured'}</span>
                    <X className="w-3 h-3" />
                  </button>
                )}
                {durationFilter !== 'all' && (
                  <button
                    type="button"
                    onClick={() => setDurationFilter('all')}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-[#f3f6f4] text-[#243030] border border-[#dfe4e1] text-xs font-semibold cursor-pointer"
                  >
                    <span>{durationLabels[durationFilter]}</span>
                    <X className="w-3 h-3" />
                  </button>
                )}
                {minRating > 0 && (
                  <button
                    type="button"
                    onClick={() => setMinRating(0)}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-[#f3f6f4] text-[#243030] border border-[#dfe4e1] text-xs font-semibold cursor-pointer"
                  >
                    <span>{formatNumber(minRating, lang)}+ ★</span>
                    <X className="w-3 h-3" />
                  </button>
                )}
                {query.trim() && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-[#f3f6f4] text-[#243030] border border-[#dfe4e1] text-xs font-semibold cursor-pointer"
                  >
                    <span>&ldquo;{query}&rdquo;</span>
                    <X className="w-3 h-3" />
                  </button>
                )}
                {(minPrice || maxPrice) && (
                  <button
                    type="button"
                    onClick={() => {
                      setMinPrice('');
                      setMaxPrice('');
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-[#f3f6f4] text-[#243030] border border-[#dfe4e1] text-xs font-semibold cursor-pointer"
                  >
                    <span>
                      {t.common.price}: {minPrice || '0'} – {maxPrice || '∞'} USD
                    </span>
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>
            )}

            {/* Trip Cards */}
            {filteredTrips.length === 0 ? (
              <EmptyState
                title={t.common.noResults}
                description={t.common.noResultsHint}
                action={
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#243030] hover:bg-[#7ea696] text-white text-sm font-semibold transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>{t.explore.resetFilters}</span>
                  </button>
                }
              />
            ) : viewMode === 'list' ? (
              <div className="space-y-5">
                {filteredTrips.map((trip) => (
                  <TripCard key={trip.id} trip={trip} layout="list" />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {filteredTrips.map((trip) => (
                  <TripCard key={trip.id} trip={trip} />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Browse by Country Section */}
        {countryDirectory.length > 0 && (
          <section className="pt-8 border-t border-[#e4e9e6]">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
              <div>
                <h2 className="text-xl sm:text-2xl font-bold text-[#243030]">
                  {lang === 'fa' ? 'کاوش بر اساس کشور مقصد' : 'Browse by Destination Country'}
                </h2>
                <p className="text-sm text-[#667372] mt-1">
                  {lang === 'fa'
                    ? 'با انتخاب هر کشور، تورهای مربوط به آن به‌سرعت فیلتر می‌شوند.'
                    : 'Select a country to filter all tours heading there.'}
                </p>
              </div>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
              {countryDirectory.map((country) => (
                <button
                  key={country.key}
                  type="button"
                  onClick={() => {
                    setQuery(pick(country.name));
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="group text-start bg-white border border-[#dfe4e1] hover:border-[#7ea696] rounded-xl overflow-hidden transition-colors cursor-pointer"
                >
                  <div className="aspect-[16/10] overflow-hidden bg-[#eaeef0]">
                    <img
                      src={country.image}
                      alt={pick(country.name)}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <div className="p-3">
                    <div className="text-sm font-bold text-[#243030] group-hover:text-[#4c7364] transition-colors truncate">
                      {pick(country.name)}
                    </div>
                    <div className="mt-1 flex items-center justify-between text-[11px] text-[#667372] tabular-nums">
                      <span>
                        {formatNumber(country.count, lang)} {lang === 'fa' ? 'تور' : 'tours'}
                      </span>
                      <span>
                        {lang === 'fa' ? 'از ' : 'from '}
                        {formatPrice(country.minPrice, lang)}
                      </span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Practical Travel FAQ */}
        <section className="pt-8 border-t border-[#e4e9e6]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-4">
              <h2 className="text-xl sm:text-2xl font-bold text-[#243030]">
                {lang === 'fa' ? 'سوالات متداول درباره تورها' : 'Frequently Asked Questions'}
              </h2>
              <p className="text-sm text-[#667372] mt-2 leading-relaxed">
                {lang === 'fa'
                  ? 'نکات کلیدی پیش از انتخاب و رزرو تور، هزینه و شخصی‌سازی برنامه سفر.'
                  : 'Key details before choosing a tour, comparing budgets, or customizing your itinerary.'}
              </p>
            </div>
            <div className="lg:col-span-8 bg-white border border-[#dfe4e1] rounded-xl divide-y divide-[#eaeef0]">
              {EXPLORE_FAQS.map((item, idx) => {
                const open = openFaqIndex === idx;
                return (
                  <div key={idx}>
                    <button
                      type="button"
                      onClick={() => setOpenFaqIndex(open ? null : idx)}
                      aria-expanded={open}
                      className="w-full flex items-center justify-between gap-4 px-5 py-4 text-start hover:bg-[#f8faf9] transition-colors cursor-pointer"
                    >
                      <span className="text-sm font-semibold text-[#243030]">
                        {pick(item.q)}
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 text-[#667372] shrink-0 transition-transform ${
                          open ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {open && (
                      <div className="px-5 pb-4 text-sm text-[#52605f] leading-relaxed">
                        {pick(item.a)}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Bottom Custom Planner CTA */}
        <section className="bg-[#f3f6f4] border border-[#dfe4e1] rounded-xl p-6 sm:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6 border-s-4 border-s-[#7ea696]">
          <div className="max-w-2xl">
            <h2 className="text-lg sm:text-2xl font-bold text-[#243030] inline-flex items-center gap-2">
              <Compass className="w-5 h-5 text-[#7ea696] shrink-0" />
              <span>
                {lang === 'fa'
                  ? 'تور دلخواهتان را پیدا نکردید؟'
                  : 'Didn’t find the exact trip you had in mind?'}
              </span>
            </h2>
            <p className="text-sm text-[#52605f] mt-2 leading-relaxed">
              {lang === 'fa'
                ? 'با برنامه‌ریز سفر، مقصد، تاریخ، تعداد روز و بودجه را مشخص کنید و برنامه‌ی اختصاصی خود را بسازید.'
                : 'Open the Trip Planner to set your destination, duration, daily activities, and live budget estimate.'}
            </p>
          </div>
          <Link
            to="/planner"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-[#243030] hover:bg-[#7ea696] text-white text-sm font-semibold transition-colors shrink-0"
          >
            <span>{t.common.createTrip}</span>
            <ArrowIcon className="w-4 h-4" />
          </Link>
        </section>
      </div>

      {/* Mobile Filter Modal */}
      <Modal
        isOpen={mobileFilterOpen}
        onClose={() => setMobileFilterOpen(false)}
        title={t.common.filter}
      >
        {FilterFormContent}
        <button
          type="button"
          onClick={() => setMobileFilterOpen(false)}
          className="mt-6 w-full py-3 rounded-lg bg-[#243030] hover:bg-[#7ea696] text-white text-sm font-semibold transition-colors cursor-pointer"
        >
          {t.common.apply} ({formatNumber(filteredTrips.length, lang)})
        </button>
      </Modal>
    </div>
  );
};
