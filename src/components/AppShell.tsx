import React from 'react';
import {
  ScrollView,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AuroraBackground } from './AuroraBackground';
import { ContentWidth } from './ContentWidth';
import { SignOutButton } from './SignOutButton';
import { PlanBadge } from './PlanBadge';
import { PageFadeIn } from './premium';
import { colors, spacing, TAB_BAR_CLEARANCE } from '@/theme';

interface AppShellProps {
  children: React.ReactNode;
  /** Fixed header above scroll area (title, stats, filters). */
  header?: React.ReactNode;
  /** Sticky footer above the tab bar (e.g. save button). */
  footer?: React.ReactNode;
  /** Show account sign-out control (default: true). */
  showSignOut?: boolean;
  style?: ViewStyle;
  contentStyle?: ViewStyle;
}

/**
 * Standard app screen shell — fixes flex/scroll on web + mobile.
 * Header stays pinned; body scrolls with tab-bar clearance.
 */
export function AppShell({
  children,
  header,
  footer,
  showSignOut = true,
  style,
  contentStyle,
}: AppShellProps) {
  const insets = useSafeAreaInsets();
  const scrollBottomPad = footer
    ? spacing.lg
    : insets.bottom + TAB_BAR_CLEARANCE + spacing.lg;

  return (
    <PageFadeIn style={styles.root}>
      <View style={[styles.rootInner, style]}>
        <AuroraBackground />
        <ContentWidth variant="app" padded style={styles.shell}>
        <View style={[styles.column, { paddingTop: insets.top + spacing.lg }]}>
          {showSignOut ? (
            <View style={styles.appBar}>
              <PlanBadge />
              <SignOutButton />
            </View>
          ) : null}
          {header}
          <ScrollView
            style={styles.scroll}
            contentContainerStyle={[
              styles.scrollContent,
              { paddingBottom: scrollBottomPad },
              contentStyle,
            ]}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {children}
          </ScrollView>
          {footer ? (
            <View
              style={[
                styles.footer,
                { paddingBottom: insets.bottom + TAB_BAR_CLEARANCE + spacing.sm },
              ]}
            >
              {footer}
            </View>
          ) : null}
        </View>
        </ContentWidth>
      </View>
    </PageFadeIn>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  rootInner: {
    flex: 1,
    backgroundColor: colors.background,
    minHeight: 0,
    overflow: 'hidden',
  },
  shell: {
    flex: 1,
    minHeight: 0,
    width: '100%',
  },
  column: {
    flex: 1,
    minHeight: 0,
  },
  appBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  scroll: {
    flex: 1,
    minHeight: 0,
  },
  scrollContent: {
    flexGrow: 1,
    gap: spacing.lg,
  },
  footer: {
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.glass,
    zIndex: 10,
  },
});
