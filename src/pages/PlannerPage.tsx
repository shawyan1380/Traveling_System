import React, { useState, useMemo, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Plus,
  Trash2,
  Save,
  Sparkles,
  FilePlus2,
  Clock,
  MapPin,
  DollarSign,
  Calendar,
  Wand2,
  AlertCircle,
  ChevronDown,
  Layers,
} from 'lucide-react';
import type { Activity, ActivityCategory, DayPlan, TripCategory } from '../types';
import { useLanguage } from '../context/LanguageContext';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { generateId } from '../services/authService';
import { formatNumber, formatPrice, getItineraryTotalUSD } from '../utils/format';
import { BudgetChart } from '../components/trips/BudgetChart';
import { EmptyState } from '../components/ui/EmptyState';
import { Modal } from '../components/ui/Modal';
import { Select2 } from '../components/ui/Select2';

const createEmptyActivity = (): Activity => ({
  id: generateId('act'),
  time: '10:00',
  title: { fa: '', en: '' },
  location: { fa: '', en: '' },
  costUSD: 25,
  category: 'activity',
  notes: { fa: '', en: '' },
});

const createEmptyDay = (dayNumber: number): DayPlan => ({
  id: generateId('day'),
  dayNumber,
  title: {
    fa: `روز ${dayNumber}`,
    en: `Day ${dayNumber}`,
  },
  activities: [createEmptyActivity()],
});

const SAMPLE_COVER =
  'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80';

export const PlannerPage: React.FC = () => {
  const { lang, t } = useLanguage();
  const { trips, saveTrip } = useData();
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const editId = searchParams.get('edit');

  const [editingTripId, setEditingTripId] = useState<string | null>(null);
  const [titleFa, setTitleFa] = useState('');
  const [titleEn, setTitleEn] = useState('');
  const [destFa, setDestFa] = useState('');
  const [destEn, setDestEn] = useState('');
  const [countryFa, setCountryFa] = useState('ایران');
  const [startDate, setStartDate] = useState('2027-02-10');
  const [category, setCategory] = useState<TripCategory>('cultural');
  const [coverImage, setCoverImage] = useState(SAMPLE_COVER);
  const [itinerary, setItinerary] = useState<DayPlan[]>([createEmptyDay(1)]);
  const [collapsedDays, setCollapsedDays] = useState<string[]>([]);
  const [dayToDelete, setDayToDelete] = useState<DayPlan | null>(null);
  const [activityToDelete, setActivityToDelete] = useState<{ dayId: string; actId: string } | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (!editId) return;
    const found = trips.find((tr) => tr.id === editId);
    if (!found) return;
    // Only overwrite existing ID if user owns the custom plan
    if (found.isCustom && user && found.ownerId === user.id) {
      setEditingTripId(found.id);
    } else {
      setEditingTripId(null);
    }
    setTitleFa(found.title.fa);
    setTitleEn(found.title.en);
    setDestFa(found.destination.fa);
    setDestEn(found.destination.en);
    setCountryFa(found.country.fa);
    setStartDate(found.startDate);
    setCategory(found.category);
    setCoverImage(found.coverImage || SAMPLE_COVER);
    setItinerary(
      found.itinerary.map((d) => ({
        ...d,
        id: found.isCustom ? d.id : generateId('day'),
        activities: d.activities.map((a) => ({
          ...a,
          id: found.isCustom ? a.id : generateId('act'),
          notes: a.notes || { fa: '', en: '' },
        })),
      }))
    );
  }, [editId, trips, user]);

  const totalBudgetUSD = useMemo(
    () => getItineraryTotalUSD({ itinerary }),
    [itinerary]
  );

  const dailyAverageUSD = useMemo(
    () => (itinerary.length > 0 ? Math.round(totalBudgetUSD / itinerary.length) : 0),
    [totalBudgetUSD, itinerary.length]
  );

  const totalActivitiesCount = useMemo(
    () => itinerary.reduce((sum, d) => sum + d.activities.length, 0),
    [itinerary]
  );

  const handleNewPlan = () => {
    setEditingTripId(null);
    setTitleFa('');
    setTitleEn('');
    setDestFa('');
    setDestEn('');
    setCountryFa(lang === 'fa' ? 'ایران' : 'Iran');
    setStartDate('2027-02-10');
    setCategory('nature');
    setCoverImage(SAMPLE_COVER);
    setItinerary([createEmptyDay(1)]);
    setCollapsedDays([]);
    setFormError(null);
  };

  const handleLoadSample = () => {
    setEditingTripId(null);
    setTitleFa('برنامه ۳ روزه شیراز گردی');
    setTitleEn('3-Day Shiraz Heritage Plan');
    setDestFa('شیراز');
    setDestEn('Shiraz');
    setCountryFa('ایران');
    setStartDate('2027-03-05');
    setCategory('cultural');
    setCoverImage(
      'https://images.unsplash.com/photo-1584551246679-0daf3d275d0f?auto=format&fit=crop&w=1200&q=80'
    );
    setItinerary([
      {
        id: generateId('day'),
        dayNumber: 1,
        title: { fa: 'ورود و باغ‌های تاریخی', en: 'Arrival & Persian Gardens' },
        activities: [
          {
            id: generateId('act'),
            time: '13:00',
            title: { fa: 'اقامت در اقامتگاه سنتی', en: 'Traditional Boutique Stay' },
            location: { fa: 'بافت تاریخی شیراز', en: 'Historic District' },
            costUSD: 65,
            category: 'stay',
            notes: { fa: 'نزدیک مسجد نصیرالملک', en: 'Near Nasir ol-Molk Mosque' },
          },
          {
            id: generateId('act'),
            time: '17:00',
            title: { fa: 'بازدید از باغ ارم و حافظیه', en: 'Eram Garden & Hafez Tomb' },
            location: { fa: 'بلوار ارم', en: 'Eram Blvd' },
            costUSD: 15,
            category: 'activity',
            notes: { fa: '', en: '' },
          },
        ],
      },
      {
        id: generateId('day'),
        dayNumber: 2,
        title: { fa: 'تخت جمشید و غذاهای محلی', en: 'Persepolis & Local Cuisine' },
        activities: [
          {
            id: generateId('act'),
            time: '08:30',
            title: { fa: 'ترانسفر و بازدید از تخت جمشید', en: 'Transfer & Persepolis Tour' },
            location: { fa: 'مرودشت', en: 'Marvdasht' },
            costUSD: 40,
            category: 'transport',
            notes: { fa: 'کلاه و آب همراه داشته باشید', en: 'Bring sun hat & water' },
          },
          {
            id: generateId('act'),
            time: '14:00',
            title: { fa: 'ناهار کلم‌پلو شیرازی', en: 'Shirazi Kalam Polo Lunch' },
            location: { fa: 'رستوران سنتی صوفی', en: 'Traditional Restaurant' },
            costUSD: 20,
            category: 'food',
            notes: { fa: '', en: '' },
          },
        ],
      },
    ]);
    setCollapsedDays([]);
    setFormError(null);
    showToast(
      lang === 'fa' ? 'برنامه نمونه بارگذاری شد!' : 'Sample itinerary loaded!',
      'info'
    );
  };

  const addDay = () => {
    setItinerary((prev) => [...prev, createEmptyDay(prev.length + 1)]);
  };

  const confirmRemoveDay = (dayId: string) => {
    setItinerary((prev) =>
      prev
        .filter((d) => d.id !== dayId)
        .map((d, i) => ({ ...d, dayNumber: i + 1 }))
    );
    setDayToDelete(null);
  };

  const updateDayTitle = (dayId: string, value: string) => {
    setItinerary((prev) =>
      prev.map((d) =>
        d.id === dayId
          ? {
              ...d,
              title: lang === 'fa' ? { ...d.title, fa: value } : { ...d.title, en: value },
            }
          : d
      )
    );
  };

  const addActivity = (dayId: string) => {
    setItinerary((prev) =>
      prev.map((d) =>
        d.id === dayId ? { ...d, activities: [...d.activities, createEmptyActivity()] } : d
      )
    );
  };

  const removeActivity = (dayId: string, actId: string) => {
    setItinerary((prev) =>
      prev.map((d) =>
        d.id === dayId
          ? { ...d, activities: d.activities.filter((a) => a.id !== actId) }
          : d
      )
    );
  };

  const updateActivity = (dayId: string, actId: string, patch: Partial<Activity>) => {
    setItinerary((prev) =>
      prev.map((d) =>
        d.id === dayId
          ? {
              ...d,
              activities: d.activities.map((a) =>
                a.id === actId ? { ...a, ...patch } : a
              ),
            }
          : d
      )
    );
  };

  const toggleCollapse = (dayId: string) => {
    setCollapsedDays((prev) =>
      prev.includes(dayId) ? prev.filter((id) => id !== dayId) : [...prev, dayId]
    );
  };

  const handleSave = () => {
    setFormError(null);
    if (!user) {
      showToast(t.planner.loginHint, 'info');
      navigate('/auth');
      return;
    }
    const finalTitleFa = titleFa.trim() || titleEn.trim();
    const finalDestFa = destFa.trim() || destEn.trim();
    if (!finalTitleFa || !finalDestFa) {
      setFormError(
        lang === 'fa'
          ? 'لطفاً حداقل عنوان سفر و مقصد را وارد کنید.'
          : 'Please enter at least a trip title and destination.'
      );
      return;
    }

    const start = new Date(startDate || Date.now());
    const end = new Date(start);
    end.setDate(start.getDate() + Math.max(itinerary.length - 1, 0));

    const saved = saveTrip({
      id: editingTripId || undefined,
      title: { fa: finalTitleFa, en: titleEn.trim() || finalTitleFa },
      destination: { fa: finalDestFa, en: destEn.trim() || finalDestFa },
      country: { fa: countryFa.trim() || 'ایران', en: countryFa.trim() || 'Iran' },
      description: {
        fa: `برنامه سفر شخصی ${itinerary.length} روزه به ${finalDestFa}`,
        en: `Custom ${itinerary.length}-day itinerary to ${destEn.trim() || finalDestFa}`,
      },
      category,
      priceUSD: Math.max(totalBudgetUSD, 100),
      durationDays: Math.max(itinerary.length, 1),
      startDate,
      endDate: end.toISOString().slice(0, 10),
      coverImage,
      rating: 5,
      reviewsCount: 1,
      capacity: 10,
      highlights: [],
      itinerary,
      featured: false,
      isCustom: true,
      ownerId: user.id,
    });

    setEditingTripId(saved.id);
    showToast(t.planner.savedSuccess, 'success');
  };

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <section className="bg-gradient-to-br from-brand-950 via-brand-900 to-slate-900 text-white py-10 sm:py-12">
        <div className="max-w-[1680px] mx-auto px-4 sm:px-5 lg:px-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-brand-200 text-xs font-semibold mb-3">
              <Wand2 className="w-3.5 h-3.5 text-accent-400" />
              <span>{t.nav.planner}</span>
            </span>
            <h1 className="text-2xl sm:text-4xl font-extrabold">{t.planner.title}</h1>
            <p className="mt-2 text-sm text-slate-200/85 leading-relaxed">
              {t.planner.subtitle}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleLoadSample}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs sm:text-sm font-bold transition cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-accent-400" />
              <span>{t.planner.loadSampleBtn}</span>
            </button>
            <button
              type="button"
              onClick={handleNewPlan}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs sm:text-sm font-bold transition cursor-pointer"
            >
              <FilePlus2 className="w-4 h-4" />
              <span>{t.planner.newPlanBtn}</span>
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-500 hover:bg-brand-400 text-slate-950 text-xs sm:text-sm font-extrabold shadow-lg transition cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>{editingTripId ? t.planner.updatePlan : t.planner.savePlan}</span>
            </button>
          </div>
        </div>
      </section>

      <div className="max-w-[1680px] mx-auto px-4 sm:px-5 lg:px-6 py-8 sm:py-10">
        {!user && (
          <div className="mb-6 rounded-2xl bg-amber-50 border border-amber-200/90 px-4 py-3.5 flex flex-wrap items-center justify-between gap-3 text-sm text-amber-900">
            <div className="flex items-center gap-2.5">
              <AlertCircle className="w-5 h-5 text-amber-600 shrink-0" />
              <span className="font-medium">{t.planner.loginHint}</span>
            </div>
            <Link
              to="/auth"
              className="px-3.5 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition"
            >
              {t.nav.login}
            </Link>
          </div>
        )}

        {formError && (
          <div className="mb-6 rounded-2xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm font-medium text-rose-700 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{formError}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Builder Column */}
          <div className="lg:col-span-8 space-y-6">
            {/* Trip Metadata Card */}
            <div className="surface-card rounded-3xl p-6">
              <h2 className="text-base font-extrabold text-slate-900 mb-4 flex items-center gap-2">
                <Layers className="w-4 h-4 text-brand-600" />
                {lang === 'fa' ? 'مشخصات کلی سفر' : 'Trip Details'}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    {t.planner.tripTitleFa} *
                  </label>
                  <input
                    type="text"
                    value={titleFa}
                    onChange={(e) => setTitleFa(e.target.value)}
                    placeholder={lang === 'fa' ? 'مثلاً: سفر خانوادگی به شمال' : 'e.g., Family Road Trip'}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    {t.planner.tripTitleEn}
                  </label>
                  <input
                    type="text"
                    value={titleEn}
                    onChange={(e) => setTitleEn(e.target.value)}
                    placeholder="Optional English title"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    {t.planner.destinationFa} *
                  </label>
                  <input
                    type="text"
                    value={destFa}
                    onChange={(e) => setDestFa(e.target.value)}
                    placeholder={lang === 'fa' ? 'مثلاً: رامسر، شیراز، استانبول' : 'e.g., Shiraz, Istanbul'}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    {t.planner.destinationEn}
                  </label>
                  <input
                    type="text"
                    value={destEn}
                    onChange={(e) => setDestEn(e.target.value)}
                    placeholder="Optional English destination"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    {t.planner.countryFa}
                  </label>
                  <input
                    type="text"
                    value={countryFa}
                    onChange={(e) => setCountryFa(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:bg-white"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      {t.planner.startDate}
                    </label>
                    <input
                      type="date"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      {t.planner.category}
                    </label>
                    <Select2
                      value={category}
                      onChange={(v) => setCategory(v as TripCategory)}
                      ariaLabel={t.planner.category}
                      options={[
                        { value: 'nature', label: t.categories.nature },
                        { value: 'cultural', label: t.categories.cultural },
                        { value: 'city', label: t.categories.city },
                        { value: 'adventure', label: t.categories.adventure },
                        { value: 'beach', label: t.categories.beach },
                      ]}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Days List */}
            {itinerary.length === 0 ? (
              <EmptyState
                title={t.planner.emptyDays}
                action={
                  <button
                    type="button"
                    onClick={addDay}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-sm font-bold transition cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>{t.planner.addDay}</span>
                  </button>
                }
              />
            ) : (
              <div className="space-y-4">
                {itinerary.map((day) => {
                  const collapsed = collapsedDays.includes(day.id);
                  const dayCost = day.activities.reduce(
                    (sum, a) => sum + (Number(a.costUSD) || 0),
                    0
                  );
                  return (
                    <div
                      key={day.id}
                      className="surface-card rounded-3xl overflow-hidden"
                    >
                      <div className="px-5 py-4 bg-slate-50/80 border-b border-slate-100 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3 flex-1 min-w-0">
                          <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-600 to-brand-700 text-white text-sm font-extrabold flex items-center justify-center shrink-0 tabular-nums">
                            {formatNumber(day.dayNumber, lang)}
                          </span>
                          <input
                            type="text"
                            value={lang === 'fa' ? day.title.fa : day.title.en}
                            onChange={(e) => updateDayTitle(day.id, e.target.value)}
                            placeholder={t.planner.dayTitle}
                            aria-label={t.planner.dayTitle}
                            className="flex-1 min-w-0 bg-transparent border-b border-transparent focus:border-brand-500 focus:outline-none text-sm sm:text-base font-extrabold text-slate-900 py-0.5"
                          />
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="hidden sm:inline-flex px-2.5 py-1 rounded-full bg-white border border-slate-200 text-xs font-bold text-slate-700 tabular-nums">
                            {formatPrice(dayCost, lang)}
                          </span>
                          <button
                            type="button"
                            onClick={() => toggleCollapse(day.id)}
                            aria-label="Toggle day"
                            className="p-2 rounded-xl hover:bg-white text-slate-500 transition cursor-pointer"
                          >
                            <ChevronDown
                              className={`w-4 h-4 transition-transform ${
                                collapsed ? '' : 'rotate-180'
                              }`}
                            />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDayToDelete(day)}
                            aria-label={t.planner.removeDay}
                            className="p-2 rounded-xl hover:bg-rose-50 text-slate-400 hover:text-rose-600 transition cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {!collapsed && (
                        <div className="p-5 space-y-4">
                          {day.activities.map((act) => (
                            <div
                              key={act.id}
                              className="rounded-2xl bg-slate-50/70 border border-slate-200/80 p-4 space-y-3"
                            >
                              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                                <div className="sm:col-span-3 relative">
                                  <Clock className="w-3.5 h-3.5 text-slate-400 absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                                  <input
                                    type="time"
                                    value={act.time}
                                    onChange={(e) =>
                                      updateActivity(day.id, act.id, { time: e.target.value })
                                    }
                                    aria-label={t.planner.activityTime}
                                    className="w-full ps-9 pe-2.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold focus:outline-none focus:ring-2 focus:ring-brand-500"
                                  />
                                </div>
                                <div className="sm:col-span-5">
                                  <input
                                    type="text"
                                    value={lang === 'fa' ? act.title.fa : act.title.en}
                                    onChange={(e) =>
                                      updateActivity(day.id, act.id, {
                                        title:
                                          lang === 'fa'
                                            ? { ...act.title, fa: e.target.value }
                                            : { ...act.title, en: e.target.value },
                                      })
                                    }
                                    placeholder={t.planner.activityTitle}
                                    className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-brand-500"
                                  />
                                </div>
                                <div className="sm:col-span-3">
                                  <Select2
                                    value={act.category}
                                    onChange={(v) =>
                                      updateActivity(day.id, act.id, {
                                        category: v as ActivityCategory,
                                      })
                                    }
                                    ariaLabel={t.planner.activityCategory}
                                    size="sm"
                                    options={[
                                      { value: 'stay', label: t.activityCategories.stay },
                                      { value: 'transport', label: t.activityCategories.transport },
                                      { value: 'food', label: t.activityCategories.food },
                                      { value: 'activity', label: t.activityCategories.activity },
                                      { value: 'other', label: t.activityCategories.other },
                                    ]}
                                  />
                                </div>
                                <div className="sm:col-span-1 flex justify-end">
                                  <button
                                    type="button"
                                    onClick={() => setActivityToDelete({ dayId: day.id, actId: act.id })}
                                    aria-label={t.common.delete}
                                    className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </div>
                              </div>

                              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                                <div className="sm:col-span-5 relative">
                                  <MapPin className="w-3.5 h-3.5 text-slate-400 absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                                  <input
                                    type="text"
                                    value={lang === 'fa' ? act.location.fa : act.location.en}
                                    onChange={(e) =>
                                      updateActivity(day.id, act.id, {
                                        location:
                                          lang === 'fa'
                                            ? { ...act.location, fa: e.target.value }
                                            : { ...act.location, en: e.target.value },
                                      })
                                    }
                                    placeholder={t.planner.activityLocation}
                                    className="w-full ps-9 pe-3 py-2 rounded-xl bg-white border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-brand-500"
                                  />
                                </div>
                                <div className="sm:col-span-3 relative">
                                  <DollarSign className="w-3.5 h-3.5 text-slate-400 absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                                  <input
                                    type="number"
                                    min={0}
                                    value={act.costUSD}
                                    onChange={(e) =>
                                      updateActivity(day.id, act.id, {
                                        costUSD: Math.max(0, Number(e.target.value) || 0),
                                      })
                                    }
                                    aria-label={t.planner.activityCost}
                                    className="w-full ps-9 pe-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold tabular-nums focus:outline-none focus:ring-2 focus:ring-brand-500"
                                  />
                                </div>
                                <div className="sm:col-span-4">
                                  <input
                                    type="text"
                                    value={
                                      lang === 'fa'
                                        ? act.notes?.fa || ''
                                        : act.notes?.en || ''
                                    }
                                    onChange={(e) =>
                                      updateActivity(day.id, act.id, {
                                        notes:
                                          lang === 'fa'
                                            ? { ...(act.notes || { fa: '', en: '' }), fa: e.target.value }
                                            : { ...(act.notes || { fa: '', en: '' }), en: e.target.value },
                                      })
                                    }
                                    placeholder={t.planner.activityNotes}
                                    className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-brand-500"
                                  />
                                </div>
                              </div>
                            </div>
                          ))}

                          <button
                            type="button"
                            onClick={() => addActivity(day.id)}
                            className="w-full py-2.5 rounded-xl border border-dashed border-brand-300 bg-brand-50/40 hover:bg-brand-50 text-brand-700 text-xs font-bold inline-flex items-center justify-center gap-1.5 transition cursor-pointer"
                          >
                            <Plus className="w-4 h-4" />
                            <span>{t.planner.addActivity}</span>
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            <button
              type="button"
              onClick={addDay}
              className="w-full py-3.5 rounded-2xl border-2 border-dashed border-slate-300 hover:border-brand-400 hover:bg-brand-50/40 text-slate-700 hover:text-brand-700 text-sm font-extrabold inline-flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <Calendar className="w-4 h-4" />
              <span>{t.planner.addDay}</span>
            </button>
          </div>

          {/* Right Sticky Budget Summary */}
          <aside className="lg:col-span-4 sticky top-24 space-y-5">
            <div className="surface-card rounded-3xl p-6">
              <h2 className="text-base font-extrabold text-slate-900 mb-5">
                {t.planner.budgetSummary}
              </h2>

              <div className="grid grid-cols-2 gap-3 mb-6">
                <div className="rounded-2xl bg-brand-50 border border-brand-100 p-3.5">
                  <span className="block text-[11px] font-semibold text-brand-700">
                    {t.planner.totalBudget}
                  </span>
                  <span className="block text-sm font-extrabold text-brand-900 mt-1 tabular-nums">
                    {formatPrice(totalBudgetUSD, lang)}
                  </span>
                </div>
                <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-3.5">
                  <span className="block text-[11px] font-semibold text-slate-500">
                    {t.planner.dailyAverage}
                  </span>
                  <span className="block text-sm font-extrabold text-slate-900 mt-1 tabular-nums">
                    {formatPrice(dailyAverageUSD, lang)}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs text-slate-600 mb-5 pb-4 border-b border-slate-100">
                <span>
                  {lang === 'fa' ? 'تعداد روزها' : 'Total Days'}:{' '}
                  <strong className="text-slate-900 tabular-nums">
                    {formatNumber(itinerary.length, lang)}
                  </strong>
                </span>
                <span>
                  {lang === 'fa' ? 'تعداد فعالیت‌ها' : 'Activities'}:{' '}
                  <strong className="text-slate-900 tabular-nums">
                    {formatNumber(totalActivitiesCount, lang)}
                  </strong>
                </span>
              </div>

              <BudgetChart trip={{ itinerary }} />

              <button
                type="button"
                onClick={handleSave}
                className="mt-6 w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-gradient-to-r from-brand-600 to-brand-700 hover:from-brand-700 hover:to-brand-800 text-white text-sm font-extrabold shadow-lg shadow-brand-600/20 transition cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>{editingTripId ? t.planner.updatePlan : t.planner.savePlan}</span>
              </button>
            </div>
          </aside>
        </div>
      </div>

      {/* Confirm Day Deletion Modal */}
      <Modal
        isOpen={Boolean(dayToDelete)}
        onClose={() => setDayToDelete(null)}
        title={t.planner.removeDay}
      >
        <p className="text-sm text-slate-600 leading-relaxed">
          {lang === 'fa'
            ? 'آیا از حذف این روز و تمام فعالیت‌های داخل آن مطمئن هستید؟'
            : 'Are you sure you want to remove this day and all of its activities?'}
        </p>
        <div className="mt-6 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={() => setDayToDelete(null)}
            className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-bold transition cursor-pointer"
          >
            {t.common.cancel}
          </button>
          <button
            type="button"
            onClick={() => dayToDelete && confirmRemoveDay(dayToDelete.id)}
            className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-bold transition cursor-pointer"
          >
            {t.common.delete}
          </button>
        </div>
      </Modal>

      {/* Confirm Activity Deletion Modal */}
      <Modal
        isOpen={Boolean(activityToDelete)}
        onClose={() => setActivityToDelete(null)}
        title={t.common.delete}
      >
        <p className="text-sm text-slate-600 leading-relaxed">
          {lang === 'fa'
            ? 'آیا از حذف این فعالیت از برنامه‌ی روزانه مطمئن هستید؟'
            : 'Are you sure you want to remove this activity from the daily plan?'}
        </p>
        <div className="mt-6 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={() => setActivityToDelete(null)}
            className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-bold transition cursor-pointer"
          >
            {t.common.cancel}
          </button>
          <button
            type="button"
            onClick={() => {
              if (activityToDelete) {
                removeActivity(activityToDelete.dayId, activityToDelete.actId);
                setActivityToDelete(null);
              }
            }}
            className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-bold transition cursor-pointer"
          >
            {t.common.delete}
          </button>
        </div>
      </Modal>
    </div>
  );
};
