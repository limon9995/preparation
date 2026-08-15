// Tailwind config for the admin panel. Extends the default palette with PrepStation's
// brand tokens (apps/admin/src/styles/tokens.ts) instead of using arbitrary hex values
// scattered through components.
import type { Config } from 'tailwindcss';
import { colors } from './src/styles/tokens';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: colors.brandPrimary,
          dark: colors.brandPrimaryDark,
          light: colors.brandPrimaryLight,
        },
        accent: { DEFAULT: colors.accent, light: colors.accentLight },
        success: { DEFAULT: colors.success, light: colors.successLight },
        danger: { DEFAULT: colors.danger, light: colors.dangerLight },
        premium: { DEFAULT: colors.premium, light: colors.premiumLight },
        surface: colors.surface,
        'surface-muted': colors.surfaceMuted,
        border: colors.border,
        ink: colors.textPrimary,
        'ink-secondary': colors.textSecondary,
        'ink-muted': colors.textMuted,
      },
      fontFamily: {
        sans: ['var(--font-poppins)'],
      },
    },
  },
  plugins: [],
};

export default config;
