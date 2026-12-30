import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Compass,
  Mail,
  Lock,
  User as UserIcon,
  Eye,
  EyeOff,
  AlertCircle,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const AUTH_IMAGE =
  'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1200&q=85';

export const AuthPage: React.FC = () => {
  const { lang, t } = useLanguage();
  const { login, register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (mode === 'register') {
      if (!name.trim()) {
        setError(lang === 'fa' ? 'لطفاً نام خود را وارد کنید.' : 'Please enter your name.');
        return;
      }
      if (password !== confirmPassword) {
        setError(t.auth.passwordMismatch);
        return;
      }
      setSubmitting(true);
      const res = await register(name, email, password);
      setSubmitting(false);
      if (!res.ok) {
        setError(res.errorKey ? t.auth[res.errorKey] : t.auth.invalidCredentials);
        return;
      }
      showToast(t.auth.registerSuccess, 'success');
      navigate('/dashboard');
    } else {
      setSubmitting(true);
      const res = await login(email, password);
      setSubmitting(false);
      if (!res.ok) {
        setError(res.errorKey ? t.auth[res.errorKey] : t.auth.invalidCredentials);
        return;
      }
      showToast(t.auth.loginSuccess, 'success');
      navigate(email.toLowerCase().includes('admin') ? '/admin' : '/dashboard');
    }
  };

  const fillDemo = (role: 'user' | 'admin') => {
    setMode('login');
    setError(null);
    if (role === 'admin') {
      setEmail('admin@safarnegar.ir');
      setPassword('admin123');
    } else {
      setEmail('user@safarnegar.ir');
      setPassword('user123');
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 animate-fade-in">
      <div className="surface-card rounded-[2rem] overflow-hidden grid grid-cols-1 lg:grid-cols-12 shadow-2xl shadow-slate-900/10">
        {/* Visual Side Panel */}
        <div className="hidden lg:flex lg:col-span-5 relative bg-slate-950 text-white p-10 flex-col justify-between overflow-hidden">
          <img
            src={AUTH_IMAGE}
            alt={t.brand}
            className="absolute inset-0 w-full h-full object-cover opacity-55"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-brand-950/95 via-brand-950/55 to-slate-950/60" />

          <div className="relative inline-flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-brand-500 text-slate-950 flex items-center justify-center">
              <Compass className="w-5 h-5" />
            </div>
            <span className="text-xl font-extrabold">{t.brand}</span>
          </div>

          <div className="relative space-y-5">
            <h2 className="text-3xl font-extrabold leading-tight">
              {lang === 'fa'
                ? 'تمام سفرها و برنامه‌های روزانه‌ات در یک مکان منظم'
                : 'Every journey and daily plan, beautifully organized'}
            </h2>
            <ul className="space-y-3 text-sm text-slate-200">
              {[
                lang === 'fa'
                  ? 'مدیریت کامل رزروها و کدهای پیگیری'
                  : 'Track bookings and payment references easily',
                lang === 'fa'
                  ? 'ذخیره و ویرایش برنامه‌های سفر شخصی'
                  : 'Save and edit unlimited custom itineraries',
                lang === 'fa'
                  ? 'نگهداری لیست علاقه‌مندی‌ها و کنترل بودجه'
                  : 'Keep favorites and monitor trip budgets live',
              ].map((item, i) => (
                <li key={i} className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-brand-400 shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <p className="relative text-xs text-slate-300/80">{t.auth.authNote}</p>
        </div>

        {/* Form Side */}
        <div className="lg:col-span-7 p-6 sm:p-10 lg:p-12">
          {/* Tab Switcher */}
          <div className="inline-flex p-1.5 rounded-2xl bg-slate-100 border border-slate-200/70 mb-8 w-full sm:w-auto">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError(null);
              }}
              className={`flex-1 sm:flex-none px-6 py-2.5 rounded-xl text-sm font-bold transition cursor-pointer ${
                mode === 'login'
                  ? 'bg-white text-brand-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.auth.loginTab}
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError(null);
              }}
              className={`flex-1 sm:flex-none px-6 py-2.5 rounded-xl text-sm font-bold transition cursor-pointer ${
                mode === 'register'
                  ? 'bg-white text-brand-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.auth.registerTab}
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="rounded-2xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm font-medium text-rose-700 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {mode === 'register' && (
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  {t.auth.nameLabel}
                </label>
                <div className="relative">
                  <UserIcon className="w-4 h-4 text-slate-400 absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full ps-10 pe-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:bg-white"
                    required
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                {t.auth.emailLabel}
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="email"
                  dir="ltr"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full ps-10 pe-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:bg-white"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                {t.auth.passwordLabel}
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  dir="ltr"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full ps-10 pe-11 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:bg-white"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label="Toggle password visibility"
                  className="absolute end-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {mode === 'register' && (
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  {t.auth.confirmPasswordLabel}
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    dir="ltr"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full ps-10 pe-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:bg-white"
                    required
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-brand-600 to-brand-700 hover:from-brand-700 hover:to-brand-800 disabled:opacity-60 text-white text-sm font-extrabold shadow-lg shadow-brand-600/20 transition cursor-pointer mt-2"
            >
              {submitting
                ? t.common.loading
                : mode === 'login'
                  ? t.auth.loginBtn
                  : t.auth.registerBtn}
            </button>
          </form>

          {/* Demo Accounts */}
          <div className="mt-8 pt-6 border-t border-slate-100">
            <p className="text-xs font-bold text-slate-500 mb-3">{t.auth.demoTitle}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => fillDemo('user')}
                className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-slate-50 hover:bg-brand-50 border border-slate-200 hover:border-brand-200 transition text-start cursor-pointer"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <Sparkles className="w-4 h-4 text-brand-600 shrink-0" />
                  <div className="min-w-0">
                    <span className="block text-xs font-bold text-slate-900">
                      {t.auth.demoUser}
                    </span>
                    <span className="block text-[11px] text-slate-500 truncate font-mono">
                      user@safarnegar.ir
                    </span>
                  </div>
                </div>
                <span className="text-[11px] font-bold text-brand-700 shrink-0">
                  {t.auth.fillDemo}
                </span>
              </button>

              <button
                type="button"
                onClick={() => fillDemo('admin')}
                className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-slate-50 hover:bg-amber-50 border border-slate-200 hover:border-amber-200 transition text-start cursor-pointer"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <ShieldCheck className="w-4 h-4 text-amber-600 shrink-0" />
                  <div className="min-w-0">
                    <span className="block text-xs font-bold text-slate-900">
                      {t.auth.demoAdmin}
                    </span>
                    <span className="block text-[11px] text-slate-500 truncate font-mono">
                      admin@safarnegar.ir
                    </span>
                  </div>
                </div>
                <span className="text-[11px] font-bold text-amber-700 shrink-0">
                  {t.auth.fillDemo}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
