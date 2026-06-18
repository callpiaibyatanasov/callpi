import React, { useRef, useState } from 'react';
import {
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
} from 'react-native';
import { colors, radius, shadow, spacing } from '@/theme';

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  hint?: string;
}

function scrollInputIntoView(ref: React.RefObject<TextInput | null>) {
  if (Platform.OS !== 'web') return;
  setTimeout(() => {
    const node = ref.current as unknown as { scrollIntoView?: (opts?: ScrollIntoViewOptions) => void };
    node?.scrollIntoView?.({ block: 'center', behavior: 'smooth' });
  }, 120);
}

export function Input({ label, error, hint, style, onFocus, ...props }: InputProps) {
  const [focused, setFocused] = useState(false);
  const inputRef = useRef<TextInput>(null);

  return (
    <View style={styles.wrap}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <TextInput
        ref={inputRef}
        placeholderTextColor={colors.textMuted}
        style={[
          styles.input,
          focused && styles.inputFocused,
          error && styles.inputError,
          style,
        ]}
        onFocus={(e) => {
          onFocus?.(e);
          scrollInputIntoView(inputRef);
          setFocused(true);
        }}
        onBlur={() => setFocused(false)}
        {...props}
      />
      {error ? (
        <Text style={styles.error}>{error}</Text>
      ) : hint ? (
        <Text style={styles.hint}>{hint}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.sm },
  label: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textSecondary,
    marginLeft: 4,
    letterSpacing: 0.3,
  },
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.xl,
    fontSize: 16,
    fontWeight: '500',
    color: colors.text,
    minHeight: 54,
  },
  inputFocused: {
    borderColor: colors.borderFocus,
    backgroundColor: colors.white,
    ...shadow.soft,
  },
  inputError: { borderColor: colors.danger },
  error: { fontSize: 12, color: colors.danger, marginLeft: 4, fontWeight: '600' },
  hint: { fontSize: 12, color: colors.textMuted, marginLeft: 4, lineHeight: 17 },
});
