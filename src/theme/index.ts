export const colors = {
  bg: '#F4F7F3',
  surface: '#FFFFFF',
  surfaceAlt: '#ECF3ED',
  surfaceMuted: '#F7FAF8',
  ink: '#0B1F17',
  inkSoft: '#3E5448',
  muted: '#73857A',
  line: '#E3EBE5',
  lineStrong: '#D2DFD6',
  primary: '#0E9F6E',
  primaryDark: '#067A53',
  primarySoft: '#E2F7ED',
  lime: '#C8F169',
  limeSoft: '#F1FBD9',
  income: '#0E9F6E',
  incomeSoft: '#E2F7ED',
  expense: '#E5484D',
  expenseSoft: '#FCE8E9',
  warning: '#F5A524',
  warningSoft: '#FEF3DC',
  danger: '#D92D20',
  dangerSoft: '#FEECEB',
  info: '#3B82F6',
  infoSoft: '#EAF1FE',
  purple: '#8B5CF6',
  purpleSoft: '#F2ECFE',
  hero1: '#0B3D2E',
  hero2: '#05251B',
  heroAccent: '#C8F169',
  white: '#FFFFFF',
  overlay: 'rgba(11, 31, 23, 0.52)',
  skeleton: '#E6EEE8',
} as const;

export const fonts = {
  regular: 'PlusJakartaSans_400Regular',
  medium: 'PlusJakartaSans_500Medium',
  semibold: 'PlusJakartaSans_600SemiBold',
  bold: 'PlusJakartaSans_700Bold',
  extrabold: 'PlusJakartaSans_800ExtraBold',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  huge: 40,
} as const;

export const radius = {
  sm: 12,
  md: 16,
  lg: 20,
  xl: 24,
  xxl: 28,
  pill: 999,
} as const;

export function withAlpha(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return hex;
  const value = Math.round(Math.max(0, Math.min(1, alpha)) * 255)
    .toString(16)
    .padStart(2, '0');
  return `#${clean}${value}`;
}

export const TAB_BAR_SPACE = 96;

export const shadows = {
  card: {
    shadowColor: '#0B1F17',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.06,
    shadowRadius: 20,
    elevation: 3,
  },
  floating: {
    shadowColor: '#0B1F17',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.14,
    shadowRadius: 24,
    elevation: 10,
  },
} as const;
