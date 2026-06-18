import React, { useEffect, useRef, useState } from 'react';
import { Platform, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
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
import { colors, motion, radius } from '@/theme';

const EASE = Easing.bezier(0.22, 1, 0.36, 1);

export function PageFadeIn({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: ViewStyle | ViewStyle[];
}) {
  if (Platform.OS === 'web') {
    return <View style={[style, { flex: 1 }]}>{children}</View>;
  }
  return (
    <PageFadeInNative style={style}>{children}</PageFadeInNative>
  );
}

function PageFadeInNative({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: ViewStyle | ViewStyle[];
}) {
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withTiming(1, { duration: motion.duration.base, easing: EASE });
  }, [progress]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: progress.value,
    transform: [{ translateY: (1 - progress.value) * 12 }],
  }));

  return <Animated.View style={[style, { flex: 1 }, animatedStyle]}>{children}</Animated.View>;
}

export function HoverLift({
  children,
  style,
  disabled,
}: {
  children: React.ReactNode;
  style?: ViewStyle | ViewStyle[];
  disabled?: boolean;
}) {
  const scale = useSharedValue(1);
  const lift = useSharedValue(0);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }, { translateY: lift.value }],
  }));

  const hoverIn = () => {
    if (disabled) return;
    scale.value = withSpring(1.02, motion.springSoft);
    lift.value = withSpring(-4, motion.springSoft);
  };

  const hoverOut = () => {
    scale.value = withSpring(1, motion.springSoft);
    lift.value = withSpring(0, motion.springSoft);
  };

  return (
    <Animated.View
      style={[style, animatedStyle]}
      // @ts-expect-error RN Web mouse events
      onMouseEnter={hoverIn}
      onMouseLeave={hoverOut}
    >
      {children}
    </Animated.View>
  );
}

export function LivePulse({ size = 8, color = colors.success }: { size?: number; color?: string }) {
  const pulse = useSharedValue(0);

  useEffect(() => {
    pulse.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 1000, easing: Easing.inOut(Easing.ease) }),
        withTiming(0, { duration: 1000, easing: Easing.inOut(Easing.ease) }),
      ),
      -1,
      false,
    );
    return () => cancelAnimation(pulse);
  }, [pulse]);

  const ringStyle = useAnimatedStyle(() => ({
    opacity: 0.15 + pulse.value * 0.45,
    transform: [{ scale: 1 + pulse.value * 1.8 }],
  }));

  const dotStyle = useAnimatedStyle(() => ({
    opacity: 0.7 + pulse.value * 0.3,
  }));

  return (
    <View style={{ width: size * 2.5, height: size * 2.5, alignItems: 'center', justifyContent: 'center' }}>
      <Animated.View
        style={[
          {
            position: 'absolute',
            width: size * 2.5,
            height: size * 2.5,
            borderRadius: size * 1.25,
            backgroundColor: color,
          },
          ringStyle,
        ]}
      />
      <Animated.View
        style={[{ width: size, height: size, borderRadius: size / 2, backgroundColor: color }, dotStyle]}
      />
    </View>
  );
}

export function LiveBadge({ label = 'LIVE' }: { label?: string }) {
  return (
    <View style={liveStyles.badge}>
      <LivePulse size={6} />
      <Text style={liveStyles.text}>{label}</Text>
    </View>
  );
}

const liveStyles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.successSoft,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.pill,
  },
  text: { fontSize: 10, fontWeight: '800', color: colors.success, letterSpacing: 0.6 },
});

function AudioBar({ index, active }: { index: number; active: boolean }) {
  const h = useSharedValue(0.25);

  useEffect(() => {
    if (!active) {
      h.value = withTiming(0.2, { duration: 300 });
      return;
    }
    const peak = 0.35 + (index % 3) * 0.22;
    h.value = withDelay(
      index * 70,
      withRepeat(
        withSequence(
          withTiming(peak, { duration: 260 + index * 30, easing: Easing.inOut(Easing.ease) }),
          withTiming(0.12, { duration: 260 + index * 30, easing: Easing.inOut(Easing.ease) }),
        ),
        -1,
        true,
      ),
    );
    return () => cancelAnimation(h);
  }, [active, h, index]);

  const barStyle = useAnimatedStyle(() => ({
    height: 8 + h.value * 28,
    opacity: active ? 0.45 + h.value * 0.55 : 0.25,
  }));

  return <Animated.View style={[audioStyles.bar, barStyle]} />;
}

export function AudioBars({ active = true, bars = 5 }: { active?: boolean; bars?: number }) {
  const count = Math.min(Math.max(bars, 3), 9);
  return (
    <View style={audioStyles.row}>
      {Array.from({ length: count }, (_, i) => (
        <AudioBar key={i} index={i} active={active} />
      ))}
    </View>
  );
}

const audioStyles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-end', gap: 3, height: 36 },
  bar: { width: 4, borderRadius: 2, backgroundColor: colors.primary },
});

export function VoiceWave({ active = true }: { active?: boolean }) {
  return (
    <View style={waveStyles.wrap}>
      <AudioBars active={active} bars={7} />
      {active ? <LivePulse size={5} color={colors.accent} /> : null}
    </View>
  );
}

const waveStyles = StyleSheet.create({
  wrap: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8 },
});

export function ActiveGlow({
  active,
  children,
  style,
}: {
  active: boolean;
  children: React.ReactNode;
  style?: ViewStyle;
}) {
  const glow = useSharedValue(0);

  useEffect(() => {
    glow.value = active
      ? withRepeat(
          withSequence(
            withTiming(1, { duration: 2000, easing: Easing.inOut(Easing.ease) }),
            withTiming(0.35, { duration: 2000, easing: Easing.inOut(Easing.ease) }),
          ),
          -1,
          false,
        )
      : withTiming(0, { duration: 400 });
    return () => cancelAnimation(glow);
  }, [active, glow]);

  const glowStyle = useAnimatedStyle(() => ({ opacity: glow.value * 0.5 }));

  if (!active) return <View style={style}>{children}</View>;

  return (
    <View style={[style, { position: 'relative' }]}>
      <Animated.View
        pointerEvents="none"
        style={[
          StyleSheet.absoluteFill,
          { borderRadius: radius.xl, backgroundColor: colors.primary, margin: -3 },
          glowStyle,
        ]}
      />
      {children}
    </View>
  );
}

export function Skeleton({
  width = '100%',
  height = 16,
  style,
}: {
  width?: number | string;
  height?: number;
  style?: ViewStyle;
}) {
  const shimmer = useSharedValue(0);

  useEffect(() => {
    shimmer.value = withRepeat(withTiming(1, { duration: 1200, easing: Easing.inOut(Easing.ease) }), -1, true);
    return () => cancelAnimation(shimmer);
  }, [shimmer]);

  const animatedStyle = useAnimatedStyle(() => ({ opacity: 0.45 + shimmer.value * 0.35 }));

  return (
    <Animated.View
      style={[
        { width: width as number, height, borderRadius: radius.sm, backgroundColor: colors.border },
        animatedStyle,
        style,
      ]}
    />
  );
}

export function SkeletonDashboard() {
  return (
    <View style={{ gap: 12 }}>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <Skeleton style={{ flex: 1, height: 88, borderRadius: radius.lg }} />
        <Skeleton style={{ flex: 1, height: 88, borderRadius: radius.lg }} />
      </View>
      <Skeleton height={120} style={{ borderRadius: radius.xl }} />
      <Skeleton height={200} style={{ borderRadius: radius.xl }} />
    </View>
  );
}

export function SuccessPop({ visible, size = 22 }: { visible: boolean; size?: number }) {
  const scale = useSharedValue(0);

  useEffect(() => {
    scale.value = visible
      ? withSequence(withSpring(1.15, motion.spring), withSpring(1, motion.springSoft))
      : withTiming(0, { duration: 150 });
  }, [visible, scale]);

  const style = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: scale.value,
  }));

  return (
    <Animated.View style={[{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }, style]}>
      <View
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: colors.successSoft,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Text style={{ color: colors.success, fontWeight: '800', fontSize: size * 0.55 }}>✓</Text>
      </View>
    </Animated.View>
  );
}

export function AnimatedNumber({
  value,
  suffix = '',
  prefix = '',
  duration = motion.duration.slow,
  style,
  decimals = 0,
}: {
  value: number;
  suffix?: string;
  prefix?: string;
  duration?: number;
  style?: object;
  decimals?: number;
}) {
  const [display, setDisplay] = useState(`${prefix}0${suffix}`);
  const prev = useRef(0);

  useEffect(() => {
    const startVal = prev.current;
    const endVal = value;
    const start = Date.now();
    const tick = () => {
      const t = Math.min(1, (Date.now() - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const current = startVal + (endVal - startVal) * eased;
      setDisplay(`${prefix}${decimals ? current.toFixed(decimals) : Math.round(current)}${suffix}`);
      if (t < 1) requestAnimationFrame(tick);
      else prev.current = endVal;
    };
    requestAnimationFrame(tick);
  }, [value, duration, prefix, suffix, decimals]);

  return <Text style={style}>{display}</Text>;
}

export function SlideInItem({
  children,
  index = 0,
  style,
}: {
  children: React.ReactNode;
  index?: number;
  style?: ViewStyle;
}) {
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withDelay(index * 80, withTiming(1, { duration: motion.duration.base, easing: EASE }));
  }, [index, progress]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: progress.value,
    transform: [{ translateX: (1 - progress.value) * -16 }],
  }));

  return <Animated.View style={[style, animatedStyle]}>{children}</Animated.View>;
}

const FAKE_EVENTS = [
  { icon: 'calendar' as const, text: 'Мария запази час за 16:00', tone: colors.primary },
  { icon: 'call' as const, text: 'Ново входящо обаждане', tone: colors.accent },
  { icon: 'checkmark-circle' as const, text: 'Резервация потвърдена', tone: colors.success },
  { icon: 'person-add' as const, text: 'Георги — нова резервация', tone: colors.primary },
  { icon: 'sparkles' as const, text: 'CallPi записа клиент автоматично', tone: colors.success },
];

export function LiveActivityFeed({ enabled = true }: { enabled?: boolean }) {
  const [events, setEvents] = useState<{ id: number; icon: (typeof FAKE_EVENTS)[0]['icon']; text: string; tone: string }[]>([]);
  const idRef = useRef(0);

  useEffect(() => {
    if (!enabled) return;
    const add = () => {
      const ev = FAKE_EVENTS[Math.floor(Math.random() * FAKE_EVENTS.length)];
      const id = ++idRef.current;
      setEvents((prev) => [{ id, ...ev }, ...prev].slice(0, 4));
    };
    add();
    const interval = setInterval(add, 4200);
    return () => clearInterval(interval);
  }, [enabled]);

  if (!enabled || events.length === 0) return null;

  return (
    <View style={feedStyles.wrap}>
      <View style={feedStyles.head}>
        <LivePulse size={5} />
        <Text style={feedStyles.headText}>Пример · активен бизнес с CallPi</Text>
      </View>
      {events.map((ev, i) => (
        <SlideInItem key={ev.id} index={i} style={feedStyles.row}>
          <View style={[feedStyles.icon, { backgroundColor: `${ev.tone}18` }]}>
            <Ionicons name={ev.icon} size={14} color={ev.tone} />
          </View>
          <Text style={feedStyles.text}>{ev.text}</Text>
        </SlideInItem>
      ))}
    </View>
  );
}

const feedStyles = StyleSheet.create({
  wrap: {
    gap: 10,
    padding: 16,
    borderRadius: radius.xl,
    backgroundColor: colors.glass,
    borderWidth: 1,
    borderColor: colors.glassBorder,
  },
  head: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 },
  headText: { fontSize: 12, fontWeight: '700', color: colors.textSecondary, letterSpacing: 0.3 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  icon: { width: 28, height: 28, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  text: { flex: 1, fontSize: 13, fontWeight: '600', color: colors.text },
});
