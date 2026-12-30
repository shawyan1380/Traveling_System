import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin, Send, ShieldCheck, Globe } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useToast } from '../../context/ToastContext';
import { BrandLogo } from '../ui/BrandLogo';

export const Footer: React.FC = () => {
  const { lang, t } = useLanguage();
  const { showToast } = useToast();
  const [email, setEmail] = useState('');

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) {
      showToast(
        lang === 'fa' ? 'لطفاً یک ایمیل معتبر وارد کنید.' : 'Please enter a valid email address.',
        'error'
      );
      return;
    }
    showToast(
      lang === 'fa'
        ? 'با موفقیت در خبرنامه سفرنگار عضو شدید!'
        : 'Subscribed to SafarNegar travel inspiration!',
      'success'
    );
    setEmail('');
  };

  return (
    <footer className="mt-16 px-0 sm:px-3 bg-[#fcfcfb]">
      <div className="relative bg-[#243030] text-[#d5ded9] overflow-hidden">
        {/* Decorative top accent */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#7ea696] via-[#d4b895] to-[#7ea696]" />

        <div className="relative max-w-[1680px] mx-auto px-4 sm:px-5 lg:px-6 pt-14 pb-10">
          {/* Top newsletter band */}
          <div className="rounded-lg bg-[#dce7e1] border border-[#c8dcd2] p-6 sm:p-8 mb-12 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="max-w-xl border-s-4 border-[#7ea696] ps-4">
              <p className="text-xs font-semibold text-[#4c7364] mb-1">
                {lang === 'fa' ? 'خبرنامه سفرنگار' : 'Newsletter'}
              </p>
              <h3 className="text-xl sm:text-2xl font-bold text-[#243030]">
                {lang === 'fa'
                  ? 'از بهترین تورها و تخفیف‌های ویژه زودتر باخبر شوید'
                  : 'Get curated tours and seasonal deals straight to your inbox'}
              </h3>
            </div>
            <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-2.5 w-full lg:w-auto lg:min-w-[380px]">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={lang === 'fa' ? 'ایمیل خود را وارد کنید...' : 'Enter your email...'}
                aria-label={lang === 'fa' ? 'ایمیل خبرنامه' : 'Newsletter email'}
                className="flex-1 px-4 py-3 rounded-lg bg-white border border-[#c8d4ce] text-[#243030] placeholder:text-[#667372] text-sm focus:outline-none focus:ring-2 focus:ring-[#7ea696]"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-[#243030] hover:bg-[#7ea696] text-white font-extrabold text-sm transition cursor-pointer shrink-0"
              >
                <Send className="w-4 h-4 rtl:rotate-180" />
                <span>{lang === 'fa' ? 'عضویت' : 'Subscribe'}</span>
              </button>
            </form>
          </div>

          {/* Main footer columns */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-10 border-b border-white/10">
            <div className="lg:col-span-5 space-y-4">
              <Link to="/" className="inline-flex items-center">
                <BrandLogo variant="lockup" size="md" tone="dark" />
              </Link>
              <p className="text-sm text-[#d5ded9]/85 leading-relaxed max-w-md">{t.footer.description}</p>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 border border-white/15 text-xs text-[#d5ded9]">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#8eb8a6]" />
                  {lang === 'fa' ? 'رزرو شفاف و امن' : 'Transparent Booking'}
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 border border-white/15 text-xs text-[#d5ded9]">
                  <Globe className="w-3.5 h-3.5 text-[#d4b895]" />
                  {lang === 'fa' ? 'پشتیبانی فارسی و انگلیسی' : 'RTL & LTR Bilingual'}
                </span>
              </div>
            </div>

          <div className="lg:col-span-2 space-y-3">
            <h4 className="text-sm font-bold text-white">{t.footer.quickLinks}</h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/" className="text-slate-400 hover:text-brand-300 transition">
                  {t.nav.home}
                </Link>
              </li>
              <li>
                <Link to="/explore" className="text-slate-400 hover:text-brand-300 transition">
                  {t.nav.explore}
                </Link>
              </li>
              <li>
                <Link to="/planner" className="text-slate-400 hover:text-brand-300 transition">
                  {t.nav.planner}
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="text-slate-400 hover:text-brand-300 transition">
                  {t.nav.dashboard}
                </Link>
              </li>
              <li>
                <Link to="/about" className="text-slate-400 hover:text-brand-300 transition">
                  {lang === 'fa' ? 'درباره ما' : 'About Us'}
                </Link>
              </li>
              <li>
                <Link to="/terms" className="text-slate-400 hover:text-brand-300 transition">
                  {lang === 'fa' ? 'قوانین و مقررات' : 'Terms & Conditions'}
                </Link>
              </li>
              <li>
                <Link to="/terms#privacy" className="text-slate-400 hover:text-brand-300 transition">
                  {lang === 'fa' ? 'حریم خصوصی' : 'Privacy Policy'}
                </Link>
              </li>
              <li>
                <Link to="/contact" className="text-slate-400 hover:text-brand-300 transition">
                  {lang === 'fa' ? 'تماس با ما' : 'Contact Us'}
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-2 space-y-3">
            <h4 className="text-sm font-bold text-white">{t.footer.support}</h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/explore?category=nature" className="text-slate-400 hover:text-brand-300 transition">
                  {t.categories.nature}
                </Link>
              </li>
              <li>
                <Link to="/explore?category=cultural" className="text-slate-400 hover:text-brand-300 transition">
                  {t.categories.cultural}
                </Link>
              </li>
              <li>
                <Link to="/explore?category=adventure" className="text-slate-400 hover:text-brand-300 transition">
                  {t.categories.adventure}
                </Link>
              </li>
              <li>
                <Link to="/explore?category=beach" className="text-slate-400 hover:text-brand-300 transition">
                  {t.categories.beach}
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3 space-y-3">
            <h4 className="text-sm font-bold text-white">{t.footer.contact}</h4>
            <ul className="space-y-3 text-sm text-slate-400">
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-brand-400 shrink-0" />
                <span>hello@safarnegar.ir</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-brand-400 shrink-0" />
                <span dir="ltr">+98 21 8877 6655</span>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-brand-400 shrink-0 mt-0.5" />
                <span>{lang === 'fa' ? 'تهران، خیابان ولیعصر، برج سفرنگار' : 'Valiasr St, Tehran, Iran'}</span>
              </li>
            </ul>
          </div>
          </div>
        </div>
      </div>

      {/* Bottom copyright bar */}
      <div className="max-w-[1680px] mx-auto px-4 sm:px-5 lg:px-6 py-5 bg-[#fcfcfb] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#667372]">
        <p>{t.footer.rights}</p>
        <p>
          {lang === 'fa' ? 'تهران، ایران — پشتیبانی همه‌روزه' : 'Tehran, Iran — Daily Support'}
        </p>
      </div>
    </footer>
  );
};
