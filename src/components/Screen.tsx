import React from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AuroraBackground } from './AuroraBackground';
import { ContentWidth } from './ContentWidth';
import { PageFadeIn } from './premium';
import { useResponsive } from '@/hooks/useResponsive';
import { colors, spacing, TAB_BAR_HEIGHT } from '@/theme';

interface ScreenProps {
  children: React.ReactNode;
  scroll?: boolean;
  contentStyle?: ViewStyle;
  padded?: boolean;
  aurora?: boolean;
  tabBar?: boolean;
  /** Cap width on large screens: auth (440) | app (720) | wide (960) */
  width?: 'auth' | 'app' | 'wide' | 'full';
}

export function Screen({
  children,
  scroll = true,
  contentStyle,
  padded = true,
  aurora = false,
  tabBar = false,
  width = 'auth',
}: ScreenProps) {
  const insets = useSafeAreaInsets();
  const { isPhone, isCompact } = useResponsive();
  const bottomPad = insets.bottom + spacing.xxl + (tabBar ? TAB_BAR_HEIGHT : 0);
  const keyboardBehavior = Platform.OS === 'ios' ? 'padding' : Platform.OS === 'android' ? 'height' : undefined;

  const inner = (
    <ContentWidth variant={width} style={{ flex: scroll ? undefined : 1 }}>
      <View
        style={[
          { flex: scroll ? undefined : 1 },
          padded && styles.padded,
          padded && isPhone && styles.paddedPhone,
          contentStyle,
        ]}
      >
        {children}
      </View>
    </ContentWidth>
  );

  return (
    <PageFadeIn style={styles.root}>
      {aurora ? <AuroraBackground /> : null}
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={keyboardBehavior}
        keyboardVerticalOffset={Platform.OS === 'ios' ? insets.top : 0}
      >
        {scroll ? (
          <ScrollView
            style={styles.flex}
            contentContainerStyle={[
              { paddingBottom: bottomPad, flexGrow: 1 },
              isCompact && styles.scrollCompact,
            ]}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
            showsVerticalScrollIndicator={false}
          >
            <View style={{ paddingTop: insets.top, flex: 1 }}>{inner}</View>
          </ScrollView>
        ) : (
          <View style={[styles.flex, { paddingTop: insets.top }]}>{inner}</View>
        )}
      </KeyboardAvoidingView>
    </PageFadeIn>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  padded: { paddingVertical: spacing.xl, gap: spacing.xl },
  paddedPhone: { paddingVertical: spacing.lg, gap: spacing.lg },
  scrollCompact: { paddingTop: spacing.sm },
});
