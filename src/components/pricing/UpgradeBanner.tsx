import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Button } from '../Button';
import { Card } from '../Card';
import { planById } from '@/constants/pricing';
import { usePlan } from '@/context/PlanContext';
import { colors, radius, spacing, typography } from '@/theme';

export function UpgradeBanner() {
  const router = useRouter();
  const { atLimit, nearLimit, nextTier, usageCalls, plan, usagePercent } = usePlan();

  if (!atLimit && !nearLimit) return null;
  if (!nextTier) return null;

  const next = planById(nextTier);

  return (
    <Card glass style={styles.banner} accent={atLimit}>
      <View style={styles.iconWrap}>
        <Ionicons name={atLimit ? 'rocket' : 'trending-up'} size={22} color={colors.primary} />
      </View>
      <View style={styles.body}>
        <Text style={styles.title}>
          {atLimit ? 'Капацитетът е достигнат' : 'Приближаваш лимита'}
        </Text>
        <Text style={styles.text}>
          {atLimit
            ? 'Бизнесът ти расте. Надгради към следващия план — повече капацитет, повече приход.'
            : `${usageCalls} от ${plan.fairUsageCalls} обаждания · ${usagePercent}% използвани.`}
        </Text>
        <View style={styles.meterTrack}>
          <View style={[styles.meterFill, { width: `${Math.min(100, usagePercent)}%` as `${number}%` }]} />
        </View>
        <Button
          title={`Надгради към ${next.name} — €${next.priceEur}/мес.`}
          size="md"
          onPress={() => router.push('/(app)/pricing' as never)}
          style={styles.cta}
        />
      </View>
    </Card>
  );
}

export function UsageMeter({ compact }: { compact?: boolean }) {
  const { plan, usageCalls, usagePercent, atLimit } = usePlan();
  if (plan.fairUsageCalls >= 99999) return null;
  if (usageCalls === 0) return null;

  return (
    <View style={[styles.meterWrap, compact && styles.meterWrapCompact]}>
      <View style={styles.meterHeader}>
        <Text style={styles.meterLabel}>Обаждания този месец</Text>
        <Text style={[styles.meterValue, atLimit && { color: colors.warning }]}>
          {usageCalls} / {plan.fairUsageCalls}
        </Text>
      </View>
      <View style={styles.meterTrack}>
        <View style={[styles.meterFill, { width: `${Math.min(100, usagePercent)}%` as `${number}%` }]} />
      </View>
      <Text style={styles.meterHint}>{plan.fairUsageLabel}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: { flexDirection: 'row', gap: spacing.md, padding: spacing.lg },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: { flex: 1, gap: spacing.sm },
  title: { ...typography.h3, fontSize: 16 },
  text: { ...typography.bodyMuted, fontSize: 14, lineHeight: 20 },
  cta: { alignSelf: 'flex-start' },
  meterWrap: { gap: spacing.xs },
  meterWrapCompact: { marginBottom: spacing.sm },
  meterHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  meterLabel: { ...typography.caption, fontWeight: '600' },
  meterValue: { ...typography.caption, fontWeight: '800', color: colors.text },
  meterTrack: {
    height: 6,
    borderRadius: radius.pill,
    backgroundColor: colors.border,
    overflow: 'hidden',
  },
  meterFill: {
    height: '100%',
    borderRadius: radius.pill,
    backgroundColor: colors.primary,
  },
  meterHint: { ...typography.caption, fontSize: 10, color: colors.textMuted },
});
