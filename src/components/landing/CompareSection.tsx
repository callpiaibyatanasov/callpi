import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { RECEPTIONIST_MONTHLY_EUR } from '@/constants/pricing';
import { useResponsive } from '@/hooks/useResponsive';
import { colors, radius, shadow, spacing, typography } from '@/theme';

const BEFORE = [
  'Пропуснати обаждания',
  'Ръчно записване',
  'Загубено време',
  'Объркан график',
];

const AFTER = [
  'Всяко обаждане е вдигнато',
  'Клиентът записва час за секунди',
  'Резервацията е в таблото ти',
  'Повече приход без допълнителен труд',
];

export function CompareSection() {
  const { isDesktop, isPhone } = useResponsive();

  return (
    <View style={[styles.section, isPhone && styles.sectionPhone]}>
      <Text style={styles.overline}>Преди и след</Text>
      <Text style={[styles.title, isPhone && styles.titlePhone]}>Без CallPi vs. С CallPi</Text>

      <View style={styles.costBar}>
        <View style={styles.costItem}>
          <Text style={styles.costLabel}>Рецепционист</Text>
          <Text style={styles.costValueMuted}>€{RECEPTIONIST_MONTHLY_EUR.toLocaleString()}/мес.</Text>
        </View>
        <Ionicons name="arrow-forward" size={18} color={colors.textMuted} />
        <View style={styles.costItem}>
          <Text style={styles.costLabel}>CallPi Pro</Text>
          <Text style={styles.costValue}>€79/мес.</Text>
        </View>
      </View>

      <View style={[styles.grid, isDesktop && styles.gridDesktop]}>
        <CompareCard
          tone="problem"
          label="Проблемът"
          title="Какво търсят бизнесите"
          items={BEFORE}
          negative
        />
        <CompareCard
          tone="solution"
          label="Решението"
          title="С CallPi"
          items={AFTER}
          negative={false}
        />
      </View>
    </View>
  );
}

function CompareCard({
  tone,
  label,
  title,
  items,
  negative,
}: {
  tone: 'problem' | 'solution';
  label: string;
  title: string;
  items: string[];
  negative: boolean;
}) {
  const accent = tone === 'problem' ? colors.danger : colors.success;
  const bg = tone === 'problem' ? colors.dangerSoft : colors.successSoft;

  return (
    <View style={[styles.card, { borderColor: `${accent}33` }]}>
      <View style={[styles.badge, { backgroundColor: bg }]}>
        <Text style={[styles.badgeText, { color: accent }]}>{label}</Text>
      </View>
      <Text style={styles.cardTitle}>{title}</Text>
      <View style={styles.list}>
        {items.map((item) => (
          <View key={item} style={styles.row}>
            <Ionicons
              name={negative ? 'close-circle' : 'checkmark-circle'}
              size={20}
              color={accent}
            />
            <Text style={styles.rowText}>{item}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    paddingVertical: spacing.huge,
    gap: spacing.lg,
    backgroundColor: colors.backgroundAlt,
    borderRadius: radius.xl,
    paddingHorizontal: spacing.xl,
  },
  sectionPhone: {
    paddingVertical: spacing.xxxl,
    paddingHorizontal: spacing.md,
    borderRadius: radius.lg,
  },
  overline: { ...typography.overline, textAlign: 'center' },
  title: { ...typography.h1, textAlign: 'center', fontSize: 32 },
  titlePhone: { fontSize: 24, lineHeight: 30 },
  costBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.lg,
    padding: spacing.lg,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  costItem: { alignItems: 'center', gap: 2 },
  costLabel: { ...typography.caption, fontWeight: '700' },
  costValue: { fontSize: 22, fontWeight: '800', color: colors.primaryDark },
  costValueMuted: { fontSize: 18, fontWeight: '700', color: colors.textMuted, textDecorationLine: 'line-through' },
  grid: { gap: spacing.lg, marginTop: spacing.md },
  gridDesktop: { flexDirection: 'row', alignItems: 'stretch' },
  card: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: spacing.xl,
    gap: spacing.lg,
    borderWidth: 1,
    ...shadow.soft,
    minWidth: 0,
  },
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
  },
  badgeText: { ...typography.overline, fontSize: 10 },
  cardTitle: { ...typography.h2, fontSize: 20 },
  list: { gap: spacing.md },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  rowText: { ...typography.body, flex: 1, fontSize: 15, lineHeight: 22 },
});
