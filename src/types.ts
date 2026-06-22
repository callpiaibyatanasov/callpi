/**
 * Shared domain types — aligned with Firestore:
 *   businesses/{uid}
 *   reservations/{id}  (field ownerUid)
 *   phone_routes/{phone}
 *
 * One account = one business. No staff, no roles, no nested collections.
 */

export type BusinessType = 'barbershop' | 'nails' | 'beauty' | 'other';

export interface Service {
  id: string;
  name: string;
  durationMinutes: number;
  price?: number;
}

export interface DayHours {
  open: string; // "09:00"
  close: string; // "20:00"
}

/** Mon..Sun keyed by JS getDay() (0 = Sunday). null = closed. */
export type WorkingHours = Record<string, DayHours | null>;

export interface BookingRules {
  slotMinutes: number;
  maxAdvanceDays: number;
}

/** businesses/{uid} — document id equals ownerUid */
export interface Business {
  ownerUid: string;
  businessName: string;
  phone?: string;
  services: Service[];
  aiName: string;
  businessType?: BusinessType;
  phoneNumbers?: string[];
  virtualNumber?: string;
  workingHours?: WorkingHours;
  holidays?: string[];
  bookingRules?: BookingRules;
  prices?: Record<string, number>;
  faq?: { q: string; a: string }[];
  aiInstructions?: string;
  assistantEnabled?: boolean;
  onboardingComplete?: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type ReservationStatus = 'pending' | 'confirmed' | 'cancelled' | 'completed';

/** reservations/{id} */
export interface Reservation {
  id: string;
  ownerUid: string;
  calendarId?: string;
  staffName?: string;
  staffId?: string;
  date: string; // "2026-06-20"
  time: string; // "15:00"
  name: string;
  phone: string;
  service: string;
  status: ReservationStatus;
  source: string; // 'ai-voice' | 'app' | ...
  callerNumber?: string;
  createdAt?: unknown;
}
