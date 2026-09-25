// The Home screen's "Quick Resources" (কুইক রিসোর্স) tile grid — Subject-wise Notes,
// Notice, দাগানো বই (marked/highlighted book), Model Test, Routine, and চর্চা ও পরামর্শ
// (Practice & Advice). Each tile is a fixed shortcut into an existing flow rather than a
// new one: the drill-down tiles reuse the same category browse tree as Home's "Browse by
// category" section, and Routine/Advice both live on the Routine tab.
import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { colors, pressDepth, radius, spacing, typography } from '../../../theme/tokens';

type IconName = keyof typeof Ionicons.glyphMap;

interface Tile {
  key: string;
  label: string;
  icon: IconName;
  onPress: () => void;
}

// Cycled by grid index (like QuickToolsRow) so the icon chips read as distinct shortcuts
// rather than one repeated brand-color icon.
const ACCENTS: { fg: string; bg: string }[] = [
  { fg: colors.brandPrimary, bg: colors.brandPrimaryLight },
  { fg: colors.coral, bg: colors.coralLight },
  { fg: colors.mint, bg: colors.mintLight },
  { fg: colors.sky, bg: colors.skyLight },
  { fg: colors.accent, bg: colors.accentLight },
  { fg: colors.premium, bg: colors.premiumLight },
];

function QuickResourceTile({ tile, accent }: { tile: Tile; accent: { fg: string; bg: string } }) {
  const press = useSharedValue(0);
  const pressStyle = useAnimatedStyle(() => ({ transform: [{ translateY: press.value }] }));

  return (
    <View style={styles.edgeWrap}>
      <Pressable
        onPress={tile.onPress}
        onPressIn={() => {
          press.value = withSpring(pressDepth, { damping: 14, stiffness: 260 });
        }}
        onPressOut={() => {
          press.value = withSpring(0, { damping: 14, stiffness: 260 });
        }}
      >
        <Animated.View style={[styles.tile, pressStyle]}>
          <View style={[styles.iconWrap, { backgroundColor: accent.bg }]}>
            <Ionicons name={tile.icon} size={20} color={accent.fg} />
          </View>
          <Text style={styles.label} numberOfLines={2}>
            {tile.label}
          </Text>
        </Animated.View>
      </Pressable>
    </View>
  );
}

export function QuickResourcesGrid({ tiles }: { tiles: Tile[] }) {
  return (
    <View style={styles.grid}>
      {tiles.map((tile, i) => (
        <QuickResourceTile key={tile.key} tile={tile} accent={ACCENTS[i % ACCENTS.length]} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  // `width` sits on the edge wrapper (not the pressable tile) so the 3:1 grid math stays
  // simple — the tile itself just fills its wrapper.
  edgeWrap: { width: '31%', borderRadius: radius.md, paddingBottom: pressDepth, backgroundColor: colors.borderStrong },
  tile: {
    aspectRatio: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    padding: spacing.xs,
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: { ...typography.caption, color: colors.textPrimary, textAlign: 'center' },
});
