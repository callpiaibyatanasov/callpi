import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Button } from './Button';
import { Card } from './Card';
import { CALLPI_VIRTUAL_NUMBER } from '@/constants';
import { colors, spacing, typography } from '@/theme';

interface ActivationBannerProps {
  /** Toggle in app — secondary to real forwarding. */
  assistantEnabled?: boolean;
  /** No AI reservations yet — product not delivering value. */
  notReceivingCalls?: boolean;
}

/** #1 churn killer: paid but never activated forwarding. */
export function ActivationBanner({ assistantEnabled, notReceivingCalls }: ActivationBannerProps) {
  const router = useRouter();

  const inactive = notReceivingCalls ?? !assistantEnabled;
  if (!inactive) return null;

  return (
    <Card style={styles.banner} accent>
      <View style={styles.row}>
        <View style={styles.icon}>
          <Ionicons name="warning" size={22} color={colors.warning} />
        </View>
        <View style={styles.body}>
          <Text style={styles.title}>
            {notReceivingCalls ? 'CallPi не е получил обаждане' : 'CallPi не получава обаждания'}
          </Text>
          <Text style={styles.text}>
            {notReceivingCalls
              ? `Пренасочи към ${CALLPI_VIRTUAL_NUMBER} и направи тестово обаждане — без това няма резервации.`
              : `Плащаш за рецепционист, който не е включен. Пренасочи към ${CALLPI_VIRTUAL_NUMBER} — 30 секунди.`}
          </Text>
          <Button
            title="Активирай сега"
            size="md"
            onPress={() => router.push('/(app)/assistant' as never)}
            style={styles.cta}
          />
        </View>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  banner: { borderColor: 'rgba(217,119,6,0.25)', backgroundColor: colors.warningSoft },
  row: { flexDirection: 'row', gap: spacing.md },
  icon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: { flex: 1, gap: spacing.sm },
  title: { ...typography.h3, fontSize: 16, color: colors.ink },
  text: { ...typography.bodyMuted, fontSize: 14, lineHeight: 20 },
  cta: { alignSelf: 'flex-start' },
});
