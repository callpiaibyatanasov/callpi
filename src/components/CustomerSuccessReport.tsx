import React, { useMemo } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { Ionicons } from '@expo/vector-icons';
import { Card } from './Card';
import { usePlan } from '@/context/PlanContext';
import { bgnToEur, callpiRoiMultiple, formatEur } from '@/constants/roi';
import { colors, spacing, typography } from '@/theme';

interface CustomerSuccessReportProps {
  businessName?: string;
  aiBookings: number;
  aiRevenue: number;
  monthLabel?: string;
}

/** Monthly wins — shareable proof for retention. */
export function CustomerSuccessReport({
  businessName,
  aiBookings,
  aiRevenue,
  monthLabel,
}: CustomerSuccessReportProps) {
  const { plan } = usePlan();
  const label = monthLabel ?? new Date().toLocaleDateString('bg-BG', { month: 'long', year: 'numeric' });

  const protectedEur = useMemo(() => (aiRevenue > 0 ? bgnToEur(aiRevenue) : 0), [aiRevenue]);

  const roi = useMemo(() => {
    if (protectedEur <= 0) return null;
    return callpiRoiMultiple(protectedEur, plan.priceEur).toFixed(1);
  }, [protectedEur, plan.priceEur]);

  if (aiBookings === 0) return null;

  const summary = [
    `CallPi · ${businessName ?? 'Моят бизнес'}`,
    `Отчет: ${label}`,
    `AI резервации: ${aiBookings}`,
    `Защитен приход: ${formatEur(protectedEur)}`,
    `Абонамент ${plan.name}: €${plan.priceEur}/мес.`,
    roi ? `ROI: ${roi}× абонамента` : '',
  ]
    .filter(Boolean)
    .join('\n');

  const copy = async () => {
    await Clipboard.setStringAsync(summary);
  };

  return (
    <Card glass style={styles.wrap} hoverable={false}>
      <View style={styles.head}>
        <Ionicons name="document-text" size={18} color={colors.primary} />
        <Text style={styles.title}>Месечен отчет · {label}</Text>
      </View>
      <View style={styles.stats}>
        <Stat label="AI записвания" value={String(aiBookings)} />
        <Stat label="Защитено" value={formatEur(protectedEur)} accent />
        {roi ? <Stat label="ROI" value={`${roi}×`} accent /> : null}
      </View>
      <Pressable onPress={() => void copy()} style={styles.copy}>
        <Ionicons name="copy-outline" size={16} color={colors.primary} />
        <Text style={styles.copyText}>Копирай отчета (за счетоводител / партньор)</Text>
      </Pressable>
    </Card>
  );
}

function Stat({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <View style={styles.stat}>
      <Text style={[styles.statValue, accent && { color: colors.success }]}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.md },
  head: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  title: { ...typography.h3, fontSize: 15 },
  stats: { flexDirection: 'row', gap: spacing.sm },
  stat: { flex: 1, backgroundColor: colors.surfaceMuted, borderRadius: 12, padding: spacing.md, alignItems: 'center', gap: 2 },
  statValue: { fontSize: 20, fontWeight: '800', color: colors.ink },
  statLabel: { ...typography.caption, fontWeight: '600', textAlign: 'center' },
  copy: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingTop: spacing.xs },
  copyText: { ...typography.caption, color: colors.primary, fontWeight: '700' },
});
