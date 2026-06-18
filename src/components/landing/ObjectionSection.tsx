import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useResponsive } from '@/hooks/useResponsive';
import { colors, radius, spacing, typography } from '@/theme';

const OBJECTIONS = [
  {
    icon: 'call-outline' as const,
    fear: '„Трябва ли нов телефон?"',
    answer: 'Не. Пренасочваш съществуващия номер за 30 секунди.',
  },
  {
    icon: 'card-outline' as const,
    fear: '„Какво ако не работи?"',
    answer: '14 дни без риск. Спираш пренасочването с един код.',
  },
  {
    icon: 'people-outline' as const,
    fear: '„Клиентите ще разберат ли?"',
    answer: 'CallPi се представя професионално на български.',
  },
  {
    icon: 'trending-up-outline' as const,
    fear: '„Струва ли си €79?"',
    answer: 'Една спасена резервация на месец покрива Pro.',
  },
];

export function ObjectionSection() {
  const { isPhone } = useResponsive();

  return (
    <View style={[styles.section, isPhone && styles.sectionPhone]}>
      <Text style={styles.overline}>Възражения</Text>
      <Text style={[styles.title, isPhone && styles.titlePhone]}>Отговори, преди да попитат</Text>
      <View style={styles.grid}>
        {OBJECTIONS.map((o) => (
          <View key={o.fear} style={styles.card}>
            <View style={styles.icon}>
              <Ionicons name={o.icon} size={20} color={colors.primary} />
            </View>
            <Text style={styles.fear}>{o.fear}</Text>
            <Text style={styles.answer}>{o.answer}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { paddingVertical: spacing.huge, gap: spacing.lg },
  sectionPhone: { paddingVertical: spacing.xxxl },
  overline: { ...typography.overline, textAlign: 'center' },
  title: { ...typography.h1, textAlign: 'center', fontSize: 28 },
  titlePhone: { fontSize: 22 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  card: {
    flex: 1,
    minWidth: 220,
    padding: spacing.lg,
    borderRadius: radius.xl,
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.sm,
  },
  icon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fear: { ...typography.body, fontWeight: '700', fontSize: 15 },
  answer: { ...typography.bodyMuted, fontSize: 14, lineHeight: 22 },
});
