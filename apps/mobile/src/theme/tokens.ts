// PrepStation design tokens — Phase 3: bold/vibrant "Duolingo-style" pass. Builds on the
// Phase 2 palette (still indigo brand + coral/mint/sky/amber accents) but adds the pieces
// needed for a tactile, game-like feel: punchier semantic colors, a solid-color "3D press"
// edge per accent (for buttons/tappable cards, replacing soft alpha shadows on interactive
// surfaces), a chunkier radius scale, and wider headline/body typographic contrast.
// Mirrored in apps/admin/src/styles/tokens.ts for the admin panel — keep both in sync
// manually if this palette changes (admin only mirrors the brand/neutral tokens, not the
// playful accents/gradients/edge colors below, since it's a professional dashboard, not the
// student-facing surface).

// Darkens a "#rrggbb" hex color by `amount` (0-1) towards black. Used both to derive
// gradient end-stops (subjectVisuals.ts/institutionVisuals.ts) and to derive each accent's
// solid "3D press" edge color below, so we hand-pick one hex per accent instead of two.
export function darken(hex: string, amount: number): string {
  const num = parseInt(hex.slice(1), 16);
  const r = Math.round(((num >> 16) & 0xff) * (1 - amount));
  const g = Math.round(((num >> 8) & 0xff) * (1 - amount));
  const b = Math.round((num & 0xff) * (1 - amount));
  return `#${[r, g, b].map((c) => c.toString(16).padStart(2, '0')).join('')}`;
}

const brandPrimary = '#4F3DF2';
const accent = '#F5A623';
const coral = '#FF5C7A';
const mint = '#00C2A8';
const sky = '#3DA9FC';
const success = '#22A65E'; // punched up from #1E9E6B — reads as game "correct" feedback, not a dashboard
const danger = '#E23F3F'; // punched up from #D64545 — hotter, more "wrong answer" red
const border = '#E4E4EE';

// Color palette used across the app instead of hard-coded hex values in components.
export const colors = {
  // Brand
  brandPrimary, // electric indigo — headers, primary actions, active nav
  brandPrimaryDark: '#2E1FA8', // also this accent's solid "3D press" edge color
  brandPrimaryLight: '#EDEAFE', // tints for selected chips/backgrounds
  accent, // warm amber — premium/streak-fire highlights
  accentDark: darken(accent, 0.25),
  accentLight: '#FEF3DE',

  // Secondary "energy" accents — used for specific playful moments (quick-tool icons,
  // streaks, progress rings), not as general-purpose UI color.
  coral,
  coralDark: darken(coral, 0.25),
  coralLight: '#FFE3E9',
  mint,
  mintDark: darken(mint, 0.25),
  mintLight: '#DFF7F3',
  sky,
  skyDark: darken(sky, 0.25),
  skyLight: '#E3F2FE',

  // Semantic
  success,
  successDark: darken(success, 0.25),
  successLight: '#E3F6EE',
  danger,
  dangerDark: darken(danger, 0.25),
  dangerLight: '#FBE9E9',
  premium: '#B8862B',
  premiumDark: darken('#B8862B', 0.25),
  premiumLight: '#FBF1DD',
  free: success,
  freeLight: '#E3F6EE',

  // Neutrals
  background: '#F7F7FB',
  surface: '#FFFFFF',
  surfaceMuted: '#F1F1F6',
  border,
  // Real 1.5-2px outline color for cards/inputs that need to read as crisply bordered
  // rather than merely divided — `border` stays reserved for true hairline dividers.
  borderStrong: darken(border, 0.18),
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
// Bumped up from the Phase 2 scale for a chunkier, more Duolingo-like silhouette — since
// nearly every component pulls from this scale rather than a hardcoded radius, this alone
// reshapes most of the app's shape language.
export const radius = {
  sm: 10,
  md: 14,
  lg: 20,
  xl: 28,
  pill: 999,
} as const;

// Height (px) of the solid-color "lip" under interactive/pressable surfaces (buttons,
// tappable cards, selected chips, the tab bar) — see `shadow.edge` below.
export const pressDepth = 4;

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
// `caption` rather than assembling font properties by hand. `display`/`h1` were widened
// against `body` for more headline-vs-body contrast in the bold/vibrant redesign.
export const typography = {
  display: { fontFamily: fontFamily.bold, fontSize: 32, lineHeight: 38 },
  h1: { fontFamily: fontFamily.bold, fontSize: 24, lineHeight: 30 },
  h2: { fontFamily: fontFamily.semibold, fontSize: 18, lineHeight: 24 },
  body: { fontFamily: fontFamily.regular, fontSize: 15, lineHeight: 22 },
  bodyStrong: { fontFamily: fontFamily.semibold, fontSize: 15, lineHeight: 22 },
  caption: { fontFamily: fontFamily.regular, fontSize: 13, lineHeight: 18 },
  captionStrong: { fontFamily: fontFamily.semibold, fontSize: 13, lineHeight: 18 },
  label: { fontFamily: fontFamily.bold, fontSize: 11, lineHeight: 14, letterSpacing: 0.4 },
} as const;

// Cross-platform shadow style for STATIC/non-interactive elevated surfaces (review cards,
// stat readouts, profile detail panels). Deliberately very subtle — pair with a
// `colors.borderStrong` outline for the actual shape definition; interactive surfaces
// should use `edge()` below instead, not this.
export const shadow = {
  card: {
    shadowColor: '#1A1A2E',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 1,
  },
} as const;

// Soft colored "glow" shadow for a surface's own accent color (e.g. a gradient hero
// banner or CTA), instead of the neutral `shadow.card` — makes the element read as
// lit-from-within rather than just elevated. Reserved for hero/gradient surfaces only;
// regular cards/buttons use `edge()` for their depth instead. Android's `elevation` can't
// be tinted, so it falls back to a plain (but still visible) elevation there.
export function glow(color: string) {
  return {
    shadowColor: color,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 6,
  } as const;
}

// The "3D press" signature: a solid flat-color bottom edge under an interactive surface,
// as if it were sitting on top of a thicker block of its own darker shade — Duolingo's
// signature button/card treatment, and deliberately NOT a blurred/alpha shadow. Pair with
// a translateY press animation (surface moves down by `height` on press-in, springs back
// on release) so the surface visually "sits down" into this edge. `edgeColor` should be a
// solid darkened variant of the surface's own color (e.g. `colors.brandPrimaryDark` for a
// `colors.brandPrimary` surface) — see the `*Dark` colors above.
export function edge(edgeColor: string, height: number = pressDepth) {
  return {
    borderBottomWidth: height,
    borderBottomColor: edgeColor,
  } as const;
}
