import React from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, spacing, typography } from '@/theme';

const CAPABILITIES = [
  { value: '24/7', label: 'AI на линия' },
  { value: '2 мин', label: 'до активиране' },
  { value: '€39', label: 'от /мес.' },
  { value: '0', label: 'договор' },
];

export function TrustBar() {
  return (
    <View style={styles.wrap}>
      <View style={styles.row}>
        {CAPABILITIES.map((s) => (
          <View key={s.label} style={styles.stat}>
            <Text style={styles.value}>{s.value}</Text>
            <Text style={styles.label}>{s.label}</Text>
          </View>
        ))}
      </View>
      <View style={styles.badges}>
        <Badge icon="shield-checkmark" text="GDPR · EU hosting" />
        <Badge icon="lock-closed" text="Криптирани обаждания" />
        <Badge icon="flash" text="Пренасочване за 30 сек." />
      </View>
    </View>
  );
}

function Badge({ icon, text }: { icon: keyof typeof Ionicons.glyphMap; text: string }) {
  return (
    <View style={styles.badge}>
      <Ionicons name={icon} size={13} color={colors.textMuted} />
      <Text style={styles.badgeText}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: spacing.lg,
    paddingVertical: spacing.xl,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: colors.border,
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-around',
    gap: spacing.lg,
  },
  stat: { alignItems: 'center', minWidth: 72, gap: 2 },
  value: { ...typography.stat, fontSize: 22 },
  label: { ...typography.caption, fontWeight: '600', textAlign: 'center' },
  badges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: spacing.md,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceMuted,
  },
  badgeText: { ...typography.caption, fontWeight: '600', color: colors.textSecondary },
});
