import React, { useEffect, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Button } from '@/components/Button';
import { AnimatedNumber, LivePulse, SlideInItem } from '@/components/premium';
import { FadeInUp, FloatingView, Stagger } from '@/components/motion';
import { useResponsive } from '@/hooks/useResponsive';
import { BRAND, colors, radius, shadow, spacing, typography } from '@/theme';

export function HeroSection() {
  const router = useRouter();
  const { isDesktop, isPhone } = useResponsive();

  return (
    <View style={[styles.section, isDesktop && styles.sectionDesktop]}>
      <FadeInUp style={[styles.copy, isDesktop && styles.copyDesktop]}>
        <Stagger step={36} initialDelay={0}>
          <View style={styles.eyebrow}>
            <LivePulse size={5} />
            <Text style={styles.eyebrowText}>
              Салони · барбершопи · клиники · 2 мин. до активиране
            </Text>
          </View>

          <Text style={[styles.headline, isPhone && styles.headlinePhone]}>
            Всяко пропуснато обаждане е изгубен приход.
          </Text>
          <Text style={[styles.headlineAccent, isPhone && styles.headlineAccentPhone]}>
            CallPi защитава прихода — 24/7.
          </Text>
          <Text style={[styles.sub, isPhone && styles.subPhone]}>
            Барбер срещу €16 средна резервация: 5 пропуснати/седм. = €320/мес. загуба. CallPi поема обажданията.
          </Text>

          <View style={[styles.ctaRow, isPhone && styles.ctaStack]}>
            <Button
              title="Активирай безплатно"
              onPress={() => router.push('/(auth)/register')}
              icon={<Ionicons name="arrow-forward" size={18} color={colors.white} />}
              style={isPhone ? styles.ctaFull : undefined}
            />
            {!isPhone ? (
              <Pressable
                onPress={() => {
                  if (Platform.OS === 'web') document.getElementById('pricing')?.scrollIntoView({ behavior: 'smooth' });
                }}
                style={styles.demoLink}
              >
                <Text style={styles.demoText}>Виж цените</Text>
                <Ionicons name="chevron-down" size={16} color={colors.primary} />
              </Pressable>
            ) : null}
          </View>
          <Text style={styles.ctaMicro}>
            Без карта · 14 дни без риск · Отменяш с 1 клик
          </Text>
        </Stagger>
      </FadeInUp>

      <FadeInUp delay={160} style={styles.visual}>
        <FloatingView amplitude={6} duration={4000}>
          <HeroPreview compact={isPhone} />
        </FloatingView>
      </FadeInUp>
    </View>
  );
}

function HeroPreview({ compact }: { compact?: boolean }) {
  const [revenue, setRevenue] = useState(1240);
  const [reservations, setReservations] = useState(12);
  const [showCall, setShowCall] = useState(true);

  useEffect(() => {
    const t1 = setInterval(() => {
      setRevenue((v) => v + Math.floor(Math.random() * 60 + 40));
      setReservations((v) => v + (Math.random() > 0.55 ? 1 : 0));
    }, 3800);
    const t2 = setInterval(() => setShowCall((v) => !v), 6000);
    return () => { clearInterval(t1); clearInterval(t2); };
  }, []);

  return (
    <View style={[styles.preview, compact && styles.previewCompact]}>
      <View style={styles.previewHeader}>
        <LivePulse size={5} />
        <Text style={styles.previewTitle}>Command Center</Text>
        <View style={styles.demoTag}><Text style={styles.demoTagText}>СИМУЛАЦИЯ</Text></View>
      </View>
      <View style={styles.previewMetrics}>
        <PreviewMetric label="Приход днес" value={revenue} suffix=" лв" accent />
        <PreviewMetric label="Резервации" value={reservations} />
      </View>
      {showCall ? (
        <SlideInItem index={0} style={styles.callCard}>
          <Ionicons name="call" size={16} color={colors.accent} />
          <View style={{ flex: 1 }}>
            <Text style={styles.callTitle}>CallPi отговаря</Text>
            <Text style={styles.callSub}>Клиент записва час · без теб</Text>
          </View>
          <LivePulse size={4} color={colors.success} />
        </SlideInItem>
      ) : null}
      <View style={styles.previewList}>
        {['Мария · 16:00 · 80 лв', 'Георги · 17:30 · 35 лв'].map((row, i) => (
          <SlideInItem key={row} index={i + 1} style={styles.previewRow}>
            <Ionicons name="checkmark-circle" size={14} color={colors.success} />
            <Text style={styles.previewRowText}>{row}</Text>
          </SlideInItem>
        ))}
      </View>
    </View>
  );
}

function PreviewMetric({ label, value, suffix = '', accent }: { label: string; value: number; suffix?: string; accent?: boolean }) {
  return (
    <View style={styles.metricBox}>
      <AnimatedNumber value={value} suffix={suffix} style={[styles.metricValue, accent && { color: colors.success }]} />
      <Text style={styles.metricLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: spacing.massive, paddingVertical: spacing.huge },
  sectionDesktop: { flexDirection: 'row', alignItems: 'center', gap: spacing.massive },
  copy: { gap: spacing.lg, flex: 1, minWidth: 0 },
  copyDesktop: { flex: 1, maxWidth: 520 },
  eyebrow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  eyebrowText: { ...typography.caption, fontWeight: '700', color: colors.textSecondary, letterSpacing: 0.3 },
  headline: { ...typography.display, fontSize: 44, lineHeight: 48 },
  headlinePhone: { fontSize: 32, lineHeight: 36, letterSpacing: -1.2 },
  headlineAccent: { ...typography.h1, fontSize: 28, color: colors.primaryDark, marginTop: -spacing.sm },
  headlineAccentPhone: { fontSize: 22 },
  sub: { ...typography.bodyMuted, fontSize: 17, lineHeight: 28, maxWidth: 480 },
  subPhone: { fontSize: 15 },
  ctaRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: spacing.lg, marginTop: spacing.sm },
  ctaStack: { flexDirection: 'column', alignItems: 'stretch' },
  ctaFull: { width: '100%' },
  demoLink: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingVertical: spacing.md },
  demoText: { ...typography.label, color: colors.primary, fontSize: 15 },
  ctaMicro: { ...typography.caption, color: colors.textMuted },
  visual: { flex: 1, width: '100%', maxWidth: 440, alignSelf: 'center' },
  preview: {
    backgroundColor: colors.glass,
    borderRadius: radius.xxl,
    padding: spacing.xl,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    gap: spacing.lg,
    ...shadow.luxury,
    ...(Platform.OS === 'web' ? ({ backdropFilter: 'blur(24px)' } as object) : {}),
  },
  previewCompact: { padding: spacing.lg },
  previewHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  previewTitle: { ...typography.label, color: colors.ink, flex: 1, fontWeight: '800', letterSpacing: 0.5 },
  aiActive: { backgroundColor: colors.successSoft, paddingHorizontal: spacing.sm, paddingVertical: 3, borderRadius: radius.pill },
  aiActiveText: { fontSize: 9, fontWeight: '800', color: colors.success, letterSpacing: 0.8 },
  demoTag: { backgroundColor: colors.surfaceMuted, paddingHorizontal: spacing.sm, paddingVertical: 3, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.border },
  demoTagText: { fontSize: 9, fontWeight: '800', color: colors.textMuted, letterSpacing: 0.8 },
  previewMetrics: { flexDirection: 'row', gap: spacing.md },
  metricBox: { flex: 1, backgroundColor: colors.surfaceMuted, borderRadius: radius.lg, padding: spacing.md, borderWidth: 1, borderColor: colors.border },
  metricValue: { fontSize: 24, fontWeight: '800', color: colors.ink, letterSpacing: -0.8 },
  metricLabel: { ...typography.caption, marginTop: 2, fontWeight: '600' },
  callCard: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, padding: spacing.md, backgroundColor: colors.accentSoft, borderRadius: radius.md },
  callTitle: { ...typography.label, fontSize: 13 },
  callSub: { ...typography.caption },
  previewList: { gap: spacing.sm },
  previewRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, padding: spacing.sm },
  previewRowText: { ...typography.body, flex: 1, fontSize: 13, fontWeight: '600' },
});
