import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Card } from './Card';
import { colors, spacing, typography } from '@/theme';

interface MonthlyWinsProps {
  aiBookings: number;
  aiRevenue: number;
  missedCallsPrevented?: number;
}

/** Retention: concrete wins a salon owner can tell their accountant. */
export function MonthlyWins({ aiBookings, aiRevenue, missedCallsPrevented }: MonthlyWinsProps) {
  const wins = useMemo(() => {
    const list: string[] = [];
    if (aiBookings > 0) list.push(`${aiBookings} клиента записани без да вдигаш телефона`);
    if (aiRevenue > 0) list.push(`${aiRevenue} лв приход от AI резервации`);
    if (missedCallsPrevented && missedCallsPrevented > 0) {
      list.push(`${missedCallsPrevented} обаждания поети извън работно време`);
    }
    return list;
  }, [aiBookings, aiRevenue, missedCallsPrevented]);

  if (wins.length === 0) return null;

  return (
    <Card glass style={styles.wrap} hoverable={false}>
      <View style={styles.head}>
        <Ionicons name="ribbon" size={18} color={colors.primary} />
        <Text style={styles.title}>Победи този месец</Text>
      </View>
      {wins.map((w) => (
        <View key={w} style={styles.row}>
          <Ionicons name="checkmark-circle" size={16} color={colors.success} />
          <Text style={styles.text}>{w}</Text>
        </View>
      ))}
    </Card>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.md },
  head: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  title: { ...typography.h3, fontSize: 15 },
  row: { flexDirection: 'row', gap: spacing.sm, alignItems: 'flex-start' },
  text: { ...typography.bodyMuted, flex: 1, fontSize: 14, lineHeight: 20 },
});
