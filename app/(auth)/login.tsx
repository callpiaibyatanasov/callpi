import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Button } from '@/components/Button';
import { Input } from '@/components/Input';
import { Logo } from '@/components/Logo';
import { Screen } from '@/components/Screen';
import { useResponsive } from '@/hooks/useResponsive';
import { colors, spacing, typography } from '@/theme';
import { useAuth } from '@/context/AuthContext';
import { authErrorMessage, isValidEmail } from '@/utils/format';

export default function Login() {
  const router = useRouter();
  const { signIn } = useAuth();
  const { isPhone, isCompact } = useResponsive();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async () => {
    setError(null);
    if (!isValidEmail(email)) return setError('Въведи валиден имейл.');
    if (!password) return setError('Въведи парола.');

    setLoading(true);
    try {
      await signIn({ email, password });
    } catch (e: unknown) {
      const code = (e as { code?: string })?.code ?? '';
      setError(authErrorMessage(code));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen aurora contentStyle={styles.container}>
      <TouchableOpacity onPress={() => router.back()} style={styles.back}>
        <Ionicons name="chevron-back" size={26} color={colors.text} />
      </TouchableOpacity>

      <View style={[styles.header, isPhone && styles.headerPhone]}>
        <Logo size={isCompact ? 52 : isPhone ? 56 : 64} />
        <Text style={[styles.title, isPhone && styles.titlePhone]}>Влез в CallPi</Text>
        <Text style={styles.subtitle}>Табло · резервации · AI рецепционист</Text>
      </View>

      <View style={[styles.form, isPhone && styles.formPhone]}>
        <Input
          label="Имейл"
          placeholder="ivan@email.com"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
        />
        <Input
          label="Парола"
          placeholder="Твоята парола"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <Button title="Влез" onPress={onSubmit} loading={loading} />
      </View>

      <TouchableOpacity onPress={() => router.replace('/(auth)/register')}>
        <Text style={styles.link}>
          Нямаш акаунт? <Text style={styles.linkStrong}>Регистрирай се</Text>
        </Text>
      </TouchableOpacity>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.xl, flex: 1, justifyContent: 'flex-start' },
  back: { alignSelf: 'flex-start' },
  header: { alignItems: 'center', gap: spacing.sm },
  headerPhone: { gap: spacing.xs },
  title: { ...typography.h1, marginTop: spacing.sm },
  titlePhone: { fontSize: 24, lineHeight: 30, marginTop: spacing.xs },
  subtitle: { ...typography.bodyMuted, textAlign: 'center' },
  form: { gap: spacing.lg },
  formPhone: { gap: spacing.md },
  error: { color: colors.danger, fontSize: 13, textAlign: 'center' },
  link: { ...typography.bodyMuted, textAlign: 'center' },
  linkStrong: { color: colors.primary, fontWeight: '700' },
});
