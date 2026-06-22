import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { AppShell, Badge, Button, Card, AiOrbEmptyState, LivePulse, MetricTile, SkeletonDashboard, Stagger, ValueReport, ActivationBanner, SetupProgress, FirstCallCelebration, MonthlyWins, TrialBanner, CustomerSuccessReport, DashboardRoiMetrics } from '@/components';
import { UpgradeBanner, UsageMeter } from '@/components/pricing/UpgradeBanner';
import { useResponsive } from '@/hooks/useResponsive';
import { useActivationState } from '@/hooks/useActivationState';
import { usePlan } from '@/context/PlanContext';
import { colors, radius, shadow, spacing, typography } from '@/theme';
import { useAuth } from '@/context/AuthContext';
import { useReservations } from '@/hooks/useReservations';
import { setReservationStatus, deleteReservation } from '@/services/reservations';
import { Reservation, ReservationStatus } from '@/types';
import { RESERVATION_STATUS_LABELS } from '@/constants';
import { formatDateBg, groupByDate, isFutureOrToday, todayIso } from '@/utils/format';

type Filter = 'upcoming' | 'all' | 'pending';

function isAiSource(source?: string) {
  return !!source && (source.includes('voice') || source.includes('ai'));
}

function priceForService(serviceName: string, business: { services?: { name: string; price?: number }[]; prices?: Record<string, number> } | null) {
  if (!business) return 0;
  const svc = business.services?.find((s) => s.name === serviceName);
  if (svc?.price) return svc.price;
  return business.prices?.[serviceName] ?? 0;
}

const statusTone: Record<ReservationStatus, 'warning' | 'success' | 'danger' | 'neutral'> = {
  pending: 'warning',
  confirmed: 'success',
  cancelled: 'danger',
  completed: 'neutral',
};

export default function ReservationsScreen() {
  const router = useRouter();
  const { user, business } = useAuth();
  const ownerUid = user?.uid;
  const { reservations, loading, error } = useReservations(ownerUid);
  const { plan } = usePlan();
  const { forwardingCopied, firstCallCelebrated, markFirstCallCelebrated, markForwardingCopied, ready: activationReady } = useActivationState();
  const [filter, setFilter] = useState<Filter>('upcoming');
  const { isCompact, isPhone } = useResponsive();

  const today = todayIso();
  const todayReservations = useMemo(
    () => reservations.filter((r) => r.date === today && r.status !== 'cancelled'),
    [reservations, today],
  );
  const revenueToday = useMemo(
    () => todayReservations.reduce((sum, r) => sum + priceForService(r.service, business), 0),
    [todayReservations, business],
  );
  const callsToday = useMemo(
    () =>
      reservations.filter(
        (r) => r.date === today && (r.source?.includes('voice') || r.source?.includes('ai')),
      ).length,
    [reservations, today],
  );
  const savedClients = useMemo(
    () => reservations.filter((r) => isAiSource(r.source)).length,
    [reservations],
  );

  const monthStart = useMemo(() => {
    const d = new Date();
    d.setDate(1);
    d.setHours(0, 0, 0, 0);
    return d;
  }, []);

  const aiThisMonth = useMemo(
    () =>
      reservations.filter((r) => {
        if (!isAiSource(r.source)) return false;
        const created = r.createdAt ? new Date(String(r.createdAt)) : new Date(`${r.date}T12:00:00`);
        return created >= monthStart && r.status !== 'cancelled';
      }),
    [reservations, monthStart],
  );

  const aiRevenueMonth = useMemo(
    () => aiThisMonth.reduce((sum, r) => sum + priceForService(r.service, business), 0),
    [aiThisMonth, business],
  );

  const filtered = useMemo(() => {
    let list = reservations;
    if (filter === 'upcoming') {
      list = list.filter((r) => isFutureOrToday(r.date) && r.status !== 'cancelled');
    } else if (filter === 'pending') {
      list = list.filter((r) => r.status === 'pending');
    }
    return list;
  }, [reservations, filter]);

  const groups = useMemo(() => {
    const sorted =
      filter === 'upcoming'
        ? [...filtered].sort((a, b) =>
            a.date === b.date ? a.time.localeCompare(b.time) : a.date.localeCompare(b.date),
          )
        : filtered;
    return groupByDate(sorted);
  }, [filtered, filter]);

  const firstAiReservation = useMemo(
    () => reservations.find((r) => isAiSource(r.source)),
    [reservations],
  );

  const showFirstCallCelebration =
    activationReady && !firstCallCelebrated && savedClients > 0 && firstAiReservation;

  useEffect(() => {
    if (savedClients > 0) void markForwardingCopied();
  }, [savedClients, markForwardingCopied]);

  const isLive = savedClients > 0;
  const pendingCount = reservations.filter((r) => r.status === 'pending').length;

  const activity = useMemo(
    () =>
      [...reservations]
        .sort((a, b) => `${b.date}${b.time}`.localeCompare(`${a.date}${a.time}`))
        .slice(0, 5),
    [reservations],
  );

  const onAction = (r: Reservation, action: ReservationStatus | 'delete') => {
    if (action === 'delete') {
      confirm('Изтриване на резервацията?', () => deleteReservation(r.id));
    } else {
      void setReservationStatus(r.id, action);
    }
  };

  const header = (
    <>
      <View style={styles.header}>
        <View style={styles.headerText}>
          <Text style={styles.overline}>ТВОЯТ БИЗНЕС</Text>
          <Text style={[styles.greeting, isPhone && styles.greetingPhone]}>
            {business?.businessName || 'Табло'}
          </Text>
          <Text style={styles.sub} numberOfLines={2}>
            {savedClients > 0
              ? `CallPi записа ${savedClients} клиента · €${plan.priceEur}/мес. се изплаща сам`
              : 'Активирай пренасочването — CallPi започва да работи веднага'}
          </Text>
        </View>
        <View style={[styles.statusPill, isLive ? styles.on : styles.off]}>
          {isLive ? <LivePulse size={6} /> : (
            <View style={[styles.dot, { backgroundColor: colors.textMuted }]} />
          )}
          <Text style={[styles.statusText, { color: isLive ? colors.success : colors.textMuted }]}>
            {isLive ? 'Работи · AI записва' : forwardingCopied ? 'Чака обаждане' : 'Неактивен'}
          </Text>
        </View>
      </View>

      <Stagger step={50}>
        <TrialBanner />
        {showFirstCallCelebration && firstAiReservation ? (
          <FirstCallCelebration
            clientName={firstAiReservation.name || 'Клиент'}
            service={firstAiReservation.service}
            revenue={priceForService(firstAiReservation.service, business)}
            onDismiss={() => void markFirstCallCelebrated()}
          />
        ) : null}
        <SetupProgress
          accountReady={!!business?.onboardingComplete}
          forwardingCopied={forwardingCopied}
          firstCallDone={savedClients > 0}
        />
        {savedClients === 0 && forwardingCopied ? (
          <ActivationBanner notReceivingCalls />
        ) : null}
        <DashboardRoiMetrics aiBookings={aiThisMonth.length} aiRevenueBgn={aiRevenueMonth} />
        <ValueReport
          revenueTodayBgn={revenueToday}
          callsToday={callsToday}
          aiBookingsTotal={aiThisMonth.length}
          aiRevenueTotalBgn={aiRevenueMonth}
        />
        <MonthlyWins aiBookings={aiThisMonth.length} aiRevenue={aiRevenueMonth} />
        <CustomerSuccessReport
          businessName={business?.businessName}
          aiBookings={aiThisMonth.length}
          aiRevenue={aiRevenueMonth}
        />
        <UpgradeBanner />
        <UsageMeter compact />
        <View style={styles.metricsRow}>
          <MetricTile label="Резервации днес" value={todayReservations.length} numericValue={todayReservations.length} icon="calendar-outline" compact={isPhone} />
          <MetricTile label="Приход днес" value={`${revenueToday} лв`} numericValue={revenueToday} suffix=" лв" icon="cash-outline" tone="success" compact={isPhone} />
        </View>
        <View style={styles.metricsRow}>
          <MetricTile label="Обаждания поети" value={callsToday || '—'} numericValue={callsToday || undefined} animate={callsToday > 0} icon="call-outline" compact={isPhone} hint={callsToday ? undefined : 'AI чака първо обаждане'} />
          <MetricTile label="Клиенти запазени" value={savedClients || '—'} numericValue={savedClients || undefined} animate={savedClients > 0} icon="people-outline" tone="warning" compact={isPhone} />
        </View>
      </Stagger>

      {reservations.length > 0 ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filters}>
          <FilterChip label="Предстоящи" active={filter === 'upcoming'} onPress={() => setFilter('upcoming')} compact={isCompact} />
          <FilterChip label={`Изчакват (${pendingCount})`} active={filter === 'pending'} onPress={() => setFilter('pending')} compact={isCompact} />
          <FilterChip label="Всички" active={filter === 'all'} onPress={() => setFilter('all')} compact={isCompact} />
        </ScrollView>
      ) : null}
    </>
  );

  return (
    <AppShell header={header}>
      {loading ? (
        <SkeletonDashboard />
      ) : error ? (
        <Card style={styles.errorCard}>
          <Ionicons name="warning-outline" size={28} color={colors.warning} />
          <Text style={styles.errorText}>{error}</Text>
        </Card>
      ) : groups.length === 0 ? (
        <AiOrbEmptyState
          onAction={() => router.push('/(app)/assistant' as never)}
          actionLabel="Пренасочи обажданията — 30 сек."
        />
      ) : (
        <>
          {groups.map(([date, items]) => (
            <View key={date} style={styles.dateGroup}>
              <Text style={styles.dateHeader}>{formatDateBg(date)}</Text>
              {items.map((r) => (
                <ReservationCard key={r.id} reservation={r} onAction={onAction} compact={isPhone} />
              ))}
            </View>
          ))}
          {activity.length > 0 ? (
            <Card style={styles.activityCard}>
              <Text style={styles.activityTitle}>Последна активност</Text>
              {activity.map((r) => (
                <View key={r.id} style={styles.activityRow}>
                  <Ionicons name="pulse-outline" size={16} color={colors.primary} />
                  <Text style={styles.activityText} numberOfLines={1}>
                    {r.name} · {r.service} · {r.date} {r.time}
                  </Text>
                </View>
              ))}
            </Card>
          ) : null}
        </>
      )}
    </AppShell>
  );
}

function ReservationCard({
  reservation: r,
  onAction,
  compact,
}: {
  reservation: Reservation;
  onAction: (r: Reservation, action: ReservationStatus | 'delete') => void;
  compact: boolean;
}) {
  const fromAi = r.source?.includes('voice') || r.source?.includes('ai');
  return (
    <Card padded glass style={styles.resCard}>
      <View style={[styles.resTop, compact && styles.resTopStack]}>
        <View style={styles.timeBox}>
          <Text style={styles.time}>{r.time}</Text>
        </View>
        <View style={styles.resBody}>
          <View style={[styles.resTitleRow, compact && styles.resTitleStack]}>
            <Text style={styles.resName} numberOfLines={2}>
              {r.name || 'Клиент'}
            </Text>
            <Badge label={RESERVATION_STATUS_LABELS[r.status] ?? r.status} tone={statusTone[r.status]} />
          </View>
          <Text style={styles.resService} numberOfLines={1}>
            {r.service}
          </Text>
          <View style={styles.resMetaRow}>
            <Ionicons name="call-outline" size={13} color={colors.textMuted} />
            <Text style={styles.resMeta} numberOfLines={1}>
              {r.phone || '—'}
            </Text>
            {fromAi ? (
              <View style={styles.aiTag}>
                <Ionicons name="sparkles" size={11} color={colors.primary} />
                <Text style={styles.aiTagText}>AI</Text>
              </View>
            ) : null}
          </View>
        </View>
      </View>

      {r.status !== 'cancelled' && r.status !== 'completed' ? (
        <View style={[styles.actions, compact && styles.actionsStack]}>
          {r.status === 'pending' ? (
            <ActionBtn icon="checkmark" label="Потвърди" tone="success" onPress={() => onAction(r, 'confirmed')} stretch={compact} />
          ) : null}
          <ActionBtn icon="checkmark-done" label="Завърши" tone="neutral" onPress={() => onAction(r, 'completed')} stretch={compact} />
          <ActionBtn icon="close" label="Откажи" tone="danger" onPress={() => onAction(r, 'cancelled')} stretch={compact} />
        </View>
      ) : (
        <View style={[styles.actions, compact && styles.actionsStack]}>
          <ActionBtn icon="trash-outline" label="Изтрий" tone="danger" onPress={() => onAction(r, 'delete')} stretch={compact} />
        </View>
      )}
    </Card>
  );
}

function ActionBtn({
  icon,
  label,
  tone,
  onPress,
  stretch,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  tone: 'success' | 'danger' | 'neutral';
  onPress: () => void;
  stretch?: boolean;
}) {
  const color =
    tone === 'success' ? colors.success : tone === 'danger' ? colors.danger : colors.textSecondary;
  const bg =
    tone === 'success' ? colors.successSoft : tone === 'danger' ? colors.dangerSoft : colors.surfaceAlt;
  return (
    <TouchableOpacity
      style={[styles.actionBtn, { backgroundColor: bg }, stretch && styles.actionBtnStretch]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <Ionicons name={icon} size={16} color={color} />
      <Text style={[styles.actionLabel, { color }]}>{label}</Text>
    </TouchableOpacity>
  );
}

function FilterChip({
  label,
  active,
  onPress,
  compact,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
  compact?: boolean;
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[styles.chip, compact && styles.chipCompact, active && styles.chipActive]}
      activeOpacity={0.85}
    >
      <Text style={[styles.chipText, active && styles.chipTextActive]}>{label}</Text>
    </TouchableOpacity>
  );
}

function confirm(message: string, onConfirm: () => void) {
  if (Platform.OS === 'web') {
    if (window.confirm(message)) onConfirm();
    return;
  }
  Alert.alert('Потвърждение', message, [
    { text: 'Отказ', style: 'cancel' },
    { text: 'Да', style: 'destructive', onPress: onConfirm },
  ]);
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.lg,
    gap: spacing.md,
  },
  headerText: { flex: 1, minWidth: 0 },
  overline: { ...typography.overline, marginBottom: 2 },
  greeting: { ...typography.h1, fontSize: 28 },
  greetingPhone: { fontSize: 24, lineHeight: 30 },
  sub: { ...typography.bodyMuted, marginTop: 2, fontSize: 14 },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: radius.pill,
    borderWidth: 1,
    flexShrink: 0,
  },
  on: { backgroundColor: colors.successSoft, borderColor: 'rgba(5,150,105,0.2)' },
  off: { backgroundColor: colors.surface, borderColor: colors.border },
  dot: { width: 7, height: 7, borderRadius: 4 },
  statusText: { fontSize: 11, fontWeight: '800' },

  metricsRow: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.sm },
  toolbar: { marginBottom: spacing.sm },
  viewToggle: {
    flexDirection: 'row',
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.md,
    padding: 4,
    borderWidth: 1,
    borderColor: colors.border,
  },
  toggleBtn: { flex: 1, paddingVertical: spacing.sm, borderRadius: radius.sm, alignItems: 'center' },
  toggleBtnActive: { backgroundColor: colors.surface, shadowColor: colors.shadow, shadowOpacity: 0.06, shadowRadius: 4, elevation: 1 },
  toggleText: { ...typography.caption, fontWeight: '700', color: colors.textMuted },
  toggleTextActive: { color: colors.text },

  filters: { flexDirection: 'row', gap: spacing.xs, marginBottom: spacing.lg, paddingVertical: 2 },
  chip: {
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.sm + 2,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipCompact: { paddingHorizontal: spacing.lg, paddingVertical: spacing.sm },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary, ...shadow.soft },
  chipText: { ...typography.label, color: colors.textSecondary },
  chipTextActive: { color: colors.white },

  centerBox: { paddingVertical: spacing.huge, alignItems: 'center' },
  dateGroup: { gap: spacing.sm },
  dateHeader: { ...typography.label, color: colors.primaryDark, marginLeft: 4, marginBottom: spacing.xs },

  resCard: { gap: spacing.lg },
  resTop: { flexDirection: 'row', gap: spacing.lg, alignItems: 'flex-start' },
  resTopStack: { flexDirection: 'column' },
  resBody: { flex: 1, minWidth: 0, gap: 4 },
  timeBox: {
    backgroundColor: colors.primaryLight,
    borderRadius: radius.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 76,
    borderWidth: 1,
    borderColor: colors.primarySoft,
  },
  time: { fontSize: 17, fontWeight: '800', color: colors.primaryDark },
  resTitleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, flexWrap: 'wrap' },
  resTitleStack: { flexDirection: 'column', alignItems: 'flex-start' },
  resName: { ...typography.h3, flex: 1, minWidth: 0 },
  resService: { ...typography.bodyMuted, fontSize: 14 },
  resMetaRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, flexWrap: 'wrap' },
  resMeta: { ...typography.caption, flexShrink: 1 },
  aiTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: colors.accentSoft,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radius.pill,
  },
  aiTagText: { fontSize: 10, fontWeight: '800', color: colors.primaryDark },

  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: spacing.lg,
  },
  actionsStack: { flexDirection: 'column' },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm + 2,
    borderRadius: radius.pill,
  },
  actionBtnStretch: { alignSelf: 'stretch' },
  actionLabel: { fontSize: 13, fontWeight: '700' },

  errorCard: { alignItems: 'center', gap: spacing.md },
  errorText: { ...typography.bodyMuted, textAlign: 'center' },

  empty: { alignItems: 'center', gap: spacing.md, paddingVertical: spacing.xxxl },
  emptyIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.primarySoft,
  },
  emptyTitle: { ...typography.h2, textAlign: 'center' },
  emptyText: { ...typography.bodyMuted, textAlign: 'center', lineHeight: 24, maxWidth: 320 },
  emptyCta: { width: '100%', alignSelf: 'stretch', marginTop: spacing.sm },
  emptyMicro: { ...typography.caption, textAlign: 'center', color: colors.textMuted },

  calendarPlaceholder: { alignItems: 'center', gap: spacing.md, paddingVertical: spacing.xl },
  calendarTitle: { ...typography.h3 },
  calendarSub: { ...typography.bodyMuted, textAlign: 'center', fontSize: 14 },
  calendarDay: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    paddingVertical: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  calendarDayLabel: { ...typography.body, fontWeight: '600' },
  calendarDayCount: { ...typography.caption, color: colors.primary },

  activityCard: { gap: spacing.sm, marginTop: spacing.md },
  activityTitle: { ...typography.label, color: colors.text, marginBottom: spacing.xs },
  activityRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  activityText: { ...typography.caption, flex: 1, color: colors.textSecondary },
});
