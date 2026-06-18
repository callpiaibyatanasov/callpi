import { useMemo, useState } from 'react';
import {
  Alert,
  Linking,
  Platform,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import { Button, Card, AppShell, LiveBadge, SectionHeader, SkeletonDashboard, ReceptionistCard, ForwardingGuide, TrialBanner, SetupProgress } from '@/components';
import { UpgradeBanner, UsageMeter } from '@/components/pricing/UpgradeBanner';
import { useAuth } from '@/context/AuthContext';
import { useReservations } from '@/hooks/useReservations';
import { useActivationState } from '@/hooks/useActivationState';
import { updateBusiness } from '@/services/businesses';
import { CALLPI_VIRTUAL_NUMBER } from '@/constants';
import { colors, radius, spacing, typography } from '@/theme';

const VIRTUAL_NUMBER = CALLPI_VIRTUAL_NUMBER;

function formatTime(iso?: string) {
  if (!iso) return '—';
  return new Date(iso).toLocaleTimeString('bg-BG', { hour: '2-digit', minute: '2-digit' });
}

function formatDate(iso?: string) {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('bg-BG', { day: 'numeric', month: 'short' });
}

export default function AssistantScreen() {
  const { user, business, businessLoading } = useAuth();
  const ownerUid = user?.uid;
  const { reservations, loading: reservationsLoading } = useReservations(ownerUid);
  const [toggling, setToggling] = useState(false);
  const [copied, setCopied] = useState(false);
  const { markForwardingCopied, forwardingCopied, ready: activationReady } = useActivationState();

  const loading = businessLoading || reservationsLoading;
  const assistantOn = business?.assistantEnabled ?? false;

  const isAiSource = (source?: string) =>
    !!source && (source.includes('voice') || source.includes('ai'));

  const callsToday = useMemo(() => {
    const today = new Date().toDateString();
    return reservations.filter((r) => isAiSource(r.source) && new Date(r.createdAt).toDateString() === today).length;
  }, [reservations]);

  const totalCalls = useMemo(
    () => reservations.filter((r) => isAiSource(r.source)).length,
    [reservations],
  );

  const bookingRate = useMemo(() => {
    if (totalCalls === 0) return '—';
    const confirmed = reservations.filter((r) => isAiSource(r.source) && r.status !== 'cancelled').length;
    return `${Math.round((confirmed / totalCalls) * 100)}%`;
  }, [reservations, totalCalls]);

  const lastAi = useMemo(
    () =>
      [...reservations]
        .filter((r) => isAiSource(r.source))
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())[0],
    [reservations],
  );

  const handleToggle = async () => {
    if (!user) return;
    setToggling(true);
    try {
      await updateBusiness(user.uid, { assistantEnabled: !assistantOn });
    } catch {
      Alert.alert('Грешка', 'Неуспешна промяна.');
    } finally {
      setToggling(false);
    }
  };

  const copyNumber = async () => {
    await Clipboard.setStringAsync(VIRTUAL_NUMBER.replace(/\s/g, ''));
    setCopied(true);
    await markForwardingCopied();
    setTimeout(() => setCopied(false), 2000);
  };

  const testCall = () => {
    const url = `tel:${VIRTUAL_NUMBER.replace(/\s/g, '')}`;
    Linking.openURL(url).catch(() => Alert.alert('Тест', 'Набери ' + VIRTUAL_NUMBER + ' от телефона си.'));
  };

  if (loading) {
    return (
      <AppShell>
        <SkeletonDashboard />
      </AppShell>
    );
  }

  return (
    <AppShell
      header={
        <SectionHeader
          overline="ТВОЯТ РЕЦЕПЦИОНИСТ"
          title={business?.aiName || 'CallPi'}
          subtitle="На смяна 24/7. Записва клиенти, докато ти работиш."
        />
      }
    >
      <UpgradeBanner />
      <UsageMeter compact />
      <TrialBanner />
      <SetupProgress
        accountReady
        forwardingCopied={forwardingCopied}
        firstCallDone={totalCalls > 0}
      />

      <ReceptionistCard
        name={business?.aiName || 'CallPi'}
        active={assistantOn}
        callsToday={callsToday}
        bookingRate={bookingRate}
        businessName={business?.businessName}
      />

      <Card glass style={styles.numberCard}>
        <View style={styles.numberHeader}>
          <View>
            <Text style={styles.numberLabel}>Номер за пренасочване</Text>
            <Text style={styles.numberHint}>Без това CallPi не получава обаждания</Text>
          </View>
          <LiveBadge />
        </View>
        <Text style={styles.number}>{VIRTUAL_NUMBER}</Text>
        <Button
          title={copied ? 'Копирано!' : 'Копирай и активирай'}
          onPress={copyNumber}
          icon={<Ionicons name={copied ? 'checkmark-circle' : 'copy-outline'} size={18} color={colors.white} />}
        />
      </Card>

      <ForwardingGuide onCopied={() => void markForwardingCopied()} />

      <Card style={styles.timelineCard}>
        <Text style={styles.timelineTitle}>Настройка на пренасочване</Text>
        <Text style={styles.timelineSub}>3 стъпки · ~30 секунди</Text>

        {[
          { step: 1, title: 'Копирай номера на CallPi', done: copied || assistantOn, icon: 'copy' as const },
          { step: 2, title: 'Отвори настройки за пренасочване', done: assistantOn, icon: 'phone-portrait' as const },
          { step: 3, title: 'Пусни тестово обаждане', done: totalCalls > 0, icon: 'call' as const },
        ].map((item, i, arr) => (
          <View key={item.step} style={styles.timelineItem}>
            <View style={styles.timelineRail}>
              <View style={[styles.timelineDot, item.done && styles.timelineDotDone]}>
                {item.done ? (
                  <Ionicons name="checkmark" size={14} color={colors.white} />
                ) : (
                  <Text style={styles.timelineNum}>{item.step}</Text>
                )}
              </View>
              {i < arr.length - 1 && <View style={[styles.timelineLine, item.done && styles.timelineLineDone]} />}
            </View>
            <View style={styles.timelineContent}>
              <View style={styles.timelineRow}>
                <Ionicons name={item.icon} size={18} color={item.done ? colors.success : colors.textMuted} />
                <Text style={[styles.timelineStepTitle, item.done && styles.timelineStepDone]}>{item.title}</Text>
              </View>
            </View>
          </View>
        ))}

        <View style={styles.timelineActions}>
          <Button
            title="Тестово обаждане"
            onPress={testCall}
            icon={<Ionicons name="call" size={18} color={colors.white} />}
          />
          <Button
            title={assistantOn ? 'Изключи от смяна' : 'Включи на смяна'}
            variant={assistantOn ? 'secondary' : 'ghost'}
            onPress={handleToggle}
            loading={toggling}
          />
        </View>
      </Card>

      <View style={styles.miniMetrics}>
        <Card style={styles.miniCard}>
          <Text style={styles.miniLabel}>Последна резервация</Text>
          <Text style={styles.miniValue} numberOfLines={1}>
            {lastAi ? `${lastAi.name} · ${formatDate(String(lastAi.createdAt ?? lastAi.date))}` : 'Очаква първо обаждане'}
          </Text>
        </Card>
        <Card style={styles.miniCard}>
          <Text style={styles.miniLabel}>Общо обаждания</Text>
          <Text style={styles.miniValue}>{totalCalls > 0 ? totalCalls : '—'}</Text>
        </Card>
      </View>

      {Platform.OS === 'web' && (
        <Text style={styles.footerNote}>
          Пренасочването се настройва в телефона ви — *21*{VIRTUAL_NUMBER.replace(/\s/g, '')}#
        </Text>
      )}
    </AppShell>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  metricsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.lg },
  metricsRowCompact: { gap: spacing.xs },
  statusCard: { gap: spacing.lg, marginBottom: spacing.lg },
  statusRow: { flexDirection: 'row', gap: spacing.lg, alignItems: 'center' },
  statusOrb: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
  },
  orbOn: { backgroundColor: colors.successSoft, borderColor: 'rgba(5,150,105,0.25)' },
  orbOff: { backgroundColor: colors.surfaceMuted, borderColor: colors.border },
  statusBody: { flex: 1, gap: 4 },
  statusTitle: { ...typography.h3 },
  statusSub: { ...typography.bodyMuted, fontSize: 14 },

  miniMetrics: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.lg },
  miniCard: { flex: 1, gap: 4, paddingVertical: spacing.md },
  miniLabel: { ...typography.caption },
  miniValue: { ...typography.body, fontWeight: '700', fontSize: 14 },

  numberCard: { gap: spacing.md, marginBottom: spacing.lg },
  numberHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  numberLabel: { ...typography.label, color: colors.text },
  numberHint: { ...typography.caption, marginTop: 2 },
  liveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.successSoft,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radius.pill,
  },
  liveDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.success },
  liveText: { fontSize: 10, fontWeight: '800', color: colors.success, letterSpacing: 0.5 },
  number: { fontSize: 32, fontWeight: '800', color: colors.text, letterSpacing: 1 },
  copyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: colors.primaryLight,
    borderWidth: 1,
    borderColor: colors.primarySoft,
  },
  copyBtnHover: { backgroundColor: colors.primarySoft },
  copyBtnSuccess: { backgroundColor: colors.successSoft, borderColor: 'rgba(5,150,105,0.2)' },
  copyText: { ...typography.label, color: colors.primary },

  timelineCard: { gap: spacing.md, marginBottom: spacing.lg },
  timelineTitle: { ...typography.h3 },
  timelineSub: { ...typography.caption, marginTop: -spacing.xs },
  timelineItem: { flexDirection: 'row', gap: spacing.md },
  timelineRail: { alignItems: 'center', width: 28 },
  timelineDot: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.surfaceMuted,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  timelineDotDone: { backgroundColor: colors.success, borderColor: colors.success },
  timelineNum: { fontSize: 12, fontWeight: '800', color: colors.textMuted },
  timelineLine: { width: 2, flex: 1, minHeight: 24, backgroundColor: colors.border, marginVertical: 4 },
  timelineLineDone: { backgroundColor: colors.success },
  timelineContent: { flex: 1, paddingBottom: spacing.md },
  timelineRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  timelineStepTitle: { ...typography.body, fontWeight: '600', color: colors.textSecondary },
  timelineStepDone: { color: colors.text },
  timelineActions: { gap: spacing.sm, marginTop: spacing.sm },

  footerNote: { ...typography.caption, textAlign: 'center', marginBottom: spacing.lg },
});
