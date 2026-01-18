
export enum BookingStep {
  AUTH = 'auth',
  SELECT_DATE = 'select_date',
  SELECT_TIME = 'select_time',
  SELECT_DURATION = 'select_duration',
  SELECT_COURT = 'select_court',
  SUMMARY = 'summary',
  PAYMENT = 'payment',
  SUCCESS = 'success'
}

export interface User {
  id: string;
  name: string;
  email: string;
}

export interface BookingData {
  date: string;
  timeSlot: string; // This will represent the START time
  duration: number; // 1, 2, 3, or 4
  courtId: string;
  courtName: string;
  price: number;
  paymentProof?: string;
  status: 'Menunggu Konfirmasi' | 'Lunas' | 'Dibatalkan';
}

export interface Court {
  id: string;
  name: string;
  pricePerHour: number;
}
