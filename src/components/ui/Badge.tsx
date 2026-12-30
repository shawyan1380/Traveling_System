import React from 'react';

type BadgeVariant = 'brand' | 'amber' | 'emerald' | 'rose' | 'slate' | 'sky' | 'violet' | 'glass';

interface BadgeProps {
  children: React.ReactNode;
  variant?: BadgeVariant;
  dot?: boolean;
  className?: string;
}

const variantClasses: Record<BadgeVariant, string> = {
  brand: 'bg-brand-50 text-brand-700 border-brand-200/80 dark:bg-[#243833] dark:text-[#b2d3c4] dark:border-[#39554d]',
  amber: 'bg-amber-50 text-amber-800 border-amber-200/80 dark:bg-[#332c1f] dark:text-[#efd5a6] dark:border-[#52452f]',
  emerald: 'bg-emerald-50 text-emerald-700 border-emerald-200/80 dark:bg-[#1d3129] dark:text-[#9ed8be] dark:border-[#325245]',
  rose: 'bg-rose-50 text-rose-700 border-rose-200/80 dark:bg-[#362023] dark:text-[#f2adb5] dark:border-[#593237]',
  slate: 'bg-slate-100 text-slate-700 border-slate-200/80 dark:bg-[#22302d] dark:text-[#d5e0db] dark:border-[#344844]',
  sky: 'bg-sky-50 text-sky-700 border-sky-200/80 dark:bg-[#1c2d36] dark:text-[#a8d4ec] dark:border-[#2f4b59]',
  violet: 'bg-violet-50 text-violet-700 border-violet-200/80 dark:bg-[#292338] dark:text-[#cbbcf0] dark:border-[#43395c]',
  glass: 'bg-[#172120]/75 text-white border-white/25 backdrop-blur-md shadow-xs',
};

const dotClasses: Record<BadgeVariant, string> = {
  brand: 'bg-brand-500',
  amber: 'bg-amber-500',
  emerald: 'bg-emerald-500',
  rose: 'bg-rose-500',
  slate: 'bg-slate-400',
  sky: 'bg-sky-500',
  violet: 'bg-violet-500',
  glass: 'bg-white',
};

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'slate',
  dot = false,
  className = '',
}) => (
  <span
    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border whitespace-nowrap ${variantClasses[variant]} ${className}`}
  >
    {dot && <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${dotClasses[variant]}`} />}
    {children}
  </span>
);
