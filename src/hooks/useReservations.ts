import { useEffect, useState } from 'react';
import { Reservation } from '@/types';
import { subscribeReservations } from '@/services/reservations';

interface State {
  reservations: Reservation[];
  loading: boolean;
  error: string | null;
}

/** Live reservations for the signed-in owner (ownerUid == auth uid). */
export function useReservations(ownerUid: string | undefined): State {
  const [state, setState] = useState<State>({
    reservations: [],
    loading: true,
    error: null,
  });

  useEffect(() => {
    if (!ownerUid) {
      setState({ reservations: [], loading: false, error: null });
      return;
    }
    setState((s) => ({ ...s, loading: true, error: null }));
    const unsub = subscribeReservations(
      ownerUid,
      (items) => setState({ reservations: items, loading: false, error: null }),
      () => {
        setState({
          reservations: [],
          loading: false,
          error: 'Грешка при зареждане на резервациите.',
        });
      },
    );
    return unsub;
  }, [ownerUid]);

  return state;
}
