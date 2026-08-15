// Renders the "Quick Tools" section on HomeScreen — a fixed row of icon
// shortcuts (Model Test, Question Bank, Practice, Live MCQ, Routine) to the
// app's core actions, placed right below the banner for fast access.
import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { colors, radius, spacing, typography } from '../../../theme/tokens';

interface QuickTool {
  key: string;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
}

// Cycled by list index so the row reads as a colorful set of distinct shortcuts (like a
// row of app icons) instead of five identical indigo circles.
const ACCENTS: { fg: string; bg: string }[] = [
  { fg: colors.brandPrimary, bg: colors.brandPrimaryLight },
  { fg: colors.coral, bg: colors.coralLight },
  { fg: colors.mint, bg: colors.mintLight },
  { fg: colors.sky, bg: colors.skyLight },
  { fg: colors.accent, bg: colors.accentLight },
];

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

// A single tool's icon tile, with its own press-bounce (Reanimated spring) — split out
// so each tile's animated shared value is scoped to that tile, not shared across the row.
function QuickToolItem({ tool, accent }: { tool: QuickTool; accent: { fg: string; bg: string } }) {
  const scale = useSharedValue(1);
  const bounceStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return (
    <AnimatedPressable
      onPress={tool.onPress}
      onPressIn={() => {
        scale.value = withSpring(0.9, { damping: 12, stiffness: 260 });
      }}
      onPressOut={() => {
        scale.value = withSpring(1, { damping: 12, stiffness: 260 });
      }}
      style={styles.item}
    >
      <Animated.View style={[styles.iconWrap, { backgroundColor: accent.bg }, bounceStyle]}>
        <Ionicons name={tool.icon} size={22} color={accent.fg} />
      </Animated.View>
      <Text style={styles.label} numberOfLines={2}>
        {tool.label}
      </Text>
    </AnimatedPressable>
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
  iconWrap: {
    width: 52,
    height: 52,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: { ...typography.caption, color: colors.textSecondary, textAlign: 'center' },
});
