/** Small formatting helpers shared across screens. */

const MONTHS_BG = [
  'януари', 'февруари', 'март', 'април', 'май', 'юни',
  'юли', 'август', 'септември', 'октомври', 'ноември', 'декември',
];

const WEEKDAYS_BG = [
  'неделя', 'понеделник', 'вторник', 'сряда', 'четвъртък', 'петък', 'събота',
];

/** "2026-06-20" -> "20 юни 2026, петък" */
export function formatDateBg(iso: string): string {
  const parts = String(iso).split('-');
  if (parts.length < 3) return iso;
  const [y, m, d] = parts.map((p) => parseInt(p, 10));
  const date = new Date(y, m - 1, d);
  const weekday = WEEKDAYS_BG[date.getDay()] ?? '';
  return `${d} ${MONTHS_BG[m - 1] ?? ''} ${y}, ${weekday}`;
}

/** "2026-06-20" -> "20 юни" (compact) */
export function formatDateShortBg(iso: string): string {
  const parts = String(iso).split('-');
  if (parts.length < 3) return iso;
  const d = parseInt(parts[2], 10);
  const m = parseInt(parts[1], 10);
  return `${d} ${MONTHS_BG[m - 1] ?? ''}`;
}

export function todayIso(): string {
  const d = new Date();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${month}-${day}`;
}

export function isFutureOrToday(iso: string): boolean {
  return iso >= todayIso();
}

/** Group reservations by date string, preserving input order of groups. */
export function groupByDate<T extends { date: string }>(items: T[]): [string, T[]][] {
  const map = new Map<string, T[]>();
  for (const item of items) {
    const bucket = map.get(item.date) ?? [];
    bucket.push(item);
    map.set(item.date, bucket);
  }
  return Array.from(map.entries());
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

/** Strip non-digits for GSM dial codes (e.g. **21*35924372981#). */
export function phoneDigitsForDial(input: string): string {
  return String(input).replace(/\D/g, '');
}

/** Normalize a Bulgarian phone number to +359 E.164-ish form. */
export function normalizePhone(input: string): string {
  let s = String(input).replace(/[^\d+]/g, '');
  if (s.startsWith('00')) s = `+${s.slice(2)}`;
  if (s.startsWith('0')) s = `+359${s.slice(1)}`;
  if (!s.startsWith('+') && s.length >= 9) s = `+359${s}`;
  return s;
}

/** Map common Firebase Auth error codes to friendly Bulgarian messages. */
export function authErrorMessage(code: string): string {
  switch (code) {
    case 'auth/invalid-email':
      return 'Невалиден имейл адрес.';
    case 'auth/email-already-in-use':
      return 'Този имейл вече е регистриран.';
    case 'auth/weak-password':
      return 'Паролата трябва да е поне 6 символа.';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Грешен имейл или парола.';
    case 'auth/too-many-requests':
      return 'Твърде много опити. Опитай по-късно.';
    case 'auth/network-request-failed':
      return 'Няма връзка с мрежата.';
    default:
      return 'Възникна грешка. Опитай отново.';
  }
}

/** Map Firestore / Firebase error codes to friendly Bulgarian messages. */
export function firestoreErrorMessage(error: unknown): string {
  const code = (error as { code?: string })?.code ?? '';
  switch (code) {
    case 'permission-denied':
      return 'Няма права за запис в базата. Провери Firestore правилата в Firebase Console.';
    case 'not-found':
      return 'Профилът на бизнеса липсва. Опитай отново или се регистрирай наново.';
    case 'unavailable':
    case 'deadline-exceeded':
      return 'Firebase временно недостъпен. Провери интернет връзката.';
    case 'failed-precondition':
      return 'Firestore базата не е създадена. Отвори Firebase Console → Firestore → Create database.';
    default:
      return 'Грешка при запис. Опитай отново.';
  }
}
