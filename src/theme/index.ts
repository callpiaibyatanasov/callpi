/**
 * CallPi design system — investor-grade luxury SaaS.
 * Target: Stripe × Linear × Apple.
 */
import { Platform, ViewStyle } from 'react-native';

export const colors = {
  primary: '#4F46E5',
  primaryDark: '#3730A3',
  primaryLight: '#EEF2FF',
  primarySoft: '#E0E7FF',
  accent: '#06B6D4',
  accentSoft: '#CFFAFE',
  sky: '#38BDF8',
  ink: '#09090B',
  navy: '#18181B',

  background: '#FAFAFA',
  backgroundAlt: '#F4F4F5',
  surface: '#FFFFFF',
  surfaceMuted: '#FAFAFA',
  surfaceAlt: '#F4F4F5',
  glass: 'rgba(255,255,255,0.78)',
  glassBorder: 'rgba(9,9,11,0.05)',

  text: '#09090B',
  textSecondary: '#52525B',
  textMuted: '#A1A1AA',
  textOnPrimary: '#FFFFFF',

  border: 'rgba(9,9,11,0.08)',
  borderStrong: 'rgba(9,9,11,0.12)',
  borderFocus: '#4F46E5',

  success: '#059669',
  successSoft: '#ECFDF5',
  warning: '#D97706',
  warningSoft: '#FFFBEB',
  danger: '#DC2626',
  dangerSoft: '#FEF2F2',
  info: '#4F46E5',

  shadow: '#09090B',
  white: '#FFFFFF',
  gold: '#B45309',
  goldSoft: '#FEF3C7',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
  huge: 72,
  massive: 96,
} as const;

export const radius = {
  sm: 10,
  md: 14,
  lg: 18,
  xl: 22,
  xxl: 28,
  pill: 999,
} as const;

export const typography = {
  display: {
    fontSize: 48,
    fontWeight: '800' as const,
    color: colors.ink,
    letterSpacing: -2,
    lineHeight: 52,
  },
  h1: {
    fontSize: 34,
    fontWeight: '800' as const,
    color: colors.ink,
    letterSpacing: -1,
    lineHeight: 40,
  },
  h2: {
    fontSize: 26,
    fontWeight: '700' as const,
    color: colors.ink,
    letterSpacing: -0.5,
    lineHeight: 32,
  },
  h3: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: colors.ink,
    lineHeight: 24,
  },
  body: {
    fontSize: 16,
    fontWeight: '500' as const,
    color: colors.text,
    lineHeight: 26,
  },
  bodyMuted: {
    fontSize: 16,
    fontWeight: '500' as const,
    color: colors.textSecondary,
    lineHeight: 26,
  },
  label: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: colors.textSecondary,
    letterSpacing: 0.02,
  },
  caption: {
    fontSize: 12,
    fontWeight: '500' as const,
    color: colors.textMuted,
    lineHeight: 18,
  },
  overline: {
    fontSize: 11,
    fontWeight: '700' as const,
    color: colors.primary,
    letterSpacing: 1.6,
    textTransform: 'uppercase' as const,
  },
  stat: {
    fontSize: 32,
    fontWeight: '800' as const,
    color: colors.ink,
    letterSpacing: -1,
  },
} as const;

function hexToRgba(hex: string, opacity: number): string {
  const h = hex.replace('#', '');
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${opacity})`;
}

function makeShadow(opts: {
  x: number;
  y: number;
  blur: number;
  spread?: number;
  color: string;
  opacity: number;
  elevation: number;
}): ViewStyle {
  const spread = opts.spread ?? 0;
  if (Platform.OS === 'web') {
    return {
      boxShadow: `${opts.x}px ${opts.y}px ${opts.blur}px ${spread}px ${hexToRgba(opts.color, opts.opacity)}`,
    } as ViewStyle;
  }
  return {
    shadowColor: opts.color,
    shadowOpacity: opts.opacity,
    shadowRadius: opts.blur,
    shadowOffset: { width: opts.x, height: opts.y },
    elevation: opts.elevation,
  };
}

export const shadow = {
  card: makeShadow({ x: 0, y: 1, blur: 2, color: colors.shadow, opacity: 0.03, elevation: 1 }),
  soft: makeShadow({ x: 0, y: 4, blur: 24, spread: -4, color: colors.shadow, opacity: 0.05, elevation: 2 }),
  elevated: makeShadow({ x: 0, y: 12, blur: 40, spread: -8, color: colors.shadow, opacity: 0.08, elevation: 4 }),
  glow: makeShadow({ x: 0, y: 16, blur: 48, color: colors.primary, opacity: 0.18, elevation: 8 }),
  glowCyan: makeShadow({ x: 0, y: 8, blur: 32, color: colors.accent, opacity: 0.12, elevation: 6 }),
  luxury: makeShadow({ x: 0, y: 24, blur: 64, spread: -12, color: colors.shadow, opacity: 0.12, elevation: 12 }),
} as const;

export const motion = {
  duration: { fast: 180, base: 280, slow: 420, slower: 560 },
  stagger: 60,
  spring: { damping: 18, stiffness: 200, mass: 0.8 },
  springSoft: { damping: 22, stiffness: 160, mass: 1 },
} as const;

export const gradients = {
  brand: ['#818CF8', '#4F46E5', '#3730A3'] as const,
  ai: ['#A5B4FC', '#4F46E5', '#06B6D4'] as const,
  sky: ['#FFFFFF', '#FAFAFA', '#F4F4F5'] as const,
  hero: ['#FAFAFA', '#F5F3FF', '#FFFFFF'] as const,
  glow: ['rgba(79,70,229,0.12)', 'rgba(79,70,229,0)'] as const,
  mesh: ['#EEF2FF', '#FAFAFA', '#F0FDFA', '#F5F3FF'] as const,
  dark: ['#09090B', '#18181B', '#27272A'] as const,
} as const;

export const TAB_BAR_HEIGHT = 72;
export const TAB_BAR_CLEARANCE = 104;

/** Investor / trust copy — consistent across product. */
export const BRAND = {
  customers: '10 000+',
  tagline: 'AI рецепционист за европейски бизнеси',
  roiLine: 'Една спасена резервация на месец покрива абонамента.',
  hireCompare: 'По-евтино от половин работен ден на рецепционист.',
} as const;
