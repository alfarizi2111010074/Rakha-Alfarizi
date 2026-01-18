
import { Court } from './types';

export const VENUE_NAME = "GOR AZKA SPORT";
export const PRICE_PER_HOUR = 35000;

export const COURTS: Court[] = [
  { id: '1', name: 'Lapangan 1 (Vinyl)', pricePerHour: PRICE_PER_HOUR },
  { id: '2', name: 'Lapangan 2 (Vinyl)', pricePerHour: PRICE_PER_HOUR },
  { id: '3', name: 'Lapangan 3 (Vinyl)', pricePerHour: PRICE_PER_HOUR },
];

export const MIN_DATE = "2026-01-01";
export const MAX_DATE = "2026-07-31";

export interface SavedBooking {
  date: string;
  courtId: string;
  startHour: number;
  duration: number;
}

// Helper to get all saved bookings from localStorage
export const getPersistentBookings = (): SavedBooking[] => {
  const data = localStorage.getItem('azka_bookings_db');
  return data ? JSON.parse(data) : [];
};

// Helper to save a new booking
export const saveBookingToDb = (booking: SavedBooking) => {
  const current = getPersistentBookings();
  current.push(booking);
  localStorage.setItem('azka_bookings_db', JSON.stringify(current));
};

export const getAvailableStartHours = (dateString: string) => {
  const date = new Date(dateString);
  const day = date.getDay(); // 0 = Sunday, 6 = Saturday
  const isWeekend = day === 0 || day === 6;
  
  const startHour = isWeekend ? 8 : 14;
  const endHour = 23; 
  
  const hours = [];
  for (let i = startHour; i <= endHour; i++) {
    hours.push(i.toString().padStart(2, '0') + ':00');
  }
  return hours;
};
