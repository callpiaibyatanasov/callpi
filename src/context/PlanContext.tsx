import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { DEFAULT_PLAN, PlanTier, nextPlanTier, planById } from '@/constants/pricing';
import { useAuth } from '@/context/AuthContext';
import { useReservations } from '@/hooks/useReservations';

interface PlanContextValue {
  tier: PlanTier;
  plan: ReturnType<typeof planById>;
  setTier: (tier: PlanTier) => Promise<void>;
  usageCalls: number;
  usagePercent: number;
  atLimit: boolean;
  nearLimit: boolean;
  nextTier: PlanTier | null;
  loading: boolean;
}

const PlanContext = createContext<PlanContextValue | undefined>(undefined);

function storageKey(uid: string) {
  return `callpi_plan_${uid}`;
}

function isAiCall(source?: string) {
  return !!source && (source.includes('voice') || source.includes('ai'));
}

function callsThisMonth(reservations: { source?: string; createdAt?: unknown; date?: string }[]) {
  const now = new Date();
  const month = now.getMonth();
  const year = now.getFullYear();
  return reservations.filter((r) => {
    if (!isAiCall(r.source)) return false;
    if (r.createdAt) {
      const d = new Date(String(r.createdAt));
      return d.getMonth() === month && d.getFullYear() === year;
    }
    if (r.date) {
      const d = new Date(r.date);
      return d.getMonth() === month && d.getFullYear() === year;
    }
    return false;
  }).length;
}

export function PlanProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const { reservations } = useReservations(user?.uid);
  const [tier, setTierState] = useState<PlanTier>(DEFAULT_PLAN);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setTierState(DEFAULT_PLAN);
      setLoading(false);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const stored = await AsyncStorage.getItem(storageKey(user.uid));
        if (!cancelled && stored && ['solo', 'pro', 'business'].includes(stored)) {
          setTierState(stored as PlanTier);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [user]);

  const setTier = useCallback(
    async (next: PlanTier) => {
      setTierState(next);
      if (user) await AsyncStorage.setItem(storageKey(user.uid), next);
    },
    [user],
  );

  const plan = useMemo(() => planById(tier), [tier]);
  const usageCalls = useMemo(() => callsThisMonth(reservations), [reservations]);
  const usagePercent = useMemo(() => {
    if (plan.fairUsageCalls >= 99999) return 0;
    return Math.min(100, Math.round((usageCalls / plan.fairUsageCalls) * 100));
  }, [usageCalls, plan.fairUsageCalls]);
  const atLimit = plan.fairUsageCalls < 99999 && usageCalls >= plan.fairUsageCalls;
  const nearLimit = plan.fairUsageCalls < 99999 && usageCalls >= plan.fairUsageCalls * 0.85;
  const nextTier = nextPlanTier(tier);

  const value = useMemo(
    () => ({
      tier,
      plan,
      setTier,
      usageCalls,
      usagePercent,
      atLimit,
      nearLimit,
      nextTier,
      loading,
    }),
    [tier, plan, setTier, usageCalls, usagePercent, atLimit, nearLimit, nextTier, loading],
  );

  return <PlanContext.Provider value={value}>{children}</PlanContext.Provider>;
}

export function usePlan() {
  const ctx = useContext(PlanContext);
  if (!ctx) throw new Error('usePlan must be used within PlanProvider');
  return ctx;
}

export function usePlanOptional() {
  return useContext(PlanContext);
}
