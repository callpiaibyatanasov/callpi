import React, { useEffect, useRef } from 'react';
import { View, ViewStyle } from 'react-native';
import { motion, useInView } from 'framer-motion';
import { motion as motionTokens } from '@/theme';

interface ScrollRevealProps {
  children: React.ReactNode;
  style?: ViewStyle;
  delay?: number;
  y?: number;
  scale?: number;
}

/** Framer Motion scroll reveal — web only. */
export function ScrollReveal({ children, style, delay = 0, y = 28, scale = 1 }: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: '-60px 0px' });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y, scale: scale < 1 ? 0.96 : 1 }}
      animate={inView ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y, scale: scale < 1 ? 0.96 : 1 }}
      transition={{
        duration: motionTokens.duration.base / 1000,
        delay: delay / 1000,
        ease: [0.22, 1, 0.36, 1],
      }}
      style={{ width: '100%', ...(style as object) }}
    >
      <View style={style}>{children}</View>
    </motion.div>
  );
}
