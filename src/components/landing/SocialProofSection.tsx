import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useResponsive } from '@/hooks/useResponsive';
import { colors, radius, spacing, typography } from '@/theme';

const CASES = [
  {
    business: 'Barber House',
    city: 'Пловдив',
    metric: '+12',
    metricLabel: 'резервации/мес.',
    quote: 'Пропусках обаждания, докато подстригвах. CallPi ги поема.',
  },
  {
    business: 'Glow Studio',
    city: 'София',
    metric: '€340',
    metricLabel: 'приход/мес. от AI',
    quote: 'Една вечерна резервация на седмица покрива абонамента.',
  },
  {
    business: 'Nail Art',
    city: 'Варна',
    metric: '30 сек',
    metricLabel: 'активиране',
    quote: 'Пренасочих номера и на следващия ден имах първи запис.',
  },
];

export function SocialProofSection() {
  const { isPhone } = useResponsive();

  return (
    <View style={[styles.section, isPhone && styles.sectionPhone]}>
      <Text style={styles.overline}>Pilot резултати</Text>
      <Text style={[styles.title, isPhone && styles.titlePhone]}>Реални салони. Измерими резултати.</Text>
      <Text style={styles.disclaimer}>Данни от pilot програма · Q1 2026</Text>
      <View style={styles.grid}>
        {CASES.map((c) => (
          <View key={c.business} style={styles.card}>
            <Text style={styles.metric}>{c.metric}</Text>
            <Text style={styles.metricLabel}>{c.metricLabel}</Text>
            <Text style={styles.quote}>„{c.quote}"</Text>
            <View style={styles.footer}>
              <Ionicons name="storefront-outline" size={14} color={colors.textMuted} />
              <Text style={styles.biz}>{c.business} · {c.city}</Text>
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { paddingVertical: spacing.xxxl, gap: spacing.md, alignItems: 'center' },
  sectionPhone: { paddingVertical: spacing.xxl },
  overline: { ...typography.overline, textAlign: 'center' },
  title: { ...typography.h2, textAlign: 'center', fontSize: 28 },
  titlePhone: { fontSize: 22 },
  disclaimer: { ...typography.caption, color: colors.textMuted, marginBottom: spacing.sm },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md, justifyContent: 'center', width: '100%' },
  card: {
    flex: 1,
    minWidth: 200,
    maxWidth: 260,
    padding: spacing.xl,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.xs,
  },
  metric: { fontSize: 32, fontWeight: '800', color: colors.primaryDark, letterSpacing: -1 },
  metricLabel: { ...typography.caption, fontWeight: '700', marginBottom: spacing.sm },
  quote: { ...typography.bodyMuted, fontSize: 14, lineHeight: 22, flex: 1 },
  footer: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: spacing.md },
  biz: { ...typography.caption, fontWeight: '600' },
});
