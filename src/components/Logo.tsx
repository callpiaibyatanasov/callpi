import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { colors } from '@/theme';

interface LogoProps {
  size?: number;
  showWordmark?: boolean;
  /** Tighter crop hides the source image's whitespace for small marks. */
  tight?: boolean;
}

const SOURCE = require('../../assets/logo.png');

/**
 * Brand logo mark. Renders the real CallPi assistant artwork and is reused
 * across headers, onboarding and the welcome hero.
 */
export function Logo({ size = 64, showWordmark = false, tight = true }: LogoProps) {
  // Source art is landscape with generous padding; scale up and clip so the
  // robot fills the requested square when `tight`.
  const boxScale = tight ? 1.85 : 1;

  return (
    <View style={styles.row}>
      <View style={[styles.clip, { width: size, height: size, borderRadius: size * 0.28 }]}>
        <Image
          source={SOURCE}
          resizeMode="contain"
          style={{ width: size * boxScale, height: size * boxScale }}
        />
      </View>
      {showWordmark ? (
        <Text style={[styles.wordmark, { fontSize: size * 0.42 }]}>
          Call<Text style={{ color: colors.primary }}>Pi</Text>
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  clip: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  wordmark: { fontWeight: '800', color: colors.navy, letterSpacing: -0.5 },
});
