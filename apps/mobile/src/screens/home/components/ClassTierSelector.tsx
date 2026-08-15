// Renders the "Your class" section on HomeScreen: the student's own class tier/group as a
// static badge (already chosen at onboarding — not a switcher, so Home never shows every
// tier as if they were all equally relevant) plus a medium toggle pill (shows the current
// medium's label; tapping it flips Bangla <-> English).
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing, typography } from '../../../theme/tokens';

type ClassTier = 'CLASS_6_TO_8' | 'SSC' | 'HSC';

const TIER_LABEL: Record<ClassTier, string> = {
  CLASS_6_TO_8: 'Class 6–8',
  SSC: 'SSC',
  HSC: 'HSC',
};

export function ClassTierSelector({
  activeTier,
  group,
  medium,
  onToggleMedium,
}: {
  activeTier: ClassTier;
  group?: 'SCIENCE' | 'ARTS' | 'COMMERCE' | null;
  medium: 'BANGLA' | 'ENGLISH';
  onToggleMedium: () => void;
}) {
  const label = group ? `${TIER_LABEL[activeTier]} · ${group[0]}${group.slice(1).toLowerCase()}` : TIER_LABEL[activeTier];

  return (
    <View style={styles.row}>
      <View style={styles.tierBadge}>
        <Text style={styles.tierLabel}>{label}</Text>
      </View>
      <Pressable onPress={onToggleMedium} style={({ pressed }) => [styles.mediumChip, pressed && styles.pressed]}>
        <Text style={styles.mediumLabel}>{medium === 'BANGLA' ? 'বাংলা' : 'English'}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: spacing.sm, alignItems: 'center' },
  tierBadge: {
    borderRadius: radius.pill,
    backgroundColor: colors.brandPrimary,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  tierLabel: { ...typography.captionStrong, color: colors.textOnBrand },
  pressed: { opacity: 0.7, transform: [{ scale: 0.97 }] },
  mediumChip: {
    borderRadius: radius.pill,
    backgroundColor: colors.accentLight,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  mediumLabel: { ...typography.captionStrong, color: colors.premium },
});
