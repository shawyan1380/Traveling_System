import React from 'react';
import { Compass } from 'lucide-react';

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  action,
  className = '',
}) => (
  <div
    className={`surface-card rounded-3xl border-dashed border-slate-300/90 px-6 py-14 text-center flex flex-col items-center justify-center ${className}`}
  >
    <div className="relative mb-5">
      <div className="absolute inset-0 bg-brand-100 rounded-3xl blur-md opacity-70" />
      <div className="relative w-16 h-16 rounded-2xl bg-gradient-to-br from-brand-50 to-white border border-brand-100 text-brand-600 flex items-center justify-center shadow-sm">
        {icon || <Compass className="w-7 h-7" />}
      </div>
    </div>
    <h3 className="text-lg font-bold text-slate-900">{title}</h3>
    {description && (
      <p className="text-sm text-slate-500 mt-1.5 max-w-md leading-relaxed">{description}</p>
    )}
    {action && <div className="mt-6">{action}</div>}
  </div>
);
