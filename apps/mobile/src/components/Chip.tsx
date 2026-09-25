// Pill-shaped selectable filter/option control (e.g. subject or category filters).
import { Pressable, StyleSheet, Text } from 'react-native';
import { colors, radius, spacing, typography } from '../theme/tokens';

interface ChipProps {
  label: string;
  selected?: boolean;
  onPress: () => void;
  tone?: 'brand' | 'accent';
}

// Toggleable chip: unselected chips are neutral/outlined, selected chips pick up a fully
// solid fill in `tone`'s color with white text — a clear filter-pill convention rather
// than a light tint, so the selected state is unmistakable at a glance.
export function Chip({ label, selected = false, onPress, tone = 'brand' }: ChipProps) {
  const selectedBg = tone === 'accent' ? colors.accent : colors.brandPrimary;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        selected && { backgroundColor: selectedBg, borderColor: selectedBg },
        pressed && styles.pressed,
      ]}
    >
      <Text style={[styles.label, selected && styles.labelSelected]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    borderRadius: radius.pill,
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  pressed: { opacity: 0.7, transform: [{ scale: 0.97 }] },
  label: { ...typography.bodyStrong, color: colors.textSecondary },
  labelSelected: { color: colors.textOnBrand },
});
