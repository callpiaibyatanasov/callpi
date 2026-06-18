/** ROI mathematics — all amounts in EUR. */

export const BGN_PER_EUR = 1.96;

export const BARBER_SERVICES_EUR = {
  haircut: 12,
  beard: 16,
  combo: 20,
} as const;

export const DEFAULT_AVG_BOOKING_EUR =
  (BARBER_SERVICES_EUR.haircut + BARBER_SERVICES_EUR.beard + BARBER_SERVICES_EUR.combo) / 3;

/** Regular client visits per year (barber). */
export const REGULAR_VISITS_PER_YEAR = 12;

export const WEEKS_PER_MONTH = 4;

export interface RoiInput {
  avgBookingEur: number;
  missedCallsPerWeek: number;
  /** Share of missed calls that would have booked (0–1). */
  bookingConversion: number;
}

export function bgnToEur(bgn: number): number {
  return bgn / BGN_PER_EUR;
}

export function formatEur(amount: number, decimals = 0): string {
  if (decimals > 0) return `€${amount.toFixed(decimals)}`;
  return `€${Math.round(amount)}`;
}

/** Missed calls × conversion = lost bookings per week. */
export function lostBookingsPerWeek(input: RoiInput): number {
  return input.missedCallsPerWeek * input.bookingConversion;
}

export function lostRevenuePerWeek(input: RoiInput): number {
  return lostBookingsPerWeek(input) * input.avgBookingEur;
}

export function lostRevenuePerMonth(input: RoiInput): number {
  return lostRevenuePerWeek(input) * WEEKS_PER_MONTH;
}

export function lostRevenuePerYear(input: RoiInput): number {
  return lostRevenuePerWeek(input) * 52;
}

/** One regular client: avg × 12 visits/year. */
export function yearlyRegularClientValue(avgBookingEur: number, regularClients = 1): number {
  return avgBookingEur * REGULAR_VISITS_PER_YEAR * regularClients;
}

/** Revenue protected when CallPi saves N bookings/month at avg price. */
export function protectedRevenuePerMonth(savedBookings: number, avgBookingEur: number): number {
  return savedBookings * avgBookingEur;
}

export function callpiRoiMultiple(protectedRevenueEur: number, planPriceEur: number): number {
  if (planPriceEur <= 0) return 0;
  return protectedRevenueEur / planPriceEur;
}

/** Bookings needed in a month to cover plan cost. */
export function bookingsToCoverPlan(avgBookingEur: number, planPriceEur: number): number {
  if (avgBookingEur <= 0) return 0;
  return Math.ceil(planPriceEur / avgBookingEur);
}

/** Preset scenarios for marketing copy. */
export const MISSED_CALL_PRESETS = [3, 5, 10] as const;

export const PROTECTION_EXAMPLES = [
  { savedBookings: 5, label: '5 клиента/мес.' },
  { savedBookings: 10, label: '10 клиента/мес.' },
  { savedBookings: 20, label: '20 клиента/мес.' },
] as const;

export function scenarioAtConversion(
  missedPerWeek: number,
  avgBookingEur = DEFAULT_AVG_BOOKING_EUR,
  conversion = 1,
): { week: number; month: number; year: number } {
  const input: RoiInput = {
    avgBookingEur,
    missedCallsPerWeek: missedPerWeek,
    bookingConversion: conversion,
  };
  return {
    week: lostRevenuePerWeek(input),
    month: lostRevenuePerMonth(input),
    year: lostRevenuePerYear(input),
  };
}

export function defaultBarberEmptyStateCopy(): string {
  const s = scenarioAtConversion(5, DEFAULT_AVG_BOOKING_EUR, 1);
  return `Само 5 пропуснати клиента седмично при средно ${formatEur(DEFAULT_AVG_BOOKING_EUR)} могат да струват ${formatEur(s.month)}/мес. CallPi е готов да защити този приход.`;
}
