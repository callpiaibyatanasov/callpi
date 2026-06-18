import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Card } from './Card';
import { colors, spacing, typography } from '@/theme';

interface FirstCallCelebrationProps {
  clientName: string;
  service?: string;
  revenue?: number;
  onDismiss: () => void;
}

export function FirstCallCelebration({ clientName, service, revenue, onDismiss }: FirstCallCelebrationProps) {
  return (
    <Card style={styles.wrap}>
      <View style={styles.row}>
          <View style={styles.icon}>
            <Ionicons name="trophy" size={22} color={colors.gold} />
          </View>
          <View style={styles.body}>
            <Text style={styles.kicker}>ПЪРВО ОБАЖДАНЕ</Text>
            <Text style={styles.title}>CallPi работи. {clientName} е записан/а.</Text>
            {service ? (
              <Text style={styles.sub}>
                {service}{revenue ? ` · ${revenue} лв` : ''} — без теб в телефона.
              </Text>
            ) : null}
          </View>
          <Pressable onPress={onDismiss} hitSlop={12}>
            <Ionicons name="close" size={20} color={colors.textMuted} />
          </Pressable>
        </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  wrap: { backgroundColor: colors.goldSoft, borderColor: 'rgba(180,83,9,0.2)' },
  row: { flexDirection: 'row', gap: spacing.md, alignItems: 'flex-start' },
  icon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: { flex: 1, gap: 4 },
  kicker: { ...typography.overline, fontSize: 10, color: colors.gold },
  title: { ...typography.h3, fontSize: 16 },
  sub: { ...typography.bodyMuted, fontSize: 14 },
});
