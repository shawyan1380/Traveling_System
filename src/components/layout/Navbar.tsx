import React, { useState, useEffect, useRef } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Globe,
  Menu,
  X,
  User as UserIcon,
  ShieldCheck,
  LogOut,
  ChevronDown,
  LayoutDashboard,
  Sparkles,
  Sun,
  Moon,
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { Modal } from '../ui/Modal';
import { BrandLogo } from '../ui/BrandLogo';

export const Navbar: React.FC = () => {
  const { lang, t, toggleLanguage } = useLanguage();
  const { isDark, toggleTheme } = useTheme();
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const isHome = pathname === '/';

  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        setMobileOpen(false);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onClickOutside);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  const requestLogout = () => {
    setMenuOpen(false);
    setMobileOpen(false);
    setLogoutConfirmOpen(true);
  };

  const confirmLogout = () => {
    logout();
    setLogoutConfirmOpen(false);
    showToast(t.auth.logoutSuccess, 'info');
    navigate('/');
  };

  const navLinks = [
    { to: '/', label: t.nav.home, end: true },
    { to: '/explore', label: t.nav.explore },
    { to: '/planner', label: t.nav.planner },
    { to: '/about', label: lang === 'fa' ? 'درباره ما' : 'About' },
    { to: '/contact', label: lang === 'fa' ? 'تماس با ما' : 'Contact' },
  ];

  const userInitial = user?.name?.trim()?.[0] || 'U';
  const useLightText = isHome && !scrolled && !mobileOpen;

  return (
    <header className="fixed top-0 inset-x-0 z-40 px-3 sm:px-6 lg:px-8 pt-2.5 sm:pt-3.5 pointer-events-none">
      <div
        className={`pointer-events-auto max-w-[1440px] mx-auto px-4 sm:px-6 rounded-2xl transition-all duration-300 ${
          useLightText
            ? 'bg-transparent border border-transparent shadow-none'
            : 'bg-white/95 backdrop-blur-md border border-[#dfe4e1] shadow-md shadow-[#243030]/8'
        }`}
      >
        <div className="h-14 sm:h-16 flex items-center justify-between gap-4">
          {/* Brand */}
          <Link to="/" className="group shrink-0">
            <BrandLogo variant="full" size="md" tone={useLightText ? 'inverse' : 'light'} />
          </Link>

          {/* Desktop Navigation */}
          <nav
            className={`hidden md:flex items-center gap-1 p-1 rounded-xl transition-colors ${
              useLightText
                ? 'bg-white/10 border border-white/15'
                : 'bg-[#f3f6f4] border border-[#e3eae6]'
            }`}
          >
            {navLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `px-4 py-1.5 rounded-lg text-sm font-semibold transition-all whitespace-nowrap ${
                    isActive
                      ? useLightText
                        ? 'bg-white text-[#243030] shadow-xs'
                        : 'bg-white dark:bg-[#2f4641] text-[#243030] dark:text-white shadow-xs ring-1 ring-[#dfe4e1] dark:ring-[#48665f]'
                      : useLightText
                      ? 'text-white/85 hover:text-white hover:bg-white/10'
                      : 'text-[#667372] hover:text-[#4c7364] hover:bg-white/70'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Desktop Actions */}
          <div className="hidden md:flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              className={`p-2 rounded-lg transition cursor-pointer ${
                useLightText
                  ? 'text-white bg-white/10 hover:bg-white/20 border border-white/20'
                  : 'text-[#243030] bg-[#f3f6f4] hover:bg-[#e7efeb] border border-[#dfe4e1]'
              }`}
              aria-label={isDark ? (lang === 'fa' ? 'حالت روشن' : 'Light mode') : (lang === 'fa' ? 'حالت تاریک' : 'Dark mode')}
              title={isDark ? (lang === 'fa' ? 'حالت روشن' : 'Light mode') : (lang === 'fa' ? 'حالت تاریک' : 'Dark mode')}
            >
              {isDark ? (
                <Sun className="w-4 h-4 text-[#f0d399]" />
              ) : (
                <Moon className={`w-4 h-4 ${useLightText ? 'text-[#d4b895]' : 'text-[#4c7364]'}`} />
              )}
            </button>

            <button
              type="button"
              onClick={toggleLanguage}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold transition cursor-pointer ${
                useLightText
                  ? 'text-white bg-white/10 hover:bg-white/20 border border-white/20'
                  : 'text-[#243030] bg-[#f3f6f4] hover:bg-[#e7efeb] border border-[#dfe4e1]'
              }`}
              aria-label="Toggle language"
            >
              <Globe className={`w-4 h-4 ${useLightText ? 'text-[#d4b895]' : 'text-[#7ea696]'}`} />
              <span>{lang === 'fa' ? 'EN' : 'فا'}</span>
            </button>

            {user ? (
              <div className="relative" ref={menuRef}>
                <button
                  type="button"
                  onClick={() => setMenuOpen((v) => !v)}
                  className={`inline-flex items-center gap-2.5 ps-2 pe-3 py-1.5 rounded-xl border transition cursor-pointer ${
                    useLightText
                      ? 'bg-white/10 hover:bg-white/20 border-white/20 text-white'
                      : 'bg-white hover:bg-[#f3f6f4] border-[#dfe4e1] text-[#243030]'
                  }`}
                  aria-expanded={menuOpen}
                  aria-haspopup="menu"
                >
                  <span className="w-8 h-8 rounded-lg bg-[#7ea696] text-white text-sm font-bold flex items-center justify-center">
                    {userInitial}
                  </span>
                  <div className="text-start leading-tight max-w-[120px]">
                    <span
                      className={`block text-xs font-bold truncate ${
                        useLightText ? 'text-white' : 'text-[#243030]'
                      }`}
                    >
                      {user.name}
                    </span>
                    <span
                      className={`block text-[10px] font-medium ${
                        useLightText ? 'text-[#d5ded9]' : 'text-[#667372]'
                      }`}
                    >
                      {user.role === 'admin' ? t.roles.admin : t.roles.user}
                    </span>
                  </div>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform ${
                      useLightText ? 'text-white/80' : 'text-[#667372]'
                    } ${menuOpen ? 'rotate-180' : ''}`}
                  />
                </button>

                {menuOpen && (
                  <div
                    role="menu"
                    className="absolute end-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-[#dfe4e1] p-1.5 animate-scale-in z-50"
                  >
                    <div className="px-3 py-2 border-b border-slate-100 mb-1">
                      <p className="text-xs font-bold text-slate-900 truncate">{user.name}</p>
                      <p className="text-[11px] text-slate-500 truncate">{user.email}</p>
                    </div>
                    <Link
                      to="/dashboard"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium text-[#243030] hover:bg-brand-50 hover:text-brand-700 transition"
                    >
                      <LayoutDashboard className="w-4 h-4" />
                      <span>{t.nav.dashboard}</span>
                    </Link>
                    {user.role === 'admin' && (
                      <Link
                        to="/admin"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium text-[#243030] hover:bg-amber-50 hover:text-amber-700 transition"
                      >
                        <ShieldCheck className="w-4 h-4" />
                        <span>{t.nav.admin}</span>
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={requestLogout}
                      className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium text-rose-600 hover:bg-rose-50 transition cursor-pointer mt-0.5"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>{t.nav.logout}</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                to="/auth"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold text-white bg-[#7ea696] hover:bg-[#243030] transition-colors shadow-xs"
              >
                <UserIcon className="w-4 h-4" />
                <span>{t.nav.login}</span>
              </Link>
            )}
          </div>

          {/* Mobile Buttons */}
          <div className="flex md:hidden items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              className={`p-2 rounded-lg transition cursor-pointer border ${
                useLightText
                  ? 'bg-white/10 text-white border-white/20 hover:bg-white/20'
                  : 'bg-[#f3f6f4] text-[#243030] border-[#dfe4e1] hover:bg-[#e7efeb]'
              }`}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {isDark ? (
                <Sun className="w-4 h-4 text-[#f0d399]" />
              ) : (
                <Moon className={`w-4 h-4 ${useLightText ? 'text-[#d4b895]' : 'text-[#4c7364]'}`} />
              )}
            </button>
            <button
              type="button"
              onClick={toggleLanguage}
              className={`p-2 rounded-lg transition cursor-pointer text-xs font-bold inline-flex items-center gap-1 border ${
                useLightText
                  ? 'bg-white/10 text-white border-white/20 hover:bg-white/20'
                  : 'bg-[#f3f6f4] text-[#243030] border-[#dfe4e1] hover:bg-[#e7efeb]'
              }`}
              aria-label="Toggle language"
            >
              <Globe className={`w-4 h-4 ${useLightText ? 'text-[#d4b895]' : 'text-[#7ea696]'}`} />
              <span>{lang === 'fa' ? 'EN' : 'فا'}</span>
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className={`p-2 rounded-lg transition cursor-pointer border ${
                useLightText
                  ? 'bg-white/10 text-white border-white/20 hover:bg-white/20'
                  : 'bg-[#f3f6f4] text-[#243030] border-[#dfe4e1] hover:bg-[#e7efeb]'
              }`}
              aria-label="Toggle menu"
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="pointer-events-auto md:hidden mt-2 max-w-[1440px] mx-auto border border-[#dfe4e1] bg-white/95 backdrop-blur-md rounded-2xl shadow-xl animate-fade-in">
          <div className="max-w-[1680px] mx-auto px-4 py-4 space-y-1.5">
            {navLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `block px-4 py-3 rounded-xl text-sm font-semibold transition ${
                    isActive
                      ? 'bg-brand-50 text-brand-700'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}

            <div className="pt-3 mt-3 border-t border-slate-100 space-y-1.5">
              {user ? (
                <>
                  <div className="flex items-center gap-3 px-4 py-2 mb-1">
                    <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 text-white text-sm font-bold flex items-center justify-center">
                      {userInitial}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-slate-900 truncate">{user.name}</p>
                      <p className="text-xs text-slate-500 truncate">{user.email}</p>
                    </div>
                  </div>
                  <Link
                    to="/dashboard"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-2.5 px-4 py-3 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-100 transition"
                  >
                    <LayoutDashboard className="w-4 h-4 text-brand-600" />
                    <span>{t.nav.dashboard}</span>
                  </Link>
                  {user.role === 'admin' && (
                    <Link
                      to="/admin"
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-3 rounded-xl text-sm font-semibold text-slate-700 hover:bg-amber-50 transition"
                    >
                      <ShieldCheck className="w-4 h-4 text-amber-600" />
                      <span>{t.nav.admin}</span>
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={requestLogout}
                    className="w-full flex items-center gap-2.5 px-4 py-3 rounded-xl text-sm font-semibold text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>{t.nav.logout}</span>
                  </button>
                </>
              ) : (
                <Link
                  to="/auth"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-center gap-2 w-full px-4 py-3 rounded-lg text-sm font-extrabold text-white bg-[#7ea696] hover:bg-[#243030] shadow-sm transition"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>{t.nav.login}</span>
                </Link>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Logout Confirmation Modal */}
      <Modal
        isOpen={logoutConfirmOpen}
        onClose={() => setLogoutConfirmOpen(false)}
        title={t.nav.logout}
      >
        <p className="text-sm text-[#52605f] leading-relaxed">
          {lang === 'fa'
            ? 'آیا مطمئن هستید که می‌خواهید از حساب کاربری خود خارج شوید؟'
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
    </header>
  );
};
