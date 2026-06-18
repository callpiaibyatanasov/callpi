import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Button } from './Button';
import { Card } from './Card';
import { colors, radius, spacing, typography } from '@/theme';

interface SetupProgressProps {
  accountReady: boolean;
  forwardingCopied: boolean;
  firstCallDone: boolean;
}

/** Blocks churn: user sees exactly what's left before CallPi works. */
export function SetupProgress({ accountReady, forwardingCopied, firstCallDone }: SetupProgressProps) {
  const router = useRouter();

  if (firstCallDone) return null;

  const steps = [
    { label: 'Акаунт създаден', done: accountReady },
    { label: 'Номер копиран', done: forwardingCopied },
    { label: 'Първо обаждане', done: firstCallDone },
  ];
  const doneCount = steps.filter((s) => s.done).length;
  const remaining = 3 - doneCount;

  const title = forwardingCopied
    ? 'Направи тестово обаждане'
    : 'CallPi още не работи';
  const sub = forwardingCopied
    ? 'Номерът е копиран. Пренасочи и набери — CallPi записва първия клиент.'
    : `Без пренасочване няма резервации. Остават ${remaining} стъпки.`;

  return (
    <Card style={styles.wrap} accent>
      <View style={styles.head}>
        <Text style={styles.kicker}>АКТИВИРАНЕ · {doneCount}/3</Text>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.sub}>{sub}</Text>
      </View>
      <View style={styles.steps}>
        {steps.map((s) => (
          <View key={s.label} style={styles.step}>
            <View style={[styles.dot, s.done && styles.dotDone]}>
              <Ionicons name={s.done ? 'checkmark' : 'ellipse-outline'} size={14} color={s.done ? colors.white : colors.textMuted} />
            </View>
            <Text style={[styles.stepLabel, s.done && styles.stepDone]}>{s.label}</Text>
          </View>
        ))}
      </View>
      <Button
        title={forwardingCopied ? 'Тестово обаждане' : 'Довърши активирането'}
        size="md"
        onPress={() => router.push('/(app)/assistant' as never)}
      />
    </Card>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.lg },
  head: { gap: spacing.xs },
  kicker: { ...typography.overline, fontSize: 10 },
  title: { ...typography.h3, fontSize: 17 },
  sub: { ...typography.bodyMuted, fontSize: 14, lineHeight: 20 },
  steps: { gap: spacing.sm },
  step: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  dot: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  dotDone: { backgroundColor: colors.success, borderColor: colors.success },
  stepLabel: { ...typography.body, fontWeight: '600', fontSize: 14, color: colors.textSecondary },
  stepDone: { color: colors.text },
});
