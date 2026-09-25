// One subject tile in the Library grid: a saturated gradient card (Chorcha-style reference)
// with a large, low-opacity watermark icon standing in for bespoke subject artwork, the
// subject name, and a pill badge showing how many chapters it has.
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import type { SubjectVisual } from '../theme/subjectVisuals';
import { colors, darken, pressDepth, radius, spacing, typography } from '../theme/tokens';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface SubjectCardProps {
  name: string;
  chapterCount: number;
  visual: SubjectVisual;
  onPress: () => void;
}

// A solid-color "lip" (darker than the gradient's own end-stop) sits behind the card;
// pressing sinks the card down by `pressDepth` to meet it, springing back on release —
// the same 3D-press mechanic as Button, applied to gradient tiles.
export function SubjectCard({ name, chapterCount, visual, onPress }: SubjectCardProps) {
  const press = useSharedValue(0);
  const pressStyle = useAnimatedStyle(() => ({ transform: [{ translateY: press.value }] }));
  const edgeColor = darken(visual.gradient[1], 0.18);

  return (
    <View style={[styles.wrap, { backgroundColor: edgeColor }]}>
      <AnimatedPressable
        onPress={onPress}
        onPressIn={() => {
          press.value = withSpring(pressDepth, { damping: 14, stiffness: 260 });
        }}
        onPressOut={() => {
          press.value = withSpring(0, { damping: 14, stiffness: 260 });
        }}
        style={pressStyle}
      >
        <LinearGradient colors={visual.gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.card}>
          {/* Stands in for real subject artwork (a big, mostly-transparent glyph in the
              corner) — the same effect as the reference app's illustrated backgrounds
              without needing bespoke per-subject images. */}
          <Ionicons name={visual.icon} size={84} color="rgba(255,255,255,0.18)" style={styles.watermark} />
          <Text style={styles.name} numberOfLines={2}>
            {name}
          </Text>
          <View style={styles.badge}>
            <Ionicons name="book-outline" size={12} color={colors.textPrimary} />
            <Text style={styles.badgeText}>{chapterCount}</Text>
          </View>
        </LinearGradient>
      </AnimatedPressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, borderRadius: radius.lg, paddingBottom: pressDepth },
  card: {
    aspectRatio: 0.95,
    borderRadius: radius.lg,
    padding: spacing.md,
    justifyContent: 'space-between',
    overflow: 'hidden',
  },
  watermark: { position: 'absolute', right: -10, bottom: -10 },
  name: { ...typography.h2, color: colors.textOnBrand },
  badge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.surface,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
  },
  badgeText: { ...typography.captionStrong, color: colors.textPrimary },
});
