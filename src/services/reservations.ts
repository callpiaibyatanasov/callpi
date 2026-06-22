import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db } from '@/firebase/config';
import { Reservation, ReservationStatus } from '@/types';

const RESERVATIONS = 'reservations';

function reservationFromDoc(id: string, raw: Record<string, unknown>): Reservation {
  const legacyOwner = raw.businessId as string | undefined;
  if (__DEV__) {
    console.log('[reservations] raw booking object', { id, ...raw });
  }

  return {
    id,
    ownerUid: (raw.ownerUid as string) ?? legacyOwner ?? '',
    calendarId: raw.calendarId == null ? undefined : String(raw.calendarId),
    staffName: typeof raw.staffName === 'string' ? raw.staffName.trim() : undefined,
    staffId: raw.staffId == null ? undefined : String(raw.staffId),
    date: (raw.date as string) ?? '',
    time: (raw.time as string) ?? '',
    name: (raw.name as string) ?? '',
    phone: (raw.phone as string) ?? '',
    service: (raw.service as string) ?? '',
    status: (raw.status as Reservation['status']) ?? 'pending',
    source: (raw.source as string) ?? 'app',
    callerNumber: raw.callerNumber as string | undefined,
    createdAt: raw.createdAt,
  };
}

function sortReservations(items: Reservation[]): Reservation[] {
  return [...items].sort((a, b) => {
    if (a.date !== b.date) return b.date.localeCompare(a.date);
    return b.time.localeCompare(a.time);
  });
}

/**
 * Live subscription: query reservations where ownerUid == uid.
 * Sorted client-side to avoid composite indexes.
 */
export function subscribeReservations(
  ownerUid: string,
  cb: (reservations: Reservation[]) => void,
  onError?: (err: Error) => void,
): () => void {
  const q = query(collection(db, RESERVATIONS), where('ownerUid', '==', ownerUid));
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs.map((d) =>
        reservationFromDoc(d.id, d.data() as Record<string, unknown>),
      );
      cb(sortReservations(items));
    },
    (err) => onError?.(err),
  );
}

export async function createReservation(
  data: Omit<Reservation, 'id' | 'createdAt'>,
): Promise<string> {
  const ref = await addDoc(collection(db, RESERVATIONS), {
    ...data,
    createdAt: serverTimestamp(),
  });
  return ref.id;
}

export async function setReservationStatus(
  id: string,
  status: ReservationStatus,
): Promise<void> {
  await updateDoc(doc(db, RESERVATIONS, id), { status });
}

export async function deleteReservation(id: string): Promise<void> {
  await deleteDoc(doc(db, RESERVATIONS, id));
}
