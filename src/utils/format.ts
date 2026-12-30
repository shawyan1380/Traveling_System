import type { Language, Trip, ActivityCategory } from '../types';

// Exchange rate used purely for bilingual display conversion in MVP
export const USD_TO_TOMAN = 82000;

export function formatPrice(amountUSD: number, lang: Language): string {
  if (lang === 'fa') {
    const toman = Math.round(amountUSD * USD_TO_TOMAN);
    return `${new Intl.NumberFormat('fa-IR').format(toman)} تومان`;
  }
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(amountUSD);
}

export function formatNumber(value: number, lang: Language): string {
  return new Intl.NumberFormat(lang === 'fa' ? 'fa-IR' : 'en-US').format(value);
}

export function formatDate(dateStr: string, lang: Language): string {
  if (!dateStr) return '—';
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return dateStr;
  return new Intl.DateTimeFormat(lang === 'fa' ? 'fa-IR' : 'en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(date);
}

export function getItineraryTotalUSD(trip: Pick<Trip, 'itinerary'>): number {
  return trip.itinerary.reduce(
    (sum, day) =>
      sum + day.activities.reduce((daySum, act) => daySum + (Number(act.costUSD) || 0), 0),
    0
  );
}

export function getBudgetByCategory(trip: Pick<Trip, 'itinerary'>): Record<ActivityCategory, number> {
  const totals: Record<ActivityCategory, number> = {
    stay: 0,
    transport: 0,
    food: 0,
    activity: 0,
    other: 0,
  };
  for (const day of trip.itinerary) {
    for (const act of day.activities) {
      totals[act.category] = (totals[act.category] || 0) + (Number(act.costUSD) || 0);
    }
  }
  return totals;
}
