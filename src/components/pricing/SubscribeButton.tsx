import React, { useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { Button } from '../Button';
import { planById } from '@/constants/pricing';
import { usePlan } from '@/context/PlanContext';
import { useTrial } from '@/hooks/useTrial';
import { PlanTier } from '@/constants/pricing';
import { colors, spacing, typography } from '@/theme';

interface SubscribeButtonProps {
  tier?: PlanTier;
}

/** Frontend checkout placeholder — sets plan + confirms trial transition. */
export function SubscribeButton({ tier }: SubscribeButtonProps) {
  const { plan, setTier } = usePlan();
  const { daysLeft, expired } = useTrial();
  const [loading, setLoading] = useState(false);
  const selected = tier ? planById(tier) : plan;

  const subscribe = () => {
    Alert.alert(
      'Активирай абонамент',
      expired
        ? `CallPi ${selected.name} · €${selected.priceEur}/мес. Плащането ще се свърже скоро — засега активираш плана в приложението.`
        : `Остават ${daysLeft} дни пробен период. След това €${selected.priceEur}/мес. за ${selected.name}.`,
      [
        { text: 'Отказ', style: 'cancel' },
        {
          text: 'Потвърди',
          onPress: () => {
            setLoading(true);
            void setTier(selected.id).finally(() => {
              setLoading(false);
              Alert.alert('Готово', `Планът ${selected.name} е активен. CallPi продължава без прекъсване.`);
            });
          },
        },
      ],
    );
  };

  return (
    <View style={styles.wrap}>
      <Button
        title={expired ? `Абонирай се · €${selected.priceEur}/мес.` : `Запази ${selected.name} след пробата`}
        onPress={subscribe}
        loading={loading}
      />
      <Text style={styles.micro}>Сигурно плащане · отменяш с 1 клик · без договор</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.sm, marginTop: spacing.md },
  micro: { ...typography.caption, textAlign: 'center', color: colors.textMuted },
});
