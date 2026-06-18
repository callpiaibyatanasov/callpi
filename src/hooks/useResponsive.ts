import { useEffect, useState } from 'react';

import { useWindowDimensions } from 'react-native';

import { spacing } from '@/theme';



/** Layout breakpoints (px). */

export const BREAKPOINTS = {

  compact: 380,

  narrow: 560,

  tablet: 768,

  desktop: 1024,

  wide: 1280,

} as const;



/** Max content widths — keeps UI readable on large monitors. */

export const LAYOUT = {

  auth: 440,

  app: 720,

  wide: 960,

  welcome: 1120,

} as const;



/** Mobile-first width for SSR / hydration — must match static export + first client paint. */

const SSR_LAYOUT_WIDTH = 375;



function layoutFromWidth(width: number) {

  const isCompact = width < BREAKPOINTS.compact;

  const isNarrow = width < BREAKPOINTS.narrow;

  const isPhone = width < BREAKPOINTS.tablet;

  const isTablet = width >= BREAKPOINTS.tablet;

  const isDesktop = width >= BREAKPOINTS.desktop;

  const isWide = width >= BREAKPOINTS.wide;



  const horizontalPadding = isCompact ? spacing.md : isTablet ? spacing.xxl : spacing.xl;



  const maxContentWidth = isWide

    ? LAYOUT.wide

    : isDesktop

      ? LAYOUT.app

      : isTablet

        ? LAYOUT.app

        : width;



  const gridColumns = isWide ? 4 : isDesktop ? 3 : isTablet ? 2 : isCompact ? 1 : 2;



  const logoSize = isCompact ? 108 : isWide ? 160 : isDesktop ? 148 : isTablet ? 140 : 120;

  const brandSize = isCompact ? 36 : isWide ? 56 : isDesktop ? 52 : isTablet ? 48 : 42;



  return {

    width,

    isCompact,

    isNarrow,

    isPhone,

    isTablet,

    isDesktop,

    isWide,

    horizontalPadding,

    maxContentWidth,

    gridColumns,

    logoSize,

    brandSize,

  };

}



export function useResponsive() {

  const { width, height } = useWindowDimensions();

  const [hydrated, setHydrated] = useState(false);



  useEffect(() => {

    setHydrated(true);

  }, []);



  const layoutWidth = hydrated ? width : SSR_LAYOUT_WIDTH;

  const layout = layoutFromWidth(layoutWidth);



  return {

    ...layout,

    height,

    hydrated,

  };

}



/** Percent width for N-column grid with gap. */

export function gridItemWidth(columns: number, gap: number, containerWidth: number): `${number}%` | '100%' {

  if (columns <= 1) return '100%';

  const totalGap = gap * (columns - 1);

  const pct = ((containerWidth - totalGap) / columns / containerWidth) * 100;

  return `${Math.min(pct, 100)}%` as `${number}%`;

}

