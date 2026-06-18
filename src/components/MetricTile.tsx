import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AnimatedNumber, HoverLift } from './premium';
import { colors, radius, spacing, typography } from '@/theme';

interface MetricTileProps {
  label: string;
  value: string | number;
  icon: keyof typeof Ionicons.glyphMap;
  tone?: 'primary' | 'success' | 'warning' | 'neutral';
  hint?: string;
  compact?: boolean;
  animate?: boolean;
  numericValue?: number;
  suffix?: string;
  prefix?: string;
}

const TONE = {
  primary: colors.primary,
  success: colors.success,
  warning: colors.warning,
  neutral: colors.textSecondary,
} as const;

export function MetricTile({
  label,
  value,
  icon,
  tone = 'primary',
  hint,
  compact,
  animate = true,
  numericValue,
  suffix = '',
  prefix = '',
}: MetricTileProps) {
  const accent = TONE[tone];
  const num = numericValue ?? (typeof value === 'number' ? value : NaN);
  const showCounter = animate && numericValue !== undefined && !Number.isNaN(num);

  return (
    <HoverLift disabled={false} style={styles.lift}>
      <View style={[styles.tile, compact && styles.tileCompact]}>
        <View style={[styles.icon, { backgroundColor: `${accent}12` }]}>
          <Ionicons name={icon} size={compact ? 16 : 18} color={accent} />
        </View>
        {showCounter ? (
          <AnimatedNumber
            value={num}
            suffix={suffix}
            prefix={prefix}
            style={[styles.value, compact && styles.valueCompact]}
          />
        ) : (
          <Text style={[styles.value, compact && styles.valueCompact]}>{value}</Text>
        )}
        <Text style={styles.label} numberOfLines={2}>
          {label}
        </Text>
        {hint ? <Text style={styles.hint}>{hint}</Text> : null}
      </View>
    </HoverLift>
  );
}

const styles = StyleSheet.create({
  lift: { flex: 1, minWidth: 0 },
  tile: {
    flex: 1,
    minWidth: 0,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.xs,
  },
  tileCompact: { padding: spacing.md },
  icon: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  value: {
    fontSize: 26,
    fontWeight: '800',
    color: colors.text,
    letterSpacing: -0.6,
  },
  valueCompact: { fontSize: 22 },
  label: { ...typography.caption, color: colors.textSecondary, fontWeight: '600' },
  hint: { ...typography.caption, fontSize: 10, marginTop: 2 },
});
