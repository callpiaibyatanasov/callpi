import React, { useEffect } from 'react';
import {
  ActivityIndicator,
  Platform,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { colors, gradients, motion, radius, shadow, spacing } from '@/theme';
import { PressableScale } from './motion';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';
type Size = 'md' | 'lg';

interface ButtonProps {
  title: string;
  onPress?: () => void;
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  disabled?: boolean;
  icon?: React.ReactNode;
  style?: ViewStyle;
  success?: boolean;
}

const AnimatedGradient = Animated.createAnimatedComponent(LinearGradient);

export function Button({
  title,
  onPress,
  variant = 'primary',
  size = 'lg',
  loading = false,
  disabled = false,
  icon,
  style,
  success = false,
}: ButtonProps) {
  const isDisabled = disabled || loading;
  const sizeStyle = size === 'lg' ? styles.lg : styles.md;
  const shimmer = useSharedValue(0);
  const ripple = useSharedValue(0);

  useEffect(() => {
    if (variant !== 'primary') return;
    shimmer.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 2400, easing: Easing.inOut(Easing.ease) }),
        withTiming(0, { duration: 2400, easing: Easing.inOut(Easing.ease) }),
      ),
      -1,
      false,
    );
    return () => cancelAnimation(shimmer);
  }, [variant, shimmer]);

  const glowStyle = useAnimatedStyle(() => ({
    opacity: variant === 'primary' && !isDisabled ? 0.35 + shimmer.value * 0.35 : 0,
    transform: [{ scale: 1 + shimmer.value * 0.06 }],
  }));

  const rippleStyle = useAnimatedStyle(() => ({
    opacity: (1 - ripple.value) * 0.35,
    transform: [{ scale: 1 + ripple.value * 2.5 }],
  }));

  const triggerRipple = () => {
    ripple.value = 0;
    ripple.value = withTiming(1, { duration: 500, easing: Easing.out(Easing.quad) });
  };

  const inner = loading ? (
    <ActivityIndicator color={variant === 'primary' || variant === 'danger' ? colors.white : colors.primary} />
  ) : (
    <View style={styles.content}>
      {icon}
      <Text style={[styles.text, textStyles[variant], size === 'md' && styles.textMd]}>
        {success ? '✓ Записано' : title}
      </Text>
    </View>
  );

  if (variant === 'primary') {
    return (
      <View style={[styles.wrap, style]}>
        <Animated.View
          pointerEvents="none"
          style={[
            StyleSheet.absoluteFill,
            { borderRadius: radius.pill, backgroundColor: colors.primary },
            glowStyle,
          ]}
        />
        <PressableScale
          onPress={() => {
            triggerRipple();
            onPress?.();
          }}
          disabled={isDisabled}
          scaleTo={0.97}
          style={[styles.base, isDisabled && styles.disabled, !isDisabled && shadow.glow]}
        >
          <AnimatedGradient
            colors={[...gradients.brand]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[styles.base, sizeStyle, styles.fill]}
          >
            <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.ripple, rippleStyle]} />
            {inner}
          </AnimatedGradient>
        </PressableScale>
      </View>
    );
  }

  return (
    <PressableScale
      onPress={onPress}
      disabled={isDisabled}
      scaleTo={0.97}
      style={[styles.base, sizeStyle, variantStyles[variant], isDisabled && styles.disabled, style]}
    >
      {inner}
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'relative' },
  base: {
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    ...(Platform.OS === 'web'
      ? ({ transition: 'transform 0.2s cubic-bezier(0.22, 1, 0.36, 1)' } as object)
      : {}),
  },
  fill: { width: '100%' },
  ripple: {
    backgroundColor: colors.white,
    borderRadius: radius.pill,
  },
  md: { paddingVertical: spacing.md, paddingHorizontal: spacing.xl, minHeight: 48 },
  lg: { paddingVertical: spacing.lg, paddingHorizontal: spacing.xxl, minHeight: 56 },
  content: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  text: { fontSize: 16, fontWeight: '700', letterSpacing: 0.2 },
  textMd: { fontSize: 15 },
  disabled: { opacity: 0.45 },
});

const variantStyles: Record<Variant, ViewStyle> = {
  primary: { backgroundColor: colors.primary },
  secondary: {
    backgroundColor: colors.primaryLight,
    borderWidth: 1,
    borderColor: colors.primarySoft,
  },
  ghost: { backgroundColor: 'transparent' },
  danger: { backgroundColor: colors.danger },
};

const textStyles: Record<Variant, { color: string }> = {
  primary: { color: colors.white },
  secondary: { color: colors.primaryDark },
  ghost: { color: colors.primary },
  danger: { color: colors.white },
};
