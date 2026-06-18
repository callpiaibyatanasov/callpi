import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Card } from './Card';
import { LivePulse, VoiceWave } from './premium';
import { colors, radius, spacing, typography } from '@/theme';

interface ReceptionistCardProps {
  name?: string;
  active: boolean;
  callsToday: number;
  bookingRate: string;
  businessName?: string;
}

/** AI as employee, not feature toggle. */
export function ReceptionistCard({
  name = 'CallPi',
  active,
  callsToday,
  bookingRate,
  businessName,
}: ReceptionistCardProps) {
  return (
    <Card glass style={styles.card} hoverable={false}>
      <View style={styles.top}>
        <View style={[styles.avatar, active && styles.avatarOn]}>
          <Ionicons name="person" size={28} color={active ? colors.white : colors.textMuted} />
          {active ? (
            <View style={styles.live}>
              <LivePulse size={4} />
            </View>
          ) : null}
        </View>
        <View style={styles.identity}>
          <Text style={styles.role}>AI РЕЦЕПЦИОНИСТ</Text>
          <Text style={styles.name}>{name}</Text>
          <Text style={styles.biz}>{businessName || 'Твоят бизнес'}</Text>
        </View>
        <View style={[styles.shift, active ? styles.shiftOn : styles.shiftOff]}>
          <Text style={[styles.shiftText, active && styles.shiftTextOn]}>
            {active ? 'НА СМЯНА' : 'ИЗВЪН СМЯНА'}
          </Text>
        </View>
      </View>

      {active ? <VoiceWave active /> : null}

      <View style={styles.stats}>
        <View style={styles.stat}>
          <Text style={styles.statVal}>{callsToday}</Text>
          <Text style={styles.statLbl}>обаждания днес</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.stat}>
          <Text style={styles.statVal}>{bookingRate}</Text>
          <Text style={styles.statLbl}>успешни записвания</Text>
        </View>
      </View>

      <Text style={styles.footer}>
        {active
          ? 'Работи, докато ти работиш. Не взима почивка. Не пропуска обаждане.'
          : 'Включи — всеки изключен час е изгубен клиент.'}
      </Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.lg },
  top: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.border,
  },
  avatarOn: { backgroundColor: colors.primary, borderColor: colors.primaryDark },
  live: { position: 'absolute', bottom: 0, right: -2 },
  identity: { flex: 1, gap: 2 },
  role: { ...typography.overline, fontSize: 9 },
  name: { ...typography.h2, fontSize: 20 },
  biz: { ...typography.caption, fontWeight: '600' },
  shift: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceMuted,
  },
  shiftOn: { backgroundColor: colors.successSoft },
  shiftOff: { backgroundColor: colors.dangerSoft },
  shiftText: { fontSize: 9, fontWeight: '800', color: colors.textMuted, letterSpacing: 0.6 },
  shiftTextOn: { color: colors.success },
  stats: { flexDirection: 'row', alignItems: 'center', borderTopWidth: 1, borderTopColor: colors.border, paddingTop: spacing.md },
  stat: { flex: 1, alignItems: 'center', gap: 2 },
  statVal: { fontSize: 24, fontWeight: '800', color: colors.ink },
  statLbl: { ...typography.caption, fontWeight: '600', textAlign: 'center' },
  divider: { width: 1, height: 32, backgroundColor: colors.border },
  footer: { ...typography.bodyMuted, fontSize: 14, textAlign: 'center', lineHeight: 22 },
});
