import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppShell, SectionHeader } from '@/components';
import { PricingSection } from '@/components/pricing/PricingSection';
import { PricingProtectionSection } from '@/components/pricing/PricingProtectionSection';
import { SubscribeButton } from '@/components/pricing/SubscribeButton';
import { UsageMeter } from '@/components/pricing/UpgradeBanner';
import { usePlan } from '@/context/PlanContext';
import { useAuth } from '@/context/AuthContext';
import { useReservations } from '@/hooks/useReservations';
import {
  DEFAULT_AVG_BOOKING_EUR,
  bgnToEur,
  callpiRoiMultiple,
  formatEur,
  protectedRevenuePerMonth,
} from '@/constants/roi';
import { colors, radius, spacing, typography } from '@/theme';

function isAiSource(source?: string) {
  return !!source && (source.includes('voice') || source.includes('ai'));
}

export default function PricingScreen() {
  const { tier, setTier, plan } = usePlan();
  const { user, business } = useAuth();
  const { reservations } = useReservations(user?.uid);

  const aiRevenueMonth = useMemo(() => {
    const monthStart = new Date();
    monthStart.setDate(1);
    monthStart.setHours(0, 0, 0, 0);
    return reservations
      .filter((r) => {
        if (!isAiSource(r.source) || r.status === 'cancelled') return false;
        const created = r.createdAt ? new Date(String(r.createdAt)) : new Date(`${r.date}T12:00:00`);
        return created >= monthStart;
      })
      .reduce((sum, r) => {
        const svc = business?.services?.find((s) => s.name === r.service);
        return sum + (svc?.price ?? business?.prices?.[r.service] ?? 0);
      }, 0);
  }, [reservations, business]);

  const protectedEur = bgnToEur(aiRevenueMonth);
  const roiMultiple = protectedEur > 0 ? callpiRoiMultiple(protectedEur, plan.priceEur) : null;

  return (
    <AppShell
      header={
        <SectionHeader
          overline="АБОНАМЕНТ"
          title="Инвестиция в растеж"
          subtitle="AI рецепционист — не пакет минути. Плащаш за резултат."
        />
      }
    >
      <View style={styles.current}>
        <Ionicons name="diamond-outline" size={20} color={colors.primary} />
        <View style={{ flex: 1 }}>
          <Text style={styles.currentLabel}>Текущ план</Text>
          <Text style={styles.currentValue}>{plan.name} · €{plan.priceEur}/мес.</Text>
        </View>
      </View>

      <PricingProtectionSection avgBookingEur={DEFAULT_AVG_BOOKING_EUR} planPriceEur={plan.priceEur} />

      <View style={styles.roiCard}>
        {roiMultiple ? (
          <>
            <Text style={styles.roiTitle}>
              CallPi защити {formatEur(protectedEur)}/мес. · {roiMultiple.toFixed(1)}× абонамента
            </Text>
            <Text style={styles.roiSub}>Плащаш {formatEur(plan.priceEur)}. Защитаваш {formatEur(protectedEur)} приход.</Text>
          </>
        ) : (
          <>
            <Text style={styles.roiTitle}>
              5 спасени клиента × {formatEur(DEFAULT_AVG_BOOKING_EUR)} = {formatEur(protectedRevenuePerMonth(5, DEFAULT_AVG_BOOKING_EUR))}/мес. защита
            </Text>
            <Text style={styles.roiSub}>
              Pro {formatEur(plan.priceEur)}/мес. · една–две резервации покриват абонамента
            </Text>
          </>
        )}
      </View>

      <View style={styles.upgradePath}>
        <Text style={styles.upgradeTitle}>Кога да надградиш</Text>
        <UpgradeHint from="Solo" to="Pro" trigger="Повече от 200 обаждания/мес. или искаш SMS потвърждения" />
        <UpgradeHint from="Pro" to="Business" trigger="Екип, множество локации или над 500 обаждания/мес." />
      </View>

      <View style={styles.trial}>
        <Ionicons name="time-outline" size={18} color={colors.primary} />
        <View style={{ flex: 1 }}>
          <Text style={styles.trialTitle}>14 дни без риск</Text>
          <Text style={styles.trialSub}>Активирай сега. Плащаш след като видиш първи резултат.</Text>
        </View>
      </View>

      <UsageMeter />

      <PricingSection showHeader={false} selectedTier={tier} onSelectPlan={(t) => void setTier(t)} compact />

      <SubscribeButton tier={tier} />

      <Text style={styles.note}>
        Сменяш плана по всяко време. 14 дни без риск. Отменяш с един клик.
      </Text>
    </AppShell>
  );
}

const styles = StyleSheet.create({
  current: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.lg,
    backgroundColor: colors.primaryLight,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.primarySoft,
  },
  currentLabel: { ...typography.caption, fontWeight: '600' },
  currentValue: { ...typography.h3, color: colors.primaryDark },
  roiCard: {
    padding: spacing.lg,
    backgroundColor: colors.goldSoft,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: 'rgba(180,83,9,0.15)',
    gap: spacing.xs,
  },
  roiTitle: { ...typography.body, fontWeight: '700', color: colors.gold, fontSize: 14 },
  roiSub: { ...typography.caption, color: colors.textSecondary },
  note: { ...typography.caption, textAlign: 'center', color: colors.textMuted, lineHeight: 20, marginTop: spacing.md },
  upgradePath: { gap: spacing.sm, marginBottom: spacing.lg },
  upgradeTitle: { ...typography.label, color: colors.textSecondary },
  trial: {
    flexDirection: 'row',
    gap: spacing.md,
    padding: spacing.lg,
    backgroundColor: colors.primaryLight,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.primarySoft,
    marginBottom: spacing.lg,
  },
  trialTitle: { ...typography.body, fontWeight: '700', fontSize: 14 },
  trialSub: { ...typography.caption, lineHeight: 18 },
});

function UpgradeHint({ from, to, trigger }: { from: string; to: string; trigger: string }) {
  return (
    <View style={upgradeStyles.row}>
      <Ionicons name="arrow-up-circle" size={18} color={colors.primary} />
      <View style={{ flex: 1 }}>
        <Text style={upgradeStyles.label}>{from} → {to}</Text>
        <Text style={upgradeStyles.trigger}>{trigger}</Text>
      </View>
    </View>
  );
}

const upgradeStyles = StyleSheet.create({
  row: { flexDirection: 'row', gap: spacing.sm, alignItems: 'flex-start', padding: spacing.md, backgroundColor: colors.surfaceMuted, borderRadius: radius.lg },
  label: { ...typography.body, fontWeight: '700', fontSize: 14 },
  trigger: { ...typography.caption, marginTop: 2, lineHeight: 18 },
});
