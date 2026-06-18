import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Card } from './Card';
import { AnimatedNumber } from './premium';
import { usePlan } from '@/context/PlanContext';
import {
  DEFAULT_AVG_BOOKING_EUR,
  bgnToEur,
  callpiRoiMultiple,
  formatEur,
  protectedRevenuePerMonth,
  scenarioAtConversion,
} from '@/constants/roi';
import { colors, radius, spacing, typography } from '@/theme';

interface DashboardRoiMetricsProps {
  /** AI bookings this month */
  aiBookings: number;
  /** Revenue from AI in BGN from business prices */
  aiRevenueBgn: number;
  /** Use when no data yet */
  avgBookingEur?: number;
}

export function DashboardRoiMetrics({
  aiBookings,
  aiRevenueBgn,
  avgBookingEur = DEFAULT_AVG_BOOKING_EUR,
}: DashboardRoiMetricsProps) {
  const { plan } = usePlan();

  const revenueProtectedEur = useMemo(() => {
    if (aiRevenueBgn > 0) return bgnToEur(aiRevenueBgn);
    if (aiBookings > 0) return aiBookings * avgBookingEur;
    return 0;
  }, [aiRevenueBgn, aiBookings, avgBookingEur]);

  const potentialLoss = useMemo(() => scenarioAtConversion(5, avgBookingEur, 1).month, [avgBookingEur]);

  const estimatedMonthlyValue = aiBookings > 0
    ? revenueProtectedEur
    : potentialLoss;

  const roiMonth = callpiRoiMultiple(revenueProtectedEur, plan.priceEur);

  return (
    <Card glass style={styles.wrap} hoverable={false}>
      <View style={styles.head}>
        <Ionicons name="calculator" size={18} color={colors.primary} />
        <Text style={styles.headTitle}>Защита на прихода (EUR)</Text>
      </View>
      <View style={styles.grid}>
        <Metric
          icon="shield-checkmark"
          label="Защитен приход"
          value={revenueProtectedEur}
          suffix=" €"
          hint={aiBookings > 0 ? `${aiBookings} AI резервации` : 'Активирай за да започне'}
          accent={revenueProtectedEur > 0}
        />
        <Metric
          icon="people"
          label="Спасени клиенти"
          value={aiBookings}
          hint="пропуснати обаждания поети"
        />
        <Metric
          icon="trending-up"
          label="Стойност / месец"
          value={Math.round(estimatedMonthlyValue)}
          suffix=" €"
          hint={aiBookings > 0 ? 'реален AI приход' : `риск при 5/седм. × ${formatEur(avgBookingEur)}`}
        />
        <Metric
          icon="analytics"
          label="ROI този месец"
          value={roiMonth >= 1 ? roiMonth : 0}
          suffix={roiMonth >= 1 ? '×' : ''}
          displayText={roiMonth >= 1 ? undefined : `${formatEur(plan.priceEur)} план`}
          hint={roiMonth >= 1 ? `vs. ${formatEur(plan.priceEur)} абонамент` : `${Math.ceil(plan.priceEur / avgBookingEur)} рез. покриват Pro`}
          accent={roiMonth >= 1}
        />
      </View>
    </Card>
  );
}

function Metric({
  icon,
  label,
  value,
  suffix = '',
  displayText,
  hint,
  accent,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: number;
  suffix?: string;
  displayText?: string;
  hint?: string;
  accent?: boolean;
}) {
  return (
    <View style={styles.metric}>
      <Ionicons name={icon} size={16} color={accent ? colors.success : colors.primary} />
      {displayText ? (
        <Text style={styles.metricValueText}>{displayText}</Text>
      ) : (
        <AnimatedNumber
          value={value}
          suffix={suffix}
          decimals={suffix === '×' ? 1 : 0}
          style={[styles.metricValue, accent && styles.metricAccent]}
        />
      )}
      <Text style={styles.metricLabel}>{label}</Text>
      {hint ? <Text style={styles.metricHint}>{hint}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.md },
  head: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  headTitle: { ...typography.h3, fontSize: 15 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  metric: {
    width: '47%',
    flexGrow: 1,
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.lg,
    padding: spacing.md,
    gap: 4,
    minWidth: 140,
  },
  metricValue: { fontSize: 22, fontWeight: '800', color: colors.ink },
  metricValueText: { fontSize: 18, fontWeight: '800', color: colors.ink },
  metricAccent: { color: colors.success },
  metricLabel: { ...typography.caption, fontWeight: '700' },
  metricHint: { ...typography.caption, fontSize: 10, color: colors.textMuted, lineHeight: 14 },
});
