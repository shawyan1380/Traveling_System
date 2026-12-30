import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  ArrowLeft,
  ArrowRight,
  Compass,
  Mountain,
  Landmark,
  Building2,
  Tent,
  Palmtree,
  CalendarCheck,
  PieChart,
  ShieldCheck,
} from 'lucide-react';
import type { TripCategory } from '../types';
import { useLanguage } from '../context/LanguageContext';
import { useData } from '../context/DataContext';
import { formatNumber } from '../utils/format';
import { TripCard } from '../components/trips/TripCard';
import { SectionHeader } from '../components/ui/SectionHeader';
import { HeroThreeScene } from '../components/home/HeroThreeScene';
import { Select2 } from '../components/ui/Select2';

const HERO_IMAGE =
  'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=1800&q=85';

const CATEGORY_CARDS: {
  key: TripCategory;
  icon: React.FC<{ className?: string }>;
  gradient: string;
  image: string;
}[] = [
  {
    key: 'nature',
    icon: Mountain,
    gradient: 'from-emerald-950/85 via-emerald-900/40 to-transparent',
    image:
      'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=700&q=80',
  },
  {
    key: 'cultural',
    icon: Landmark,
    gradient: 'from-amber-950/85 via-amber-900/40 to-transparent',
    image:
      'https://images.unsplash.com/photo-1564507592333-c60657eea523?auto=format&fit=crop&w=700&q=80',
  },
  {
    key: 'city',
    icon: Building2,
    gradient: 'from-slate-950/85 via-slate-900/40 to-transparent',
    image:
      'https://images.unsplash.com/photo-1524231757912-21f4fe3a7200?auto=format&fit=crop&w=700&q=80',
  },
  {
    key: 'adventure',
    icon: Tent,
    gradient: 'from-teal-950/85 via-teal-900/40 to-transparent',
    image:
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=700&q=80',
  },
  {
    key: 'beach',
    icon: Palmtree,
    gradient: 'from-sky-950/85 via-sky-900/40 to-transparent',
    image:
      'https://images.unsplash.com/photo-1519046904884-53103b34b206?auto=format&fit=crop&w=700&q=80',
  },
];

export const HomePage: React.FC = () => {
  const { lang, dir, t } = useLanguage();
  const { trips } = useData();
  const navigate = useNavigate();

  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const ArrowIcon = dir === 'rtl' ? ArrowLeft : ArrowRight;

  const publicTrips = useMemo(() => trips.filter((tr) => !tr.isCustom), [trips]);

  const featuredTrips = useMemo(() => {
    const featured = publicTrips.filter((tr) => tr.featured);
    return (featured.length > 0 ? featured : publicTrips).slice(0, 6);
  }, [publicTrips]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const tr of publicTrips) {
      counts[tr.category] = (counts[tr.category] || 0) + 1;
    }
    return counts;
  }, [publicTrips]);

  const popularDestinations = lang === 'fa'
    ? ['استانبول', 'کاپادوکیه', 'شیراز', 'کیش', 'کیوتو']
    : ['Istanbul', 'Cappadocia', 'Shiraz', 'Kish', 'Kyoto'];

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) params.set('q', query.trim());
    if (selectedCategory !== 'all') params.set('category', selectedCategory);
    navigate(`/explore${params.toString() ? `?${params.toString()}` : ''}`);
  };

  return (
    <div className="animate-fade-in bg-white">
      {/* HERO SECTION (Full-viewport responsive) */}
      <section className="relative w-full min-h-[100svh] flex items-center overflow-hidden bg-[#243030]">
        <img
          src={HERO_IMAGE}
          alt={t.brand}
          className="absolute inset-0 w-full h-full object-cover opacity-15"
        />
        <div className="absolute inset-0 bg-[#1f2a29]/82" />

        {/* Real-time Three.js WebGL 3D Globe (left-aligned) */}
        <HeroThreeScene />

        <div className="relative z-10 w-full max-w-[1680px] mx-auto px-4 sm:px-8 lg:px-10 pt-28 pb-16 sm:pt-32 sm:pb-20">
          <div className="max-w-2xl mx-auto lg:mx-0 lg:text-start text-center">
            <p className="text-xs sm:text-sm font-semibold tracking-wide text-[#d4b895] mb-3 sm:mb-4">
              {t.home.heroBadge}
            </p>

            <h1 className="text-2xl sm:text-4xl lg:text-[52px] font-bold text-white leading-[1.24] tracking-tight">
              {t.home.heroTitle}
            </h1>

            <p className="mt-4 sm:mt-5 text-sm sm:text-base text-[#d5ded9] leading-relaxed max-w-xl mx-auto lg:mx-0">
              {t.home.heroSubtitle}
            </p>
          </div>

          {/* Clean Solid Search Bar */}
          <form
            onSubmit={handleSearch}
            className="mt-7 sm:mt-9 w-full max-w-3xl mx-auto lg:mx-0 bg-white rounded-lg p-2 shadow-lg shadow-black/20"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-2">
              <div className="sm:col-span-2 lg:col-span-6 relative">
                <Search className="w-4 h-4 text-[#667372] absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t.home.searchPlaceholder}
                  aria-label={t.home.searchPlaceholder}
                  className="w-full ps-10 pe-3 py-3 rounded-md bg-[#f6f8f7] border border-[#dfe4e1] text-sm text-[#243030] placeholder:text-[#7c8887] focus:outline-none focus:border-[#7ea696] focus:bg-white transition-colors"
                />
              </div>

              <div className="lg:col-span-3">
                <Select2
                  value={selectedCategory}
                  onChange={setSelectedCategory}
                  ariaLabel={t.explore.categoryLabel}
                  icon={<Compass className="w-4 h-4" />}
                  buttonClassName="rounded-md"
                  options={[
                    { value: 'all', label: t.categories.all },
                    { value: 'nature', label: t.categories.nature },
                    { value: 'cultural', label: t.categories.cultural },
                    { value: 'city', label: t.categories.city },
                    { value: 'adventure', label: t.categories.adventure },
                    { value: 'beach', label: t.categories.beach },
                  ]}
                />
              </div>

              <div className="lg:col-span-3">
                <button
                  type="submit"
                  className="w-full h-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-md bg-[#7ea696] hover:bg-[#658f7e] text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  <span>{t.home.searchBtn}</span>
                  <ArrowIcon className="w-4 h-4" />
                </button>
              </div>
            </div>
          </form>

          {/* Popular destination links */}
          <div className="mt-5 flex flex-wrap items-center justify-center lg:justify-start gap-x-4 gap-y-2 text-xs text-[#c7d2cc]">
            <span className="font-medium">
              {lang === 'fa' ? 'پرطرفدار:' : 'Popular:'}
            </span>
            {popularDestinations.map((dest) => (
              <button
                key={dest}
                type="button"
                onClick={() => navigate(`/explore?q=${encodeURIComponent(dest)}`)}
                className="hover:text-white underline underline-offset-4 decoration-[#7ea696]/70 hover:decoration-[#d4b895] transition-colors cursor-pointer"
              >
                {dest}
              </button>
            ))}
          </div>

          {/* Minimal hairline stats row */}
          <div className="mt-10 sm:mt-12 pt-6 border-t border-white/12 max-w-3xl mx-auto lg:mx-0 grid grid-cols-2 sm:flex sm:flex-wrap items-center justify-center lg:justify-start gap-x-8 gap-y-4">
            {[
              { value: `${formatNumber(publicTrips.length, lang)}+`, label: t.home.statsTrips },
              { value: `${formatNumber(4800, lang)}+`, label: t.home.statsTravelers },
              { value: `${formatNumber(24, lang)}+`, label: t.home.statsDestinations },
              { value: formatNumber(4.9, lang), label: t.home.statsRating },
            ].map((stat, idx) => (
              <div key={idx} className="text-center lg:text-start">
                <div className="text-lg sm:text-xl font-bold text-white tabular-nums">
                  {stat.value}
                </div>
                <div className="text-xs text-[#b7c4be]">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CATEGORY EXPLORER */}
      <section className="max-w-[1680px] mx-auto px-4 sm:px-5 lg:px-6 pt-16 sm:pt-20">
        <SectionHeader
          eyebrow={lang === 'fa' ? 'سبک سفر' : 'Travel Styles'}
          title={t.home.categoriesTitle}
          subtitle={t.home.categoriesSubtitle}
        />
        <div className="mt-8 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {CATEGORY_CARDS.map((cat) => {
            const Icon = cat.icon;
            const count = categoryCounts[cat.key] || 0;
            return (
              <Link
                key={cat.key}
                to={`/explore?category=${cat.key}`}
                className="group relative aspect-[4/5] rounded-3xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
              >
                <img
                  src={cat.image}
                  alt={t.categories[cat.key]}
                  loading="lazy"
                  className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                />
                <div className={`absolute inset-0 bg-gradient-to-t ${cat.gradient}`} />
                <div className="absolute inset-0 p-4 flex flex-col justify-between">
                  <span className="w-10 h-10 rounded-2xl bg-white/20 backdrop-blur-md border border-white/25 text-white flex items-center justify-center self-start">
                    <Icon className="w-5 h-5" />
                  </span>
                  <div className="text-white">
                    <h3 className="text-base font-extrabold">{t.categories[cat.key]}</h3>
                    <p className="text-xs text-white/80 mt-0.5 tabular-nums">
                      {formatNumber(count, lang)} {lang === 'fa' ? 'تور فعال' : 'active tours'}
                    </p>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* FEATURED TOURS */}
      <section className="max-w-[1680px] mx-auto px-4 sm:px-5 lg:px-6 pt-16 sm:pt-24">
        <SectionHeader
          eyebrow={lang === 'fa' ? 'انتخاب سردبیر' : 'Editor Picks'}
          title={t.home.featuredTitle}
          subtitle={t.home.featuredSubtitle}
          action={
            <Link
              to="/explore"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-brand-50 text-brand-700 border border-slate-200 hover:border-brand-200 text-sm font-bold transition shadow-xs"
            >
              <span>{t.home.seeAll}</span>
              <ArrowIcon className="w-4 h-4" />
            </Link>
          }
        />

        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {featuredTrips.map((trip) => (
            <TripCard key={trip.id} trip={trip} />
          ))}
        </div>
      </section>

      {/* WHY TRAVELING SYSTEM */}
      <section className="max-w-[1680px] mx-auto px-4 sm:px-5 lg:px-6 pt-16 sm:pt-24">
        <div className="rounded-2xl bg-[#f7f8f7] border border-[#dfe4e1] p-8 sm:p-12">
          <SectionHeader
            align="center"
            eyebrow={lang === 'fa' ? 'چرا Traveling System؟' : 'Why Traveling System'}
            title={t.home.featuresTitle}
          />
          <div className="mt-4 mb-2 flex justify-center">
            <span className="tripster-bar" />
          </div>
          <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                icon: CalendarCheck,
                title: t.home.feature1Title,
                desc: t.home.feature1Desc,
                tone: 'bg-brand-50 text-brand-700 border-brand-100',
              },
              {
                icon: PieChart,
                title: t.home.feature2Title,
                desc: t.home.feature2Desc,
                tone: 'bg-amber-50 text-amber-700 border-amber-100',
              },
              {
                icon: ShieldCheck,
                title: t.home.feature3Title,
                desc: t.home.feature3Desc,
                tone: 'bg-sky-50 text-sky-700 border-sky-100',
              },
            ].map((feat, i) => (
              <div
                key={i}
                className="group rounded-3xl p-6 bg-slate-50/70 hover:bg-white border border-slate-200/70 hover:border-brand-200/80 hover:shadow-lg transition-all duration-300"
              >
                <div
                  className={`w-12 h-12 rounded-2xl border flex items-center justify-center mb-5 group-hover:scale-105 transition-transform ${feat.tone}`}
                >
                  <feat.icon className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-extrabold text-slate-900">{feat.title}</h3>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">{feat.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="max-w-[1680px] mx-auto px-4 sm:px-5 lg:px-6 pt-16 sm:pt-24">
        <SectionHeader
          align="center"
          eyebrow={lang === 'fa' ? 'در ۳ قدم ساده' : 'How It Works'}
          title={lang === 'fa' ? 'از ایده تا رزرو در چند دقیقه' : 'From Idea to Booking in Minutes'}
        />
        <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              step: '01',
              title: lang === 'fa' ? 'مقصد و سبک سفر را انتخاب کنید' : 'Pick Destination & Style',
              desc:
                lang === 'fa'
                  ? 'تورهای منتخب را با فیلتر هوشمند قیمت، دسته‌بندی و تاریخ بررسی کنید.'
                  : 'Filter curated tours by destination, budget, category, and dates.',
            },
            {
              step: '02',
              title: lang === 'fa' ? 'برنامه روزانه و بودجه را بچینید' : 'Customize Itinerary & Budget',
              desc:
                lang === 'fa'
                  ? 'با برنامه‌ریز تعاملی، روزها و فعالیت‌ها را ویرایش کرده و نمودار هزینه‌ها را ببینید.'
                  : 'Edit days and activities in the planner and watch your budget update live.',
            },
            {
              step: '03',
              title: lang === 'fa' ? 'رزرو را سریع نهایی کنید' : 'Confirm & Track Your Trip',
              desc:
                lang === 'fa'
                  ? 'در چند گام ساده رزرو را ثبت کرده و کد پیگیری را در پنل کاربری مدیریت کنید.'
                  : 'Complete checkout in 3 clear steps and manage bookings from your dashboard.',
            },
          ].map((item) => (
            <div key={item.step} className="surface-card rounded-3xl p-6 relative overflow-hidden">
              <span className="text-5xl font-black text-brand-100 absolute top-3 end-5 select-none tabular-nums">
                {item.step}
              </span>
              <div className="relative">
                <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-brand-50 text-brand-700 text-xs font-bold mb-4">
                  {lang === 'fa' ? `مرحله ${item.step}` : `Step ${item.step}`}
                </span>
                <h3 className="text-lg font-extrabold text-slate-900">{item.title}</h3>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* PLANNER CTA BANNER */}
      <section className="px-0 sm:px-3 pt-16 sm:pt-20">
        <div className="bg-[#f3f6f4] border border-[#dfe4e1] px-6 py-12 sm:px-12 sm:py-14">
          <div className="max-w-[1680px] mx-auto flex flex-col lg:flex-row lg:items-center justify-between gap-8 border-s-4 border-[#7ea696] ps-6">
            <div className="max-w-2xl">
              <h2 className="text-2xl sm:text-3xl font-bold leading-snug text-[#243030]">
                {t.home.ctaTitle}
              </h2>
              <p className="mt-2.5 text-sm sm:text-base text-[#52605f] leading-relaxed">
                {t.home.ctaSubtitle}
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Link
                to="/planner"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-md bg-[#243030] hover:bg-[#7ea696] text-white text-sm font-semibold transition-colors"
              >
                <span>{t.common.createTrip}</span>
                <ArrowIcon className="w-4 h-4" />
              </Link>
              <Link
                to="/explore"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-md bg-white hover:bg-[#e7efeb] border border-[#cbd5cf] text-[#243030] text-sm font-semibold transition-colors"
              >
                <span>{t.home.seeAll}</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
