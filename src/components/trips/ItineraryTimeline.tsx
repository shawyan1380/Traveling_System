import React, { useState } from 'react';
import {
  Hotel,
  Bus,
  UtensilsCrossed,
  Camera,
  ShoppingBag,
  MapPin,
  Clock,
  ChevronDown,
  StickyNote,
} from 'lucide-react';
import type { ActivityCategory, DayPlan } from '../../types';
import { useLanguage } from '../../context/LanguageContext';
import { formatNumber, formatPrice } from '../../utils/format';

const CATEGORY_META: Record<
  ActivityCategory,
  { icon: React.FC<{ className?: string }>; bg: string; text: string; ring: string }
> = {
  stay: {
    icon: Hotel,
    bg: 'bg-teal-50',
    text: 'text-teal-700',
    ring: 'ring-teal-200',
  },
  transport: {
    icon: Bus,
    bg: 'bg-sky-50',
    text: 'text-sky-700',
    ring: 'ring-sky-200',
  },
  food: {
    icon: UtensilsCrossed,
    bg: 'bg-amber-50',
    text: 'text-amber-700',
    ring: 'ring-amber-200',
  },
  activity: {
    icon: Camera,
    bg: 'bg-violet-50',
    text: 'text-violet-700',
    ring: 'ring-violet-200',
  },
  other: {
    icon: ShoppingBag,
    bg: 'bg-slate-100',
    text: 'text-slate-700',
    ring: 'ring-slate-200',
  },
};

interface ItineraryTimelineProps {
  itinerary: DayPlan[];
}

export const ItineraryTimeline: React.FC<ItineraryTimelineProps> = ({ itinerary }) => {
  const { lang, t, pick } = useLanguage();
  const [openDays, setOpenDays] = useState<string[]>(() =>
    itinerary.map((d) => d.id)
  );

  const toggleDay = (id: string) => {
    setOpenDays((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  if (itinerary.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-200 p-8 text-center text-sm text-slate-500">
        {t.planner.emptyDays}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {itinerary.map((day) => {
        const isOpen = openDays.includes(day.id);
        const dayTotal = day.activities.reduce((sum, a) => sum + (Number(a.costUSD) || 0), 0);

        return (
          <div
            key={day.id}
            className="rounded-2xl border border-slate-200/85 bg-white overflow-hidden transition-shadow hover:shadow-md"
          >
            <button
              type="button"
              onClick={() => toggleDay(day.id)}
              aria-expanded={isOpen}
              className="w-full px-5 py-4 flex items-center justify-between gap-4 bg-slate-50/70 hover:bg-slate-50 transition cursor-pointer text-start"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-600 to-brand-700 text-white text-sm font-extrabold flex items-center justify-center shrink-0 shadow-sm tabular-nums">
                  {formatNumber(day.dayNumber, lang)}
                </span>
                <div className="min-w-0">
                  <span className="block text-[11px] font-semibold text-brand-700 uppercase tracking-wide">
                    {t.common.day} {formatNumber(day.dayNumber, lang)}
                  </span>
                  <h4 className="text-sm sm:text-base font-bold text-slate-900 truncate">
                    {pick(day.title)}
                  </h4>
                </div>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <span className="hidden sm:inline-flex items-center px-2.5 py-1 rounded-full bg-white border border-slate-200 text-xs font-bold text-slate-700 tabular-nums">
                  {formatPrice(dayTotal, lang)}
                </span>
                <ChevronDown
                  className={`w-5 h-5 text-slate-400 transition-transform duration-200 ${
                    isOpen ? 'rotate-180' : ''
                  }`}
                />
              </div>
            </button>

            {isOpen && (
              <div className="p-5 border-t border-slate-100">
                {day.activities.length === 0 ? (
                  <p className="text-sm text-slate-500 text-center py-4">
                    {t.tripDetail.noActivities}
                  </p>
                ) : (
                  <div className="relative space-y-4">
                    {/* Vertical timeline rail */}
                    <div className="absolute top-2 bottom-2 start-5 w-px bg-slate-200" />
                    {day.activities.map((act) => {
                      const meta = CATEGORY_META[act.category] || CATEGORY_META.other;
                      const Icon = meta.icon;
                      return (
                        <div key={act.id} className="relative flex gap-4">
                          <div
                            className={`relative z-10 w-10 h-10 rounded-xl ${meta.bg} ${meta.text} ring-4 ring-white flex items-center justify-center shrink-0`}
                          >
                            <Icon className="w-4 h-4" />
                          </div>
                          <div className="flex-1 rounded-2xl bg-slate-50/70 hover:bg-slate-50 border border-slate-200/70 p-4 transition-colors">
                            <div className="flex flex-wrap items-start justify-between gap-2">
                              <div className="space-y-1">
                                <div className="flex flex-wrap items-center gap-2 text-xs">
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-700 font-bold tabular-nums">
                                    <Clock className="w-3 h-3 text-brand-600" />
                                    {act.time}
                                  </span>
                                  <span className={`font-semibold ${meta.text}`}>
                                    {t.activityCategories[act.category]}
                                  </span>
                                </div>
                                <h5 className="text-sm font-bold text-slate-900">
                                  {pick(act.title)}
                                </h5>
                                {pick(act.location) && (
                                  <p className="inline-flex items-center gap-1 text-xs text-slate-500">
                                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                                    {pick(act.location)}
                                  </p>
                                )}
                              </div>
                              <span className="px-2.5 py-1 rounded-lg bg-white border border-slate-200/80 text-xs font-extrabold text-slate-900 tabular-nums shrink-0">
                                {formatPrice(act.costUSD, lang)}
                              </span>
                            </div>
                            {act.notes && pick(act.notes) && (
                              <div className="mt-3 pt-3 border-t border-slate-200/60 flex items-start gap-2 text-xs text-slate-600">
                                <StickyNote className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
                                <p className="leading-relaxed">{pick(act.notes)}</p>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
