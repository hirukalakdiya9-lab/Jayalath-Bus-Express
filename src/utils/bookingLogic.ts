export interface SeatBookingRecord {
  id: string;
  refCode: string;
  busId: string;
  busNameEn: string;
  busNameSi: string;
  busNumber: string;
  routeEn: string;
  routeSi: string;
  departureTime: string;
  arrivalTime: string;
  boardingPointEn: string;
  boardingPointSi: string;
  travelDate: string;
  seats: string[];
  passengerName: string;
  phone: string;
  farePerSeat: number;
  totalFare: number;
  createdAt: string;
}

export interface BookingInput {
  passengerName: string;
  phone: string;
  travelDate: string;
  seats: string[];
}

export interface BookingValidationErrors {
  passengerName?: 'errName';
  phone?: 'errPhone';
  travelDate?: 'errDate';
  seats?: 'errSeats';
}

export const STORAGE_KEY = 'cje_saved_bookings_v1';

/** Formats a Sri Lankan Rupee fare cleanly with commas. */
export function formatLkr(amount: number): string {
  const safe = Math.max(0, Math.round(amount));
  return `Rs. ${safe.toLocaleString('en-US')}`;
}

/** Validates a Sri Lankan mobile number (e.g. 0771234567, 077 123 4567, +94771234567). */
export function isValidSriLankanPhone(raw: string): boolean {
  const digits = raw.replace(/[\s\-()]/g, '');
  return /^(?:07\d{8}|\+947\d{8}|947\d{8})$/.test(digits);
}

/** Computes total fare safely. */
export function calculateTotalFare(seatCount: number, farePerSeat: number): number {
  if (seatCount <= 0 || farePerSeat <= 0) return 0;
  return seatCount * farePerSeat;
}

/** Validates booking input fields and returns specific error keys. */
export function validateBookingInput(input: BookingInput): BookingValidationErrors {
  const errors: BookingValidationErrors = {};
  if (!input.passengerName.trim() || input.passengerName.trim().length < 2) {
    errors.passengerName = 'errName';
  }
  if (!isValidSriLankanPhone(input.phone)) {
    errors.phone = 'errPhone';
  }
  if (!input.travelDate || !/^\d{4}-\d{2}-\d{2}$/.test(input.travelDate)) {
    errors.travelDate = 'errDate';
  }
  if (!Array.isArray(input.seats) || input.seats.length === 0) {
    errors.seats = 'errSeats';
  }
  return errors;
}

/** Generates a deterministic-format short booking reference code (e.g. CJE-4829). */
export function generateRefCode(busNumber: string, seatCount: number): string {
  const cleanNum = busNumber.replace(/[^A-Z0-9]/gi, '').slice(-3).toUpperCase();
  const rnd = Math.floor(1000 + Math.random() * 9000);
  return `CJE-${cleanNum}-${seatCount}${rnd}`;
}

/** Gets today's date as YYYY-MM-DD in local time. */
export function getTodayIsoDate(): string {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export function loadSavedBookings(): SeatBookingRecord[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveBookings(bookings: SeatBookingRecord[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings));
  } catch {
    // Ignore storage quota errors in restricted frames
  }
}
