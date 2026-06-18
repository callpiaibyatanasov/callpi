import {
  doc,
  getDoc,
  onSnapshot,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import { db } from '@/firebase/config';
import { Business } from '@/types';
import { DEFAULT_WORKING_HOURS } from '@/constants';

const BUSINESSES = 'businesses';

/** Firestore rejects undefined anywhere in the payload. */
function stripUndefined<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => stripUndefined(item)) as T;
  }
  if (value !== null && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [key, nested] of Object.entries(value as Record<string, unknown>)) {
      if (nested !== undefined) out[key] = stripUndefined(nested);
    }
    return out as T;
  }
  return value;
}

/** Document id for businesses/{uid} — same as Firebase Auth uid. */
export function businessIdForUser(uid: string): string {
  return uid;
}

/** Resolve AI display name (supports legacy assistantName field in Firestore). */
export function aiNameOf(business: Business | null | undefined): string {
  if (!business) return 'Pi';
  const legacy = (business as Business & { assistantName?: string }).assistantName;
  return business.aiName || legacy || 'Pi';
}

function businessFromSnapshot(uid: string, raw: Record<string, unknown>): Business {
  const legacyName = raw.assistantName as string | undefined;
  return {
    ownerUid: uid,
    businessName: (raw.businessName as string) ?? '',
    phone: (raw.phone as string) ?? '',
    services: (raw.services as Business['services']) ?? [],
    aiName: (raw.aiName as string) ?? legacyName ?? 'Pi',
    businessType: raw.businessType as Business['businessType'],
    phoneNumbers: (raw.phoneNumbers as string[]) ?? [],
    virtualNumber: raw.virtualNumber as string | undefined,
    workingHours: (raw.workingHours as Business['workingHours']) ?? DEFAULT_WORKING_HOURS,
    holidays: (raw.holidays as string[]) ?? [],
    bookingRules: raw.bookingRules as Business['bookingRules'],
    prices: (raw.prices as Record<string, number>) ?? {},
    faq: (raw.faq as Business['faq']) ?? [],
    aiInstructions: (raw.aiInstructions as string) ?? '',
    assistantEnabled: (raw.assistantEnabled as boolean) ?? false,
    onboardingComplete: (raw.onboardingComplete as boolean) ?? false,
    createdAt: raw.createdAt,
    updatedAt: raw.updatedAt,
  };
}

export async function getBusiness(uid: string): Promise<Business | null> {
  const snap = await getDoc(doc(db, BUSINESSES, uid));
  if (!snap.exists()) return null;
  return businessFromSnapshot(snap.id, snap.data() as Record<string, unknown>);
}

/** Live subscription: onSnapshot(doc(db, "businesses", uid)) */
export function subscribeBusiness(
  uid: string,
  cb: (business: Business | null) => void,
  onError?: (err: Error) => void,
): () => void {
  return onSnapshot(
    doc(db, BUSINESSES, uid),
    (snap) => {
      if (!snap.exists()) {
        cb(null);
        return;
      }
      cb(businessFromSnapshot(snap.id, snap.data() as Record<string, unknown>));
    },
    (err) => onError?.(err),
  );
}

/** Initial document on sign-up — businesses/{uid} */
export async function createBusiness(uid: string, ownerUid: string): Promise<void> {
  await setDoc(doc(db, BUSINESSES, uid), {
    ownerUid,
    businessName: '',
    phone: '',
    services: [],
    aiName: 'Pi',
    createdAt: serverTimestamp(),
  });
}

export async function updateBusiness(uid: string, patch: Partial<Business>): Promise<void> {
  await setDoc(
    doc(db, BUSINESSES, uid),
    {
      ...stripUndefined(patch),
      updatedAt: serverTimestamp(),
    },
    { merge: true },
  );
}

/** phone_routes/{phone} -> { ownerUid } */
export async function linkPhoneRoute(phone: string, ownerUid: string): Promise<void> {
  await setDoc(
    doc(db, 'phone_routes', phone),
    { ownerUid, updatedAt: serverTimestamp() },
    { merge: true },
  );
}

export function makeId(prefix = ''): string {
  return `${prefix}${Math.random().toString(36).slice(2, 10)}`;
}
