import React from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Logo } from '@/components/Logo';
import { Button } from '@/components/Button';
import { LAYOUT, useResponsive } from '@/hooks/useResponsive';
import { colors, shadow, spacing, typography } from '@/theme';

export function LandingHeader() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { isPhone, isCompact } = useResponsive();

  return (
    <View style={[styles.wrap, { paddingTop: insets.top + spacing.sm }]}>
      <View style={[styles.bar, isCompact && styles.barCompact]}>
        <Pressable onPress={() => router.push('/')} style={styles.logoBtn}>
          <Logo size={isCompact ? 32 : isPhone ? 36 : 40} showWordmark={!isCompact} />
        </Pressable>

        {!isPhone ? (
          <View style={styles.nav}>
            <Pressable onPress={() => Platform.OS === 'web' && document.getElementById('demo')?.scrollIntoView({ behavior: 'smooth' })}>
              <Text style={styles.navLink}>Продукт</Text>
            </Pressable>
            <Pressable onPress={() => Platform.OS === 'web' && document.getElementById('pricing')?.scrollIntoView({ behavior: 'smooth' })}>
              <Text style={styles.navLink}>Цени</Text>
            </Pressable>
          </View>
        ) : (
          <Pressable onPress={() => Platform.OS === 'web' && document.getElementById('pricing')?.scrollIntoView({ behavior: 'smooth' })} hitSlop={8}>
            <Text style={styles.navLink}>Цени</Text>
          </Pressable>
        )}

        <View style={[styles.actions, isCompact && styles.actionsCompact]}>
          <Pressable onPress={() => router.push('/(auth)/login')} hitSlop={8}>
            <Text style={styles.login}>Вход</Text>
          </Pressable>
          <View style={styles.registerWrap}>
            <Button
              title={isPhone ? 'Започни' : 'Активирай безплатно'}
              size="md"
              onPress={() => router.push('/(auth)/register')}
            />
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    backgroundColor: colors.glass,
    borderBottomWidth: 1,
    borderBottomColor: colors.glassBorder,
    ...shadow.card,
    zIndex: 20,
    ...(Platform.OS === 'web' ? ({ backdropFilter: 'blur(20px)' } as object) : {}),
  },
  bar: {
    width: '100%',
    maxWidth: LAYOUT.welcome,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
    gap: spacing.md,
  },
  barCompact: { paddingHorizontal: spacing.md },
  logoBtn: { flexShrink: 0 },
  nav: { flexDirection: 'row', gap: spacing.xxl, flex: 1, justifyContent: 'center' },
  navLink: { ...typography.label, color: colors.textSecondary, fontSize: 14 },
  actions: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg },
  actionsCompact: { gap: spacing.sm },
  login: { ...typography.label, color: colors.textSecondary, fontSize: 14 },
  registerWrap: { flexShrink: 0 },
});
