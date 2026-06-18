import React from 'react';
import { Alert, Platform, StyleSheet, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/context/AuthContext';
import { colors, radius, spacing, typography } from '@/theme';

function confirmSignOut(onConfirm: () => void) {
  if (Platform.OS === 'web') {
    if (window.confirm('Изход от акаунта?')) onConfirm();
    return;
  }
  Alert.alert('Изход', 'Изход от акаунта?', [
    { text: 'Отказ', style: 'cancel' },
    { text: 'Изход', style: 'destructive', onPress: onConfirm },
  ]);
}

interface SignOutButtonProps {
  compact?: boolean;
}

export function SignOutButton({ compact }: SignOutButtonProps) {
  const { signOut } = useAuth();

  return (
    <TouchableOpacity
      onPress={() => confirmSignOut(() => void signOut())}
      hitSlop={10}
      style={[styles.btn, compact && styles.btnCompact]}
      accessibilityLabel="Изход"
    >
      <Ionicons name="log-out-outline" size={compact ? 16 : 18} color={colors.textMuted} />
      {!compact ? <Text style={styles.label}>Изход</Text> : null}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  btn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    backgroundColor: 'transparent',
  },
  btnCompact: { width: 36, height: 36, paddingHorizontal: 0, justifyContent: 'center' },
  label: { ...typography.caption, color: colors.textMuted, fontWeight: '600' },
});
