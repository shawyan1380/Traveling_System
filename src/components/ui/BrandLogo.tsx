import React from 'react';
import { useLanguage } from '../../context/LanguageContext';

export interface BrandLogoProps {
  /** Layout variant */
  variant?: 'mark' | 'lockup' | 'full';
  /** Visual surface context */
  tone?: 'auto' | 'light' | 'dark' | 'inverse';
  /** Emblem size */
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_MAP = {
  sm: { box: 'h-10 w-10', title: 'text-lg', sub: 'text-[10px]' },
  md: { box: 'h-12 w-12 sm:h-13 sm:w-13', title: 'text-xl sm:text-2xl', sub: 'text-[11px]' },
  lg: { box: 'h-16 w-16 sm:h-20 sm:w-20', title: 'text-2xl sm:text-3xl', sub: 'text-xs' },
};

/**
 * Official Traveling System circular emblem created with Wixel.
 */
export const BrandMark: React.FC<{ className?: string }> = ({ className = 'h-12 w-12' }) => (
  <span
    className={`inline-block rounded-full overflow-hidden shrink-0 ring-1 ring-[#d4b895]/45 shadow-sm ${className}`}
  >
    <img
      src="/logo.png"
      alt="Traveling System"
      className="w-full h-full object-cover scale-[1.24] select-none"
    />
  </span>
);

export const BrandLogo: React.FC<BrandLogoProps> = ({
  variant = 'lockup',
  tone = 'auto',
  size = 'md',
  className = '',
}) => {
  const { lang, t } = useLanguage();
  const s = SIZE_MAP[size];
  const isLightText = tone === 'inverse' || tone === 'dark';

  return (
    <span className={`inline-flex items-center gap-3 shrink-0 ${className}`}>
      <BrandMark className={s.box} />
      {variant !== 'mark' && (
        <span className="leading-none text-start">
          <span
            dir="ltr"
            style={{ fontFamily: "'Vazirmatn', sans-serif" }}
            className={`block font-bold tracking-tight whitespace-nowrap transition-colors text-base sm:text-lg ${
              isLightText ? 'text-[#f0e3cc]' : 'text-[#243030]'
            }`}
          >
            {t.brand}
          </span>
          {variant === 'full' && (
            <span
              className={`hidden sm:block font-medium mt-0.5 whitespace-nowrap transition-colors ${s.sub} ${
                isLightText ? 'text-[#d5ded9]' : 'text-[#667372]'
              }`}
            >
              {lang === 'fa' ? 'آژانس مسافرتی و برنامه‌ریز سفر' : 'Travel Agency & Trip Planner'}
            </span>
          )}
        </span>
      )}
    </span>
  );
};
