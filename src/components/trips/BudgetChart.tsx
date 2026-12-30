import React, { useMemo } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import type { ActivityCategory, Trip } from '../../types';
import { useLanguage } from '../../context/LanguageContext';
import { formatPrice, getBudgetByCategory } from '../../utils/format';

const CATEGORY_COLORS: Record<ActivityCategory, string> = {
  stay: '#0d9488',
  transport: '#0ea5e9',
  food: '#f59e0b',
  activity: '#8b5cf6',
  other: '#64748b',
};

interface BudgetChartProps {
  trip: Pick<Trip, 'itinerary'>;
}

export const BudgetChart: React.FC<BudgetChartProps> = ({ trip }) => {
  const { lang, t } = useLanguage();

  const { data, total } = useMemo(() => {
    const totals = getBudgetByCategory(trip);
    const items = (Object.keys(totals) as ActivityCategory[])
      .map((key) => ({
        key,
        name: t.activityCategories[key],
        value: totals[key],
        color: CATEGORY_COLORS[key],
      }))
      .filter((item) => item.value > 0)
      .sort((a, b) => b.value - a.value);

    const sum = items.reduce((acc, i) => acc + i.value, 0);
    return { data: items, total: sum };
  }, [trip, t]);

  if (total === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 p-6 text-center text-sm text-slate-500">
        {lang === 'fa'
          ? 'هنوز هزینه‌ای در برنامه روزانه ثبت نشده است.'
          : 'No costs recorded in the itinerary yet.'}
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="relative h-56 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius={62}
              outerRadius={90}
              paddingAngle={3}
              strokeWidth={0}
            >
              {data.map((entry) => (
                <Cell key={entry.key} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip
              formatter={(value: number) => formatPrice(value, lang)}
              contentStyle={{
                borderRadius: '14px',
                border: '1px solid #e2e8f0',
                boxShadow: '0 10px 30px -10px rgba(15,23,42,0.18)',
                fontSize: '12px',
                fontWeight: 600,
              }}
            />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center px-4">
          <span className="text-[11px] font-medium text-slate-500">{t.common.total}</span>
          <span className="text-sm font-extrabold text-slate-900 tabular-nums mt-0.5">
            {formatPrice(total, lang)}
          </span>
        </div>
      </div>

      <div className="space-y-3">
        {data.map((item) => {
          const pct = Math.round((item.value / total) * 100);
          return (
            <div key={item.key} className="space-y-1.5">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="inline-flex items-center gap-2 font-semibold text-slate-700">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: item.color }}
                  />
                  {item.name}
                  <span className="text-slate-400 font-medium tabular-nums">({pct}%)</span>
                </span>
                <span className="font-bold text-slate-900 tabular-nums">
                  {formatPrice(item.value, lang)}
                </span>
              </div>
              <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{ width: `${pct}%`, backgroundColor: item.color }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
