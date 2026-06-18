import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AuroraBackground } from '@/components/AuroraBackground';
import { ContentWidth } from '@/components/ContentWidth';
import { TrustBar } from '@/components/landing/TrustBar';
import { ScrollReveal } from '@/components/ScrollReveal';
import { FadeInUp } from '@/components/motion';
import {
  CompareSection,
  ConversationDemoSection,
  CtaSection,
  FaqSection,
  HeroSection,
  HowItWorksSection,
  ObjectionSection,
  StickyLandingCta,
  LandingFooter,
  LandingHeader,
  PricingSection,
  RoiCalculatorSection,
  SocialProofSection,
  TestimonialSection,
} from '@/components/landing';
import { colors, spacing } from '@/theme';

export default function LandingPage() {
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.root}>
      <AuroraBackground />
      <FadeInUp duration={400}>
        <LandingHeader />
      </FadeInUp>
      <ScrollView
        style={styles.scroll}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: insets.bottom + spacing.xxxl + 80, flexGrow: 1 }}
      >
        <ContentWidth variant="welcome">
          <HeroSection />
          <TrustBar />
          <ScrollReveal delay={0}>
            <HowItWorksSection />
          </ScrollReveal>
          <ScrollReveal delay={80}>
            <ConversationDemoSection />
          </ScrollReveal>
          <ScrollReveal delay={60}>
            <SocialProofSection />
          </ScrollReveal>
          <ScrollReveal delay={80}>
            <PricingSection />
          </ScrollReveal>
          <ScrollReveal delay={60}>
            <CompareSection />
          </ScrollReveal>
          <ScrollReveal delay={100}>
            <RoiCalculatorSection />
          </ScrollReveal>
          <ScrollReveal delay={60}>
            <ObjectionSection />
          </ScrollReveal>
          <ScrollReveal delay={80}>
            <TestimonialSection />
          </ScrollReveal>
          <ScrollReveal delay={60}>
            <FaqSection />
          </ScrollReveal>
          <ScrollReveal delay={100} y={20}>
            <CtaSection />
          </ScrollReveal>
          <LandingFooter />
        </ContentWidth>
      </ScrollView>
      <StickyLandingCta />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background, overflow: 'hidden' },
  scroll: { flex: 1 },
});
