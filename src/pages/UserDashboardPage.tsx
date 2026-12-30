import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  CalendarCheck,
  Map,
  Heart,
  User as UserIcon,
  Wallet,
  Copy,
  Edit3,
  Trash2,
  Eye,
  Plus,
  Save,
  XCircle,
  Clock,
  MapPin,
  LogOut,
  Compass,
  Menu,
  X,
  ArrowLeft,
  ArrowRight,
  Search,
  Calendar,
  Users,
  CheckCircle2,
  Globe,
  ShieldCheck,
  Receipt,
  ListChecks,
  Sun,
  Moon,
} from 'lucide-react';
import type { Booking, BookingStatus, TripCategory } from '../types';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { useToast } from '../context/ToastContext';
import { formatDate, formatNumber, formatPrice, getItineraryTotalUSD } from '../utils/format';
import { Badge } from '../components/ui/Badge';
import { EmptyState } from '../components/ui/EmptyState';
import { Modal } from '../components/ui/Modal';
import { TripCard } from '../components/trips/TripCard';

type DashTab = 'overview' | 'bookings' | 'plans' | 'favorites' | 'profile';

const STATUS_BADGE: Record<BookingStatus, 'emerald' | 'amber' | 'rose'> = {
  confirmed: 'emerald',
  pending: 'amber',
  cancelled: 'rose',
};

export const UserDashboardPage: React.FC = () => {
  const { lang, dir, t, pick, toggleLanguage } = useLanguage();
  const { isDark, toggleTheme } = useTheme();
  const { user, updateProfile, logout } = useAuth();
  const { trips, bookings, getUserFavorites, updateBookingStatus, deleteTrip } = useData();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const ArrowIcon = dir === 'rtl' ? ArrowLeft : ArrowRight;

  const [tab, setTab] = useState<DashTab>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [bookingFilter, setBookingFilter] = useState<'all' | BookingStatus>('all');
  const [bookingSearch, setBookingSearch] = useState('');
  const [receiptBooking, setReceiptBooking] = useState<Booking | null>(null);
  const [cancelBookingId, setCancelBookingId] = useState<string | null>(null);
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);

  const [planSearch, setPlanSearch] = useState('');
  const [deletePlanId, setDeletePlanId] = useState<string | null>(null);

  const [favCategory, setFavCategory] = useState<'all' | TripCategory>('all');

  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [bio, setBio] = useState(user?.bio || '');

  const myBookings = useMemo(
    () =>
      bookings
        .filter((b) => b.userId === user?.id)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    [bookings, user]
  );

  const bookingCounts = useMemo(() => {
    const counts: Record<string, number> = { all: myBookings.length, confirmed: 0, pending: 0, cancelled: 0 };
    for (const b of myBookings) {
      counts[b.status] = (counts[b.status] || 0) + 1;
    }
    return counts;
  }, [myBookings]);

  const filteredBookings = useMemo(() => {
    const q = bookingSearch.trim().toLowerCase();
    return myBookings.filter((b) => {
      if (bookingFilter !== 'all' && b.status !== bookingFilter) return false;
      if (!q) return true;
      const trip = trips.find((tr) => tr.id === b.tripId);
      const haystack = [
        b.paymentRef,
        b.customerName,
        trip?.title.fa || '',
        trip?.title.en || '',
        trip?.destination.fa || '',
        trip?.destination.en || '',
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [myBookings, bookingFilter, bookingSearch, trips]);

  const upcomingBooking = useMemo(() => {
    const active = myBookings
      .filter((b) => b.status !== 'cancelled')
      .sort((a, b) => a.departureDate.localeCompare(b.departureDate));
    return active[0] || null;
  }, [myBookings]);

  const myPlans = useMemo(
    () => trips.filter((tr) => tr.isCustom && tr.ownerId === user?.id),
    [trips, user]
  );

  const filteredPlans = useMemo(() => {
    const q = planSearch.trim().toLowerCase();
    if (!q) return myPlans;
    return myPlans.filter((p) =>
      [p.title.fa, p.title.en, p.destination.fa, p.destination.en, p.country.fa, p.country.en]
        .join(' ')
        .toLowerCase()
        .includes(q)
    );
  }, [myPlans, planSearch]);

  const plansSummary = useMemo(() => {
    const totalDays = myPlans.reduce((sum, p) => sum + p.durationDays, 0);
    const totalActivities = myPlans.reduce(
      (sum, p) => sum + p.itinerary.reduce((s, d) => s + d.activities.length, 0),
      0
    );
    const totalBudget = myPlans.reduce((sum, p) => sum + getItineraryTotalUSD(p), 0);
    return { totalDays, totalActivities, totalBudget };
  }, [myPlans]);

  const myFavorites = useMemo(() => getUserFavorites(user?.id), [getUserFavorites, user]);

  const favoriteCategories = useMemo(() => {
    const set = new Set<TripCategory>();
    myFavorites.forEach((tr) => set.add(tr.category));
    return Array.from(set);
  }, [myFavorites]);

  const filteredFavorites = useMemo(
    () =>
      favCategory === 'all' ? myFavorites : myFavorites.filter((tr) => tr.category === favCategory),
    [myFavorites, favCategory]
  );

  const favoritesAvgPrice = useMemo(() => {
    if (myFavorites.length === 0) return 0;
    return Math.round(myFavorites.reduce((s, tr) => s + tr.priceUSD, 0) / myFavorites.length);
  }, [myFavorites]);

  const totalSpentUSD = useMemo(
    () =>
      myBookings
        .filter((b) => b.status !== 'cancelled')
        .reduce((sum, b) => sum + b.totalPriceUSD, 0),
    [myBookings]
  );

  const profileChecklist = useMemo(
    () => [
      { label: lang === 'fa' ? 'تکمیل نام کاربری' : 'Full name added', done: Boolean(user?.name?.trim()) },
      { label: lang === 'fa' ? 'ثبت شماره تماس' : 'Phone number saved', done: Boolean(user?.phone?.trim()) },
      { label: lang === 'fa' ? 'نوشتن معرفی کوتاه' : 'Short bio written', done: Boolean(user?.bio?.trim()) },
      { label: lang === 'fa' ? 'اولین برنامه یا رزرو' : 'First plan or booking', done: myBookings.length > 0 || myPlans.length > 0 },
    ],
    [lang, user, myBookings.length, myPlans.length]
  );

  const profileCompletion = Math.round(
    (profileChecklist.filter((i) => i.done).length / profileChecklist.length) * 100
  );

  const handleCopyRef = async (ref: string) => {
    try {
      await navigator.clipboard.writeText(ref);
      showToast(lang === 'fa' ? 'کد پیگیری کپی شد.' : 'Reference copied.', 'success');
    } catch {
      // ignore clipboard errors
    }
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      showToast(lang === 'fa' ? 'نام نمی‌تواند خالی باشد.' : 'Name cannot be empty.', 'error');
      return;
    }
    updateProfile({ name: name.trim(), phone: phone.trim(), bio: bio.trim() });
    showToast(t.dashboard.profileUpdated, 'success');
  };

  const handleLogout = () => {
    setLogoutConfirmOpen(true);
  };

  const confirmLogout = () => {
    logout();
    setLogoutConfirmOpen(false);
    showToast(t.auth.logoutSuccess, 'info');
    navigate('/');
  };

  const navItems: {
    id: DashTab;
    label: string;
    icon: React.FC<{ className?: string }>;
    count?: number;
  }[] = [
    { id: 'overview', label: lang === 'fa' ? 'نمای کلی' : 'Overview', icon: LayoutDashboard },
    { id: 'bookings', label: t.dashboard.tabBookings, icon: CalendarCheck, count: myBookings.length },
    { id: 'plans', label: t.dashboard.tabPlans, icon: Map, count: myPlans.length },
    { id: 'favorites', label: t.dashboard.tabFavorites, icon: Heart, count: myFavorites.length },
    { id: 'profile', label: t.dashboard.tabProfile, icon: UserIcon },
  ];

  const sectionMeta: Record<DashTab, { title: string; subtitle: string }> = {
    overview: {
      title: lang === 'fa' ? `خوش آمدید، ${user?.name || ''}` : `Welcome back, ${user?.name || ''}`,
      subtitle:
        lang === 'fa'
          ? 'خلاصه‌ای از رزروها، برنامه‌های سفر و فعالیت‌های حساب کاربری شما.'
          : 'A quick overview of your bookings, custom plans, and saved trips.',
    },
    bookings: {
      title: t.dashboard.tabBookings,
      subtitle:
        lang === 'fa'
          ? 'جستجو، فیلتر وضعیت، مشاهده‌ی رسید و مدیریت کامل رزروهای شما.'
          : 'Search, filter by status, inspect receipts, and manage all reservations.',
    },
    plans: {
      title: t.dashboard.tabPlans,
      subtitle:
        lang === 'fa'
          ? 'مدیریت برنامه‌های روزانه، برآورد بودجه و ویرایش سفرهای اختصاصی.'
          : 'Manage daily itineraries, estimated budgets, and custom trips.',
    },
    favorites: {
      title: t.dashboard.tabFavorites,
      subtitle:
        lang === 'fa'
          ? 'تورهایی که برای مقایسه یا رزرو بعدی ذخیره کرده‌اید.'
          : 'Tours you saved to compare or book later.',
    },
    profile: {
      title: t.dashboard.tabProfile,
      subtitle:
        lang === 'fa'
          ? 'مدیریت اطلاعات حساب، شماره تماس، زبان و تنظیمات حریم خصوصی.'
          : 'Manage account info, contact details, language, and privacy preferences.',
    },
  };

  const userInitial = user?.name?.trim()?.[0] || 'U';
  const upcomingTrip = upcomingBooking ? trips.find((tr) => tr.id === upcomingBooking.tripId) : null;
  const receiptTrip = receiptBooking ? trips.find((tr) => tr.id === receiptBooking.tripId) : null;

  const SidebarContent = (
    <div className="flex flex-col h-full">
      <div className="p-5 border-b border-[#eaeef0]">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-[#243030] text-[#d4b895] text-base font-bold flex items-center justify-center shrink-0">
            {userInitial}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-bold text-[#243030] truncate">{user?.name}</p>
            <p className="text-xs text-[#667372] truncate">{user?.email}</p>
          </div>
        </div>
        <div className="mt-3 flex items-center justify-between gap-2">
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-md bg-[#f3f6f4] border border-[#dfe4e1] text-[11px] font-semibold text-[#4c7364]">
            {user?.role === 'admin' ? t.roles.admin : t.roles.user}
          </span>
          <span className="text-[11px] text-[#667372] tabular-nums">
            {formatNumber(profileCompletion, lang)}% {lang === 'fa' ? 'تکمیل' : 'complete'}
          </span>
        </div>
      </div>

      <nav aria-label="User dashboard menu" className="p-3 space-y-1 flex-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setTab(item.id);
                setMobileMenuOpen(false);
              }}
              className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                active
                  ? 'bg-[#243030] text-white'
                  : 'text-[#52605f] hover:bg-[#f3f6f4] hover:text-[#243030]'
              }`}
            >
              <span className="inline-flex items-center gap-2.5 min-w-0">
                <Icon
                  className={`w-4 h-4 shrink-0 ${active ? 'text-[#d4b895]' : 'text-[#7ea696]'}`}
                />
                <span className="truncate">{item.label}</span>
              </span>
              {typeof item.count === 'number' && (
                <span
                  className={`px-2 py-0.5 rounded-md text-[11px] font-bold tabular-nums shrink-0 ${
                    active ? 'bg-white/15 text-white' : 'bg-[#f3f6f4] text-[#667372]'
                  }`}
                >
                  {formatNumber(item.count, lang)}
                </span>
              )}
            </button>
          );
        })}

        <div className="my-3 pt-3 border-t border-[#eaeef0] space-y-1">
          <Link
            to="/planner"
            className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg text-sm font-medium text-[#52605f] hover:bg-[#f3f6f4] hover:text-[#243030] transition-colors"
          >
            <Plus className="w-4 h-4 text-[#7ea696]" />
            <span>{t.common.createTrip}</span>
          </Link>
          <Link
            to="/explore"
            className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg text-sm font-medium text-[#52605f] hover:bg-[#f3f6f4] hover:text-[#243030] transition-colors"
          >
            <Compass className="w-4 h-4 text-[#7ea696]" />
            <span>{t.nav.explore}</span>
          </Link>
        </div>
      </nav>

      <div className="p-3 border-t border-[#eaeef0]">
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg text-sm font-semibold text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>{t.nav.logout}</span>
        </button>
      </div>
    </div>
  );

  const statCards = [
    {
      icon: CalendarCheck,
      label: t.dashboard.statBookings,
      value: formatNumber(myBookings.length, lang),
      hint: `${formatNumber(bookingCounts.confirmed, lang)} ${t.status.confirmed}`,
      target: 'bookings' as DashTab,
    },
    {
      icon: Map,
      label: t.dashboard.statPlans,
      value: formatNumber(myPlans.length, lang),
      hint: `${formatNumber(plansSummary.totalDays, lang)} ${t.common.days}`,
      target: 'plans' as DashTab,
    },
    {
      icon: Heart,
      label: t.dashboard.statFavorites,
      value: formatNumber(myFavorites.length, lang),
      hint:
        myFavorites.length > 0
          ? `${lang === 'fa' ? 'میانگین ' : 'avg '}${formatPrice(favoritesAvgPrice, lang)}`
          : lang === 'fa'
          ? 'هنوز ذخیره نشده'
          : 'None saved yet',
      target: 'favorites' as DashTab,
    },
    {
      icon: Wallet,
      label: t.dashboard.statSpent,
      value: formatPrice(totalSpentUSD, lang),
      hint: lang === 'fa' ? 'مجموع رزروهای فعال' : 'Active bookings total',
      target: 'bookings' as DashTab,
    },
  ];

  return (
    <div className="animate-fade-in bg-[#f7f8f7] min-h-[calc(100vh-80px)]">
      <div className="max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {/* Mobile Panel Bar */}
        <div className="lg:hidden mb-4 flex items-center justify-between gap-3 bg-white border border-[#dfe4e1] rounded-xl px-4 py-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-[#243030] text-[#d4b895] text-sm font-bold flex items-center justify-center shrink-0">
              {userInitial}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold text-[#243030] truncate">{user?.name}</p>
              <p className="text-xs text-[#667372] truncate">
                {navItems.find((i) => i.id === tab)?.label}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="p-2 rounded-lg bg-[#f3f6f4] border border-[#dfe4e1] text-[#243030] cursor-pointer"
            aria-label={lang === 'fa' ? 'منوی پنل کاربری' : 'Dashboard menu'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="lg:hidden mb-5 bg-white border border-[#dfe4e1] rounded-xl overflow-hidden shadow-md">
            {SidebarContent}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Desktop Vertical Sidebar */}
          <aside className="hidden lg:block lg:col-span-3 xl:col-span-2 lg:sticky lg:top-24 bg-white border border-[#dfe4e1] rounded-xl overflow-hidden min-h-[600px]">
            {SidebarContent}
          </aside>

          {/* Main Workspace */}
          <div className="lg:col-span-9 xl:col-span-10 space-y-6">
            {/* Section Title Header */}
            <div className="bg-white border border-[#dfe4e1] rounded-xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="min-w-0">
                <h1 className="text-xl sm:text-2xl font-bold text-[#243030] truncate">
                  {sectionMeta[tab].title}
                </h1>
                <p className="text-xs sm:text-sm text-[#667372] mt-1">
                  {sectionMeta[tab].subtitle}
                </p>
              </div>
              <Link
                to="/planner"
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#243030] hover:bg-[#7ea696] text-white text-xs sm:text-sm font-semibold transition-colors shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span>{t.common.createTrip}</span>
              </Link>
            </div>

            {/* ================= TAB: OVERVIEW ================= */}
            {tab === 'overview' && (
              <div className="space-y-6">
                {/* KPI Cards */}
                <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
                  {statCards.map((stat, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setTab(stat.target)}
                      className="text-start bg-white border border-[#dfe4e1] hover:border-[#7ea696] rounded-xl p-5 transition-colors cursor-pointer"
                    >
                      <div className="w-9 h-9 rounded-lg bg-[#f3f6f4] border border-[#dfe4e1] text-[#4c7364] flex items-center justify-center mb-3">
                        <stat.icon className="w-4 h-4" />
                      </div>
                      <div className="text-xl sm:text-2xl font-bold text-[#243030] tabular-nums truncate">
                        {stat.value}
                      </div>
                      <div className="text-xs font-medium text-[#52605f] mt-1">{stat.label}</div>
                      <div className="text-[11px] text-[#7c8887] mt-1">{stat.hint}</div>
                    </button>
                  ))}
                </div>

                {/* Next Upcoming Trip + Profile Completion */}
                <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
                  <div className="xl:col-span-8 bg-white border border-[#dfe4e1] rounded-xl overflow-hidden">
                    <div className="px-5 py-4 border-b border-[#eaeef0] flex items-center justify-between">
                      <h2 className="text-sm font-bold text-[#243030]">
                        {lang === 'fa' ? 'سفر بعدی شما' : 'Upcoming Trip'}
                      </h2>
                      {upcomingBooking && (
                        <Badge variant={STATUS_BADGE[upcomingBooking.status]} dot>
                          {t.status[upcomingBooking.status]}
                        </Badge>
                      )}
                    </div>
                    {upcomingBooking ? (
                      <div className="p-5 flex flex-col sm:flex-row gap-5">
                        {upcomingTrip && (
                          <Link
                            to={`/trip/${upcomingTrip.id}`}
                            className="sm:w-52 aspect-[16/10] sm:aspect-auto rounded-lg overflow-hidden bg-[#eaeef0] shrink-0"
                          >
                            <img
                              src={upcomingTrip.coverImage}
                              alt={pick(upcomingTrip.title)}
                              className="w-full h-full object-cover"
                            />
                          </Link>
                        )}
                        <div className="flex-1 min-w-0 flex flex-col justify-between gap-4">
                          <div>
                            <h3 className="text-base sm:text-lg font-bold text-[#243030]">
                              {upcomingTrip ? pick(upcomingTrip.title) : upcomingBooking.tripId}
                            </h3>
                            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-2 text-xs text-[#667372]">
                              {upcomingTrip && (
                                <span className="inline-flex items-center gap-1">
                                  <MapPin className="w-3.5 h-3.5 text-[#7ea696]" />
                                  {pick(upcomingTrip.destination)}، {pick(upcomingTrip.country)}
                                </span>
                              )}
                              <span className="inline-flex items-center gap-1 tabular-nums">
                                <Calendar className="w-3.5 h-3.5 text-[#7ea696]" />
                                {formatDate(upcomingBooking.departureDate, lang)}
                              </span>
                              <span className="inline-flex items-center gap-1 tabular-nums">
                                <Users className="w-3.5 h-3.5 text-[#7ea696]" />
                                {formatNumber(upcomingBooking.travelers, lang)} {t.common.people}
                              </span>
                            </div>
                          </div>
                          <div className="pt-3 border-t border-[#eaeef0] flex flex-wrap items-center justify-between gap-3">
                            <span className="text-base font-bold text-[#243030] tabular-nums">
                              {formatPrice(upcomingBooking.totalPriceUSD, lang)}
                            </span>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => setReceiptBooking(upcomingBooking)}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#f3f6f4] hover:bg-[#e7efeb] border border-[#dfe4e1] text-xs font-semibold text-[#243030] cursor-pointer"
                              >
                                <Receipt className="w-3.5 h-3.5 text-[#7ea696]" />
                                <span>{lang === 'fa' ? 'رسید' : 'Receipt'}</span>
                              </button>
                              {upcomingTrip && (
                                <Link
                                  to={`/trip/${upcomingTrip.id}`}
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#243030] hover:bg-[#7ea696] text-white text-xs font-semibold transition-colors"
                                >
                                  <span>{t.common.viewDetails}</span>
                                  <ArrowIcon className="w-3.5 h-3.5" />
                                </Link>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="p-8 text-center">
                        <p className="text-sm text-[#667372]">
                          {lang === 'fa'
                            ? 'هنوز رزرو فعالی ندارید. اولین سفر خود را انتخاب کنید.'
                            : 'No upcoming bookings yet. Pick your next destination.'}
                        </p>
                        <Link
                          to="/explore"
                          className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#243030] hover:bg-[#7ea696] text-white text-xs font-semibold transition-colors"
                        >
                          <span>{t.nav.explore}</span>
                          <ArrowIcon className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    )}
                  </div>

                  {/* Account Checklist */}
                  <div className="xl:col-span-4 bg-white border border-[#dfe4e1] rounded-xl p-5 flex flex-col justify-between gap-4">
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <h2 className="text-sm font-bold text-[#243030]">
                          {lang === 'fa' ? 'تکمیل حساب کاربری' : 'Account Completion'}
                        </h2>
                        <span className="text-xs font-bold text-[#4c7364] tabular-nums">
                          {formatNumber(profileCompletion, lang)}%
                        </span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-[#eaeef0] overflow-hidden">
                        <div
                          className="h-full bg-[#7ea696] rounded-full transition-all"
                          style={{ width: `${profileCompletion}%` }}
                        />
                      </div>
                      <ul className="mt-4 space-y-2.5">
                        {profileChecklist.map((item, i) => (
                          <li key={i} className="flex items-center gap-2 text-xs">
                            <CheckCircle2
                              className={`w-4 h-4 shrink-0 ${
                                item.done ? 'text-[#7ea696]' : 'text-[#cfd6d2]'
                              }`}
                            />
                            <span className={item.done ? 'text-[#243030] font-medium' : 'text-[#7c8887]'}>
                              {item.label}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <button
                      type="button"
                      onClick={() => setTab('profile')}
                      className="w-full py-2 rounded-lg bg-[#f3f6f4] hover:bg-[#e7efeb] border border-[#dfe4e1] text-xs font-semibold text-[#243030] cursor-pointer"
                    >
                      {lang === 'fa' ? 'ویرایش پروفایل' : 'Edit Profile'}
                    </button>
                  </div>
                </div>

                {/* Recent Bookings Table */}
                <div className="bg-white border border-[#dfe4e1] rounded-xl overflow-hidden">
                  <div className="px-5 py-4 border-b border-[#eaeef0] flex items-center justify-between gap-3">
                    <h2 className="text-sm sm:text-base font-bold text-[#243030]">
                      {lang === 'fa' ? 'آخرین رزروهای شما' : 'Recent Bookings'}
                    </h2>
                    <button
                      type="button"
                      onClick={() => setTab('bookings')}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#4c7364] hover:text-[#243030] cursor-pointer"
                    >
                      <span>{lang === 'fa' ? 'مشاهده همه' : 'View all'}</span>
                      <ArrowIcon className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  {myBookings.length === 0 ? (
                    <div className="p-8 text-center text-sm text-[#667372]">
                      {t.dashboard.noBookings}
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm text-start">
                        <thead className="bg-[#f7f8f7] text-xs text-[#667372] border-b border-[#eaeef0]">
                          <tr>
                            <th className="px-5 py-3 font-semibold text-start">
                              {lang === 'fa' ? 'تور' : 'Tour'}
                            </th>
                            <th className="px-5 py-3 font-semibold text-start">
                              {lang === 'fa' ? 'کد پیگیری' : 'Reference'}
                            </th>
                            <th className="px-5 py-3 font-semibold text-start">
                              {t.checkout.departureDate}
                            </th>
                            <th className="px-5 py-3 font-semibold text-start">
                              {t.common.status}
                            </th>
                            <th className="px-5 py-3 font-semibold text-start">
                              {t.common.price}
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#eaeef0]">
                          {myBookings.slice(0, 4).map((b) => {
                            const tr = trips.find((x) => x.id === b.tripId);
                            return (
                              <tr key={b.id} className="hover:bg-[#fcfcfb]">
                                <td className="px-5 py-3.5 font-semibold text-[#243030] whitespace-nowrap">
                                  {tr ? pick(tr.title) : b.tripId}
                                </td>
                                <td className="px-5 py-3.5 font-mono text-xs text-[#52605f]">
                                  {b.paymentRef}
                                </td>
                                <td className="px-5 py-3.5 text-xs text-[#52605f] tabular-nums whitespace-nowrap">
                                  {formatDate(b.departureDate, lang)}
                                </td>
                                <td className="px-5 py-3.5">
                                  <Badge variant={STATUS_BADGE[b.status]} dot>
                                    {t.status[b.status]}
                                  </Badge>
                                </td>
                                <td className="px-5 py-3.5 font-bold text-[#243030] tabular-nums whitespace-nowrap">
                                  {formatPrice(b.totalPriceUSD, lang)}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ================= TAB: BOOKINGS ================= */}
            {tab === 'bookings' && (
              <div className="space-y-4">
                {myBookings.length > 0 && (
                  <div className="bg-white border border-[#dfe4e1] rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
                    <div className="flex flex-wrap gap-1.5">
                      {(['all', 'confirmed', 'pending', 'cancelled'] as const).map((status) => {
                        const active = bookingFilter === status;
                        const label = status === 'all' ? t.categories.all : t.status[status];
                        return (
                          <button
                            key={status}
                            type="button"
                            onClick={() => setBookingFilter(status)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                              active
                                ? 'bg-[#243030] text-white border-[#243030]'
                                : 'bg-[#f7f8f7] text-[#52605f] border-[#dfe4e1] hover:border-[#7ea696]'
                            }`}
                          >
                            {label}{' '}
                            <span className="tabular-nums opacity-75">
                              ({formatNumber(bookingCounts[status] || 0, lang)})
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    <div className="relative md:w-64">
                      <Search className="w-4 h-4 text-[#7c8887] absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="text"
                        value={bookingSearch}
                        onChange={(e) => setBookingSearch(e.target.value)}
                        placeholder={lang === 'fa' ? 'جستجو با کد پیگیری یا مقصد...' : 'Search reference or tour...'}
                        className="w-full ps-9 pe-3 py-2 rounded-lg bg-[#f6f8f7] border border-[#dfe4e1] text-xs text-[#243030] focus:outline-none focus:border-[#7ea696] focus:bg-white"
                      />
                    </div>
                  </div>
                )}

                {filteredBookings.length === 0 ? (
                  <EmptyState
                    icon={<CalendarCheck className="w-7 h-7" />}
                    title={t.dashboard.noBookings}
                    action={
                      <Link
                        to="/explore"
                        className="px-5 py-2.5 rounded-lg bg-[#243030] hover:bg-[#7ea696] text-white text-sm font-semibold transition-colors"
                      >
                        {t.home.seeAll}
                      </Link>
                    }
                  />
                ) : (
                  <div className="space-y-4">
                    {filteredBookings.map((booking) => {
                      const trip = trips.find((tr) => tr.id === booking.tripId);
                      return (
                        <div
                          key={booking.id}
                          className="bg-white border border-[#dfe4e1] rounded-xl overflow-hidden flex flex-col md:flex-row"
                        >
                          {trip && (
                            <Link
                              to={`/trip/${trip.id}`}
                              className="md:w-48 aspect-[16/10] md:aspect-auto bg-[#eaeef0] shrink-0 overflow-hidden"
                            >
                              <img
                                src={trip.coverImage}
                                alt={pick(trip.title)}
                                className="w-full h-full object-cover"
                              />
                            </Link>
                          )}
                          <div className="flex-1 p-5 flex flex-col justify-between gap-4">
                            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                              <div className="space-y-1.5 min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                  <Badge variant={STATUS_BADGE[booking.status]} dot>
                                    {t.status[booking.status]}
                                  </Badge>
                                  <button
                                    type="button"
                                    onClick={() => handleCopyRef(booking.paymentRef)}
                                    className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-[#f3f6f4] hover:bg-[#e7efeb] text-xs font-mono font-semibold text-[#243030] cursor-pointer"
                                  >
                                    <span>{booking.paymentRef}</span>
                                    <Copy className="w-3 h-3" />
                                  </button>
                                </div>
                                <h3 className="text-base font-bold text-[#243030]">
                                  {trip ? pick(trip.title) : booking.tripId}
                                </h3>
                                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#667372]">
                                  {trip && (
                                    <span className="inline-flex items-center gap-1">
                                      <MapPin className="w-3.5 h-3.5 text-[#7ea696]" />
                                      {pick(trip.destination)}، {pick(trip.country)}
                                    </span>
                                  )}
                                  <span className="inline-flex items-center gap-1 tabular-nums">
                                    <Calendar className="w-3.5 h-3.5 text-[#7ea696]" />
                                    {formatDate(booking.departureDate, lang)}
                                  </span>
                                  <span className="inline-flex items-center gap-1 tabular-nums">
                                    <Users className="w-3.5 h-3.5 text-[#7ea696]" />
                                    {formatNumber(booking.travelers, lang)} {t.common.people}
                                  </span>
                                </div>
                                {booking.specialRequests && (
                                  <p className="text-xs text-[#52605f] bg-[#f7f8f7] border border-[#eaeef0] rounded-lg px-3 py-1.5 mt-2">
                                    {lang === 'fa' ? 'درخواست ویژه: ' : 'Note: '}
                                    {booking.specialRequests}
                                  </p>
                                )}
                              </div>
                              <div className="sm:text-end shrink-0">
                                <span className="text-[11px] text-[#667372] block">
                                  {lang === 'fa' ? 'مبلغ کل' : 'Total paid'}
                                </span>
                                <span className="text-lg font-bold text-[#243030] tabular-nums">
                                  {formatPrice(booking.totalPriceUSD, lang)}
                                </span>
                                <span className="block text-[11px] text-[#7c8887] mt-0.5 tabular-nums">
                                  {lang === 'fa' ? 'ثبت: ' : 'Booked: '}
                                  {formatDate(booking.createdAt, lang)}
                                </span>
                              </div>
                            </div>

                            <div className="pt-3 border-t border-[#eaeef0] flex flex-wrap items-center justify-between gap-2">
                              <div className="flex flex-wrap items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => setReceiptBooking(booking)}
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#f3f6f4] hover:bg-[#e7efeb] border border-[#dfe4e1] text-xs font-semibold text-[#243030] cursor-pointer"
                                >
                                  <Receipt className="w-3.5 h-3.5 text-[#7ea696]" />
                                  <span>{lang === 'fa' ? 'مشاهده رسید' : 'View Receipt'}</span>
                                </button>
                                {trip && (
                                  <Link
                                    to={`/trip/${trip.id}`}
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-[#f3f6f4] border border-[#dfe4e1] text-xs font-semibold text-[#243030]"
                                  >
                                    <Eye className="w-3.5 h-3.5 text-[#7ea696]" />
                                    <span>{t.common.viewDetails}</span>
                                  </Link>
                                )}
                              </div>
                              {booking.status !== 'cancelled' && (
                                <button
                                  type="button"
                                  onClick={() => setCancelBookingId(booking.id)}
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-rose-600 bg-rose-50 hover:bg-rose-100 transition-colors cursor-pointer"
                                >
                                  <XCircle className="w-3.5 h-3.5" />
                                  <span>{t.dashboard.cancelBooking}</span>
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* ================= TAB: CUSTOM PLANS ================= */}
            {tab === 'plans' && (
              <div className="space-y-5">
                {myPlans.length > 0 && (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="bg-white border border-[#dfe4e1] rounded-xl p-4">
                        <span className="text-xs text-[#667372]">
                          {lang === 'fa' ? 'مجموع روزهای برنامه‌ریزی‌شده' : 'Total Planned Days'}
                        </span>
                        <div className="text-xl font-bold text-[#243030] tabular-nums mt-1">
                          {formatNumber(plansSummary.totalDays, lang)} {t.common.days}
                        </div>
                      </div>
                      <div className="bg-white border border-[#dfe4e1] rounded-xl p-4">
                        <span className="text-xs text-[#667372]">
                          {lang === 'fa' ? 'تعداد کل فعالیت‌ها' : 'Total Activities'}
                        </span>
                        <div className="text-xl font-bold text-[#243030] tabular-nums mt-1">
                          {formatNumber(plansSummary.totalActivities, lang)}
                        </div>
                      </div>
                      <div className="bg-white border border-[#dfe4e1] rounded-xl p-4">
                        <span className="text-xs text-[#667372]">
                          {lang === 'fa' ? 'مجموع بودجه‌ی برآوردشده' : 'Total Estimated Budget'}
                        </span>
                        <div className="text-xl font-bold text-[#4c7364] tabular-nums mt-1">
                          {formatPrice(plansSummary.totalBudget, lang)}
                        </div>
                      </div>
                    </div>

                    <div className="relative max-w-sm">
                      <Search className="w-4 h-4 text-[#7c8887] absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="text"
                        value={planSearch}
                        onChange={(e) => setPlanSearch(e.target.value)}
                        placeholder={lang === 'fa' ? 'جستجو در برنامه‌های سفر...' : 'Search custom plans...'}
                        className="w-full ps-9 pe-3 py-2.5 rounded-lg bg-white border border-[#dfe4e1] text-sm text-[#243030] focus:outline-none focus:border-[#7ea696]"
                      />
                    </div>
                  </>
                )}

                {filteredPlans.length === 0 ? (
                  <EmptyState
                    icon={<Map className="w-7 h-7" />}
                    title={t.dashboard.noPlans}
                    action={
                      <Link
                        to="/planner"
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#243030] hover:bg-[#7ea696] text-white text-sm font-semibold transition-colors"
                      >
                        <Plus className="w-4 h-4" />
                        <span>{t.common.createTrip}</span>
                      </Link>
                    }
                  />
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                    {filteredPlans.map((plan) => {
                      const actsCount = plan.itinerary.reduce((s, d) => s + d.activities.length, 0);
                      const estCost = getItineraryTotalUSD(plan);
                      return (
                        <div
                          key={plan.id}
                          className="bg-white border border-[#dfe4e1] rounded-xl overflow-hidden flex flex-col"
                        >
                          <div className="relative h-40 bg-[#eaeef0] overflow-hidden">
                            <img
                              src={plan.coverImage}
                              alt={pick(plan.title)}
                              className="w-full h-full object-cover"
                            />
                            <div className="absolute top-3 start-3 flex gap-1.5">
                              <Badge variant="glass">{t.categories[plan.category]}</Badge>
                            </div>
                          </div>
                          <div className="p-5 flex-1 flex flex-col gap-3">
                            <div>
                              <h3 className="text-base font-bold text-[#243030] line-clamp-1">
                                {pick(plan.title)}
                              </h3>
                              <p className="text-xs text-[#667372] line-clamp-2 mt-1 leading-relaxed">
                                {pick(plan.description)}
                              </p>
                            </div>

                            <div className="grid grid-cols-2 gap-2 text-xs text-[#52605f] bg-[#f7f8f7] border border-[#eaeef0] rounded-lg p-3">
                              <span className="inline-flex items-center gap-1.5 truncate">
                                <MapPin className="w-3.5 h-3.5 text-[#7ea696] shrink-0" />
                                {pick(plan.destination)}
                              </span>
                              <span className="inline-flex items-center gap-1.5 tabular-nums">
                                <Clock className="w-3.5 h-3.5 text-[#7ea696] shrink-0" />
                                {formatNumber(plan.durationDays, lang)} {t.common.days}
                              </span>
                              <span className="inline-flex items-center gap-1.5 tabular-nums">
                                <ListChecks className="w-3.5 h-3.5 text-[#7ea696] shrink-0" />
                                {formatNumber(actsCount, lang)} {lang === 'fa' ? 'فعالیت' : 'activities'}
                              </span>
                              <span className="inline-flex items-center gap-1.5 font-bold text-[#243030] tabular-nums">
                                <Wallet className="w-3.5 h-3.5 text-[#7ea696] shrink-0" />
                                {formatPrice(estCost, lang)}
                              </span>
                            </div>

                            <div className="text-[11px] text-[#7c8887] tabular-nums">
                              {lang === 'fa' ? 'تاریخ شروع: ' : 'Start: '}
                              {formatDate(plan.startDate, lang)}
                            </div>

                            <div className="mt-auto pt-3 border-t border-[#eaeef0] flex items-center justify-between gap-2">
                              <div className="flex items-center gap-1.5">
                                <Link
                                  to={`/planner?edit=${plan.id}`}
                                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#e7efeb] hover:bg-[#dce7e1] text-[#375549] text-xs font-semibold transition-colors"
                                >
                                  <Edit3 className="w-3.5 h-3.5" />
                                  <span>{t.common.edit}</span>
                                </Link>
                                <Link
                                  to={`/trip/${plan.id}`}
                                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#f3f6f4] hover:bg-[#eaeef0] text-[#243030] text-xs font-semibold transition-colors"
                                >
                                  <Eye className="w-3.5 h-3.5" />
                                  <span>{t.common.viewDetails}</span>
                                </Link>
                              </div>
                              <button
                                type="button"
                                onClick={() => setDeletePlanId(plan.id)}
                                aria-label={t.common.delete}
                                className="p-2 rounded-lg text-[#667372] hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* ================= TAB: FAVORITES ================= */}
            {tab === 'favorites' && (
              <div className="space-y-5">
                {myFavorites.length > 0 && (
                  <div className="bg-white border border-[#dfe4e1] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() => setFavCategory('all')}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                          favCategory === 'all'
                            ? 'bg-[#243030] text-white border-[#243030]'
                            : 'bg-[#f7f8f7] text-[#52605f] border-[#dfe4e1] hover:border-[#7ea696]'
                        }`}
                      >
                        {t.categories.all} ({formatNumber(myFavorites.length, lang)})
                      </button>
                      {favoriteCategories.map((cat) => (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setFavCategory(cat)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                            favCategory === cat
                              ? 'bg-[#243030] text-white border-[#243030]'
                              : 'bg-[#f7f8f7] text-[#52605f] border-[#dfe4e1] hover:border-[#7ea696]'
                          }`}
                        >
                          {t.categories[cat]}
                        </button>
                      ))}
                    </div>
                    <div className="text-xs text-[#667372] tabular-nums shrink-0">
                      {lang === 'fa' ? 'میانگین قیمت: ' : 'Average price: '}
                      <strong className="text-[#243030]">
                        {formatPrice(favoritesAvgPrice, lang)}
                      </strong>
                    </div>
                  </div>
                )}

                {filteredFavorites.length === 0 ? (
                  <EmptyState
                    icon={<Heart className="w-7 h-7" />}
                    title={t.dashboard.noFavorites}
                    action={
                      <Link
                        to="/explore"
                        className="px-5 py-2.5 rounded-lg bg-[#243030] hover:bg-[#7ea696] text-white text-sm font-semibold transition-colors"
                      >
                        {t.home.seeAll}
                      </Link>
                    }
                  />
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                    {filteredFavorites.map((trip) => (
                      <TripCard key={trip.id} trip={trip} />
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* ================= TAB: PROFILE ================= */}
            {tab === 'profile' && (
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
                <form
                  onSubmit={handleSaveProfile}
                  className="xl:col-span-8 bg-white border border-[#dfe4e1] rounded-xl p-6 sm:p-8 space-y-5"
                >
                  <div className="flex items-center gap-4 pb-5 border-b border-[#eaeef0]">
                    <div className="w-14 h-14 rounded-xl bg-[#243030] text-[#d4b895] text-xl font-bold flex items-center justify-center shrink-0">
                      {userInitial}
                    </div>
                    <div className="min-w-0">
                      <p className="text-base font-bold text-[#243030] truncate">{user?.name}</p>
                      <p className="text-xs text-[#667372] truncate">{user?.email}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="profile-name"
                        className="block text-xs font-bold text-[#243030] mb-1.5"
                      >
                        {t.auth.nameLabel}
                      </label>
                      <input
                        id="profile-name"
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-lg bg-[#f6f8f7] border border-[#dfe4e1] text-sm text-[#243030] focus:outline-none focus:border-[#7ea696] focus:bg-white"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="profile-email"
                        className="block text-xs font-bold text-[#243030] mb-1.5"
                      >
                        {t.auth.emailLabel}
                      </label>
                      <input
                        id="profile-email"
                        type="email"
                        value={user?.email || ''}
                        readOnly
                        dir="ltr"
                        className="w-full px-3.5 py-2.5 rounded-lg bg-[#eaeef0]/60 border border-[#dfe4e1] text-sm text-[#667372] cursor-not-allowed"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label
                        htmlFor="profile-phone"
                        className="block text-xs font-bold text-[#243030] mb-1.5"
                      >
                        {t.dashboard.phone}
                      </label>
                      <input
                        id="profile-phone"
                        type="tel"
                        dir="ltr"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+98 912 000 0000"
                        className="w-full px-3.5 py-2.5 rounded-lg bg-[#f6f8f7] border border-[#dfe4e1] text-sm text-[#243030] focus:outline-none focus:border-[#7ea696] focus:bg-white"
                      />
                    </div>
                  </div>
                  <div>
                    <label
                      htmlFor="profile-bio"
                      className="block text-xs font-bold text-[#243030] mb-1.5"
                    >
                      {t.dashboard.bio}
                    </label>
                    <textarea
                      id="profile-bio"
                      rows={4}
                      value={bio}
                      onChange={(e) => setBio(e.target.value)}
                      placeholder={
                        lang === 'fa'
                          ? 'درباره سبک سفر یا مقصدهای مورد علاقه‌تان بنویسید...'
                          : 'Share your travel style or favorite destinations...'
                      }
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#f6f8f7] border border-[#dfe4e1] text-sm text-[#243030] focus:outline-none focus:border-[#7ea696] focus:bg-white resize-none"
                    />
                  </div>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-[#243030] hover:bg-[#7ea696] text-white text-sm font-semibold transition-colors cursor-pointer"
                  >
                    <Save className="w-4 h-4" />
                    <span>{t.dashboard.updateProfile}</span>
                  </button>
                </form>

                <div className="xl:col-span-4 space-y-4">
                  <div className="bg-white border border-[#dfe4e1] rounded-xl p-5 space-y-3">
                    <h3 className="text-sm font-bold text-[#243030]">
                      {lang === 'fa' ? 'مشخصات حساب' : 'Account Details'}
                    </h3>
                    <div className="space-y-2.5 text-xs">
                      <div className="flex items-center justify-between gap-2 py-1.5 border-b border-[#eaeef0]">
                        <span className="text-[#667372]">{lang === 'fa' ? 'عضویت از' : 'Member since'}</span>
                        <span className="font-semibold text-[#243030] tabular-nums">
                          {user?.createdAt ? formatDate(user.createdAt, lang) : '—'}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2 py-1.5 border-b border-[#eaeef0]">
                        <span className="text-[#667372]">{lang === 'fa' ? 'سطح دسترسی' : 'Account role'}</span>
                        <span className="font-semibold text-[#4c7364]">
                          {user?.role === 'admin' ? t.roles.admin : t.roles.user}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2 py-1.5">
                        <span className="text-[#667372]">{lang === 'fa' ? 'کل رزروها' : 'Total bookings'}</span>
                        <span className="font-bold text-[#243030] tabular-nums">
                          {formatNumber(myBookings.length, lang)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white border border-[#dfe4e1] rounded-xl p-5 space-y-3">
                    <h3 className="text-sm font-bold text-[#243030]">
                      {lang === 'fa' ? 'ترجیحات نمایش' : 'Preferences'}
                    </h3>
                    <button
                      type="button"
                      onClick={toggleTheme}
                      className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg bg-[#f3f6f4] hover:bg-[#e7efeb] border border-[#dfe4e1] text-xs font-semibold text-[#243030] cursor-pointer"
                    >
                      <span className="inline-flex items-center gap-2">
                        {isDark ? (
                          <Sun className="w-4 h-4 text-[#d4b895]" />
                        ) : (
                          <Moon className="w-4 h-4 text-[#7ea696]" />
                        )}
                        {lang === 'fa' ? 'تم ظاهری سایت' : 'Appearance theme'}
                      </span>
                      <span className="text-[#4c7364]">
                        {isDark
                          ? lang === 'fa'
                            ? 'تاریک → روشن'
                            : 'Dark → Light'
                          : lang === 'fa'
                          ? 'روشن → تاریک'
                          : 'Light → Dark'}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={toggleLanguage}
                      className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg bg-[#f3f6f4] hover:bg-[#e7efeb] border border-[#dfe4e1] text-xs font-semibold text-[#243030] cursor-pointer"
                    >
                      <span className="inline-flex items-center gap-2">
                        <Globe className="w-4 h-4 text-[#7ea696]" />
                        {lang === 'fa' ? 'زبان رابط کاربری' : 'Interface language'}
                      </span>
                      <span className="text-[#4c7364]">
                        {lang === 'fa' ? 'فارسی → EN' : 'English → فا'}
                      </span>
                    </button>
                    <Link
                      to="/terms#privacy"
                      className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg bg-white hover:bg-[#f3f6f4] border border-[#dfe4e1] text-xs font-semibold text-[#243030]"
                    >
                      <span className="inline-flex items-center gap-2">
                        <ShieldCheck className="w-4 h-4 text-[#7ea696]" />
                        {lang === 'fa' ? 'سیاست حریم خصوصی' : 'Privacy policy'}
                      </span>
                      <ArrowIcon className="w-3.5 h-3.5 text-[#667372]" />
                    </Link>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Booking Receipt Modal */}
      <Modal
        isOpen={Boolean(receiptBooking)}
        onClose={() => setReceiptBooking(null)}
        title={lang === 'fa' ? 'رسید و جزئیات رزرو' : 'Booking Receipt & Details'}
      >
        {receiptBooking && (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#eaeef0]">
              <div>
                <p className="text-xs text-[#667372]">{lang === 'fa' ? 'کد پیگیری' : 'Reference'}</p>
                <p className="font-mono font-bold text-sm text-[#243030]">
                  {receiptBooking.paymentRef}
                </p>
              </div>
              <Badge variant={STATUS_BADGE[receiptBooking.status]} dot>
                {t.status[receiptBooking.status]}
              </Badge>
            </div>
            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between gap-4">
                <span className="text-[#667372]">{lang === 'fa' ? 'نام تور' : 'Tour'}</span>
                <span className="font-semibold text-[#243030] text-end">
                  {receiptTrip ? pick(receiptTrip.title) : receiptBooking.tripId}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#667372]">{lang === 'fa' ? 'نام رزروکننده' : 'Customer'}</span>
                <span className="font-semibold text-[#243030]">{receiptBooking.customerName}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#667372]">{t.auth.emailLabel}</span>
                <span className="text-[#243030] font-mono text-xs">{receiptBooking.customerEmail}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#667372]">{t.dashboard.phone}</span>
                <span className="text-[#243030] tabular-nums" dir="ltr">
                  {receiptBooking.customerPhone}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#667372]">{t.checkout.departureDate}</span>
                <span className="text-[#243030] tabular-nums">
                  {formatDate(receiptBooking.departureDate, lang)}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#667372]">{t.checkout.travelers}</span>
                <span className="text-[#243030] tabular-nums">
                  {formatNumber(receiptBooking.travelers, lang)} {t.common.people}
                </span>
              </div>
              {receiptBooking.specialRequests && (
                <div className="pt-2 border-t border-[#eaeef0]">
                  <span className="text-xs text-[#667372] block mb-1">
                    {lang === 'fa' ? 'درخواست ویژه' : 'Special requests'}
                  </span>
                  <p className="text-xs text-[#243030] bg-[#f7f8f7] rounded-lg p-2.5">
                    {receiptBooking.specialRequests}
                  </p>
                </div>
              )}
              <div className="pt-3 border-t border-[#eaeef0] flex justify-between items-center">
                <span className="font-bold text-[#243030]">{lang === 'fa' ? 'مبلغ کل' : 'Total'}</span>
                <span className="text-lg font-bold text-[#4c7364] tabular-nums">
                  {formatPrice(receiptBooking.totalPriceUSD, lang)}
                </span>
              </div>
            </div>
            <div className="pt-2 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => handleCopyRef(receiptBooking.paymentRef)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#f3f6f4] text-[#243030] text-xs font-semibold cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>{lang === 'fa' ? 'کپی کد' : 'Copy ref'}</span>
              </button>
              <button
                type="button"
                onClick={() => setReceiptBooking(null)}
                className="px-4 py-2 rounded-lg bg-[#243030] text-white text-xs font-semibold cursor-pointer"
              >
                {lang === 'fa' ? 'بستن' : 'Close'}
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Cancel Booking Modal */}
      <Modal
        isOpen={Boolean(cancelBookingId)}
        onClose={() => setCancelBookingId(null)}
        title={t.dashboard.cancelBooking}
      >
        <p className="text-sm text-[#52605f]">{t.dashboard.confirmCancel}</p>
        <div className="mt-6 flex justify-end gap-2.5">
          <button
            type="button"
            onClick={() => setCancelBookingId(null)}
            className="px-4 py-2 rounded-lg bg-[#f3f6f4] text-[#243030] text-sm font-semibold cursor-pointer"
          >
            {t.common.cancel}
          </button>
          <button
            type="button"
            onClick={() => {
              if (cancelBookingId) {
                updateBookingStatus(cancelBookingId, 'cancelled');
                showToast(t.admin.bookingStatusUpdated, 'info');
                setCancelBookingId(null);
              }
            }}
            className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold cursor-pointer"
          >
            {t.common.confirm}
          </button>
        </div>
      </Modal>

      {/* Delete Plan Modal */}
      <Modal
        isOpen={Boolean(deletePlanId)}
        onClose={() => setDeletePlanId(null)}
        title={t.common.delete}
      >
        <p className="text-sm text-[#52605f]">{t.admin.confirmDeleteTrip}</p>
        <div className="mt-6 flex justify-end gap-2.5">
          <button
            type="button"
            onClick={() => setDeletePlanId(null)}
            className="px-4 py-2 rounded-lg bg-[#f3f6f4] text-[#243030] text-sm font-semibold cursor-pointer"
          >
            {t.common.cancel}
          </button>
          <button
            type="button"
            onClick={() => {
              if (deletePlanId) {
                deleteTrip(deletePlanId);
                showToast(t.admin.tripDeleted, 'info');
                setDeletePlanId(null);
              }
            }}
            className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold cursor-pointer"
          >
            {t.common.delete}
          </button>
        </div>
      </Modal>
      {/* Logout Confirmation Modal */}
      <Modal
        isOpen={logoutConfirmOpen}
        onClose={() => setLogoutConfirmOpen(false)}
        title={t.nav.logout}
      >
        <p className="text-sm text-[#52605f] leading-relaxed">
          {lang === 'fa'
            ? 'آیا مطمئن هستید که می‌خواهید از پنل کاربری خارج شوید؟'
            : 'Are you sure you want to log out of your account?'}
        </p>
        <div className="mt-6 flex justify-end gap-2.5">
          <button
            type="button"
            onClick={() => setLogoutConfirmOpen(false)}
            className="px-4 py-2 rounded-lg bg-[#f3f6f4] text-[#243030] text-sm font-semibold cursor-pointer"
          >
            {t.common.cancel}
          </button>
          <button
            type="button"
            onClick={confirmLogout}
            className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold cursor-pointer"
          >
            {t.nav.logout}
          </button>
        </div>
      </Modal>
    </div>
  );
};
