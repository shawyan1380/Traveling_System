import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  CartesianGrid,
} from 'recharts';
import {
  ShieldAlert,
  TrendingUp,
  CalendarCheck,
  Compass,
  Users,
  Plus,
  Edit3,
  Trash2,
  BarChart3,
  Search,
} from 'lucide-react';
import type { BookingStatus, Trip, TripCategory, UserRole } from '../types';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { Select2 } from '../components/ui/Select2';
import { useToast } from '../context/ToastContext';
import { formatDate, formatNumber, formatPrice } from '../utils/format';
import { Badge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';

type AdminTab = 'overview' | 'trips' | 'bookings' | 'users';

const STATUS_COLORS: Record<BookingStatus, string> = {
  confirmed: '#10b981',
  pending: '#f59e0b',
  cancelled: '#f43f5e',
};

const EMPTY_FORM = {
  titleFa: '',
  titleEn: '',
  destFa: '',
  destEn: '',
  countryFa: 'ایران',
  countryEn: 'Iran',
  descFa: '',
  descEn: '',
  category: 'nature' as TripCategory,
  priceUSD: 350,
  durationDays: 4,
  capacity: 18,
  startDate: '2027-02-15',
  endDate: '2027-02-19',
  coverImage:
    'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=1200&q=80',
  featured: false,
};

export const AdminDashboardPage: React.FC = () => {
  const { lang, t, pick } = useLanguage();
  const { user, users, updateUserRole } = useAuth();
  const { trips, bookings, saveTrip, deleteTrip, updateBookingStatus } = useData();
  const { showToast } = useToast();

  const [tab, setTab] = useState<AdminTab>('overview');
  const [search, setSearch] = useState('');
  const [tripModalOpen, setTripModalOpen] = useState(false);
  const [editingTrip, setEditingTrip] = useState<Trip | null>(null);
  const [deleteTripId, setDeleteTripId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const revenueUSD = useMemo(
    () =>
      bookings
        .filter((b) => b.status === 'confirmed')
        .reduce((sum, b) => sum + b.totalPriceUSD, 0),
    [bookings]
  );

  const revenueByCategory = useMemo(() => {
    const map: Record<TripCategory, number> = {
      nature: 0,
      cultural: 0,
      city: 0,
      adventure: 0,
      beach: 0,
    };
    for (const b of bookings) {
      if (b.status === 'cancelled') continue;
      const trip = trips.find((tr) => tr.id === b.tripId);
      if (trip) map[trip.category] += b.totalPriceUSD;
    }
    return (Object.keys(map) as TripCategory[]).map((cat) => ({
      name: t.categories[cat],
      revenue: map[cat],
    }));
  }, [bookings, trips, t]);

  const bookingsByStatus = useMemo(() => {
    const counts: Record<BookingStatus, number> = {
      confirmed: 0,
      pending: 0,
      cancelled: 0,
    };
    for (const b of bookings) counts[b.status] += 1;
    return (Object.keys(counts) as BookingStatus[])
      .map((s) => ({
        key: s,
        name: t.status[s],
        value: counts[s],
        color: STATUS_COLORS[s],
      }))
      .filter((item) => item.value > 0);
  }, [bookings, t]);

  const filteredTrips = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return trips;
    return trips.filter((tr) =>
      `${tr.title.fa} ${tr.title.en} ${tr.destination.fa} ${tr.destination.en}`
        .toLowerCase()
        .includes(q)
    );
  }, [trips, search]);

  if (!user || user.role !== 'admin') {
    return (
      <div className="max-w-lg mx-auto px-4 py-24 text-center">
        <div className="surface-card rounded-3xl p-8 sm:p-10">
          <div className="w-16 h-16 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto mb-4">
            <ShieldAlert className="w-8 h-8" />
          </div>
          <h1 className="text-lg font-extrabold text-slate-900">{t.admin.accessDenied}</h1>
          <Link
            to="/"
            className="inline-flex mt-6 px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-sm font-bold transition"
          >
            {t.admin.backHome}
          </Link>
        </div>
      </div>
    );
  }

  const openCreateModal = () => {
    setEditingTrip(null);
    setForm(EMPTY_FORM);
    setTripModalOpen(true);
  };

  const openEditModal = (trip: Trip) => {
    setEditingTrip(trip);
    setForm({
      titleFa: trip.title.fa,
      titleEn: trip.title.en,
      destFa: trip.destination.fa,
      destEn: trip.destination.en,
      countryFa: trip.country.fa,
      countryEn: trip.country.en,
      descFa: trip.description.fa,
      descEn: trip.description.en,
      category: trip.category,
      priceUSD: trip.priceUSD,
      durationDays: trip.durationDays,
      capacity: trip.capacity,
      startDate: trip.startDate,
      endDate: trip.endDate,
      coverImage: trip.coverImage,
      featured: Boolean(trip.featured),
    });
    setTripModalOpen(true);
  };

  const handleSaveTrip = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.titleFa.trim() || !form.destFa.trim()) {
      showToast(
        lang === 'fa' ? 'عنوان و مقصد الزامی است.' : 'Title and destination are required.',
        'error'
      );
      return;
    }
    saveTrip({
      id: editingTrip?.id,
      title: { fa: form.titleFa.trim(), en: form.titleEn.trim() || form.titleFa.trim() },
      destination: { fa: form.destFa.trim(), en: form.destEn.trim() || form.destFa.trim() },
      country: { fa: form.countryFa.trim() || 'ایران', en: form.countryEn.trim() || 'Iran' },
      description: {
        fa: form.descFa.trim() || form.titleFa.trim(),
        en: form.descEn.trim() || form.titleEn.trim() || form.titleFa.trim(),
      },
      category: form.category,
      priceUSD: Number(form.priceUSD) || 0,
      durationDays: Number(form.durationDays) || 1,
      capacity: Number(form.capacity) || 10,
      startDate: form.startDate,
      endDate: form.endDate,
      coverImage: form.coverImage || EMPTY_FORM.coverImage,
      rating: editingTrip?.rating ?? 4.8,
      reviewsCount: editingTrip?.reviewsCount ?? 12,
      highlights: editingTrip?.highlights ?? [],
      itinerary: editingTrip?.itinerary ?? [],
      featured: form.featured,
      isCustom: false,
    });
    setTripModalOpen(false);
    showToast(t.admin.tripSaved, 'success');
  };

  const tabs: { id: AdminTab; label: string; icon: React.FC<{ className?: string }> }[] = [
    { id: 'overview', label: t.admin.tabOverview, icon: BarChart3 },
    { id: 'trips', label: t.admin.tabTrips, icon: Compass },
    { id: 'bookings', label: t.admin.tabBookings, icon: CalendarCheck },
    { id: 'users', label: t.admin.tabUsers, icon: Users },
  ];

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <section className="bg-gradient-to-br from-slate-950 via-brand-950 to-slate-900 text-white py-10 sm:py-12">
        <div className="max-w-[1680px] mx-auto px-4 sm:px-5 lg:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold">{t.admin.title}</h1>
            <p className="text-sm text-slate-300 mt-1.5">{t.admin.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-brand-500 hover:bg-brand-400 text-slate-950 text-sm font-extrabold shadow-lg transition cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>{t.admin.addTripBtn}</span>
          </button>
        </div>
      </section>

      <div className="max-w-[1680px] mx-auto px-4 sm:px-5 lg:px-6 py-8 space-y-8">
        {/* KPI Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { icon: TrendingUp, label: t.admin.kpiRevenue, value: formatPrice(revenueUSD, lang), tone: 'bg-emerald-50 text-emerald-700' },
            { icon: CalendarCheck, label: t.admin.kpiBookings, value: formatNumber(bookings.length, lang), tone: 'bg-sky-50 text-sky-700' },
            { icon: Compass, label: t.admin.kpiTrips, value: formatNumber(trips.length, lang), tone: 'bg-brand-50 text-brand-700' },
            { icon: Users, label: t.admin.kpiUsers, value: formatNumber(users.length, lang), tone: 'bg-amber-50 text-amber-700' },
          ].map((kpi, idx) => (
            <div key={idx} className="surface-card rounded-3xl p-5 flex items-center gap-4">
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${kpi.tone}`}>
                <kpi.icon className="w-6 h-6" />
              </div>
              <div className="min-w-0">
                <span className="block text-xs font-semibold text-slate-500">{kpi.label}</span>
                <span className="block text-xl font-extrabold text-slate-900 tabular-nums truncate mt-0.5">
                  {kpi.value}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap gap-2 p-1.5 rounded-2xl bg-white border border-slate-200/80 shadow-xs">
          {tabs.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition cursor-pointer ${
                  active
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Overview Charts */}
        {tab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 surface-card rounded-3xl p-6">
              <h2 className="text-base font-extrabold text-slate-900 mb-6">
                {t.admin.revenueChartTitle}
              </h2>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={revenueByCategory}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                    <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip formatter={(val: number) => formatPrice(val, lang)} />
                    <Bar dataKey="revenue" fill="#0d9488" radius={[10, 10, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="lg:col-span-5 surface-card rounded-3xl p-6">
              <h2 className="text-base font-extrabold text-slate-900 mb-6">
                {t.admin.bookingsChartTitle}
              </h2>
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={bookingsByStatus}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={85}
                      paddingAngle={4}
                    >
                      {bookingsByStatus.map((entry) => (
                        <Cell key={entry.key} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex flex-wrap justify-center gap-4 mt-4">
                {bookingsByStatus.map((s) => (
                  <span key={s.key} className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: s.color }} />
                    {s.name}: {formatNumber(s.value, lang)}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Manage Trips */}
        {tab === 'trips' && (
          <div className="surface-card rounded-3xl overflow-hidden">
            <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
              <div className="relative flex-1 min-w-[220px] max-w-sm">
                <Search className="w-4 h-4 text-slate-400 absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={t.common.search}
                  className="w-full ps-10 pe-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>
              <button
                type="button"
                onClick={openCreateModal}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold transition cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>{t.admin.addTripBtn}</span>
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-start">
                <thead className="bg-slate-50 text-slate-500 text-xs uppercase border-b border-slate-100">
                  <tr>
                    <th className="px-5 py-3.5 font-bold text-start">{t.admin.tableTitle}</th>
                    <th className="px-5 py-3.5 font-bold text-start">{t.admin.tableDestination}</th>
                    <th className="px-5 py-3.5 font-bold text-start">{t.admin.tablePrice}</th>
                    <th className="px-5 py-3.5 font-bold text-start">{t.admin.tableDuration}</th>
                    <th className="px-5 py-3.5 font-bold text-end">{t.common.actions}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredTrips.map((tr) => (
                    <tr key={tr.id} className="hover:bg-slate-50/70 transition">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3 min-w-[200px]">
                          <img
                            src={tr.coverImage}
                            alt=""
                            className="w-11 h-11 rounded-xl object-cover shrink-0 bg-slate-200"
                          />
                          <div className="min-w-0">
                            <p className="font-bold text-slate-900 truncate max-w-[240px]">
                              {pick(tr.title)}
                            </p>
                            {tr.featured && (
                              <Badge variant="amber" className="mt-1">
                                {t.common.featured}
                              </Badge>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-slate-600">{pick(tr.destination)}</td>
                      <td className="px-5 py-3.5 font-bold text-slate-900 tabular-nums whitespace-nowrap">
                        {formatPrice(tr.priceUSD, lang)}
                      </td>
                      <td className="px-5 py-3.5 text-slate-600 tabular-nums whitespace-nowrap">
                        {formatNumber(tr.durationDays, lang)} {t.common.days}
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditModal(tr)}
                            aria-label={t.common.edit}
                            className="p-2 rounded-xl text-brand-700 bg-brand-50 hover:bg-brand-100 transition cursor-pointer"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTripId(tr.id)}
                            aria-label={t.common.delete}
                            className="p-2 rounded-xl text-rose-600 bg-rose-50 hover:bg-rose-100 transition cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Manage Bookings */}
        {tab === 'bookings' && (
          <div className="surface-card rounded-3xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-start">
                <thead className="bg-slate-50 text-slate-500 text-xs uppercase border-b border-slate-100">
                  <tr>
                    <th className="px-5 py-3.5 font-bold text-start">{t.dashboard.trackingCode}</th>
                    <th className="px-5 py-3.5 font-bold text-start">{t.admin.tableCustomer}</th>
                    <th className="px-5 py-3.5 font-bold text-start">{t.admin.tableTotal}</th>
                    <th className="px-5 py-3.5 font-bold text-start">{t.common.status}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {bookings.map((b) => (
                    <tr key={b.id} className="hover:bg-slate-50/70 transition">
                      <td className="px-5 py-3.5 font-mono text-xs font-bold text-slate-700">
                        {b.paymentRef}
                      </td>
                      <td className="px-5 py-3.5">
                        <p className="font-bold text-slate-900">{b.customerName}</p>
                        <p className="text-xs text-slate-500">{b.customerEmail}</p>
                      </td>
                      <td className="px-5 py-3.5 font-bold text-slate-900 tabular-nums whitespace-nowrap">
                        {formatPrice(b.totalPriceUSD, lang)}
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="w-36">
                          <Select2
                            value={b.status}
                            onChange={(v) => {
                              updateBookingStatus(b.id, v as BookingStatus);
                              showToast(t.admin.bookingStatusUpdated, 'success');
                            }}
                            ariaLabel={t.common.status}
                            size="sm"
                            searchable={false}
                            options={[
                              { value: 'pending', label: t.status.pending },
                              { value: 'confirmed', label: t.status.confirmed },
                              { value: 'cancelled', label: t.status.cancelled },
                            ]}
                          />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Manage Users */}
        {tab === 'users' && (
          <div className="surface-card rounded-3xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-start">
                <thead className="bg-slate-50 text-slate-500 text-xs uppercase border-b border-slate-100">
                  <tr>
                    <th className="px-5 py-3.5 font-bold text-start">{t.admin.tableName}</th>
                    <th className="px-5 py-3.5 font-bold text-start">{t.admin.tableEmail}</th>
                    <th className="px-5 py-3.5 font-bold text-start">{t.admin.tableJoined}</th>
                    <th className="px-5 py-3.5 font-bold text-start">{t.admin.tableRole}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {users.map((u) => (
                    <tr key={u.id} className="hover:bg-slate-50/70 transition">
                      <td className="px-5 py-3.5 font-bold text-slate-900">{u.name}</td>
                      <td className="px-5 py-3.5 text-slate-600 font-mono text-xs">{u.email}</td>
                      <td className="px-5 py-3.5 text-slate-600 text-xs">
                        {formatDate(u.createdAt, lang)}
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="w-32">
                          <Select2
                            value={u.role}
                            onChange={(v) => {
                              updateUserRole(u.id, v as UserRole);
                              showToast(t.admin.roleUpdated, 'success');
                            }}
                            ariaLabel={t.admin.tableRole}
                            size="sm"
                            searchable={false}
                            options={[
                              { value: 'user', label: t.roles.user },
                              { value: 'admin', label: t.roles.admin },
                            ]}
                          />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Add/Edit Trip Modal */}
      <Modal
        isOpen={tripModalOpen}
        onClose={() => setTripModalOpen(false)}
        title={editingTrip ? t.admin.editTripTitle : t.admin.createTripTitle}
        maxWidthClass="max-w-2xl"
      >
        <form onSubmit={handleSaveTrip} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">{t.planner.tripTitleFa} *</label>
              <input
                required
                type="text"
                value={form.titleFa}
                onChange={(e) => setForm({ ...form, titleFa: e.target.value })}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">{t.planner.tripTitleEn}</label>
              <input
                type="text"
                value={form.titleEn}
                onChange={(e) => setForm({ ...form, titleEn: e.target.value })}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">{t.planner.destinationFa} *</label>
              <input
                required
                type="text"
                value={form.destFa}
                onChange={(e) => setForm({ ...form, destFa: e.target.value })}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">{t.common.category}</label>
              <Select2
                value={form.category}
                onChange={(v) => setForm({ ...form, category: v as TripCategory })}
                ariaLabel={t.common.category}
                options={[
                  { value: 'nature', label: t.categories.nature },
                  { value: 'cultural', label: t.categories.cultural },
                  { value: 'city', label: t.categories.city },
                  { value: 'adventure', label: t.categories.adventure },
                  { value: 'beach', label: t.categories.beach },
                ]}
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">{t.common.price} (USD)</label>
              <input
                type="number"
                min={0}
                value={form.priceUSD}
                onChange={(e) => setForm({ ...form, priceUSD: Number(e.target.value) })}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm tabular-nums"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">{t.tripDetail.duration}</label>
                <input
                  type="number"
                  min={1}
                  value={form.durationDays}
                  onChange={(e) => setForm({ ...form, durationDays: Number(e.target.value) })}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">{t.common.capacity}</label>
                <input
                  type="number"
                  min={1}
                  value={form.capacity}
                  onChange={(e) => setForm({ ...form, capacity: Number(e.target.value) })}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm tabular-nums"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">{t.admin.coverImage}</label>
            <input
              type="url"
              dir="ltr"
              value={form.coverImage}
              onChange={(e) => setForm({ ...form, coverImage: e.target.value })}
              className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
            />
            {form.coverImage && (
              <div className="mt-2 h-28 rounded-2xl overflow-hidden bg-slate-100 border border-slate-200">
                <img src={form.coverImage} alt="Preview" className="w-full h-full object-cover" />
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">{t.admin.descriptionFa}</label>
            <textarea
              rows={2}
              value={form.descFa}
              onChange={(e) => setForm({ ...form, descFa: e.target.value })}
              className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm resize-none"
            />
          </div>

          <label className="inline-flex items-center gap-2 text-sm font-semibold text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={form.featured}
              onChange={(e) => setForm({ ...form, featured: e.target.checked })}
              className="w-4 h-4 rounded text-brand-600 focus:ring-brand-500"
            />
            <span>{t.admin.featuredToggle}</span>
          </label>

          <div className="pt-3 flex justify-end gap-2.5 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setTripModalOpen(false)}
              className="px-4 py-2.5 rounded-xl bg-slate-100 text-slate-700 text-sm font-bold cursor-pointer"
            >
              {t.common.cancel}
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-sm font-bold cursor-pointer"
            >
              {t.common.save}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Trip Modal */}
      <Modal
        isOpen={Boolean(deleteTripId)}
        onClose={() => setDeleteTripId(null)}
        title={t.common.delete}
      >
        <p className="text-sm text-slate-600">{t.admin.confirmDeleteTrip}</p>
        <div className="mt-6 flex justify-end gap-2.5">
          <button
            type="button"
            onClick={() => setDeleteTripId(null)}
            className="px-4 py-2.5 rounded-xl bg-slate-100 text-slate-700 text-sm font-bold cursor-pointer"
          >
            {t.common.cancel}
          </button>
          <button
            type="button"
            onClick={() => {
              if (deleteTripId) {
                deleteTrip(deleteTripId);
                showToast(t.admin.tripDeleted, 'info');
                setDeleteTripId(null);
              }
            }}
            className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-bold cursor-pointer"
          >
            {t.common.delete}
          </button>
        </div>
      </Modal>
    </div>
  );
};
