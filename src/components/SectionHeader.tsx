import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, spacing, typography } from '@/theme';

interface SectionHeaderProps {
  overline?: string;
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}

export function SectionHeader({ overline, title, subtitle, action }: SectionHeaderProps) {
  return (
    <View style={styles.wrap}>
      <View style={styles.text}>
        {overline ? <Text style={styles.overline}>{overline}</Text> : null}
        <Text style={styles.title}>{title}</Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>
      {action ? <View style={styles.action}>{action}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.lg,
    marginBottom: spacing.xl,
  },
  text: { flex: 1, minWidth: 0, gap: spacing.xs },
  overline: { ...typography.overline },
  title: { ...typography.h1, fontSize: 28, lineHeight: 34 },
  subtitle: { ...typography.bodyMuted, fontSize: 15, lineHeight: 22, marginTop: spacing.xs },
  action: { flexShrink: 0 },
});
