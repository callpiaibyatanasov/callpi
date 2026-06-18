import React from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from '@/components/Button';
import { useResponsive } from '@/hooks/useResponsive';
import { colors, shadow, spacing } from '@/theme';

/** Mobile conversion: single CTA always visible while scrolling. */
export function StickyLandingCta() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { isPhone } = useResponsive();

  if (Platform.OS !== 'web' && !isPhone) return null;
  if (!isPhone) return null;

  return (
    <View style={[styles.wrap, { paddingBottom: insets.bottom + spacing.sm }]}>
      <Button
        title="Активирай безплатно · 2 мин"
        onPress={() => router.push('/(auth)/register')}
        style={styles.btn}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'fixed' as never,
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    backgroundColor: colors.glass,
    borderTopWidth: 1,
    borderTopColor: colors.glassBorder,
    zIndex: 100,
    ...shadow.card,
    ...(Platform.OS === 'web' ? ({ backdropFilter: 'blur(16px)' } as object) : {}),
  },
  btn: { width: '100%' },
});
