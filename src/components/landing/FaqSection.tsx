import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useResponsive } from '@/hooks/useResponsive';
import { colors, radius, spacing, typography } from '@/theme';

const FAQ = [
  {
    q: 'Трябва ли ми нов телефон или приложение?',
    a: 'Не. Пренасочваш обажданията от съществуващия си номер — 30 секунди в настройките на телефона.',
  },
  {
    q: 'Колко струва след пробния период?',
    a: 'От €39/мес. (Solo). Pro е €79/мес. — една спасена резервация покрива абонамента.',
  },
  {
    q: 'Какво ако не активирам пренасочването?',
    a: 'CallPi не получава обаждания. След регистрация показваме точните 3 стъпки — повечето клиенти активират за под 2 минути.',
  },
  {
    q: 'Клиентите разбират ли, че не говорят с човек?',
    a: 'CallPi се представя като AI асистент на бизнеса. Разговорът е естествен на български — без объркване.',
  },
  {
    q: 'Мога ли да спра по всяко време?',
    a: 'Да. Без договор. Спираш пренасочването с един код — CallPi спира веднага.',
  },
  {
    q: 'Работи ли извън работно време?',
    a: 'Да. CallPi е 24/7 — вечерните и уикенд обаждания също се записват.',
  },
  {
    q: 'Колко време отнема настройката?',
    a: 'Регистрация + име на салона + пренасочване = под 3 минути.',
  },
];

export function FaqSection() {
  const { isPhone } = useResponsive();
  const [open, setOpen] = useState<number | null>(0);

  return (
    <View style={styles.section}>
      <Text style={styles.overline}>Въпроси</Text>
      <Text style={[styles.title, isPhone && styles.titlePhone]}>Често задавани въпроси</Text>
      <View style={styles.list}>
        {FAQ.map((item, i) => {
          const expanded = open === i;
          return (
            <Pressable
              key={item.q}
              style={[styles.item, expanded && styles.itemOpen]}
              onPress={() => setOpen(expanded ? null : i)}
            >
              <View style={styles.itemHead}>
                <Text style={styles.question}>{item.q}</Text>
                <Ionicons name={expanded ? 'chevron-up' : 'chevron-down'} size={18} color={colors.textMuted} />
              </View>
              {expanded ? <Text style={styles.answer}>{item.a}</Text> : null}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { paddingVertical: spacing.huge, gap: spacing.lg },
  overline: { ...typography.overline, textAlign: 'center' },
  title: { ...typography.h1, textAlign: 'center' },
  titlePhone: { fontSize: 24, lineHeight: 30 },
  list: { gap: spacing.sm, marginTop: spacing.md },
  item: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  itemOpen: { borderColor: colors.primarySoft, backgroundColor: colors.primaryLight },
  itemHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md },
  question: { ...typography.body, fontWeight: '700', flex: 1, fontSize: 15 },
  answer: { ...typography.bodyMuted, marginTop: spacing.md, fontSize: 14, lineHeight: 22 },
});
