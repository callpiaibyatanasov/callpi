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

export default function Register() {
  const router = useRouter();
  const { signUp } = useAuth();
  const { isPhone, isCompact } = useResponsive();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async () => {
    setError(null);
    if (!name.trim()) return setError('Въведи името си.');
    if (!isValidEmail(email)) return setError('Въведи валиден имейл.');
    if (password.length < 6) return setError('Паролата трябва да е поне 6 символа.');

    setLoading(true);
    try {
      await signUp({ email, password, name });
      // Navigation handled by the root navigator (-> onboarding).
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
        <Text style={[styles.title, isPhone && styles.titlePhone]}>Активирай AI рецепциониста</Text>
        <Text style={styles.subtitle}>2 минути · Без карта · 14 дни без риск</Text>
      </View>

      <View style={[styles.form, isPhone && styles.formPhone]}>
        <Input
          label="Име"
          placeholder="Иван Иванов"
          value={name}
          onChangeText={setName}
          autoCapitalize="words"
        />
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
          placeholder="Поне 6 символа"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <Button title="Регистрирай се" onPress={onSubmit} loading={loading} />
        <View style={styles.steps}>
          {['Регистрация', 'Име на салона', 'Пренасочване'].map((s, i) => (
            <View key={s} style={styles.step}>
              <View style={[styles.stepDot, i === 0 && styles.stepDotActive]}>
                <Text style={[styles.stepNum, i !== 0 && styles.stepNumMuted]}>{i + 1}</Text>
              </View>
              <Text style={styles.stepLabel}>{s}</Text>
            </View>
          ))}
        </View>
      </View>

      <TouchableOpacity onPress={() => router.replace('/(auth)/login')}>
        <Text style={styles.link}>
          Вече имаш акаунт? <Text style={styles.linkStrong}>Влез</Text>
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
  steps: { flexDirection: 'row', justifyContent: 'space-between', marginTop: spacing.sm },
  step: { alignItems: 'center', gap: 4, flex: 1 },
  stepDot: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  stepDotActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  stepNum: { fontSize: 12, fontWeight: '800', color: colors.white },
  stepNumMuted: { color: colors.textMuted },
  stepLabel: { ...typography.caption, fontSize: 10, textAlign: 'center', fontWeight: '600' },
});
