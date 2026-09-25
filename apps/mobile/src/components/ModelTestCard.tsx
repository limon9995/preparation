// One Model Test tile in the question-bank hub's "মডেল টেস্ট" tab: a gradient card (same
// visual language as SubjectCard/InstitutionCard) with duration + question-count badges
// instead of a single count pill, since a Model Test's two defining numbers are both useful.
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { colors, darken, pressDepth, radius, spacing, typography } from '../theme/tokens';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface ModelTestCardProps {
  title: string;
  durationMinutes: number;
  questionCount: number;
  gradient: [string, string];
  onPress: () => void;
}

export function ModelTestCard({ title, durationMinutes, questionCount, gradient, onPress }: ModelTestCardProps) {
  const press = useSharedValue(0);
  const pressStyle = useAnimatedStyle(() => ({ transform: [{ translateY: press.value }] }));
  const edgeColor = darken(gradient[1], 0.18);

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
        <LinearGradient colors={gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.card}>
          <Ionicons name="document-text-outline" size={72} color="rgba(255,255,255,0.18)" style={styles.watermark} />
          <Text style={styles.title} numberOfLines={2}>
            {title}
          </Text>
          <View style={styles.metaRow}>
            <View style={styles.badge}>
              <Ionicons name="time-outline" size={11} color={colors.textPrimary} />
              <Text style={styles.badgeText}>{durationMinutes}m</Text>
            </View>
            <View style={styles.badge}>
              <Ionicons name="create-outline" size={11} color={colors.textPrimary} />
              <Text style={styles.badgeText}>{questionCount}</Text>
            </View>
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
  watermark: { position: 'absolute', right: -8, bottom: -8 },
  title: { ...typography.bodyStrong, color: colors.textOnBrand },
  metaRow: { flexDirection: 'row', gap: 6 },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: colors.surface,
    borderRadius: radius.pill,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  badgeText: { ...typography.label, color: colors.textPrimary },
});
