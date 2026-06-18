import { BusinessType, Service, WorkingHours } from './types';
import { colors } from './theme';

export const BUSINESS_TYPES: {
  type: BusinessType;
  label: string;
  icon: keyof typeof import('@expo/vector-icons').Ionicons.glyphMap;
  accent: string;
}[] = [
  { type: 'barbershop', label: 'Барбершоп', icon: 'cut-outline', accent: colors.primary },
  { type: 'nails', label: 'Маникюр / Педикюр', icon: 'color-palette-outline', accent: colors.accent },
  { type: 'beauty', label: 'Салон за красота', icon: 'sparkles-outline', accent: colors.sky },
  { type: 'other', label: 'Друг бизнес', icon: 'briefcase-outline', accent: colors.navy },
];

/** Sensible starter service catalogues so onboarding is "a few clicks". */
export const DEFAULT_SERVICES: Record<BusinessType, Omit<Service, 'id'>[]> = {
  barbershop: [
    { name: 'Подстригване', durationMinutes: 30, price: 25 },
    { name: 'Брада', durationMinutes: 30, price: 15 },
    { name: 'Комбо (коса + брада)', durationMinutes: 60, price: 35 },
    { name: 'Вежди', durationMinutes: 15, price: 10 },
  ],
  nails: [
    { name: 'Маникюр', durationMinutes: 60, price: 35 },
    { name: 'Педикюр', durationMinutes: 60, price: 40 },
    { name: 'Гел лак', durationMinutes: 45, price: 30 },
    { name: 'Изграждане', durationMinutes: 90, price: 55 },
  ],
  beauty: [
    { name: 'Почистване на лице', durationMinutes: 60, price: 50 },
    { name: 'Вежди', durationMinutes: 30, price: 20 },
    { name: 'Грим', durationMinutes: 60, price: 60 },
    { name: 'Кола маска', durationMinutes: 45, price: 35 },
  ],
  other: [{ name: 'Услуга', durationMinutes: 30, price: 0 }],
};

const standardDay = { open: '09:00', close: '20:00' };

/** Mon–Sat open, Sunday closed (0 = Sunday in JS getDay). */
export const DEFAULT_WORKING_HOURS: WorkingHours = {
  '0': null,
  '1': { ...standardDay },
  '2': { ...standardDay },
  '3': { ...standardDay },
  '4': { ...standardDay },
  '5': { ...standardDay },
  '6': { ...standardDay },
};

export const WEEKDAYS: { key: string; label: string; short: string }[] = [
  { key: '1', label: 'Понеделник', short: 'Пн' },
  { key: '2', label: 'Вторник', short: 'Вт' },
  { key: '3', label: 'Сряда', short: 'Ср' },
  { key: '4', label: 'Четвъртък', short: 'Чт' },
  { key: '5', label: 'Петък', short: 'Пт' },
  { key: '6', label: 'Събота', short: 'Сб' },
  { key: '0', label: 'Неделя', short: 'Нд' },
];

export const RESERVATION_STATUS_LABELS: Record<string, string> = {
  pending: 'Изчаква',
  confirmed: 'Потвърдена',
  cancelled: 'Отказана',
  completed: 'Завършена',
};

/**
 * The CallPi forwarding number that owners dial-divert their business line to.
 * Replace with your provisioned DID. In production assign a unique virtual
 * number per tenant and store it on the business document.
 */
export const CALLPI_VIRTUAL_NUMBER = '+359 700 12 345';
