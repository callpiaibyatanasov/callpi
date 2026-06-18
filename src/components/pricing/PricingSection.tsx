import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { PlanTier, PLANS } from '@/constants/pricing';
import { useResponsive } from '@/hooks/useResponsive';
import { BRAND, colors, radius, spacing, typography } from '@/theme';
import { PricingCard } from './PricingCard';
import { PricingProtectionSection } from './PricingProtectionSection';
import { Stagger } from '../motion';
import { DEFAULT_AVG_BOOKING_EUR } from '@/constants/roi';

interface PricingSectionProps {
  onSelectPlan?: (tier: PlanTier) => void;
  selectedTier?: PlanTier;
  showHeader?: boolean;
  compact?: boolean;
}

export function PricingSection({ onSelectPlan, selectedTier, showHeader = true, compact }: PricingSectionProps) {
  const { isDesktop, isPhone } = useResponsive();

  return (
    <View style={[styles.section, isPhone && styles.sectionPhone]} nativeID="pricing">
      {showHeader ? (
        <>
          <Text style={styles.overline}>Защита на прихода</Text>
          <Text style={[styles.title, isPhone && styles.titlePhone]}>
            Колко губиш, ако не вдигаш?
          </Text>
          <Text style={styles.sub}>
            CallPi не е разход — защита срещу пропуснати обаждания. Средна барбер резервация: €16.
          </Text>
          <PricingProtectionSection avgBookingEur={DEFAULT_AVG_BOOKING_EUR} planPriceEur={79} />
        </>
      ) : null}

      <Stagger step={72} initialDelay={80}>
        <View style={[styles.grid, isDesktop && styles.gridDesktop]}>
          {PLANS.map((plan) => (
            <PricingCard
              key={plan.id}
              plan={plan}
              selected={selectedTier === plan.id}
              onSelect={onSelectPlan}
              compact={compact}
            />
          ))}
        </View>
      </Stagger>

      <Text style={styles.footer}>
        Една–две спасени резервации на €16 покриват Pro. Сравнявай с загубения приход — не с друг софтуер.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { paddingVertical: spacing.huge, gap: spacing.lg },
  sectionPhone: { paddingVertical: spacing.xxxl },
  overline: { ...typography.overline, textAlign: 'center' },
  title: { ...typography.h1, textAlign: 'center', fontSize: 36 },
  titlePhone: { fontSize: 26, lineHeight: 32 },
  sub: { ...typography.bodyMuted, textAlign: 'center', maxWidth: 520, alignSelf: 'center', lineHeight: 24 },
  grid: { gap: spacing.lg, marginTop: spacing.lg },
  gridDesktop: { flexDirection: 'row', alignItems: 'stretch', justifyContent: 'center' },
  footer: { ...typography.caption, textAlign: 'center', color: colors.textMuted, maxWidth: 480, alignSelf: 'center', marginTop: spacing.lg, lineHeight: 20 },
});
