import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Button } from '@/components/Button';
import { Input } from '@/components/Input';
import { useResponsive } from '@/hooks/useResponsive';
import {
  DEFAULT_AVG_BOOKING_EUR,
  MISSED_CALL_PRESETS,
  bookingsToCoverPlan,
  callpiRoiMultiple,
  formatEur,
  lostRevenuePerMonth,
  lostRevenuePerWeek,
  lostRevenuePerYear,
  yearlyRegularClientValue,
  type RoiInput,
} from '@/constants/roi';
import { DEFAULT_PLAN, planById } from '@/constants/pricing';
import { colors, radius, shadow, spacing, typography } from '@/theme';

const CONVERSION_PRESETS = [
  { label: '50%', value: 0.5 },
  { label: '70%', value: 0.7 },
  { label: '100%', value: 1 },
];

export function RoiCalculatorSection() {
  const router = useRouter();
  const { isPhone } = useResponsive();
  const plan = planById(DEFAULT_PLAN);

  const [avgBooking, setAvgBooking] = useState(String(DEFAULT_AVG_BOOKING_EUR));
  const [missed, setMissed] = useState<number>(5);
  const [conversion, setConversion] = useState(0.7);

  const input: RoiInput = useMemo(
    () => ({
      avgBookingEur: Math.max(1, parseFloat(avgBooking) || DEFAULT_AVG_BOOKING_EUR),
      missedCallsPerWeek: missed,
      bookingConversion: conversion,
    }),
    [avgBooking, missed, conversion],
  );

  const week = lostRevenuePerWeek(input);
  const month = lostRevenuePerMonth(input);
  const year = lostRevenuePerYear(input);
  const roi = callpiRoiMultiple(month, plan.priceEur);
  const cover = bookingsToCoverPlan(input.avgBookingEur, plan.priceEur);
  const regularYear = yearlyRegularClientValue(input.avgBookingEur, Math.round(input.missedCallsPerWeek * input.bookingConversion));

  return (
    <View style={styles.section} nativeID="roi-calculator">
      <Text style={styles.overline}>Загубен приход</Text>
      <Text style={[styles.title, isPhone && styles.titlePhone]}>
        Колко ти струват пропуснатите обаждания?
      </Text>
      <Text style={styles.sub}>
        Барбер пример: подстригване {formatEur(12)} · брада {formatEur(16)} · комбо {formatEur(20)} → средно {formatEur(DEFAULT_AVG_BOOKING_EUR)}.
        CallPi не е разход — защита срещу изгубен приход.
      </Text>

      <View style={styles.card}>
        <Input
          label="Средна стойност на услуга (EUR)"
          value={avgBooking}
          onChangeText={setAvgBooking}
          keyboardType="decimal-pad"
          hint={`По подразбиране ${formatEur(DEFAULT_AVG_BOOKING_EUR)} за барбер`}
        />

        <Text style={styles.inputLabel}>Пропуснати обаждания / седмица: {missed}</Text>
        <View style={styles.sliderRow}>
          {MISSED_CALL_PRESETS.map((n) => (
            <Pressable key={n} style={[styles.chip, missed === n && styles.chipActive]} onPress={() => setMissed(n)}>
              <Text style={[styles.chipText, missed === n && styles.chipTextActive]}>{n}</Text>
            </Pressable>
          ))}
        </View>

        <Text style={styles.inputLabel}>Колко от тях биха резервирали?</Text>
        <View style={styles.sliderRow}>
          {CONVERSION_PRESETS.map((c) => (
            <Pressable
              key={c.value}
              style={[styles.chip, conversion === c.value && styles.chipActive]}
              onPress={() => setConversion(c.value)}
            >
              <Text style={[styles.chipText, conversion === c.value && styles.chipTextActive]}>{c.label}</Text>
            </Pressable>
          ))}
        </View>

        <View style={styles.results}>
          <ResultRow label="Загуба / седмица" value={formatEur(week)} danger />
          <ResultRow label="Загуба / месец" value={formatEur(month)} danger />
          <ResultRow label="Загуба / година" value={formatEur(year)} danger />
          <View style={styles.divider} />
          <ResultRow
            label={`CallPi Pro (${formatEur(plan.priceEur)}/мес.)`}
            value={roi >= 1 ? `${roi.toFixed(1)}× защита` : `${cover} резервации покриват плана`}
            highlight
          />
          <Text style={styles.regularHint}>
            Редовен клиент: {formatEur(input.avgBookingEur)} × {12} посещения = {formatEur(yearlyRegularClientValue(input.avgBookingEur, 1))}/год.
            При {Math.round(input.missedCallsPerWeek * input.bookingConversion)} клиента/седм. → {formatEur(regularYear)}/год. риск.
          </Text>
        </View>

        <Button title="Защити прихода — започни безплатно" onPress={() => router.push('/(auth)/register')} />
        <Text style={styles.micro}>
          {cover} спасени резервации на {formatEur(input.avgBookingEur)} покриват Pro. Една–две са достатъчни.
        </Text>
      </View>
    </View>
  );
}

function ResultRow({
  label,
  value,
  danger,
  highlight,
}: {
  label: string;
  value: string;
  danger?: boolean;
  highlight?: boolean;
}) {
  return (
    <View style={styles.resultRow}>
      <Text style={styles.resultLabel}>{label}</Text>
      <Text style={[styles.resultValue, danger && styles.danger, highlight && styles.highlight]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    paddingVertical: spacing.huge,
    gap: spacing.lg,
    backgroundColor: colors.backgroundAlt,
    borderRadius: radius.xxl,
    paddingHorizontal: spacing.xl,
  },
  overline: { ...typography.overline, textAlign: 'center' },
  title: { ...typography.h1, textAlign: 'center' },
  titlePhone: { fontSize: 24, lineHeight: 30 },
  sub: { ...typography.bodyMuted, textAlign: 'center', maxWidth: 560, alignSelf: 'center', lineHeight: 24 },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: spacing.xl,
    gap: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadow.soft,
  },
  inputLabel: { ...typography.label, color: colors.text },
  sliderRow: { flexDirection: 'row', gap: spacing.sm },
  chip: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipActive: { backgroundColor: colors.primaryLight, borderColor: colors.primary },
  chipText: { ...typography.label, color: colors.textSecondary },
  chipTextActive: { color: colors.primaryDark, fontWeight: '800' },
  results: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.lg,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  resultRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: spacing.md },
  resultLabel: { ...typography.body, fontSize: 14, color: colors.textSecondary, flex: 1 },
  resultValue: { ...typography.h3, fontSize: 18 },
  danger: { color: colors.danger },
  highlight: { color: colors.success },
  divider: { height: 1, backgroundColor: colors.border, marginVertical: spacing.xs },
  regularHint: { ...typography.caption, lineHeight: 18, color: colors.textMuted, marginTop: spacing.xs },
  micro: { ...typography.caption, textAlign: 'center', color: colors.textMuted, lineHeight: 18 },
});
