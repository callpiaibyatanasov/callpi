import React, { useMemo } from 'react';
import { Platform } from 'react-native';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LAYOUT, useResponsive } from '@/hooks/useResponsive';
import { useActivationState } from '@/hooks/useActivationState';
import { useReservations } from '@/hooks/useReservations';
import { useAuth } from '@/context/AuthContext';
import { colors, radius, shadow, spacing } from '@/theme';

function isAiSource(source?: string) {
  return !!source && (source.includes('voice') || source.includes('ai'));
}

export default function AppLayout() {
  const { isCompact } = useResponsive();
  const { user } = useAuth();
  const { reservations } = useReservations(user?.uid);
  const { forwardingCopied, ready: activationReady } = useActivationState();

  const aiCalls = useMemo(
    () => reservations.filter((r) => isAiSource(r.source)).length,
    [reservations],
  );

  const needsActivation = activationReady && aiCalls === 0 && !forwardingCopied;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: {
          position: 'absolute',
          bottom: Platform.OS === 'web' ? (isCompact ? spacing.sm : spacing.lg) : spacing.xl,
          left: isCompact ? spacing.sm : spacing.lg,
          right: isCompact ? spacing.sm : spacing.lg,
          marginLeft: 'auto',
          marginRight: 'auto',
          maxWidth: LAYOUT.app,
          height: 76,
          paddingBottom: Platform.OS === 'web' ? 10 : spacing.sm,
          paddingTop: spacing.sm,
          backgroundColor: colors.surface,
          borderTopWidth: 0,
          borderRadius: isCompact ? radius.lg : radius.xl,
          borderWidth: 1,
          borderColor: colors.glassBorder,
          ...shadow.card,
        } as never,
        tabBarLabelStyle: {
          fontSize: isCompact ? 10 : 11,
          fontWeight: '700',
          letterSpacing: 0.2,
          marginTop: 2,
        },
        tabBarItemStyle: { paddingVertical: 2 },
      }}
    >
      <Tabs.Screen
        name="reservations"
        options={{
          title: 'Резервации',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? 'calendar' : 'calendar-outline'} size={22} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="assistant"
        options={{
          title: 'Асистент',
          tabBarBadge: needsActivation ? '!' : undefined,
          tabBarBadgeStyle: { backgroundColor: colors.warning, fontSize: 10, minWidth: 16 },
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? 'sparkles' : 'sparkles-outline'} size={22} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="pricing"
        options={{
          href: null,
          title: 'План',
        }}
      />
      <Tabs.Screen
        name="business"
        options={{
          title: 'Бизнес',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? 'storefront' : 'storefront-outline'} size={22} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}
