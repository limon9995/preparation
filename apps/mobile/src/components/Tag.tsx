// Small non-interactive pill label used for status/category badges (e.g. "Free",
// "Premium") — distinct from Chip, which is pressable/selectable.
import { StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing, typography } from '../theme/tokens';

interface TagProps {
  label: string;
  tone?: 'free' | 'premium' | 'brand' | 'neutral';
}

// Background/foreground color pairs per semantic tone, so callers pick a meaning
// ("premium") rather than raw colors. Status tones (free/premium/brand) are solid, fully
// saturated fills — badges should read as status markers, not blend into the page as
// pastel text; `neutral` stays a muted gray since it isn't a status claim.
const toneStyles = {
  free: { bg: colors.free, fg: colors.textOnBrand },
  premium: { bg: colors.premium, fg: colors.textOnBrand },
  brand: { bg: colors.brandPrimary, fg: colors.textOnBrand },
  neutral: { bg: colors.surfaceMuted, fg: colors.textSecondary },
} as const;

export function Tag({ label, tone = 'neutral' }: TagProps) {
  const { bg, fg } = toneStyles[tone];
  return (
    <View style={[styles.wrap, { backgroundColor: bg }]}>
      <Text style={[styles.label, { color: fg }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radius.pill,
  },
  label: { ...typography.label },
});
