import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useResponsive } from '@/hooks/useResponsive';
import { colors, radius, shadow, spacing, typography } from '@/theme';

const LINES = [
  { role: 'Клиент', text: 'Имате ли свободен час утре?', muted: true },
  { role: 'CallPi', text: 'Да — 14:00 или 16:00. Кое предпочитате?', muted: false },
  { role: 'Клиент', text: 'Запишете ме за 16:00.', muted: true },
  { role: 'CallPi', text: 'Готово. Записах Ви за утре в 16:00.', muted: false, success: true },
];

export function ConversationDemoSection() {
  const { isPhone } = useResponsive();

  return (
    <View style={styles.section} nativeID="demo">
      <Text style={styles.overline}>Примерен разговор</Text>
      <Text style={[styles.title, isPhone && styles.titlePhone]}>Ето как CallPi записва клиент</Text>
      <Text style={styles.sub}>Реален flow · записва се в таблото автоматично</Text>

      <View style={styles.chat}>
        <View style={styles.chatHeader}>
          <View style={styles.live}>
            <Text style={styles.demoLabel}>ДЕМО</Text>
            <Text style={styles.liveText}>Примерен входящ разговор</Text>
          </View>
        </View>
        {LINES.map((line, i) => (
          <View
            key={i}
            style={[
              styles.bubbleWrap,
              line.role === 'CallPi' ? styles.bubbleWrapAi : styles.bubbleWrapUser,
            ]}
          >
            <Text style={styles.role}>{line.role}</Text>
            <View
              style={[
                styles.bubble,
                line.role === 'CallPi' ? styles.bubbleAi : styles.bubbleUser,
                line.success && styles.bubbleSuccess,
              ]}
            >
              <Text style={[styles.bubbleText, line.muted && styles.bubbleTextMuted]}>{line.text}</Text>
              {line.success ? (
                <View style={styles.successRow}>
                  <Ionicons name="checkmark-circle" size={14} color={colors.success} />
                  <Text style={styles.successText}>Резервация записана</Text>
                </View>
              ) : null}
            </View>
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
  overline: { ...typography.overline, textAlign: 'center' },
  title: { ...typography.h1, textAlign: 'center' },
  titlePhone: { fontSize: 24, lineHeight: 30 },
  sub: { ...typography.bodyMuted, textAlign: 'center', maxWidth: 480, alignSelf: 'center' },
  chat: {
    marginTop: spacing.lg,
    backgroundColor: colors.surface,
    borderRadius: radius.xxl,
    padding: spacing.xl,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.md,
    ...shadow.soft,
  },
  chatHeader: { marginBottom: spacing.sm },
  live: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  demoLabel: {
    fontSize: 9,
    fontWeight: '800',
    color: colors.textMuted,
    letterSpacing: 1,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1,
    borderColor: colors.border,
  },
  liveText: { ...typography.caption, color: colors.textSecondary, fontWeight: '700' },
  bubbleWrap: { gap: spacing.xs },
  bubbleWrapAi: { alignItems: 'flex-start' },
  bubbleWrapUser: { alignItems: 'flex-end' },
  role: { ...typography.caption, fontWeight: '700', marginHorizontal: spacing.xs },
  bubble: {
    maxWidth: '88%',
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
  },
  bubbleAi: { backgroundColor: colors.primaryLight, borderColor: colors.primarySoft },
  bubbleUser: { backgroundColor: colors.surfaceMuted, borderColor: colors.border },
  bubbleSuccess: { borderColor: colors.successSoft },
  bubbleText: { ...typography.body, fontSize: 15, lineHeight: 22 },
  bubbleTextMuted: { color: colors.textSecondary },
  successRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, marginTop: spacing.sm },
  successText: { fontSize: 12, fontWeight: '700', color: colors.success },
});
