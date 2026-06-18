import React, { useMemo, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AuroraBackground, Button, Card, ContentWidth, Input, Logo } from '@/components';
import { colors, radius, shadow, spacing, typography } from '@/theme';
import { useAuth } from '@/context/AuthContext';
import {
  BUSINESS_TYPES,
  CALLPI_VIRTUAL_NUMBER,
  DEFAULT_SERVICES,
  DEFAULT_WORKING_HOURS,
} from '@/constants';
import { BusinessType, Service } from '@/types';
import {
  linkPhoneRoute,
  makeId,
  updateBusiness,
} from '@/services/businesses';
import { firestoreErrorMessage } from '@/utils/format';
import { DEFAULT_AVG_BOOKING_EUR, formatEur, scenarioAtConversion, bookingsToCoverPlan } from '@/constants/roi';
import { planById, DEFAULT_PLAN } from '@/constants/pricing';
import { useResponsive } from '@/hooks/useResponsive';

const TOTAL_STEPS = 3;

export default function Onboarding() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user, signOut } = useAuth();

  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Wizard state
  const [businessType, setBusinessType] = useState<BusinessType | null>(null);
  const [businessName, setBusinessName] = useState('');
  const [services, setServices] = useState<Service[]>([]);

  const canNext = useMemo(() => {
    if (step === 0) return businessType !== null;
    if (step === 1) return businessName.trim().length > 1;
    return true;
  }, [step, businessType, businessName]);

  const selectType = (type: BusinessType) => {
    setBusinessType(type);
    setServices(
      DEFAULT_SERVICES[type].map((s) => ({ ...s, id: makeId('svc_') })),
    );
    setTimeout(() => setStep(1), 350);
  };

  const next = () => {
    setError(null);
    if (step < TOTAL_STEPS - 1) setStep((s) => s + 1);
    else void finish();
  };

  const back = () => {
    setError(null);
    if (step > 0) setStep((s) => s - 1);
  };

  const finish = async () => {
    if (!user) return;
    setSaving(true);
    setError(null);
    try {
      const aiInstructions = buildInstructions(businessName, businessType);
      const normalizedPhone = '';

      await updateBusiness(user.uid, {
        ownerUid: user.uid,
        businessType: businessType ?? 'other',
        businessName: businessName.trim(),
        phone: normalizedPhone,
        phoneNumbers: [],
        holidays: [],
        bookingRules: { slotMinutes: 30, maxAdvanceDays: 90 },
        faq: [],
        services,
        prices: Object.fromEntries(
          services.filter((s) => s.price != null).map((s) => [s.name, s.price as number]),
        ),
        workingHours: DEFAULT_WORKING_HOURS,
        aiName: 'CallPi',
        assistantEnabled: true,
        aiInstructions,
        onboardingComplete: true,
      });

      if (normalizedPhone) {
        try {
          await linkPhoneRoute(normalizedPhone, user.uid);
        } catch (routeErr) {
          console.warn('Phone route link failed:', routeErr);
        }
      }

      router.replace('/(app)/assistant');
    } catch (e: unknown) {
      console.error('Onboarding save failed:', e);
      setError(firestoreErrorMessage(e));
      setSaving(false);
    }
  };

  return (
    <View style={styles.root}>
      <AuroraBackground />
      <View style={[styles.shell, { paddingTop: insets.top + spacing.lg }]}>
      <ContentWidth variant="auth" style={{ flex: 1 }} padded={false}>
      {/* Progress header */}
      <View style={styles.topBar}>
        {step > 0 ? (
          <TouchableOpacity onPress={back} hitSlop={12}>
            <Ionicons name="chevron-back" size={26} color={colors.text} />
          </TouchableOpacity>
        ) : (
          <TouchableOpacity onPress={() => void signOut()} hitSlop={12}>
            <Text style={styles.skip}>Изход</Text>
          </TouchableOpacity>
        )}
        <View style={styles.progressTrack}>
          {Array.from({ length: TOTAL_STEPS }).map((_, i) => (
            <View
              key={i}
              style={[
                styles.progressDot,
                i <= step && styles.progressDotActive,
              ]}
            />
          ))}
        </View>
        <Text style={styles.timeHint}>~{Math.max(1, TOTAL_STEPS - step)} мин. остават</Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {step === 0 && (
          <StepType businessType={businessType} onSelect={selectType} />
        )}
        {step === 1 && (
          <StepDetails
            businessName={businessName}
            setBusinessName={setBusinessName}
          />
        )}
        {step === 2 && (
          <StepActivate businessName={businessName} />
        )}
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: insets.bottom + spacing.md }]}>
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <Button
          title={step === TOTAL_STEPS - 1 ? 'Активирай пренасочването' : 'Напред'}
          onPress={next}
          disabled={!canNext}
          loading={saving}
        />
      </View>
      </ContentWidth>
      </View>
    </View>
  );
}

/* ---------- Steps ---------- */

function StepType({
  businessType,
  onSelect,
}: {
  businessType: BusinessType | null;
  onSelect: (t: BusinessType) => void;
}) {
  const { gridColumns } = useResponsive();
  const cardWidth =
    gridColumns === 1 ? '100%' : gridColumns === 2 ? '47%' : gridColumns === 3 ? '31%' : '23%';

  return (
    <View style={styles.step}>
      <Text style={styles.stepTitle}>Какъв е твоят бизнес?</Text>
      <Text style={styles.stepSubtitle}>
        Ще настроим асистента специално за теб.
      </Text>
      <View style={styles.typeGrid}>
        {BUSINESS_TYPES.map((bt) => {
          const active = businessType === bt.type;
          return (
            <TouchableOpacity
              key={bt.type}
              activeOpacity={0.85}
              onPress={() => onSelect(bt.type)}
              style={[styles.typeCard, { width: cardWidth as `${number}%` }, active && styles.typeCardActive]}
            >
              <View
                style={[
                  styles.typeIcon,
                  { backgroundColor: active ? bt.accent : colors.surfaceMuted },
                ]}
              >
                <Ionicons
                  name={bt.icon}
                  size={26}
                  color={active ? colors.white : bt.accent}
                />
              </View>
              <Text style={[styles.typeLabel, active && { color: colors.primaryDark }]}>
                {bt.label}
              </Text>
              {active ? (
                <View style={styles.check}>
                  <Ionicons name="checkmark-circle" size={22} color={colors.primary} />
                </View>
              ) : null}
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

function StepDetails({
  businessName,
  setBusinessName,
}: {
  businessName: string;
  setBusinessName: (v: string) => void;
}) {
  return (
    <View style={styles.step}>
      <Text style={styles.stepTitle}>Име на салона</Text>
      <Text style={styles.stepSubtitle}>20 секунди. Телефонът добавяш после в асистента.</Text>
      <View style={{ gap: spacing.lg, marginTop: spacing.md }}>
        <Input
          label="Име на бизнеса"
          placeholder="напр. Barber House"
          value={businessName}
          onChangeText={setBusinessName}
          autoCapitalize="words"
          autoFocus
        />
      </View>
    </View>
  );
}

function StepActivate({ businessName }: { businessName: string }) {
  const plan = planById(DEFAULT_PLAN);
  const loss5 = scenarioAtConversion(5, DEFAULT_AVG_BOOKING_EUR, 1);
  const cover = bookingsToCoverPlan(DEFAULT_AVG_BOOKING_EUR, plan.priceEur);

  return (
    <View style={styles.step}>
      <View style={{ alignItems: 'center', gap: spacing.md, marginBottom: spacing.lg }}>
        <Logo size={80} />
      </View>
      <Text style={styles.stepTitle}>CallPi е готов</Text>
      <Text style={styles.stepSubtitle}>
        Последна стъпка: пренасочване. Без него губиш до {formatEur(loss5.month)}/мес. при 5 пропуснати клиента/седм.
      </Text>
      <Card style={styles.roiCard}>
        <Text style={styles.roiCardTitle}>Защита на приход (барбер · EUR)</Text>
        <Text style={styles.roiCardLine}>3/седм. × {formatEur(DEFAULT_AVG_BOOKING_EUR)} = {formatEur(scenarioAtConversion(3, DEFAULT_AVG_BOOKING_EUR, 1).month)}/мес.</Text>
        <Text style={styles.roiCardLine}>5/седм. × {formatEur(DEFAULT_AVG_BOOKING_EUR)} = {formatEur(loss5.month)}/мес.</Text>
        <Text style={styles.roiCardLine}>10/седм. × {formatEur(DEFAULT_AVG_BOOKING_EUR)} = {formatEur(scenarioAtConversion(10, DEFAULT_AVG_BOOKING_EUR, 1).month)}/мес.</Text>
        <Text style={styles.roiCardFoot}>
          Pro {formatEur(plan.priceEur)}/мес. · {cover} резервации по {formatEur(DEFAULT_AVG_BOOKING_EUR)} го покриват
        </Text>
      </Card>
      <Card style={styles.preview} elevated={false}>
        <Text style={styles.previewLabel}>Така ще се представя:</Text>
        <Text style={styles.previewText}>
          „Здравейте, аз съм CallPi от {businessName || 'вашия салон'}. Как мога да Ви помогна с резервация?“
        </Text>
      </Card>
      <Card style={styles.activateCard}>
        <View style={styles.activateRow}>
          <View style={styles.activateNum}><Text style={styles.activateNumText}>1</Text></View>
          <Text style={styles.activateText}>Копирай {CALLPI_VIRTUAL_NUMBER}</Text>
        </View>
        <View style={styles.activateRow}>
          <View style={styles.activateNum}><Text style={styles.activateNumText}>2</Text></View>
          <Text style={styles.activateText}>Пренасочи обажданията в телефона си</Text>
        </View>
        <View style={styles.activateRow}>
          <View style={styles.activateNum}><Text style={styles.activateNumText}>3</Text></View>
          <Text style={styles.activateText}>Направи тестово обаждане</Text>
        </View>
      </Card>
    </View>
  );
}

/* ---------- AI persona builder ---------- */

function buildInstructions(
  businessName: string,
  type: BusinessType | null,
): string {
  const name = businessName || 'салона';
  return [
    `Ти си CallPi — AI рецепционист за резервации на ${name}.`,
    'Говориш на български, кратко и приятелски.',
    'Целта ти е да запишеш клиента за час: питай за услуга, дата и час.',
    'Проверявай свободните часове и потвърждавай резервацията ясно.',
    'Ако часът е зает, предложи най-близкия свободен.',
    'Работно време: понеделник–събота, 9:00–20:00. Неделя — почивен ден.',
  ].join(' ');
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  shell: { flex: 1 },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xl,
    marginBottom: spacing.lg,
  },
  skip: { ...typography.label, color: colors.textSecondary },
  timeHint: { ...typography.caption, color: colors.textMuted, fontWeight: '700', width: 90, textAlign: 'right' },
  progressTrack: { flexDirection: 'row', gap: spacing.sm, flex: 1, justifyContent: 'center' },
  progressDot: {
    width: 32,
    height: 8,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceAlt,
  },
  progressDotActive: { backgroundColor: colors.primary, ...shadow.soft },
  content: { paddingHorizontal: spacing.xl, paddingBottom: spacing.xxl },
  step: { gap: spacing.sm },
  stepTitle: { ...typography.h1 },
  stepSubtitle: { ...typography.bodyMuted, lineHeight: 24 },

  typeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.lg,
    marginTop: spacing.xl,
    justifyContent: 'flex-start',
  },
  typeCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: 1.5,
    borderColor: colors.border,
    padding: spacing.xl,
    gap: spacing.lg,
    ...shadow.soft,
    minWidth: 140,
  },
  typeCardActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryLight,
    ...shadow.glow,
  },
  typeIcon: {
    width: 56,
    height: 56,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  typeLabel: { ...typography.h3, fontSize: 15 },
  check: { position: 'absolute', top: spacing.md, right: spacing.md },

  preview: {
    marginTop: spacing.xl,
    backgroundColor: colors.primaryLight,
    borderColor: colors.primarySoft,
    gap: spacing.sm,
  },
  previewLabel: { ...typography.label, color: colors.primaryDark },
  previewText: { ...typography.body, color: colors.navy, lineHeight: 22, fontStyle: 'italic' },

  activateCard: { marginTop: spacing.xl, gap: spacing.md, backgroundColor: colors.surfaceMuted },
  activateRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  activateNum: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activateNumText: { color: colors.white, fontWeight: '800', fontSize: 13 },
  activateText: { ...typography.body, flex: 1, fontWeight: '600', fontSize: 14 },

  roiCard: {
    marginTop: spacing.md,
    gap: spacing.xs,
    backgroundColor: colors.goldSoft,
    borderColor: 'rgba(180,83,9,0.15)',
  },
  roiCardTitle: { ...typography.label, color: colors.gold, fontWeight: '800' },
  roiCardLine: { ...typography.body, fontSize: 14, fontWeight: '600' },
  roiCardFoot: { ...typography.caption, marginTop: spacing.sm, color: colors.textSecondary, lineHeight: 18 },

  footer: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    gap: spacing.md,
    backgroundColor: colors.glass,
  },
  error: { color: colors.danger, fontSize: 13, textAlign: 'center' },
});
