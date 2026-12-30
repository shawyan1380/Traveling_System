import React, { useState, useMemo } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  Check,
  CheckCircle2,
  CreditCard,
  ShieldCheck,
  ArrowLeft,
  ArrowRight,
  Copy,
  MapPin,
  Calendar,
  Users,
  AlertCircle,
  Lock,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { formatDate, formatNumber, formatPrice } from '../utils/format';
import { EmptyState } from '../components/ui/EmptyState';

export const CheckoutPage: React.FC = () => {
  const { tripId } = useParams<{ tripId: string }>();
  const [searchParams] = useSearchParams();
  const { lang, dir, t, pick } = useLanguage();
  const { trips, createBooking } = useData();
  const { user } = useAuth();
  const { showToast } = useToast();

  const trip = useMemo(() => trips.find((tr) => tr.id === tripId), [trips, tripId]);

  const initialTravelers = Math.max(
    1,
    Number(searchParams.get('travelers')) || 2
  );

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [fullName, setFullName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [travelers, setTravelers] = useState(initialTravelers);
  const [departureDate, setDepartureDate] = useState(trip?.startDate || '2027-01-15');
  const [specialRequests, setSpecialRequests] = useState('');
  const [cardNumber, setCardNumber] = useState('6037 9971 2244 8810');
  const [cardExpiry, setCardExpiry] = useState('08/29');
  const [cardCvv, setCardCvv] = useState('428');
  const [error, setError] = useState<string | null>(null);
  const [paymentRef, setPaymentRef] = useState('');

  const BackIcon = dir === 'rtl' ? ArrowRight : ArrowLeft;
  const NextIcon = dir === 'rtl' ? ArrowLeft : ArrowRight;

  if (!trip) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20">
        <EmptyState
          title={t.tripDetail.notFound}
          action={
            <Link
              to="/explore"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-600 text-white text-sm font-bold"
            >
              {t.tripDetail.backToExplore}
            </Link>
          }
        />
      </div>
    );
  }

  const totalPriceUSD = trip.priceUSD * travelers;

  const validateStep1 = () => {
    if (!fullName.trim() || !email.trim() || !phone.trim()) {
      setError(
        lang === 'fa'
          ? 'لطفاً نام، ایمیل و شماره تماس را کامل وارد کنید.'
          : 'Please complete name, email, and phone number.'
      );
      return false;
    }
    if (!email.includes('@')) {
      setError(lang === 'fa' ? 'ایمیل واردشده معتبر نیست.' : 'Please enter a valid email.');
      return false;
    }
    setError(null);
    return true;
  };

  const handleCompletePayment = (e: React.FormEvent) => {
    e.preventDefault();
    const booking = createBooking({
      tripId: trip.id,
      userId: user?.id || 'guest',
      customerName: fullName.trim(),
      customerEmail: email.trim(),
      customerPhone: phone.trim(),
      travelers,
      departureDate,
      specialRequests: specialRequests.trim() || undefined,
      totalPriceUSD,
    });
    setPaymentRef(booking.paymentRef);
    setStep(4);
    showToast(t.checkout.successTitle, 'success');
  };

  const copyRef = async () => {
    try {
      await navigator.clipboard.writeText(paymentRef);
      showToast(lang === 'fa' ? 'کد پیگیری کپی شد!' : 'Reference copied!', 'success');
    } catch {
      // ignore
    }
  };

  const steps = [
    { id: 1, label: t.checkout.step1 },
    { id: 2, label: t.checkout.step2 },
    { id: 3, label: t.checkout.step3 },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 animate-fade-in">
      <div className="mb-8">
        <Link
          to={`/trip/${trip.id}`}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-brand-700 mb-3 transition"
        >
          <BackIcon className="w-4 h-4" />
          <span>{t.common.back}</span>
        </Link>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
          {t.checkout.title}
        </h1>
      </div>

      {/* Stepper */}
      {step < 4 && (
        <div className="surface-card rounded-2xl p-4 sm:p-5 mb-8">
          <div className="grid grid-cols-3 gap-2 sm:gap-4">
            {steps.map((s) => {
              const done = step > s.id;
              const active = step === s.id;
              return (
                <div key={s.id} className="flex items-center gap-2.5 sm:gap-3">
                  <span
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-extrabold shrink-0 transition ${
                      done
                        ? 'bg-emerald-500 text-white'
                        : active
                          ? 'bg-brand-600 text-white ring-4 ring-brand-100'
                          : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {done ? <Check className="w-4 h-4" /> : formatNumber(s.id, lang)}
                  </span>
                  <span
                    className={`text-xs sm:text-sm font-bold truncate ${
                      active ? 'text-slate-900' : done ? 'text-emerald-700' : 'text-slate-400'
                    }`}
                  >
                    {s.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {step === 4 ? (
        <div className="max-w-xl mx-auto surface-card rounded-3xl p-8 sm:p-10 text-center animate-scale-in">
          <div className="w-20 h-20 rounded-3xl bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center mx-auto mb-5">
            <CheckCircle2 className="w-10 h-10" />
          </div>
          <h2 className="text-2xl font-extrabold text-slate-900">{t.checkout.successTitle}</h2>
          <p className="text-sm text-slate-600 mt-2 leading-relaxed">
            {t.checkout.successSubtitle}
          </p>

          <div className="mt-6 p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center justify-between gap-3">
            <div className="text-start">
              <span className="block text-[11px] font-semibold text-slate-500">
                {t.checkout.trackingCode}
              </span>
              <span className="text-base font-extrabold text-slate-900 tracking-wider font-mono">
                {paymentRef}
              </span>
            </div>
            <button
              type="button"
              onClick={copyRef}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white hover:bg-brand-50 border border-slate-200 text-xs font-bold text-slate-700 transition cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>{lang === 'fa' ? 'کپی' : 'Copy'}</span>
            </button>
          </div>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/dashboard"
              className="px-6 py-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-sm font-bold shadow-md transition"
            >
              {t.checkout.goToDashboard}
            </Link>
            <Link
              to="/explore"
              className="px-6 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-bold transition"
            >
              {t.checkout.exploreMore}
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Main Step Panel */}
          <div className="lg:col-span-8">
            <div className="surface-card rounded-3xl p-6 sm:p-8">
              {error && (
                <div className="mb-5 rounded-2xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm font-medium text-rose-700 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {step === 1 && (
                <div className="space-y-5">
                  <h2 className="text-lg font-extrabold text-slate-900">{t.checkout.step1}</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        {t.checkout.fullName} *
                      </label>
                      <input
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="w-full px-3.5 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        {t.checkout.email} *
                      </label>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full px-3.5 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        {t.checkout.phone} *
                      </label>
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full px-3.5 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:bg-white"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">
                          {t.checkout.travelers}
                        </label>
                        <input
                          type="number"
                          min={1}
                          max={trip.capacity}
                          value={travelers}
                          onChange={(e) =>
                            setTravelers(Math.min(trip.capacity, Math.max(1, Number(e.target.value) || 1)))
                          }
                          className="w-full px-3 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm font-bold tabular-nums focus:outline-none focus:ring-2 focus:ring-brand-500 focus:bg-white"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">
                          {t.checkout.departureDate}
                        </label>
                        <input
                          type="date"
                          value={departureDate}
                          onChange={(e) => setDepartureDate(e.target.value)}
                          className="w-full px-2.5 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:bg-white"
                        />
                      </div>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      {t.checkout.specialRequests}
                    </label>
                    <textarea
                      rows={3}
                      value={specialRequests}
                      onChange={(e) => setSpecialRequests(e.target.value)}
                      className="w-full px-3.5 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:bg-white resize-none"
                    />
                  </div>
                  <div className="flex justify-end pt-2">
                    <button
                      type="button"
                      onClick={() => validateStep1() && setStep(2)}
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-sm font-bold shadow-md transition cursor-pointer"
                    >
                      <span>{t.checkout.nextStep}</span>
                      <NextIcon className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-6">
                  <h2 className="text-lg font-extrabold text-slate-900">{t.checkout.step2}</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-2xl bg-slate-50 border border-slate-200/80 p-5 text-sm">
                    <div>
                      <span className="block text-xs text-slate-500">{t.checkout.fullName}</span>
                      <strong className="text-slate-900">{fullName}</strong>
                    </div>
                    <div>
                      <span className="block text-xs text-slate-500">{t.checkout.email}</span>
                      <strong className="text-slate-900">{email}</strong>
                    </div>
                    <div>
                      <span className="block text-xs text-slate-500">{t.checkout.phone}</span>
                      <strong className="text-slate-900">{phone}</strong>
                    </div>
                    <div>
                      <span className="block text-xs text-slate-500">{t.checkout.departureDate}</span>
                      <strong className="text-slate-900">{formatDate(departureDate, lang)}</strong>
                    </div>
                  </div>
                  <div className="flex items-center justify-between pt-2">
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-bold transition cursor-pointer"
                    >
                      <BackIcon className="w-4 h-4" />
                      <span>{t.checkout.prevStep}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setStep(3)}
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-sm font-bold shadow-md transition cursor-pointer"
                    >
                      <span>{t.checkout.nextStep}</span>
                      <NextIcon className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {step === 3 && (
                <form onSubmit={handleCompletePayment} className="space-y-6">
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg font-extrabold text-slate-900">{t.checkout.step3}</h2>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                      <Lock className="w-3.5 h-3.5" />
                      SSL MVP
                    </span>
                  </div>

                  {/* Virtual Card Preview */}
                  <div className="rounded-3xl bg-gradient-to-br from-brand-900 via-slate-900 to-brand-950 p-6 text-white shadow-xl relative overflow-hidden">
                    <div className="pointer-events-none absolute -top-10 -end-10 w-44 h-44 rounded-full bg-brand-400/20 blur-2xl" />
                    <div className="relative flex items-center justify-between mb-8">
                      <span className="text-xs font-bold uppercase tracking-widest text-brand-200">
                        {t.brand} Pay
                      </span>
                      <CreditCard className="w-6 h-6 text-accent-400" />
                    </div>
                    <p
                      dir="ltr"
                      className="relative font-mono text-lg sm:text-xl font-bold tracking-widest mb-6"
                    >
                      {cardNumber || '•••• •••• •••• ••••'}
                    </p>
                    <div className="relative flex items-end justify-between text-xs">
                      <div>
                        <span className="block text-white/60 text-[10px] mb-0.5">CARDHOLDER</span>
                        <span className="font-bold">{fullName || 'TRAVELER'}</span>
                      </div>
                      <div className="text-end">
                        <span className="block text-white/60 text-[10px] mb-0.5">EXP</span>
                        <span className="font-mono font-bold">{cardExpiry || 'MM/YY'}</span>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-2xl bg-sky-50 border border-sky-200 px-4 py-3 text-xs font-medium text-sky-900">
                    {t.checkout.paymentNotice}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                    <div className="sm:col-span-6">
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        {t.checkout.cardNumber}
                      </label>
                      <input
                        type="text"
                        dir="ltr"
                        value={cardNumber}
                        onChange={(e) => setCardNumber(e.target.value)}
                        className="w-full px-3.5 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-brand-500 focus:bg-white"
                      />
                    </div>
                    <div className="sm:col-span-3">
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        {t.checkout.cardExpiry}
                      </label>
                      <input
                        type="text"
                        dir="ltr"
                        value={cardExpiry}
                        onChange={(e) => setCardExpiry(e.target.value)}
                        className="w-full px-3.5 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-brand-500 focus:bg-white"
                      />
                    </div>
                    <div className="sm:col-span-3">
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        {t.checkout.cardCvv}
                      </label>
                      <input
                        type="text"
                        dir="ltr"
                        value={cardCvv}
                        onChange={(e) => setCardCvv(e.target.value)}
                        className="w-full px-3.5 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-brand-500 focus:bg-white"
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-bold transition cursor-pointer"
                    >
                      <BackIcon className="w-4 h-4" />
                      <span>{t.checkout.prevStep}</span>
                    </button>
                    <button
                      type="submit"
                      className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-to-r from-emerald-600 to-brand-700 hover:from-emerald-700 hover:to-brand-800 text-white text-sm font-extrabold shadow-lg transition cursor-pointer"
                    >
                      <ShieldCheck className="w-4 h-4" />
                      <span>{t.checkout.payNow}</span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>

          {/* Sticky Order Summary */}
          <aside className="lg:col-span-4 sticky top-24">
            <div className="surface-card rounded-3xl overflow-hidden">
              <div className="aspect-[16/10] bg-slate-200 overflow-hidden">
                <img
                  src={trip.coverImage}
                  alt={pick(trip.title)}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-6 space-y-4">
                <div>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-brand-700">
                    <MapPin className="w-3.5 h-3.5" />
                    {pick(trip.destination)}
                  </span>
                  <h3 className="text-base font-extrabold text-slate-900 mt-1">
                    {pick(trip.title)}
                  </h3>
                </div>

                <div className="space-y-2.5 pt-3 border-t border-slate-100 text-xs text-slate-600">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      {t.checkout.departureDate}
                    </span>
                    <strong className="text-slate-900">{formatDate(departureDate, lang)}</strong>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-slate-400" />
                      {t.checkout.travelers}
                    </span>
                    <strong className="text-slate-900 tabular-nums">
                      {formatNumber(travelers, lang)} {t.common.people}
                    </strong>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>{t.common.perPerson}</span>
                    <strong className="text-slate-900 tabular-nums">
                      {formatPrice(trip.priceUSD, lang)}
                    </strong>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-sm font-bold text-slate-700">{t.common.total}</span>
                  <span className="text-xl font-extrabold text-brand-700 tabular-nums">
                    {formatPrice(totalPriceUSD, lang)}
                  </span>
                </div>
              </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
};
