/**
 * Motion toolkit — the animation template for the whole app.
 *
 * Reuse these primitives everywhere so every screen shares the same feel:
 *  - <FadeInUp delay={...}>     entrance: fade + rise
 *  - <Stagger>                  auto-staggers its direct children's entrances
 *  - <PressableScale>           tactile press (scale + spring) for any tappable
 *  - <FloatingView>             gentle perpetual bob (hero art, badges)
 *
 * Built on react-native-reanimated so it runs on the UI thread (60fps) on
 * native and degrades gracefully on web.
 */
import React, { useEffect } from 'react';
import { Pressable, PressableProps, ViewStyle } from 'react-native';
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { motion } from '@/theme';

const EASE = Easing.bezier(0.22, 1, 0.36, 1); // smooth "ease-out-expo"-ish

/* ------------------------------------------------------------------ */
/* Entrance: fade + rise                                               */
/* ------------------------------------------------------------------ */

interface FadeInUpProps {
  children: React.ReactNode;
  delay?: number;
  distance?: number;
  duration?: number;
  style?: ViewStyle | ViewStyle[];
}

export function FadeInUp({
  children,
  delay = 0,
  distance = 24,
  duration = motion.duration.slow,
  style,
}: FadeInUpProps) {
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withDelay(delay, withTiming(1, { duration, easing: EASE }));
  }, [delay, duration, progress]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: progress.value,
    transform: [{ translateY: (1 - progress.value) * distance }],
  }));

  return <Animated.View style={[style, animatedStyle]}>{children}</Animated.View>;
}

/* ------------------------------------------------------------------ */
/* Stagger: auto-delays each direct child                              */
/* ------------------------------------------------------------------ */

interface StaggerProps {
  children: React.ReactNode;
  /** Base delay before the first child animates. */
  initialDelay?: number;
  /** Gap between each child's entrance. */
  step?: number;
  distance?: number;
  style?: ViewStyle | ViewStyle[];
}

export function Stagger({
  children,
  initialDelay = 0,
  step = motion.stagger,
  distance,
  style,
}: StaggerProps) {
  const items = React.Children.toArray(children);
  return (
    <Animated.View style={style}>
      {items.map((child, i) => (
        <FadeInUp key={i} delay={initialDelay + i * step} distance={distance}>
          {child}
        </FadeInUp>
      ))}
    </Animated.View>
  );
}

/* ------------------------------------------------------------------ */
/* PressableScale: tactile press feedback                              */
/* ------------------------------------------------------------------ */

interface PressableScaleProps extends PressableProps {
  children: React.ReactNode;
  scaleTo?: number;
  style?: ViewStyle | ViewStyle[];
}

export function PressableScale({
  children,
  scaleTo = 0.96,
  style,
  onPressIn,
  onPressOut,
  ...rest
}: PressableScaleProps) {
  const scale = useSharedValue(1);
  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return (
    <Pressable
      onPressIn={(e) => {
        scale.value = withSpring(scaleTo, motion.spring);
        onPressIn?.(e);
      }}
      onPressOut={(e) => {
        scale.value = withSpring(1, motion.spring);
        onPressOut?.(e);
      }}
      {...rest}
    >
      <Animated.View style={[style, animatedStyle]}>{children}</Animated.View>
    </Pressable>
  );
}

/* ------------------------------------------------------------------ */
/* FloatingView: gentle perpetual bob                                  */
/* ------------------------------------------------------------------ */

interface FloatingViewProps {
  children: React.ReactNode;
  /** Vertical travel in px. */
  amplitude?: number;
  /** Full cycle duration in ms. */
  duration?: number;
  delay?: number;
  style?: ViewStyle | ViewStyle[];
}

export function FloatingView({
  children,
  amplitude = 10,
  duration = 2600,
  delay = 0,
  style,
}: FloatingViewProps) {
  const t = useSharedValue(0);

  useEffect(() => {
    t.value = withDelay(
      delay,
      withRepeat(
        withSequence(
          withTiming(1, { duration: duration / 2, easing: Easing.inOut(Easing.quad) }),
          withTiming(0, { duration: duration / 2, easing: Easing.inOut(Easing.quad) }),
        ),
        -1,
        false,
      ),
    );
    return () => cancelAnimation(t);
  }, [amplitude, duration, delay, t]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: -t.value * amplitude }],
  }));

  return <Animated.View style={[style, animatedStyle]}>{children}</Animated.View>;
}

/* ------------------------------------------------------------------ */
/* PulseGlow: soft breathing scale/opacity for halos                   */
/* ------------------------------------------------------------------ */

export function PulseGlow({
  children,
  style,
  duration = 2800,
}: {
  children: React.ReactNode;
  style?: ViewStyle | ViewStyle[];
  duration?: number;
}) {
  const t = useSharedValue(0);

  useEffect(() => {
    t.value = withRepeat(withTiming(1, { duration, easing: Easing.inOut(Easing.ease) }), -1, true);
    return () => cancelAnimation(t);
  }, [duration, t]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: 0.55 + t.value * 0.45,
    transform: [{ scale: 0.92 + t.value * 0.16 }],
  }));

  return <Animated.View style={[style, animatedStyle]}>{children}</Animated.View>;
}
