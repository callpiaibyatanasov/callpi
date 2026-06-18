import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  DEFAULT_AVG_BOOKING_EUR,
  PROTECTION_EXAMPLES,
  bookingsToCoverPlan,
  formatEur,
  protectedRevenuePerMonth,
} from '@/constants/roi';
import { DEFAULT_PLAN, planById } from '@/constants/pricing';
import { colors, radius, spacing, typography } from '@/theme';

interface PricingProtectionProps {
  avgBookingEur?: number;
  planPriceEur?: number;
}

/** Pricing: CallPi as revenue protection, not cost. */
export function PricingProtectionSection({
  avgBookingEur = DEFAULT_AVG_BOOKING_EUR,
  planPriceEur = planById(DEFAULT_PLAN).priceEur,
}: PricingProtectionProps) {
  const cover = bookingsToCoverPlan(avgBookingEur, planPriceEur);

  return (
    <View style={styles.wrap}>
      <View style={styles.head}>
        <Ionicons name="shield-checkmark" size={22} color={colors.success} />
        <Text style={styles.title}>CallPi защитава приход — не го харчи</Text>
      </View>
      <Text style={styles.sub}>
        При средно {formatEur(avgBookingEur)} на резервация, Pro ({formatEur(planPriceEur)}/мес.) се изплаща от {cover} спасени клиента.
        Една–две резервации на месец са достатъчни.
      </Text>
      <View style={styles.grid}>
        {PROTECTION_EXAMPLES.map((ex) => {
          const protectedEur = protectedRevenuePerMonth(ex.savedBookings, avgBookingEur);
          return (
            <View key={ex.savedBookings} style={styles.box}>
              <Text style={styles.boxValue}>{formatEur(protectedEur)}</Text>
              <Text style={styles.boxLabel}>защитен приход / мес.</Text>
              <Text style={styles.boxSub}>{ex.label} × {formatEur(avgBookingEur)}</Text>
            </View>
          );
        })}
      </View>
      <Text style={styles.footer}>
        Сравнявай CallPi с {formatEur(protectedRevenuePerMonth(5, avgBookingEur))}/мес. загуба — не с друг софтуер.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: spacing.md,
    padding: spacing.xl,
    backgroundColor: colors.successSoft,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: 'rgba(5,150,105,0.2)',
    marginBottom: spacing.lg,
  },
  head: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  title: { ...typography.h3, fontSize: 16, flex: 1 },
  sub: { ...typography.bodyMuted, fontSize: 14, lineHeight: 22 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  box: {
    flex: 1,
    minWidth: 100,
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    padding: spacing.md,
    alignItems: 'center',
    gap: 2,
  },
  boxValue: { fontSize: 22, fontWeight: '800', color: colors.success },
  boxLabel: { ...typography.caption, fontWeight: '600', textAlign: 'center' },
  boxSub: { ...typography.caption, fontSize: 10, color: colors.textMuted },
  footer: { ...typography.caption, fontWeight: '700', color: colors.ink, lineHeight: 18 },
});
