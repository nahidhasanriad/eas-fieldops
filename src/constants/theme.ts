/**
 * Centralized theme tokens for FieldOps.
 * Design direction: dark navy + neutral base, restrained blue accent, clean SaaS ops look.
 */
export const palette = {
  blue: {
    50: '#EFF6FF',
    100: '#DBEAFE',
    200: '#BFDBFE',
    400: '#60A5FA',
    500: '#3B82F6',
    600: '#2563EB',
    700: '#1D4ED8',
  },
  navy: {
    950: '#070D18',
    900: '#0B1628',
    800: '#111D32',
    700: '#18253D',
    600: '#22304A',
  },
  neutral: {
    0: '#FFFFFF',
    50: '#F7F8FA',
    100: '#EEF1F5',
    200: '#DCE2EA',
    300: '#B8C4D3',
    400: '#8A96A8',
    500: '#667085',
    600: '#475467',
    700: '#344054',
    800: '#1D2939',
    900: '#101828',
  },
  success: {
    50: '#ECFDF3',
    500: '#17B26A',
    600: '#079455',
  },
  warning: {
    50: '#FFFAEB',
    500: '#F79009',
    600: '#DC6803',
  },
  danger: {
    50: '#FEF3F2',
    500: '#F04438',
    600: '#D92D20',
  },
  critical: {
    50: '#FDF2FA',
    500: '#DD2590',
    600: '#C11574',
  },
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

export const radii = {
  sm: 6,
  md: 10,
  lg: 14,
  xl: 18,
  pill: 999,
} as const;

export const typography = {
  sizes: {
    xs: 11,
    sm: 13,
    md: 15,
    lg: 17,
    xl: 20,
    xxl: 26,
    display: 32,
  },
  lineHeights: {
    tight: 1.2,
    normal: 1.4,
    relaxed: 1.55,
  },
  weights: {
    regular: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
  },
};

export type AppTheme = {
  dark: boolean;
  colors: {
    background: string;
    backgroundAlt: string;
    surface: string;
    surfaceAlt: string;
    surfaceElevated: string;
    border: string;
    borderSubtle: string;
    text: string;
    textMuted: string;
    textInverse: string;
    primary: string;
    primaryMuted: string;
    primarySoft: string;
    accent: string;
    success: string;
    successSoft: string;
    warning: string;
    warningSoft: string;
    danger: string;
    dangerSoft: string;
    critical: string;
    criticalSoft: string;
    icon: string;
    iconMuted: string;
    tabBar: string;
    tabBarBorder: string;
    tabActive: string;
    tabInactive: string;
    inputBackground: string;
    overlay: string;
    skeleton: string;
  };
  spacing: typeof spacing;
  radii: typeof radii;
  typography: typeof typography;
};

export const lightTheme: AppTheme = {
  dark: false,
  colors: {
    background: '#F4F6F9',
    backgroundAlt: palette.neutral[50],
    surface: palette.neutral[0],
    surfaceAlt: palette.neutral[50],
    surfaceElevated: palette.neutral[0],
    border: '#DFE5EE',
    borderSubtle: '#EAEFF5',
    text: palette.neutral[900],
    textMuted: palette.neutral[500],
    textInverse: palette.neutral[0],
    primary: palette.blue[600],
    primaryMuted: palette.blue[700],
    primarySoft: '#E8F1FF',
    accent: palette.blue[500],
    success: palette.success[600],
    successSoft: palette.success[50],
    warning: palette.warning[600],
    warningSoft: palette.warning[50],
    danger: palette.danger[600],
    dangerSoft: palette.danger[50],
    critical: palette.critical[600],
    criticalSoft: palette.critical[50],
    icon: palette.neutral[700],
    iconMuted: palette.neutral[400],
    tabBar: palette.neutral[0],
    tabBarBorder: '#E3E8EF',
    tabActive: palette.blue[600],
    tabInactive: palette.neutral[400],
    inputBackground: palette.neutral[0],
    overlay: 'rgba(16, 24, 40, 0.45)',
    skeleton: '#E6EBF2',
  },
  spacing,
  radii,
  typography,
};

export const darkTheme: AppTheme = {
  dark: true,
  colors: {
    background: palette.navy[950],
    backgroundAlt: palette.navy[900],
    surface: palette.navy[800],
    surfaceAlt: palette.navy[700],
    surfaceElevated: '#16223A',
    border: '#24324A',
    borderSubtle: '#1D2A40',
    text: '#F2F5F9',
    textMuted: '#98A6BA',
    textInverse: palette.neutral[900],
    primary: '#5B9BFF',
    primaryMuted: '#7DB1FF',
    primarySoft: '#152A47',
    accent: palette.blue[400],
    success: '#3DD68C',
    successSoft: '#102A22',
    warning: '#F7B955',
    warningSoft: '#2A2112',
    danger: '#F97066',
    dangerSoft: '#2D1718',
    critical: '#F670C7',
    criticalSoft: '#2D1426',
    icon: '#D5DEEA',
    iconMuted: '#7E8DA3',
    tabBar: '#0C1729',
    tabBarBorder: '#1E2C42',
    tabActive: '#6AA5FF',
    tabInactive: '#6F7F96',
    inputBackground: '#111D32',
    overlay: 'rgba(2, 6, 14, 0.6)',
    skeleton: '#1A2740',
  },
  spacing,
  radii,
  typography,
};
