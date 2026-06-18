import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Button } from './Button';
import { Card } from './Card';
import { colors, spacing, typography } from '@/theme';

interface QuickActivationCardProps {
  aiCalls: number;
}

export function QuickActivationCard({ aiCalls }: QuickActivationCardProps) {
  const router = useRouter();
  if (aiCalls > 0) return null;

  return (
    <Card style={styles.wrap} accent>
      <View style={styles.row}>
        <Ionicons name="call" size={22} color={colors.warning} />
        <View style={styles.body}>
          <Text style={styles.title}>CallPi не е тестван</Text>
          <Text style={styles.sub}>Настройките са готови. Остава пренасочване — 30 сек.</Text>
          <Button title="Активирай" size="md" onPress={() => router.push('/(app)/assistant' as never)} style={styles.cta} />
        </View>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  wrap: { backgroundColor: colors.warningSoft, borderColor: 'rgba(217,119,6,0.2)' },
  row: { flexDirection: 'row', gap: spacing.md },
  body: { flex: 1, gap: spacing.xs },
  title: { ...typography.h3, fontSize: 15 },
  sub: { ...typography.bodyMuted, fontSize: 13, lineHeight: 18 },
  cta: { alignSelf: 'flex-start', marginTop: spacing.xs },
});
