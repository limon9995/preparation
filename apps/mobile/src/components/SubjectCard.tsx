// One subject tile in the Library grid: a saturated gradient card (Chorcha-style reference)
// with a large, low-opacity watermark icon standing in for bespoke subject artwork, the
// subject name, and a pill badge showing how many chapters it has.
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import type { SubjectVisual } from '../theme/subjectVisuals';
import { colors, radius, spacing, typography } from '../theme/tokens';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface SubjectCardProps {
  name: string;
  chapterCount: number;
  visual: SubjectVisual;
  onPress: () => void;
}

export function SubjectCard({ name, chapterCount, visual, onPress }: SubjectCardProps) {
  const scale = useSharedValue(1);
  const bounceStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return (
    <AnimatedPressable
      onPress={onPress}
      onPressIn={() => {
        scale.value = withSpring(0.96, { damping: 14, stiffness: 220 });
      }}
      onPressOut={() => {
        scale.value = withSpring(1, { damping: 14, stiffness: 220 });
      }}
      style={[styles.wrap, bounceStyle]}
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
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1 },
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
