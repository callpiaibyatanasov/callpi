import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { Button } from './Button';
import { Card } from './Card';
import { VoiceWave } from './premium';
import { DEFAULT_AVG_BOOKING_EUR, defaultBarberEmptyStateCopy, formatEur, scenarioAtConversion } from '@/constants/roi';
import { colors, gradients, spacing, typography } from '@/theme';

interface AiOrbEmptyStateProps {
  onAction?: () => void;
  actionLabel?: string;
  roiMessage?: string;
}

export function AiOrbEmptyState({
  onAction,
  actionLabel = 'Активирай AI рецепциониста',
  roiMessage,
}: AiOrbEmptyStateProps) {
  const rotate = useSharedValue(0);
  const glow = useSharedValue(0);

  useEffect(() => {
    rotate.value = withRepeat(withTiming(360, { duration: 14000, easing: Easing.linear }), -1, false);
    glow.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 2400, easing: Easing.inOut(Easing.ease) }),
        withTiming(0.35, { duration: 2400, easing: Easing.inOut(Easing.ease) }),
      ),
      -1,
      false,
    );
    return () => { cancelAnimation(rotate); cancelAnimation(glow); };
  }, [rotate, glow]);

  const ringStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${rotate.value}deg` }] }));
  const glowStyle = useAnimatedStyle(() => ({
    opacity: 0.2 + glow.value * 0.5,
    transform: [{ scale: 0.9 + glow.value * 0.14 }],
  }));

  const loss = scenarioAtConversion(5, DEFAULT_AVG_BOOKING_EUR, 1);
  const copy = roiMessage ?? defaultBarberEmptyStateCopy();

  return (
    <Card glass style={styles.wrap} hoverable={false}>
      <View style={styles.orbWrap}>
        <Animated.View style={[styles.glow, glowStyle]} />
        <Animated.View style={[styles.ring, ringStyle]}>
          <LinearGradient colors={[...gradients.ai]} style={styles.ringGradient} />
        </Animated.View>
        <View style={styles.orbCore}>
          <Ionicons name="sparkles" size={32} color={colors.white} />
        </View>
      </View>

      <Text style={styles.kicker}>ЗАГУБЕН ПРИХОД · EUR</Text>
      <Text style={styles.title}>Още няма резервации</Text>
      <Text style={styles.sub}>{copy}</Text>
      <Text style={styles.math}>
        5/седм. × {formatEur(DEFAULT_AVG_BOOKING_EUR)} × 4 седм. = {formatEur(loss.month)}/мес. на риск
      </Text>

      <VoiceWave active />

      {onAction ? <Button title={actionLabel} onPress={onAction} style={styles.cta} /> : null}
      <Text style={styles.micro}>2 минути настройка · без технически познания</Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', gap: spacing.lg, paddingVertical: spacing.massive },
  orbWrap: { width: 128, height: 128, alignItems: 'center', justifyContent: 'center' },
  glow: { position: 'absolute', width: 150, height: 150, borderRadius: 75, backgroundColor: colors.primary },
  ring: { position: 'absolute', width: 116, height: 116, borderRadius: 58, padding: 3 },
  ringGradient: { flex: 1, borderRadius: 58, opacity: 0.9 },
  orbCore: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...({ boxShadow: '0 12px 40px rgba(79,70,229,0.4)' } as object),
  },
  kicker: { ...typography.overline, fontSize: 10, letterSpacing: 2 },
  title: { ...typography.h2, textAlign: 'center', fontSize: 24 },
  sub: { ...typography.bodyMuted, textAlign: 'center', maxWidth: 340, lineHeight: 24, fontSize: 15 },
  math: { ...typography.caption, fontWeight: '700', color: colors.danger, textAlign: 'center' },
  cta: { width: '100%', alignSelf: 'stretch' },
  micro: { ...typography.caption, textAlign: 'center', color: colors.textMuted },
});
