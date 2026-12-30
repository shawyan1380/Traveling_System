import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import type { Trip, Booking, BookingStatus } from '../types';
import { INITIAL_TRIPS, INITIAL_BOOKINGS } from '../data/mockData';
import { readStorage, writeStorage } from '../services/storage';
import { generateId, generatePaymentRef } from '../services/authService';

interface DataContextValue {
  trips: Trip[];
  bookings: Booking[];
  favorites: Record<string, string[]>; // userId -> tripId[]
  saveTrip: (trip: Omit<Trip, 'id' | 'createdAt'> & { id?: string }) => Trip;
  deleteTrip: (tripId: string) => void;
  createBooking: (
    data: Omit<Booking, 'id' | 'paymentRef' | 'createdAt' | 'status'>
  ) => Booking;
  updateBookingStatus: (bookingId: string, status: BookingStatus) => void;
  toggleFavorite: (userId: string, tripId: string) => boolean;
  isFavorite: (userId: string | undefined, tripId: string) => boolean;
  getUserFavorites: (userId: string | undefined) => Trip[];
}

const TRIPS_KEY = 'safarnegar_trips';
const BOOKINGS_KEY = 'safarnegar_bookings';
const FAVORITES_KEY = 'safarnegar_favorites';

const DataContext = createContext<DataContextValue | undefined>(undefined);

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [trips, setTrips] = useState<Trip[]>(() =>
    readStorage<Trip[]>(TRIPS_KEY, INITIAL_TRIPS)
  );
  const [bookings, setBookings] = useState<Booking[]>(() =>
    readStorage<Booking[]>(BOOKINGS_KEY, INITIAL_BOOKINGS)
  );
  const [favorites, setFavorites] = useState<Record<string, string[]>>(() =>
    readStorage<Record<string, string[]>>(FAVORITES_KEY, {
      usr_demo: ['trip_cappadocia', 'trip_kyoto'],
    })
  );

  useEffect(() => {
    writeStorage(TRIPS_KEY, trips);
  }, [trips]);

  useEffect(() => {
    writeStorage(BOOKINGS_KEY, bookings);
  }, [bookings]);

  useEffect(() => {
    writeStorage(FAVORITES_KEY, favorites);
  }, [favorites]);

  const saveTrip = useCallback(
    (payload: Omit<Trip, 'id' | 'createdAt'> & { id?: string }): Trip => {
      if (payload.id) {
        let updatedTrip!: Trip;
        setTrips((prev) =>
          prev.map((item) => {
            if (item.id === payload.id) {
              updatedTrip = { ...item, ...payload, id: item.id, createdAt: item.createdAt };
              return updatedTrip;
            }
            return item;
          })
        );
        return updatedTrip ?? ({ ...payload, id: payload.id, createdAt: new Date().toISOString() } as Trip);
      }
      const created: Trip = {
        ...payload,
        id: generateId('trip'),
        createdAt: new Date().toISOString(),
      };
      setTrips((prev) => [created, ...prev]);
      return created;
    },
    []
  );

  const deleteTrip = useCallback((tripId: string) => {
    setTrips((prev) => prev.filter((t) => t.id !== tripId));
  }, []);

  const createBooking = useCallback(
    (data: Omit<Booking, 'id' | 'paymentRef' | 'createdAt' | 'status'>): Booking => {
      const booking: Booking = {
        ...data,
        id: generateId('bk'),
        status: 'confirmed',
        paymentRef: generatePaymentRef(),
        createdAt: new Date().toISOString(),
      };
      setBookings((prev) => [booking, ...prev]);
      return booking;
    },
    []
  );

  const updateBookingStatus = useCallback((bookingId: string, status: BookingStatus) => {
    setBookings((prev) => prev.map((b) => (b.id === bookingId ? { ...b, status } : b)));
  }, []);

  const toggleFavorite = useCallback((userId: string, tripId: string): boolean => {
    let added = false;
    setFavorites((prev) => {
      const current = prev[userId] || [];
      const exists = current.includes(tripId);
      added = !exists;
      return {
        ...prev,
        [userId]: exists ? current.filter((id) => id !== tripId) : [...current, tripId],
      };
    });
    return added;
  }, []);

  const isFavorite = useCallback(
    (userId: string | undefined, tripId: string) => {
      if (!userId) return false;
      return (favorites[userId] || []).includes(tripId);
    },
    [favorites]
  );

  const getUserFavorites = useCallback(
    (userId: string | undefined): Trip[] => {
      if (!userId) return [];
      const ids = favorites[userId] || [];
      return trips.filter((t) => ids.includes(t.id));
    },
    [favorites, trips]
  );

  return (
    <DataContext.Provider
      value={{
        trips,
        bookings,
        favorites,
        saveTrip,
        deleteTrip,
        createBooking,
        updateBookingStatus,
        toggleFavorite,
        isFavorite,
        getUserFavorites,
      }}
    >
      {children}
    </DataContext.Provider>
  );
};

export function useData(): DataContextValue {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData must be used within DataProvider');
  return ctx;
}
