import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';

export const TRIAL_DAYS = 14;

function trialKey(uid: string) {
  return `callpi_trial_start_${uid}`;
}

export function useTrial() {
  const { user } = useAuth();
  const [startMs, setStartMs] = useState<number | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!user) {
      setStartMs(null);
      setReady(true);
      return;
    }
    let cancelled = false;
    (async () => {
      const key = trialKey(user.uid);
      const stored = await AsyncStorage.getItem(key);
      if (cancelled) return;
      if (stored) {
        setStartMs(parseInt(stored, 10));
      } else {
        const now = Date.now();
        await AsyncStorage.setItem(key, String(now));
        setStartMs(now);
      }
      setReady(true);
    })();
    return () => {
      cancelled = true;
    };
  }, [user]);

  const daysUsed = startMs
    ? Math.floor((Date.now() - startMs) / 86_400_000)
    : 0;
  const daysLeft = Math.max(0, TRIAL_DAYS - daysUsed);
  const expired = ready && !!user && daysLeft === 0;
  const urgent = daysLeft > 0 && daysLeft <= 5;

  return { ready, daysLeft, daysUsed, expired, urgent, trialDays: TRIAL_DAYS };
}
