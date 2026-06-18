import React from 'react';
import { ViewStyle } from 'react-native';
import { FadeInUp } from './motion';

interface ScrollRevealProps {
  children: React.ReactNode;
  style?: ViewStyle;
  delay?: number;
  y?: number;
  scale?: number;
}

/** Native fallback — entrance on mount. */
export function ScrollReveal({ children, style, delay = 0, y = 28 }: ScrollRevealProps) {
  return (
    <FadeInUp delay={delay} distance={y} style={style}>
      {children}
    </FadeInUp>
  );
}
