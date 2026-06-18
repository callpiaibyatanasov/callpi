import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { Ionicons } from '@expo/vector-icons';
import { Card } from './Card';
import { CALLPI_VIRTUAL_NUMBER } from '@/constants';
import { colors, radius, spacing, typography } from '@/theme';

const CARRIERS = [
  {
    id: 'a1',
    name: 'A1',
    activate: `*21*${CALLPI_VIRTUAL_NUMBER.replace(/\s/g, '')}#`,
    deactivate: '##21#',
  },
  {
    id: 'vivacom',
    name: 'Vivacom',
    activate: `**21*${CALLPI_VIRTUAL_NUMBER.replace(/\s/g, '')}#`,
    deactivate: '##21#',
  },
  {
    id: 'yettel',
    name: 'Yettel',
    activate: `*21*${CALLPI_VIRTUAL_NUMBER.replace(/\s/g, '')}#`,
    deactivate: '##21#',
  },
] as const;

interface ForwardingGuideProps {
  onCopied?: () => void;
}

export function ForwardingGuide({ onCopied }: ForwardingGuideProps) {
  const [carrier, setCarrier] = useState<(typeof CARRIERS)[number]['id']>('a1');
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const selected = CARRIERS.find((c) => c.id === carrier) ?? CARRIERS[0];

  const copy = async (text: string, key: string) => {
    await Clipboard.setStringAsync(text);
    setCopiedCode(key);
    onCopied?.();
    setTimeout(() => setCopiedCode(null), 2000);
  };

  return (
    <Card style={styles.wrap}>
      <Text style={styles.title}>Пренасочване по оператор</Text>
      <Text style={styles.sub}>Набери кода от мобилния си телефон (не от CallPi).</Text>

      <View style={styles.tabs}>
        {CARRIERS.map((c) => (
          <Pressable
            key={c.id}
            onPress={() => setCarrier(c.id)}
            style={[styles.tab, carrier === c.id && styles.tabActive]}
          >
            <Text style={[styles.tabText, carrier === c.id && styles.tabTextActive]}>{c.name}</Text>
          </Pressable>
        ))}
      </View>

      <Pressable style={styles.codeRow} onPress={() => void copy(selected.activate, 'on')}>
        <View style={{ flex: 1 }}>
          <Text style={styles.codeLabel}>Активирай</Text>
          <Text style={styles.code}>{selected.activate}</Text>
        </View>
        <Ionicons
          name={copiedCode === 'on' ? 'checkmark-circle' : 'copy-outline'}
          size={20}
          color={copiedCode === 'on' ? colors.success : colors.primary}
        />
      </Pressable>

      <Pressable style={styles.codeRow} onPress={() => void copy(selected.deactivate, 'off')}>
        <View style={{ flex: 1 }}>
          <Text style={styles.codeLabel}>Спри пренасочване</Text>
          <Text style={styles.code}>{selected.deactivate}</Text>
        </View>
        <Ionicons
          name={copiedCode === 'off' ? 'checkmark-circle' : 'copy-outline'}
          size={20}
          color={copiedCode === 'off' ? colors.success : colors.primary}
        />
      </Pressable>
    </Card>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.md, marginBottom: spacing.lg },
  title: { ...typography.h3, fontSize: 16 },
  sub: { ...typography.caption, lineHeight: 18 },
  tabs: { flexDirection: 'row', gap: spacing.xs },
  tab: {
    flex: 1,
    paddingVertical: spacing.sm,
    borderRadius: radius.lg,
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
  },
  tabActive: { backgroundColor: colors.primaryLight, borderWidth: 1, borderColor: colors.primarySoft },
  tabText: { ...typography.caption, fontWeight: '700', color: colors.textMuted },
  tabTextActive: { color: colors.primaryDark },
  codeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1,
    borderColor: colors.border,
  },
  codeLabel: { ...typography.caption, fontWeight: '600' },
  code: { ...typography.body, fontWeight: '800', fontSize: 15, marginTop: 2, letterSpacing: 0.3 },
});
