import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  AuroraBackground,
  Button,
  ContentWidth,
  FadeInUp,
  FloatingView,
  Logo,
  PulseGlow,
  Stagger,
} from '@/components';
import { useResponsive } from '@/hooks/useResponsive';
import { colors, gradients, motion, radius, shadow, spacing, typography } from '@/theme';
import { useAuth } from '@/context/AuthContext';

const STEPS = ['Обаждане', 'AI записва', 'Ти потвърждаваш'];

const FEATURES: {
  step: string;
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  text: string;
  tint: string;
}[] = [
  {
    step: '01',
    icon: 'call-outline',
    title: 'Прехвърляш обажданията',
    text: 'Към виртуалния номер на CallPi — отнема 30 секунди.',
    tint: colors.primary,
  },
  {
    step: '02',
    icon: 'sparkles-outline',
    title: 'Pi отговаря и записва',
    text: 'AI асистентът води разговора и резервира час автоматично.',
    tint: colors.accent,
  },
  {
    step: '03',
    icon: 'calendar-outline',
    title: 'Управляваш от dashboard',
    text: 'Виждаш, потвърждаваш и проследяваш всички резервации live.',
    tint: colors.sky,
  },
];

export default function Welcome() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { configured } = useAuth();
  const { logoSize, brandSize, isDesktop, isWide, isPhone, isCompact } = useResponsive();

  const logoCardSize = logoSize + (isCompact ? 24 : 40);
  const layoutVariant = isDesktop ? 'welcome' : 'full';

  return (
    <View style={styles.root}>
      <AuroraBackground />
      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          {
            paddingTop: insets.top + spacing.xl,
            paddingBottom: insets.bottom + spacing.xxxl,
            minHeight: isDesktop ? '100%' : undefined,
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <ContentWidth variant={layoutVariant}>
          <View style={[styles.page, isDesktop && styles.pageDesktop]}>
            {/* ── Left: brand + CTA ── */}
            <View style={[styles.brandCol, isDesktop && styles.brandColDesktop]}>
              <View style={[styles.logoStage, { width: logoCardSize + 40, height: logoCardSize + 40 }]}>
                <PulseGlow style={styles.glow}>
                  <View
                    style={[
                      styles.glowOrb,
                      {
                        width: logoCardSize,
                        height: logoCardSize,
                        borderRadius: logoCardSize / 2,
                      },
                    ]}
                  />
                </PulseGlow>
                <FloatingView amplitude={12} duration={3200}>
                  <LinearGradient
                    colors={[colors.white, colors.primaryLight]}
                    style={[
                      styles.logoCard,
                      {
                        width: logoCardSize,
                        height: logoCardSize,
                        borderRadius: logoCardSize * 0.26,
                      },
                    ]}
                  >
                    <Logo size={logoSize} tight />
                  </LinearGradient>
                </FloatingView>
              </View>

              <FadeInUp delay={motion.duration.fast} style={isDesktop ? styles.brandTextLeft : undefined}>
                <Text style={[styles.overline, isDesktop && styles.textLeft]}>AI Receptionist</Text>
                <Text style={[styles.brand, { fontSize: brandSize }, isDesktop && styles.textLeft]}>
                  Call<Text style={styles.brandAccent}>Pi</Text>
                </Text>
                <Text style={[styles.tagline, isDesktop && styles.taglineDesktop]}>
                  Твоят AI рецепционист, който вдига телефона, записва клиентите и пълни календара ти — без да
                  прекъсваш работа.
                </Text>
              </FadeInUp>

              {isDesktop ? (
                <FadeInUp delay={motion.duration.slow} style={styles.desktopActions}>
                  {!configured ? (
                    <View style={styles.notice}>
                      <Ionicons name="information-circle-outline" size={16} color={colors.warning} />
                      <Text style={styles.noticeText}>Firebase не е конфигуриран.</Text>
                    </View>
                  ) : null}
                  <View style={styles.ctaRow}>
                    <View style={styles.ctaPrimary}>
                      <Button
                        title="Създай акаунт"
                        onPress={() => router.push('/(auth)/register')}
                        icon={<Ionicons name="sparkles" size={18} color={colors.white} />}
                      />
                    </View>
                    <View style={styles.ctaSecondary}>
                      <Button
                        title="Влез"
                        variant="secondary"
                        onPress={() => router.push('/(auth)/login')}
                      />
                    </View>
                  </View>
                </FadeInUp>
              ) : null}
            </View>

            {/* ── Right: flow + features ── */}
            <View style={[styles.contentCol, isDesktop && styles.contentColDesktop]}>
              <FadeInUp delay={motion.duration.base}>
                <View style={[styles.flowBar, isPhone && styles.flowBarVertical]}>
                  {STEPS.map((label, i) => (
                    <React.Fragment key={label}>
                      <View style={[styles.flowItem, isPhone && styles.flowItemVertical]}>
                        <View style={styles.flowDot}>
                          <Text style={styles.flowNum}>{i + 1}</Text>
                        </View>
                        <Text style={styles.flowLabel} numberOfLines={2}>
                          {label}
                        </Text>
                        {!isPhone && i < STEPS.length - 1 ? (
                          <Ionicons
                            name="chevron-forward"
                            size={14}
                            color={colors.textMuted}
                            style={styles.flowArrow}
                          />
                        ) : null}
                      </View>
                      {isPhone && i < STEPS.length - 1 ? <View style={styles.flowConnector} /> : null}
                    </React.Fragment>
                  ))}
                </View>
              </FadeInUp>

              <Stagger
                initialDelay={motion.duration.base}
                step={90}
                style={[styles.features, isWide && styles.featuresWide]}
              >
                {FEATURES.map((f) => (
                  <View key={f.title} style={[styles.feature, isWide && styles.featureWide]}>
                    <View style={styles.featureTop}>
                      <Text style={styles.featureStep}>{f.step}</Text>
                      <View style={[styles.featureIcon, { backgroundColor: `${f.tint}1A` }]}>
                        <Ionicons name={f.icon} size={22} color={f.tint} />
                      </View>
                    </View>
                    <Text style={styles.featureTitle}>{f.title}</Text>
                    <Text style={styles.featureText}>{f.text}</Text>
                  </View>
                ))}
              </Stagger>

              {!isDesktop ? (
                <FadeInUp delay={motion.duration.slow} style={styles.actions}>
                  {!configured ? (
                    <View style={styles.notice}>
                      <Ionicons name="information-circle-outline" size={16} color={colors.warning} />
                      <Text style={styles.noticeText}>Firebase не е конфигуриран.</Text>
                    </View>
                  ) : null}
                  <Button
                    title="Създай акаунт"
                    onPress={() => router.push('/(auth)/register')}
                    icon={<Ionicons name="sparkles" size={18} color={colors.white} />}
                  />
                  <Button
                    title="Вече имам акаунт"
                    variant="secondary"
                    onPress={() => router.push('/(auth)/login')}
                  />
                </FadeInUp>
              ) : null}
            </View>
          </View>
        </ContentWidth>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background, overflow: 'hidden' },
  scroll: { flexGrow: 1, justifyContent: 'center', width: '100%' },

  page: { gap: spacing.xxxl },
  pageDesktop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.huge,
    paddingVertical: spacing.xxl,
  },

  brandCol: { alignItems: 'center', gap: spacing.xl },
  brandColDesktop: {
    flex: 1,
    alignItems: 'flex-start',
    maxWidth: 480,
    minWidth: 280,
  },
  brandTextLeft: { alignItems: 'flex-start', width: '100%' },

  logoStage: { alignItems: 'center', justifyContent: 'center', maxWidth: '100%' },
  glow: { position: 'absolute', alignItems: 'center', justifyContent: 'center' },
  glowOrb: { backgroundColor: 'rgba(79,195,247,0.30)' },
  logoCard: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.glassBorder,
    ...shadow.glow,
  },

  overline: { ...typography.overline, textAlign: 'center', marginBottom: spacing.xs },
  brand: {
    fontWeight: '800',
    color: colors.navy,
    letterSpacing: -2,
    textAlign: 'center',
  },
  brandAccent: { color: colors.primary },
  textLeft: { textAlign: 'left' as const },
  tagline: {
    ...typography.bodyMuted,
    textAlign: 'center',
    fontSize: 16,
    lineHeight: 26,
    marginTop: spacing.sm,
    maxWidth: 400,
  },
  taglineDesktop: { textAlign: 'left', maxWidth: 440, fontSize: 17 },

  contentCol: { gap: spacing.xl, width: '100%' },
  contentColDesktop: { flex: 1.1, minWidth: 0 },

  flowBar: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: colors.glass,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    width: '100%',
    ...shadow.soft,
  },
  flowBarVertical: {
    flexDirection: 'column',
    alignItems: 'stretch',
    borderRadius: radius.lg,
    paddingVertical: spacing.lg,
    gap: 0,
  },
  flowItem: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, flexShrink: 1 },
  flowItemVertical: { width: '100%', gap: spacing.sm, paddingVertical: spacing.xs },
  flowConnector: {
    width: 2,
    height: 12,
    backgroundColor: colors.borderStrong,
    alignSelf: 'center',
    marginVertical: 2,
    borderRadius: 1,
  },
  flowDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  flowNum: { color: colors.white, fontSize: 12, fontWeight: '800' },
  flowLabel: { ...typography.caption, color: colors.textSecondary, fontWeight: '700' },
  flowArrow: { marginHorizontal: 2 },

  features: { gap: spacing.md, width: '100%' },
  featuresWide: { flexDirection: 'row', flexWrap: 'wrap' },
  feature: {
    backgroundColor: colors.glass,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    padding: spacing.xl,
    gap: spacing.sm,
    ...shadow.soft,
    width: '100%',
    maxWidth: '100%',
  },
  featureWide: {
    flex: 1,
    minWidth: 260,
    maxWidth: '100%',
  },
  featureTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  featureStep: { ...typography.overline, color: colors.textMuted },
  featureIcon: {
    width: 48,
    height: 48,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureTitle: { ...typography.h3, fontSize: 17 },
  featureText: { ...typography.bodyMuted, fontSize: 14, lineHeight: 22 },

  desktopActions: { width: '100%', marginTop: spacing.md, gap: spacing.lg },
  ctaRow: { flexDirection: 'row', gap: spacing.md, width: '100%' },
  ctaPrimary: { flex: 1.2, minWidth: 160 },
  ctaSecondary: { flex: 1, minWidth: 120 },

  actions: { gap: spacing.md, width: '100%', marginTop: spacing.sm },
  notice: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.xs,
    backgroundColor: colors.warningSoft,
    padding: spacing.md,
    borderRadius: radius.md,
  },
  noticeText: { ...typography.caption, color: colors.warning, flex: 1, lineHeight: 16 },
});
