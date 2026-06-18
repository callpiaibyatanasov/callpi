import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { Button } from '@/components/Button';
import { useResponsive } from '@/hooks/useResponsive';
import { BRAND, colors, gradients, radius, spacing, typography } from '@/theme';

export function CtaSection() {
  const router = useRouter();
  const { isDesktop, isPhone } = useResponsive();

  return (
    <View style={styles.wrap}>
      <LinearGradient
        colors={[...gradients.dark]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.section, isPhone && styles.sectionPhone]}
      >
        <View style={[styles.inner, isDesktop && styles.innerDesktop]}>
          <View style={styles.copy}>
            <Text style={styles.overline}>14 дни без риск · без договор</Text>
            <Text style={[styles.title, isPhone && styles.titlePhone]}>
              Спри да губиш пари от пропуснати обаждания
            </Text>
            <Text style={styles.sub}>
              {BRAND.roiLine} От €39/мес. · 14 дни без риск.
            </Text>
          </View>
          <Button
            title="Активирай безплатно"
            onPress={() => router.push('/(auth)/register')}
            style={isPhone ? styles.ctaFull : styles.cta}
          />
        </View>
        <View style={styles.trust}>
          <Text style={styles.trustItem}>🔒 GDPR</Text>
          <Text style={styles.trustItem}>🇪🇺 EU</Text>
          <Text style={styles.trustItem}>⚡ 2 min setup</Text>
          <Text style={styles.trustItem}>✕ No contract</Text>
        </View>
      </LinearGradient>
      <Text style={styles.copyright}>© {new Date().getFullYear()} CallPi · AI Receptionist Platform</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginTop: spacing.xl, gap: spacing.xl },
  section: { borderRadius: radius.xxl, padding: spacing.xxxl, gap: spacing.xl },
  sectionPhone: { padding: spacing.xl },
  inner: { gap: spacing.xxl },
  innerDesktop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  copy: { flex: 1, gap: spacing.md, minWidth: 0 },
  overline: { ...typography.overline, color: 'rgba(255,255,255,0.5)' },
  title: { ...typography.h1, color: colors.white, fontSize: 32 },
  titlePhone: { fontSize: 26, lineHeight: 32 },
  sub: { ...typography.bodyMuted, color: 'rgba(255,255,255,0.7)', fontSize: 16, lineHeight: 26 },
  cta: { minWidth: 260 },
  ctaFull: { width: '100%', alignSelf: 'stretch' },
  trust: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: spacing.lg },
  trustItem: { ...typography.caption, color: 'rgba(255,255,255,0.45)', fontWeight: '600' },
  copyright: { ...typography.caption, textAlign: 'center', color: colors.textMuted },
});
