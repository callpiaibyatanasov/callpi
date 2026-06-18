import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Button } from './Button';
import { Card } from './Card';
import { useTrial } from '@/hooks/useTrial';
import { colors, spacing, typography } from '@/theme';

export function TrialBanner() {
  const router = useRouter();
  const { ready, daysLeft, expired, urgent } = useTrial();

  if (!ready || (!expired && !urgent && daysLeft > 7)) return null;

  if (expired) {
    return (
      <Card style={styles.expired} accent>
        <View style={styles.row}>
          <Ionicons name="lock-closed" size={20} color={colors.danger} />
          <View style={styles.body}>
            <Text style={styles.title}>Пробният период приключи</Text>
            <Text style={styles.text}>CallPi продължава да работи след абонамент. Избери план, за да не спреш обажданията.</Text>
            <Button title="Избери план" size="md" onPress={() => router.push('/(app)/pricing' as never)} style={styles.cta} />
          </View>
        </View>
      </Card>
    );
  }

  return (
    <Card style={[styles.trial, urgent && styles.trialUrgent]} hoverable={false}>
      <View style={styles.row}>
        <Ionicons name="time-outline" size={20} color={urgent ? colors.warning : colors.primary} />
        <View style={styles.body}>
          <Text style={styles.title}>
            {urgent ? `Остават ${daysLeft} дни от пробния период` : `${daysLeft} дни безплатно`}
          </Text>
          <Text style={styles.text}>
            {urgent
              ? 'Активирай пренасочването днес — иначе няма как да оцениш CallPi преди плащане.'
              : 'Тествай без риск. Плащаш, когато видиш първи резултат.'}
          </Text>
        </View>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  trial: { backgroundColor: colors.primaryLight, borderColor: colors.primarySoft },
  trialUrgent: { backgroundColor: colors.warningSoft, borderColor: 'rgba(217,119,6,0.25)' },
  expired: { backgroundColor: colors.dangerSoft, borderColor: 'rgba(220,38,38,0.2)' },
  row: { flexDirection: 'row', gap: spacing.md, alignItems: 'flex-start' },
  body: { flex: 1, gap: spacing.xs },
  title: { ...typography.h3, fontSize: 15 },
  text: { ...typography.bodyMuted, fontSize: 13, lineHeight: 19 },
  cta: { alignSelf: 'flex-start', marginTop: spacing.sm },
});
