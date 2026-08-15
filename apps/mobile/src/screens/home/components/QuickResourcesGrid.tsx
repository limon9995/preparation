// The Home screen's "Quick Resources" (কুইক রিসোর্স) tile grid — Subject-wise Notes,
// Notice, দাগানো বই (marked/highlighted book), Model Test, Routine, and চর্চা ও পরামর্শ
// (Practice & Advice). Each tile is a fixed shortcut into an existing flow rather than a
// new one: the drill-down tiles reuse the same category browse tree as Home's "Browse by
// category" section, and Routine/Advice both live on the Routine tab.
import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing, typography } from '../../../theme/tokens';

type IconName = keyof typeof Ionicons.glyphMap;

interface Tile {
  key: string;
  label: string;
  icon: IconName;
  onPress: () => void;
}

export function QuickResourcesGrid({ tiles }: { tiles: Tile[] }) {
  return (
    <View style={styles.grid}>
      {tiles.map((tile) => (
        <Pressable key={tile.key} style={({ pressed }) => [styles.tile, pressed && styles.tilePressed]} onPress={tile.onPress}>
          <View style={styles.iconWrap}>
            <Ionicons name={tile.icon} size={20} color={colors.brandPrimary} />
          </View>
          <Text style={styles.label} numberOfLines={2}>
            {tile.label}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  tile: {
    width: '31%',
    aspectRatio: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    padding: spacing.xs,
  },
  tilePressed: { opacity: 0.7, transform: [{ scale: 0.98 }] },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: radius.sm,
    backgroundColor: colors.brandPrimaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: { ...typography.caption, color: colors.textPrimary, textAlign: 'center' },
});
