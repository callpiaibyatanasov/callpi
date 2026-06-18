import React from 'react';
import { Platform, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Button } from '../Button';
import { HoverLift } from '../premium';
import { DEFAULT_AVG_BOOKING_EUR, bookingsToCoverPlan, formatEur, protectedRevenuePerMonth } from '@/constants/roi';
import { colors, gradients, radius, shadow, spacing, typography } from '@/theme';

interface PricingCardProps {
  plan: PlanDefinition;
  selected?: boolean;
  onSelect?: (tier: PlanTier) => void;
  ctaLabel?: string;
  compact?: boolean;
}

export function PricingCard({ plan, selected, onSelect, ctaLabel, compact }: PricingCardProps) {
  const router = useRouter();
  const isPro = plan.popular;

  const handlePress = () => {
    if (onSelect) {
      onSelect(plan.id);
      return;
    }
    router.push('/(auth)/register' as never);
  };

  const card = (
    <View
      style={[
        styles.card,
        compact && styles.cardCompact,
        isPro && styles.cardPro,
        selected && styles.cardSelected,
      ]}
    >
      {isPro ? (
        <LinearGradient
          colors={['#6366F1', '#2563EB', '#0EA5E9']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.proGlowBorder}
        />
      ) : null}

      {isPro ? (
        <View style={styles.popularBadge}>
          <Ionicons name="star" size={12} color={colors.white} />
          <Text style={styles.popularText}>Препоръчан</Text>
        </View>
      ) : null}

      <Text style={styles.planName}>{plan.name}</Text>
      <Text style={styles.tagline}>{plan.tagline}</Text>

      <View style={styles.priceRow}>
        <Text style={[styles.price, isPro && styles.pricePro]}>€{plan.priceEur}</Text>
        <Text style={styles.perMonth}>/мес.</Text>
      </View>
      <Text style={styles.priceBgn}>≈ {plan.priceBgn} лв/мес.</Text>
      {isPro ? (
        <Text style={styles.savings}>
          5 клиента/мес. × {formatEur(DEFAULT_AVG_BOOKING_EUR)} = {formatEur(protectedRevenuePerMonth(5, DEFAULT_AVG_BOOKING_EUR))} защита
        </Text>
      ) : (
        <Text style={styles.savings}>
          {bookingsToCoverPlan(DEFAULT_AVG_BOOKING_EUR, plan.priceEur)} рез. × {formatEur(DEFAULT_AVG_BOOKING_EUR)} покриват {plan.name}
        </Text>
      )}
      <Text style={[styles.roiLine, isPro && styles.roiLinePro]}>{plan.roiLine}</Text>

      <View style={styles.valueBlock}>
        {plan.valueProps.map((v) => (
          <View key={v} style={styles.valueRow}>
            <Ionicons name="trending-up" size={14} color={isPro ? colors.primary : colors.success} />
            <Text style={styles.valueText}>{v}</Text>
          </View>
        ))}
      </View>

      <View style={styles.features}>
        {plan.features.map((f) => (
          <View key={f} style={styles.featureRow}>
            <Ionicons name="checkmark-circle" size={16} color={isPro ? colors.primary : colors.textMuted} />
            <Text style={styles.featureText}>{f}</Text>
          </View>
        ))}
      </View>

      <Text style={styles.fairUsage}>Справедлив лимит: {plan.fairUsageLabel}</Text>

      <Button
        title={ctaLabel ?? (isPro ? 'Започни с Pro' : `Избери ${plan.name}`)}
        variant={isPro ? 'primary' : 'secondary'}
        size={compact ? 'md' : 'lg'}
        onPress={handlePress}
        style={styles.cta}
      />
    </View>
  );

  return (
    <HoverLift style={[styles.lift, isPro && styles.liftPro] as ViewStyle}>
      {card}
    </HoverLift>
  );
}

const styles = StyleSheet.create({
  lift: { flex: 1, minWidth: 280 },
  liftPro: { zIndex: 2 },
  card: {
    flex: 1,
    backgroundColor: colors.glass,
    borderRadius: radius.xxl,
    padding: spacing.xl,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    gap: spacing.md,
    overflow: 'hidden',
    ...shadow.soft,
    ...(Platform.OS === 'web' ? ({ backdropFilter: 'blur(20px)' } as object) : {}),
  },
  cardCompact: { padding: spacing.lg, minWidth: 260 },
  cardPro: {
    borderColor: 'rgba(99,102,241,0.35)',
    ...shadow.glow,
    transform: [{ scale: Platform.OS === 'web' ? 1.03 : 1 }],
  },
  cardSelected: { borderColor: colors.primary, borderWidth: 2 },
  proGlowBorder: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 3,
  },
  popularBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 4,
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
  },
  popularText: { ...typography.overline, fontSize: 10, color: colors.white },
  planName: { ...typography.h2, fontSize: 22 },
  tagline: { ...typography.bodyMuted, fontSize: 14, marginTop: -spacing.xs },
  priceRow: { flexDirection: 'row', alignItems: 'baseline', gap: 4, marginTop: spacing.sm },
  price: { fontSize: 40, fontWeight: '800', color: colors.text, letterSpacing: -1.2 },
  pricePro: { color: colors.primaryDark },
  perMonth: { ...typography.bodyMuted, fontSize: 16 },
  priceBgn: { ...typography.caption, color: colors.textMuted, marginTop: -spacing.sm },
  savings: { ...typography.caption, color: colors.success, fontWeight: '700', fontSize: 12 },
  roiLine: { ...typography.caption, color: colors.textSecondary, fontWeight: '600', fontStyle: 'italic', lineHeight: 18 },
  roiLinePro: { color: colors.primaryDark },
  valueBlock: {
    gap: spacing.xs,
    paddingVertical: spacing.md,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: colors.border,
  },
  valueRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  valueText: { ...typography.label, color: colors.text, fontSize: 13 },
  features: { gap: spacing.sm },
  featureRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  featureText: { ...typography.body, flex: 1, fontSize: 14, lineHeight: 20, color: colors.textSecondary },
  fairUsage: { ...typography.caption, color: colors.textMuted, fontStyle: 'italic' },
  cta: { marginTop: spacing.sm },
});
