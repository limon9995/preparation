// PrepStation design tokens — Phase 2: a louder, more colorful pass over the original
// calm palette so the student-facing app reads as energetic rather than "premium SaaS".
// Anchor color is still indigo (brand continuity) but pushed more saturated, plus a small
// set of named secondary accents (coral/mint/sky) and gradients for hero moments — used
// deliberately in specific spots (buttons, banners, quick-tool icons, progress), not
// scattered everywhere, so the app still reads as one coherent brand and not a rainbow.
// Mirrored in apps/admin/src/styles/tokens.ts for the admin panel — keep both in sync
// manually if this palette changes (admin only mirrors the brand/neutral tokens, not the
// playful accents/gradients below, since it's a professional dashboard, not the
// student-facing surface).

// Color palette used across the app instead of hard-coded hex values in components.
export const colors = {
  // Brand
  brandPrimary: '#4F3DF2', // electric indigo — headers, primary actions, active nav
  brandPrimaryDark: '#2E1FA8',
  brandPrimaryLight: '#EDEAFE', // tints for selected chips/backgrounds
  accent: '#F5A623', // warm amber — premium/streak-fire highlights
  accentLight: '#FEF3DE',

  // Secondary "energy" accents — used for specific playful moments (quick-tool icons,
  // streaks, progress rings), not as general-purpose UI color.
  coral: '#FF5C7A',
  coralLight: '#FFE3E9',
  mint: '#00C2A8',
  mintLight: '#DFF7F3',
  sky: '#3DA9FC',
  skyLight: '#E3F2FE',

  // Semantic
  success: '#1E9E6B',
  successLight: '#E3F6EE',
  danger: '#D64545',
  dangerLight: '#FBE9E9',
  premium: '#B8862B',
  premiumLight: '#FBF1DD',
  free: '#1E9E6B',
  freeLight: '#E3F6EE',

  // Neutrals
  background: '#F7F7FB',
  surface: '#FFFFFF',
  surfaceMuted: '#F1F1F6',
  border: '#E4E4EE',
  textPrimary: '#1A1A2E',
  textSecondary: '#6B6B80',
  textMuted: '#9C9CB0',
  textOnBrand: '#FFFFFF',
} as const;

// Named two-stop gradients (for expo-linear-gradient) used for hero/high-attention
// surfaces — banners, gradient buttons, active tab pill — cycled/picked per context
// rather than one gradient used everywhere.
export const gradients = {
  aurora: [colors.brandPrimary, '#B26FEA'] as [string, string], // indigo -> violet, primary CTA/hero
  sunrise: [colors.accent, colors.coral] as [string, string], // amber -> coral, streaks/achievements
  mint: ['#00E0B8', colors.mint] as [string, string], // bright teal -> mint, progress/success
  ocean: [colors.sky, colors.brandPrimary] as [string, string], // sky -> indigo, alternate banner
} as const;

// Spacing scale (in px) for margins/padding/gaps, keeping layout rhythm consistent.
export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
} as const;

// Corner-radius scale for cards, buttons, chips, etc. `pill` is used for fully-rounded shapes.
export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  pill: 999,
} as const;

// Font families are loaded via @expo-google-fonts/poppins (see App.tsx's useFonts call).
// fontFamily is used instead of fontWeight — Poppins ships as separate weight-specific
// files, so setting both can make Android fake-embolden an already-bold face.
export const fontFamily = {
  regular: 'Poppins_400Regular',
  medium: 'Poppins_500Medium',
  semibold: 'Poppins_600SemiBold',
  bold: 'Poppins_700Bold',
} as const;

// Named text styles (font, size, line-height) so components pick a role like `h1` or
// `caption` rather than assembling font properties by hand.
export const typography = {
  display: { fontFamily: fontFamily.bold, fontSize: 28, lineHeight: 34 },
  h1: { fontFamily: fontFamily.bold, fontSize: 22, lineHeight: 28 },
  h2: { fontFamily: fontFamily.semibold, fontSize: 18, lineHeight: 24 },
  body: { fontFamily: fontFamily.regular, fontSize: 15, lineHeight: 22 },
  bodyStrong: { fontFamily: fontFamily.semibold, fontSize: 15, lineHeight: 22 },
  caption: { fontFamily: fontFamily.regular, fontSize: 13, lineHeight: 18 },
  captionStrong: { fontFamily: fontFamily.semibold, fontSize: 13, lineHeight: 18 },
  label: { fontFamily: fontFamily.bold, fontSize: 11, lineHeight: 14, letterSpacing: 0.4 },
} as const;

// Cross-platform shadow style for elevated surfaces (iOS shadow props + Android `elevation`).
export const shadow = {
  card: {
    shadowColor: '#1A1A2E',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
} as const;

// Soft colored "glow" shadow for a surface's own accent color (e.g. a gradient button or
// a subject-tinted card), instead of the neutral `shadow.card` — makes the element read as
// lit-from-within rather than just elevated. Android's `elevation` can't be tinted, so it
// falls back to a plain (but still visible) elevation there.
export function glow(color: string) {
  return {
    shadowColor: color,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 6,
  } as const;
}
