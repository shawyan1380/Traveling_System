export type Language = 'fa' | 'en';

export type LocalizedText = {
  fa: string;
  en: string;
};

export type UserRole = 'user' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  phone?: string;
  bio?: string;
  avatar?: string;
  createdAt: string;
}

export type TripCategory = 'nature' | 'cultural' | 'city' | 'adventure' | 'beach';

export type ActivityCategory = 'stay' | 'transport' | 'food' | 'activity' | 'other';

export interface Activity {
  id: string;
  time: string;
  title: LocalizedText;
  location: LocalizedText;
  costUSD: number;
  category: ActivityCategory;
  notes?: LocalizedText;
}

export interface DayPlan {
  id: string;
  dayNumber: number;
  title: LocalizedText;
  activities: Activity[];
}

export interface Trip {
  id: string;
  title: LocalizedText;
  destination: LocalizedText;
  country: LocalizedText;
  description: LocalizedText;
  category: TripCategory;
  priceUSD: number;
  durationDays: number;
  startDate: string;
  endDate: string;
  coverImage: string;
  rating: number;
  reviewsCount: number;
  capacity: number;
  highlights: LocalizedText[];
  itinerary: DayPlan[];
  featured?: boolean;
  isCustom?: boolean;
  ownerId?: string;
  createdAt: string;
}

export type BookingStatus = 'pending' | 'confirmed' | 'cancelled';

export interface Booking {
  id: string;
  tripId: string;
  userId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  travelers: number;
  departureDate: string;
  specialRequests?: string;
  totalPriceUSD: number;
  status: BookingStatus;
  paymentRef: string;
  createdAt: string;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
}
