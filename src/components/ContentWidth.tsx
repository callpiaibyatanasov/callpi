import React from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import { LAYOUT, useResponsive } from '@/hooks/useResponsive';

type Variant = 'full' | 'auth' | 'app' | 'wide' | 'welcome';

interface ContentWidthProps {
  children: React.ReactNode;
  variant?: Variant;
  style?: ViewStyle;
  /** Include horizontal padding (default true). */
  padded?: boolean;
}

const MAX: Record<Variant, number> = {
  full: Infinity,
  auth: LAYOUT.auth,
  app: LAYOUT.app,
  wide: LAYOUT.wide,
  welcome: LAYOUT.welcome,
};

/**
 * Centers content and caps max-width so layouts stay tidy on desktop
 * while using full width on phones.
 */
export function ContentWidth({
  children,
  variant = 'app',
  style,
  padded = true,
}: ContentWidthProps) {
  const { horizontalPadding, width } = useResponsive();
  const maxWidth = variant === 'full' ? width : Math.min(width, MAX[variant]);

  return (
    <View
      style={[
        styles.root,
        {
          maxWidth,
          paddingHorizontal: padded ? horizontalPadding : 0,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    width: '100%',
    alignSelf: 'center',
    flex: 1,
    minHeight: 0,
  },
});
