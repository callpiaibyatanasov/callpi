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
  scenarioAtConversion,
} from '@/constants/roi';
import { colors, radius, spacing, typography } from '@/theme';

interface ValueReportProps {
  revenueTodayBgn: number;
  callsToday: number;
  aiBookingsTotal: number;
  aiRevenueTotalBgn: number;
}

/** Answers: "Was €79 worth it?" — protection math in EUR. */
export function ValueReport({
  revenueTodayBgn,
  callsToday,
  aiBookingsTotal,
  aiRevenueTotalBgn,
}: ValueReportProps) {
  const { plan } = usePlan();

  const protectedEur = useMemo(() => {
    if (aiRevenueTotalBgn > 0) return bgnToEur(aiRevenueTotalBgn);
    if (aiBookingsTotal > 0) return aiBookingsTotal * DEFAULT_AVG_BOOKING_EUR;
    return 0;
  }, [aiRevenueTotalBgn, aiBookingsTotal]);

  const roi = useMemo(() => {
    if (protectedEur <= 0) return null;
    return callpiRoiMultiple(protectedEur, plan.priceEur);
  }, [protectedEur, plan.priceEur]);

  const atRisk = scenarioAtConversion(5, DEFAULT_AVG_BOOKING_EUR, 1).month;

  const headline = roi && roi >= 1
    ? `CallPi защити ${formatEur(protectedEur)}/мес. · ${roi.toFixed(1)}× абонамента`
    : aiBookingsTotal > 0
      ? `${aiBookingsTotal} клиента записани · ${formatEur(protectedEur)} защитен приход`
      : callsToday > 0
        ? `${callsToday} обаждания поети днес`
        : `До ${formatEur(atRisk)}/мес. на риск без CallPi`;

  const todayEur = revenueTodayBgn > 0 ? bgnToEur(revenueTodayBgn) : 0;

  return (
    <Card glass style={styles.wrap} hoverable={false}>
      <View style={styles.head}>
        <View style={styles.icon}>
          <Ionicons name="shield-checkmark" size={18} color={colors.success} />
        </View>
        <View style={styles.headText}>
          <Text style={styles.kicker}>ЗАЩИТА НА ПРИХОДА · EUR</Text>
          <Text style={styles.headline}>{headline}</Text>
        </View>
      </View>
      <View style={styles.row}>
        <Stat label="Защитено" value={Math.round(protectedEur)} suffix=" €" accent />
        <Stat label="AI резервации" value={aiBookingsTotal} />
        <Stat label="Абонамент" value={plan.priceEur} suffix=" €" invert />
      </View>
      {todayEur > 0 ? (
        <Text style={styles.today}>+{formatEur(todayEur)} днес</Text>
      ) : protectedEur === 0 ? (
        <Text style={styles.hint}>
          5 пропуснати клиента/седм. × {formatEur(DEFAULT_AVG_BOOKING_EUR)} ≈ {formatEur(atRisk)}/мес. загуба
        </Text>
      ) : null}
    </Card>
  );
}

function Stat({
  label,
  value,
  suffix = '',
  invert,
  accent,
}: {
  label: string;
  value: number;
  suffix?: string;
  invert?: boolean;
  accent?: boolean;
}) {
  return (
    <View style={styles.stat}>
      <AnimatedNumber
        value={value}
        suffix={suffix}
        style={[styles.statValue, invert && styles.statMuted, accent && styles.statAccent]}
      />
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.lg },
  head: { flexDirection: 'row', gap: spacing.md, alignItems: 'flex-start' },
  icon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: colors.successSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headText: { flex: 1, gap: 4 },
  kicker: { ...typography.overline, fontSize: 10 },
  headline: { ...typography.h3, fontSize: 17, lineHeight: 24 },
  row: { flexDirection: 'row', gap: spacing.sm },
  stat: { flex: 1, backgroundColor: colors.surfaceMuted, borderRadius: radius.lg, padding: spacing.md, gap: 2 },
  statValue: { fontSize: 20, fontWeight: '800', color: colors.ink, letterSpacing: -0.5 },
  statMuted: { color: colors.textMuted, fontSize: 18 },
  statAccent: { color: colors.success },
  statLabel: { ...typography.caption, fontWeight: '600' },
  today: { ...typography.caption, color: colors.success, fontWeight: '700', textAlign: 'center' },
  hint: { ...typography.caption, color: colors.textMuted, textAlign: 'center', lineHeight: 18 },
});
