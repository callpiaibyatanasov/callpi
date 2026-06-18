import React, { useEffect, useRef, useState } from 'react';
import { Dimensions, NativeScrollEvent, NativeSyntheticEvent, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useResponsive } from '@/hooks/useResponsive';
import { colors, radius, shadow, spacing, typography } from '@/theme';

const TESTIMONIALS = [
  {
    initials: 'ИГ',
    quote: 'CallPi промени начина, по който работим. Резервациите нараснаха с 35% без допълнителен труд.',
    name: 'Ивана Георгиева',
    role: 'Beauty Studio · София',
  },
  {
    initials: 'ДК',
    quote: 'Клиентите записват час дори когато съм зает. Върнах 2–3 резервации седмично само от пропуснати обаждания.',
    name: 'Димитър Костов',
    role: 'Barber Shop · Пловдив',
  },
  {
    initials: 'МП',
    quote: 'Настройката отне минути. Вече не губя време в телефонни разговори по време на процедури.',
    name: 'Мария Петрова',
    role: 'Nail Studio · Варна',
  },
  {
    initials: 'АС',
    quote: 'Pro планът си заслужава — AI-ят записва клиенти 24/7 и таблото ми показва всичко на живо.',
    name: 'Александър Стоянов',
    role: 'Клиника · Бургас',
  },
];

export function TestimonialSection() {
  const { isPhone } = useResponsive();
  const [index, setIndex] = useState(0);
  const scrollRef = useRef<ScrollView>(null);
  const width = Dimensions.get('window').width;
  const cardWidth = Math.min(width - 48, 400);

  useEffect(() => {
    const id = setInterval(() => {
      setIndex((i) => {
        const next = (i + 1) % TESTIMONIALS.length;
        scrollRef.current?.scrollTo({ x: next * (cardWidth + spacing.md), animated: true });
        return next;
      });
    }, 5000);
    return () => clearInterval(id);
  }, [cardWidth]);

  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const x = e.nativeEvent.contentOffset.x;
    const i = Math.round(x / (cardWidth + spacing.md));
    if (i !== index && i >= 0 && i < TESTIMONIALS.length) setIndex(i);
  };

  return (
    <View style={[styles.section, isPhone && styles.sectionPhone]}>
      <Text style={styles.overline}>Отзиви</Text>
      <Text style={[styles.title, isPhone && styles.titlePhone]}>Pilot отзиви · Q1 2026</Text>

      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled={false}
        decelerationRate="fast"
        snapToInterval={cardWidth + spacing.md}
        showsHorizontalScrollIndicator={false}
        onScroll={onScroll}
        scrollEventThrottle={16}
        contentContainerStyle={styles.scrollContent}
      >
        {TESTIMONIALS.map((t) => (
          <View key={t.name} style={[styles.quoteCard, { width: cardWidth }]}>
            <View style={styles.stars}>
              {[1, 2, 3, 4, 5].map((n) => (
                <Ionicons key={n} name="star" size={14} color={colors.warning} />
              ))}
            </View>
            <Text style={styles.quote}>„{t.quote}"</Text>
            <View style={styles.authorRow}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{t.initials}</Text>
              </View>
              <View>
                <Text style={styles.author}>{t.name}</Text>
                <Text style={styles.role}>{t.role}</Text>
              </View>
            </View>
          </View>
        ))}
      </ScrollView>

      <View style={styles.dots}>
        {TESTIMONIALS.map((_, i) => (
          <View key={i} style={[styles.dot, i === index && styles.dotActive]} />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { paddingVertical: spacing.huge, gap: spacing.lg },
  sectionPhone: { paddingVertical: spacing.xxxl },
  overline: { ...typography.overline, textAlign: 'center' },
  title: { ...typography.h1, textAlign: 'center', fontSize: 32 },
  titlePhone: { fontSize: 24, lineHeight: 30 },
  scrollContent: { paddingHorizontal: spacing.lg, gap: spacing.md },
  quoteCard: {
    backgroundColor: colors.glass,
    borderRadius: radius.xxl,
    padding: spacing.xl,
    gap: spacing.md,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    ...shadow.soft,
  },
  stars: { flexDirection: 'row', gap: 2 },
  quote: { ...typography.body, fontSize: 16, lineHeight: 26, color: colors.text, minHeight: 100 },
  authorRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontWeight: '800', color: colors.primaryDark, fontSize: 15 },
  author: { ...typography.label, color: colors.text },
  role: { ...typography.caption, color: colors.textMuted },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: spacing.sm },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.border },
  dotActive: { width: 24, backgroundColor: colors.primary },
});
