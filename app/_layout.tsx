import 'react-native-gesture-handler';
import React, { useEffect } from 'react';
import { Slot, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import { PlanProvider } from '@/context/PlanContext';
import { colors } from '@/theme';

function RootNavigator() {
  const { user, business, initializing, businessLoading } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (initializing) return;

    const group = segments[0] as string | undefined;
    const inAuth =
      group === '(auth)' ||
      group === 'login' ||
      group === 'register' ||
      group === 'welcome';
    const onLanding = group === 'landing' || group === undefined || group === 'index';
    const inOnboarding = group === 'onboarding';

    if (!user) {
      if (!inAuth && !onLanding) router.replace('/landing' as never);
      return;
    }

    // Signed in — wait for the business profile before deciding.
    if (businessLoading) return;

    const needsOnboarding = !business || !business.onboardingComplete;

    if (needsOnboarding && !inOnboarding) {
      router.replace('/onboarding');
    } else if (!needsOnboarding && (inAuth || inOnboarding || onLanding)) {
      router.replace('/(app)/reservations');
    }
  }, [user, business, initializing, businessLoading, segments, router]);

  return <Slot />;
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" backgroundColor={colors.background} />
      <AuthProvider>
        <PlanProvider>
          <RootNavigator />
        </PlanProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
