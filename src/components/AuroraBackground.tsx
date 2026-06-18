import React, { useEffect } from 'react';
import { Dimensions, StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { colors, gradients } from '@/theme';

function FloatingOrb({
  size,
  top,
  left,
  right,
  bottom,
  color,
  duration,
  delay,
  dx,
  dy,
}: {
  size: number;
  top?: number;
  left?: number;
  right?: number;
  bottom?: number;
  color: string;
  duration: number;
  delay: number;
  dx: number;
  dy: number;
}) {
  const t = useSharedValue(0);

  useEffect(() => {
    t.value = withRepeat(
      withSequence(
        withTiming(1, { duration: duration / 2, easing: Easing.inOut(Easing.ease) }),
        withTiming(0, { duration: duration / 2, easing: Easing.inOut(Easing.ease) }),
      ),
      -1,
      false,
    );
    return () => cancelAnimation(t);
  }, [duration, t]);

  const style = useAnimatedStyle(() => ({
    transform: [{ translateX: t.value * dx }, { translateY: t.value * dy }],
  }));

  return (
    <Animated.View
      style={[
        styles.orb,
        { width: size, height: size, top, left, right, bottom, backgroundColor: color },
        style,
      ]}
    />
  );
}

/** Subtle floating gradient blobs — ambient, never distracting. */
export function AuroraBackground() {
  const { width, height } = Dimensions.get('window');

  return (
    <View style={[StyleSheet.absoluteFill, styles.noTouch]} pointerEvents="none">
      <LinearGradient colors={[...gradients.sky]} style={StyleSheet.absoluteFill} />
      <FloatingOrb
        size={width * 0.55}
        top={-width * 0.22}
        right={-width * 0.18}
        color="rgba(37,99,235,0.05)"
        duration={14000}
        delay={0}
        dx={12}
        dy={18}
      />
      <FloatingOrb
        size={width * 0.42}
        bottom={height * 0.08}
        left={-width * 0.2}
        color="rgba(14,165,233,0.04)"
        duration={18000}
        delay={2000}
        dx={-10}
        dy={-14}
      />
      <FloatingOrb
        size={width * 0.28}
        top={height * 0.35}
        right={width * 0.05}
        color="rgba(99,102,241,0.035)"
        duration={12000}
        delay={1000}
        dx={8}
        dy={-10}
      />
      <LinearGradient
        colors={['rgba(250,251,252,0)', colors.background]}
        style={styles.bottomFade}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  orb: { position: 'absolute', borderRadius: 9999 },
  noTouch: { pointerEvents: 'none' },
  bottomFade: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 80 },
});
