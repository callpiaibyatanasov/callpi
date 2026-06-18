import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppShell, Button, CollapsibleSection, Input, SectionHeader, MonthlyWins, TrialBanner, QuickActivationCard } from '@/components';
import { usePlan } from '@/context/PlanContext';
import { useRouter } from 'expo-router';
import { useResponsive } from '@/hooks/useResponsive';
import { colors, radius, spacing, typography } from '@/theme';
import { useAuth } from '@/context/AuthContext';
import { useReservations } from '@/hooks/useReservations';
import { makeId, updateBusiness } from '@/services/businesses';
import { WEEKDAYS } from '@/constants';
import { Service, WorkingHours } from '@/types';

export default function BusinessScreen() {
  const { user, business } = useAuth();
  const { plan } = usePlan();
  const { reservations } = useReservations(user?.uid);
  const router = useRouter();
  const { isPhone, isCompact } = useResponsive();

  const [name, setName] = useState('');
  const [services, setServices] = useState<Service[]>([]);
  const [hours, setHours] = useState<WorkingHours>({});
  const [saving, setSaving] = useState(false);
  const [savedAt, setSavedAt] = useState<number | null>(null);

  useEffect(() => {
    if (business) {
      setName(business.businessName);
      setServices(business.services ?? []);
      setHours(business.workingHours ?? {});
    }
  }, [business]);

  const dirty = useMemo(() => {
    if (!business) return false;
    return (
      name !== business.businessName ||
      JSON.stringify(services) !== JSON.stringify(business.services ?? []) ||
      JSON.stringify(hours) !== JSON.stringify(business.workingHours ?? {})
    );
  }, [business, name, services, hours]);

  const aiStats = useMemo(() => {
    const monthStart = new Date();
    monthStart.setDate(1);
    monthStart.setHours(0, 0, 0, 0);
    const ai = reservations.filter((r) => {
      const src = r.source ?? '';
      if (!src.includes('voice') && !src.includes('ai')) return false;
      const created = r.createdAt ? new Date(String(r.createdAt)) : new Date(`${r.date}T12:00:00`);
      return created >= monthStart && r.status !== 'cancelled';
    });
    const revenue = ai.reduce((sum, r) => {
      const svc = business?.services?.find((s) => s.name === r.service);
      return sum + (svc?.price ?? business?.prices?.[r.service] ?? 0);
    }, 0);
    return { count: ai.length, revenue, total: reservations.filter((r) => (r.source ?? '').includes('voice') || (r.source ?? '').includes('ai')).length };
  }, [reservations, business]);

  if (!business) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.primary} size="large" />
      </View>
    );
  }

  const updateService = (id: string, patch: Partial<Service>) =>
    setServices((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));

  const removeService = (id: string) =>
    setServices((prev) => prev.filter((s) => s.id !== id));

  const addService = () =>
    setServices((prev) => [
      ...prev,
      { id: makeId('svc_'), name: '', durationMinutes: 30, price: 0 },
    ]);

  const toggleDay = (key: string) =>
    setHours((prev) => ({
      ...prev,
      [key]: prev[key] ? null : { open: '09:00', close: '20:00' },
    }));

  const setDayTime = (key: string, field: 'open' | 'close', value: string) =>
    setHours((prev) => ({
      ...prev,
      [key]: { ...(prev[key] ?? { open: '09:00', close: '20:00' }), [field]: value },
    }));

  const save = async () => {
    if (!user || !dirty) return;
    setSaving(true);
    try {
      const cleanServices = services.filter((s) => s.name.trim());
      await updateBusiness(user.uid, {
        businessName: name.trim(),
        services: cleanServices,
        workingHours: hours,
        prices: Object.fromEntries(
          cleanServices.filter((s) => s.price != null).map((s) => [s.name, s.price as number]),
        ),
      });
      setSavedAt(Date.now());
      setTimeout(() => setSavedAt(null), 2000);
    } finally {
      setSaving(false);
    }
  };

  const header = (
    <>
      <SectionHeader
        overline="НАСТРОЙКИ"
        title="Бизнес профил"
        subtitle="CallPi чете тези данни при всяко обаждане — грешка тук = загубен клиент"
        action={
          <TouchableOpacity onPress={() => router.push('/(app)/pricing' as never)} style={styles.planBtn}>
            <Text style={styles.planBtnText}>{plan.name} · €{plan.priceEur}</Text>
            <Ionicons name="chevron-forward" size={14} color={colors.primary} />
          </TouchableOpacity>
        }
      />
      {dirty ? (
        <Text style={styles.unsaved}>Незапазени промени</Text>
      ) : savedAt ? (
        <Text style={styles.saved}>✓ Записано автоматично</Text>
      ) : null}
    </>
  );

  const footer = (
    <Button
      title="Запази промените"
      onPress={save}
      loading={saving}
      disabled={!dirty && !savedAt}
      success={!!savedAt}
    />
  );

  return (
    <AppShell header={header} footer={footer}>
      <TrialBanner />
      <QuickActivationCard aiCalls={aiStats.total} />
      <MonthlyWins aiBookings={aiStats.count} aiRevenue={aiStats.revenue} />
      <CollapsibleSection title="Бизнес информация" icon="storefront-outline" defaultOpen>
        <Input label="Име на бизнеса" value={name} onChangeText={setName} placeholder="Beauty Studio Sofia" />
      </CollapsibleSection>

      <CollapsibleSection
        title="Услуги"
        subtitle="CallPi предлага тези услуги при обаждане"
        icon="cut-outline"
        defaultOpen
      >
        {services.length === 0 ? (
          <View style={styles.emptyServices}>
            <Ionicons name="add-circle-outline" size={32} color={colors.textMuted} />
            <Text style={styles.emptyServicesText}>Добави поне една услуга, за да започне CallPi да записва клиенти.</Text>
          </View>
        ) : (
          services.map((s) => (
            <View key={s.id} style={styles.serviceCard}>
              <Input
                placeholder="Име на услугата"
                value={s.name}
                onChangeText={(v) => updateService(s.id, { name: v })}
                style={{ marginBottom: spacing.md }}
              />
              <View style={[styles.serviceMetaRow, isCompact && styles.serviceMetaStack]}>
                <View style={styles.metaField}>
                  <View style={styles.metaLabelRow}>
                    <Ionicons name="time-outline" size={14} color={colors.textMuted} />
                    <Text style={styles.metaLabel}>Продължителност</Text>
                  </View>
                  <Input
                    keyboardType="number-pad"
                    value={String(s.durationMinutes || '')}
                    onChangeText={(v) =>
                      updateService(s.id, { durationMinutes: parseInt(v, 10) || 0 })
                    }
                    placeholder="30"
                  />
                </View>
                <View style={styles.metaField}>
                  <View style={styles.metaLabelRow}>
                    <Ionicons name="cash-outline" size={14} color={colors.textMuted} />
                    <Text style={styles.metaLabel}>Цена (лв)</Text>
                  </View>
                  <Input
                    keyboardType="number-pad"
                    value={String(s.price ?? '')}
                    onChangeText={(v) => updateService(s.id, { price: parseInt(v, 10) || 0 })}
                    placeholder="50"
                  />
                </View>
                <TouchableOpacity
                  style={[styles.removeBtn, isCompact && styles.removeBtnStack]}
                  onPress={() => removeService(s.id)}
                  accessibilityLabel="Премахни услуга"
                >
                  <Ionicons name="trash-outline" size={18} color={colors.danger} />
                </TouchableOpacity>
              </View>
            </View>
          ))
        )}

        <Button
          title="Добави услуга"
          variant="secondary"
          size="md"
          onPress={addService}
          icon={<Ionicons name="add" size={18} color={colors.primaryDark} />}
          style={styles.addServiceBtn}
        />
      </CollapsibleSection>

      <CollapsibleSection
        title="Работно време"
        subtitle="CallPi предлага свободни часове в тези интервали"
        icon="time-outline"
        defaultOpen={false}
      >
        {WEEKDAYS.map((d) => {
          const day = hours[d.key];
          const open = !!day;
          return (
            <View key={d.key} style={[styles.dayRow, isPhone && styles.dayRowStack, !open && styles.dayRowClosed]}>
              <TouchableOpacity style={styles.dayToggle} onPress={() => toggleDay(d.key)} activeOpacity={0.7}>
                <View style={[styles.toggle, open && styles.toggleOn]}>
                  <View style={[styles.toggleKnob, open && styles.toggleKnobOn]} />
                </View>
                <Text style={[styles.dayLabel, !open && styles.dayLabelOff]}>{d.label}</Text>
              </TouchableOpacity>
              {open && day ? (
                <View style={[styles.timeRow, isPhone && styles.timeRowStack]}>
                  <Input
                    value={day.open}
                    onChangeText={(v) => setDayTime(d.key, 'open', v)}
                    style={styles.timeInput}
                    placeholder="09:00"
                  />
                  <Text style={styles.dash}>–</Text>
                  <Input
                    value={day.close}
                    onChangeText={(v) => setDayTime(d.key, 'close', v)}
                    style={styles.timeInput}
                    placeholder="20:00"
                  />
                </View>
              ) : (
                <Text style={[styles.closed, isPhone && styles.closedStack]}>Почивен</Text>
              )}
            </View>
          );
        })}
      </CollapsibleSection>
    </AppShell>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background },
  planBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.primaryLight,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.primarySoft,
  },
  planBtnText: { ...typography.label, color: colors.primaryDark, fontSize: 12 },
  unsaved: { ...typography.caption, color: colors.warning, fontWeight: '600', marginTop: -spacing.sm, marginBottom: spacing.sm },
  saved: { ...typography.caption, color: colors.success, fontWeight: '600', marginTop: -spacing.sm, marginBottom: spacing.sm },

  emptyServices: {
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.lg,
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    borderStyle: 'dashed',
  },
  emptyServicesText: { ...typography.bodyMuted, textAlign: 'center', fontSize: 14, lineHeight: 22 },
  addServiceBtn: { alignSelf: 'stretch' },

  serviceCard: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.sm,
  },
  serviceMetaRow: { flexDirection: 'row', alignItems: 'flex-end', gap: spacing.sm },
  serviceMetaStack: { flexWrap: 'wrap' },
  metaField: { flex: 1, minWidth: 100, gap: spacing.xs },
  metaLabelRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaLabel: { ...typography.caption, fontWeight: '600', color: colors.textSecondary },
  removeBtn: {
    width: 48,
    height: 48,
    borderRadius: radius.md,
    backgroundColor: colors.dangerSoft,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  removeBtnStack: { marginLeft: 'auto' },

  dayRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 48,
    gap: spacing.sm,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  dayRowClosed: { opacity: 0.75 },
  dayRowStack: {
    flexDirection: 'column',
    alignItems: 'stretch',
    paddingVertical: spacing.md,
  },
  dayToggle: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, minWidth: 140 },
  toggle: {
    width: 44,
    height: 26,
    borderRadius: 13,
    backgroundColor: colors.border,
    padding: 3,
    justifyContent: 'center',
  },
  toggleOn: { backgroundColor: colors.primary },
  toggleKnob: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: colors.white,
    alignSelf: 'flex-start',
  },
  toggleKnobOn: { alignSelf: 'flex-end' },
  dayLabel: { ...typography.body, fontWeight: '600' },
  dayLabelOff: { color: colors.textMuted },
  timeRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  timeRowStack: { alignSelf: 'flex-start', flexWrap: 'wrap' },
  timeInput: { width: 80, textAlign: 'center', paddingVertical: spacing.sm, paddingHorizontal: spacing.sm },
  dash: { color: colors.textMuted, fontWeight: '700' },
  closed: { ...typography.caption, color: colors.textMuted, fontWeight: '600' },
  closedStack: { alignSelf: 'flex-start' },
});
