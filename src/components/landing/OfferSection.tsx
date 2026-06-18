import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Button } from '@/components/Button';
import { Logo } from '@/components/Logo';
import { useResponsive } from '@/hooks/useResponsive';
import { colors, gradients, radius, shadow, spacing, typography } from '@/theme';

export function OfferSection() {
  const router = useRouter();
  const { isDesktop, isPhone } = useResponsive();

  return (
    <LinearGradient
      colors={[colors.white, colors.primaryLight]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[styles.section, isPhone && styles.sectionPhone]}
    >
      <View style={[styles.inner, isDesktop && styles.innerDesktop]}>
        <View style={styles.copy}>
          <Logo size={48} />
          <Text style={styles.overline}>Започни днес</Text>
          <Text style={[styles.title, isPhone && styles.titlePhone]}>
            Повече клиенти. По-малко пропуснати обаждания.
          </Text>
          <Text style={styles.sub}>
            Настройка за 2 минути. Без договор. Първите обаждания — безплатно.
          </Text>
        </View>
        <View style={styles.actions}>
          <Button title="Започни безплатно" onPress={() => router.push('/(auth)/register')} style={styles.cta} />
          <Text style={styles.micro}>Без кредитна карта · Отменяш когато искаш</Text>
        </View>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  section: {
    borderRadius: radius.xxl,
    padding: spacing.xxxl,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    ...shadow.glow,
  },
  sectionPhone: { padding: spacing.xl },
  inner: { gap: spacing.xl },
  innerDesktop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  copy: { flex: 1, gap: spacing.md, minWidth: 0 },
  overline: { ...typography.overline },
  title: { ...typography.h1, color: colors.navy },
  titlePhone: { fontSize: 22, lineHeight: 28 },
  sub: { ...typography.bodyMuted, fontSize: 15, lineHeight: 24 },
  actions: { gap: spacing.md, minWidth: 280 },
  cta: { width: '100%', alignSelf: 'stretch' },
  micro: { ...typography.caption, textAlign: 'center', color: colors.textMuted },
});
