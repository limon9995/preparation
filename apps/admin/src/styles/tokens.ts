// Brand color tokens for the admin panel — mirrors apps/mobile/src/theme/tokens.ts's
// `colors` object so the admin panel reads as visibly the same product as the app,
// not a generic admin template. Fed into tailwind.config.ts's theme.extend.colors.
// Keep these two files' hex values in sync manually if the brand palette changes
// (see the matching note in apps/mobile/src/theme/tokens.ts).
export const colors = {
  brandPrimary: '#4F3DF2',
  brandPrimaryDark: '#2E1FA8',
  brandPrimaryLight: '#EDEAFE',
  accent: '#F5A623',
  accentLight: '#FEF3DE',

  success: '#1E9E6B',
  successLight: '#E3F6EE',
  danger: '#D64545',
  dangerLight: '#FBE9E9',
  premium: '#B8862B',
  premiumLight: '#FBF1DD',

  background: '#F7F7FB',
  surface: '#FFFFFF',
  surfaceMuted: '#F1F1F6',
  border: '#E4E4EE',
  textPrimary: '#1A1A2E',
  textSecondary: '#6B6B80',
  textMuted: '#9C9CB0',
  textOnBrand: '#FFFFFF',
} as const;
