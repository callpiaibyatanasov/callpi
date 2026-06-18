import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { usePlanOptional } from '@/context/PlanContext';
import { colors, radius, typography } from '@/theme';

export function PlanBadge() {
  const router = useRouter();
  const planCtx = usePlanOptional();
  if (!planCtx) return null;

  const { plan } = planCtx;

  return (
    <Pressable onPress={() => router.push('/(app)/pricing' as never)} style={styles.badge}>
      <Text style={styles.text}>{plan.name} · €{plan.priceEur}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.pill,
    backgroundColor: colors.primaryLight,
    borderWidth: 1,
    borderColor: colors.primarySoft,
  },
  text: { ...typography.caption, fontWeight: '800', color: colors.primaryDark, fontSize: 11 },
});
