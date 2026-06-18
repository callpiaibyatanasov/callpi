import React from 'react';
import { Platform, StyleSheet, View, ViewProps } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { HoverLift } from './premium';
import { colors, gradients, radius, shadow, spacing } from '@/theme';

interface CardProps extends ViewProps {
  padded?: boolean;
  elevated?: boolean;
  glass?: boolean;
  accent?: boolean;
  hoverable?: boolean;
}

export function Card({
  children,
  style,
  padded = true,
  elevated = true,
  glass = false,
  accent = false,
  hoverable = true,
  ...props
}: CardProps) {
  const inner = (
    <View
      style={[
        styles.card,
        glass && styles.glass,
        padded && styles.padded,
        elevated && shadow.soft,
        style,
      ]}
      {...props}
    >
      {children}
    </View>
  );

  const lifted =
    hoverable && Platform.OS === 'web' ? (
      <HoverLift style={elevated ? (styles.hoverShadow as object) : undefined}>{inner}</HoverLift>
    ) : (
      inner
    );

  if (accent) {
    return (
      <View style={[styles.accentWrap, elevated && shadow.elevated]}>
        <LinearGradient colors={[...gradients.ai]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.accentBar} />
        {lifted}
      </View>
    );
  }

  return lifted;
}

const styles = StyleSheet.create({
  accentWrap: { borderRadius: radius.xl, overflow: 'hidden' },
  accentBar: { height: 2, width: '100%' },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  glass: {
    backgroundColor: colors.glass,
    borderColor: colors.glassBorder,
    ...(Platform.OS === 'web' ? ({ backdropFilter: 'blur(16px)' } as object) : {}),
  },
  padded: { padding: spacing.xl },
  hoverShadow: {
    transition: 'box-shadow 0.25s cubic-bezier(0.22, 1, 0.36, 1)',
  } as object,
});
