import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useResponsive } from '@/hooks/useResponsive';
import { colors, radius, shadow, spacing, typography } from '@/theme';

const STEPS = [
  {
    n: 1,
    icon: 'phone-portrait-outline' as const,
    title: 'Пренасочи номера',
    text: '30 секунди в телефона. CallPi започва да получава обаждания.',
  },
  {
    n: 2,
    icon: 'call-outline' as const,
    title: 'CallPi отговаря',
    text: 'Вдига телефона и води естествен разговор с клиента.',
  },
  {
    n: 3,
    icon: 'calendar-outline' as const,
    title: 'Записва резервация',
    text: 'Автоматично създава резервация в таблото ти.',
  },
  {
    n: 4,
    icon: 'cash-outline' as const,
    title: 'Ти виждаш прихода',
    text: 'Таблото показва колко CallPi ти е върнал — без обяснения.',
  },
];

export function HowItWorksSection() {
  const { isDesktop, isPhone } = useResponsive();

  return (
    <View style={[styles.section, isPhone && styles.sectionPhone]}>
      <Text style={styles.overline}>Как работи</Text>
      <Text style={[styles.title, isPhone && styles.titlePhone]}>4 стъпки · 2 минути до първо обаждане</Text>
      <Text style={styles.sub}>
        Регистрация → пренасочване → първо обаждане. Без технически екип.
      </Text>

      <View style={[styles.grid, isDesktop && styles.gridDesktop]}>
        {STEPS.map((step, i) => (
          <View key={step.n} style={[styles.card, isDesktop && styles.cardDesktop, isPhone && styles.cardPhone]}>
            <View style={styles.cardTop}>
              <View style={styles.num}>
                <Text style={styles.numText}>{step.n}</Text>
              </View>
              <View style={styles.iconBubble}>
                <Ionicons name={step.icon} size={22} color={colors.primary} />
              </View>
            </View>
            <Text style={styles.cardTitle}>{step.title}</Text>
            <Text style={styles.cardText}>{step.text}</Text>
            {i < STEPS.length - 1 && !isDesktop ? <View style={styles.connector} /> : null}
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
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  sectionPhone: { paddingVertical: spacing.xxxl, gap: spacing.md },
  overline: { ...typography.overline, textAlign: 'center' },
  title: { ...typography.h1, textAlign: 'center', fontSize: 32 },
  titlePhone: { fontSize: 24, lineHeight: 30 },
  sub: {
    ...typography.bodyMuted,
    textAlign: 'center',
    maxWidth: 560,
    alignSelf: 'center',
    lineHeight: 24,
  },
  grid: { gap: spacing.lg, marginTop: spacing.lg },
  gridDesktop: { flexDirection: 'row', alignItems: 'stretch', flexWrap: 'wrap' },
  card: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: spacing.xl,
    gap: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadow.soft,
    minWidth: 200,
  },
  cardDesktop: { minWidth: 0 },
  cardPhone: { padding: spacing.lg },
  cardTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  num: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  numText: { color: colors.white, fontWeight: '800', fontSize: 14 },
  iconBubble: {
    width: 48,
    height: 48,
    borderRadius: radius.lg,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitle: { ...typography.h3, fontSize: 18 },
  cardText: { ...typography.bodyMuted, fontSize: 15, lineHeight: 22 },
  connector: {
    position: 'absolute',
    bottom: -spacing.lg,
    left: '50%',
    width: 2,
    height: spacing.lg,
    backgroundColor: colors.borderStrong,
    marginLeft: -1,
  },
});
