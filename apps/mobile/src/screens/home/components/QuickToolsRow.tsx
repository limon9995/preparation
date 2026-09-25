// Renders the "Quick Tools" section on HomeScreen — a fixed row of icon
// shortcuts (Model Test, Question Bank, Practice, Live MCQ, Routine) to the
// app's core actions, placed right below the banner for fast access.
import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { colors, darken, pressDepth, radius, spacing, typography } from '../../../theme/tokens';

interface QuickTool {
  key: string;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
}

// Cycled by list index so the row reads as a colorful set of distinct shortcuts (like a
// row of app icons) instead of five identical indigo circles. `edge` (a modest darkening
// of `bg`, not a jump to the fully-saturated `fg`) is the tile's 3D-press lip color.
const ACCENTS: { fg: string; bg: string; edge: string }[] = [
  { fg: colors.brandPrimary, bg: colors.brandPrimaryLight, edge: darken(colors.brandPrimaryLight, 0.15) },
  { fg: colors.coral, bg: colors.coralLight, edge: darken(colors.coralLight, 0.15) },
  { fg: colors.mint, bg: colors.mintLight, edge: darken(colors.mintLight, 0.15) },
  { fg: colors.sky, bg: colors.skyLight, edge: darken(colors.skyLight, 0.15) },
  { fg: colors.accent, bg: colors.accentLight, edge: darken(colors.accentLight, 0.15) },
];

// A single tool's icon tile, with the app's 3D-press sink (Reanimated spring) — split out
// so each tile's animated shared value is scoped to that tile, not shared across the row.
function QuickToolItem({ tool, accent }: { tool: QuickTool; accent: { fg: string; bg: string; edge: string } }) {
  const press = useSharedValue(0);
  const pressStyle = useAnimatedStyle(() => ({ transform: [{ translateY: press.value }] }));

  return (
    <Pressable
      onPress={tool.onPress}
      onPressIn={() => {
        press.value = withSpring(pressDepth, { damping: 14, stiffness: 260 });
      }}
      onPressOut={() => {
        press.value = withSpring(0, { damping: 14, stiffness: 260 });
      }}
      style={styles.item}
    >
      <View style={[styles.edgeWrap, { backgroundColor: accent.edge }]}>
        <Animated.View style={[styles.iconWrap, { backgroundColor: accent.bg }, pressStyle]}>
          <Ionicons name={tool.icon} size={22} color={accent.fg} />
        </Animated.View>
      </View>
      <Text style={styles.label} numberOfLines={2}>
        {tool.label}
      </Text>
    </Pressable>
  );
}

// Renders an evenly-spaced row of tool icons; each tool's own onPress
// handler (supplied by the caller) decides where it navigates. Purely
// presentational — no state or navigation logic lives in this component.
export function QuickToolsRow({ tools }: { tools: QuickTool[] }) {
  return (
    <View style={styles.row}>
      {tools.map((tool, i) => (
        <QuickToolItem key={tool.key} tool={tool} accent={ACCENTS[i % ACCENTS.length]} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row' },
  item: { flex: 1, alignItems: 'center', gap: spacing.xs },
  edgeWrap: { borderRadius: radius.lg, paddingBottom: pressDepth },
  iconWrap: {
    width: 52,
    height: 52,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: { ...typography.caption, color: colors.textSecondary, textAlign: 'center' },
});
