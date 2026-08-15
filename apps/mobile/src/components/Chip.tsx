// Pill-shaped selectable filter/option control (e.g. subject or category filters).
import { Pressable, StyleSheet, Text } from 'react-native';
import { colors, radius, spacing, typography } from '../theme/tokens';

interface ChipProps {
  label: string;
  selected?: boolean;
  onPress: () => void;
  tone?: 'brand' | 'accent';
}

// Toggleable chip: unselected chips are neutral/outlined, selected chips pick up a
// tinted background/border/text color based on `tone` (brand vs. accent color scheme).
export function Chip({ label, selected = false, onPress, tone = 'brand' }: ChipProps) {
  const selectedBg = tone === 'accent' ? colors.accentLight : colors.brandPrimaryLight;
  const selectedFg = tone === 'accent' ? colors.premium : colors.brandPrimary;
  const selectedBorder = tone === 'accent' ? colors.accent : colors.brandPrimary;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        selected && { backgroundColor: selectedBg, borderColor: selectedBorder },
        pressed && styles.pressed,
      ]}
    >
      <Text style={[styles.label, selected && { color: selectedFg }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    borderRadius: radius.pill,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  pressed: { opacity: 0.7, transform: [{ scale: 0.97 }] },
  label: { ...typography.bodyStrong, color: colors.textSecondary },
});
