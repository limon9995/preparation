// One institution/unit tile in the admission-archive grid: a pastel gradient card with a
// white circular logo badge (falls back to a school icon when no logo is set), the name,
// and a pill badge showing a count (units, or exam papers, depending on the level).
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { colors, darken, pressDepth, radius, spacing, typography } from '../theme/tokens';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface InstitutionCardProps {
  name: string;
  logoUrl?: string | null;
  count: number;
  countLabel: string;
  gradient: [string, string];
  onPress: () => void;
}

export function InstitutionCard({ name, logoUrl, count, countLabel, gradient, onPress }: InstitutionCardProps) {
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
          <View style={styles.logoWrap}>
            {logoUrl ? (
              <Image source={{ uri: logoUrl }} style={styles.logo} resizeMode="contain" />
            ) : (
              <Ionicons name="school-outline" size={28} color={colors.textSecondary} />
            )}
          </View>
          <Text style={styles.name} numberOfLines={2}>
            {name}
          </Text>
          <View style={styles.badge}>
            <Ionicons name="document-text-outline" size={12} color={colors.textPrimary} />
            <Text style={styles.badgeText}>
              {count} {countLabel}
            </Text>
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
    alignItems: 'center',
    justifyContent: 'space-between',
    overflow: 'hidden',
  },
  logoWrap: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.sm,
  },
  logo: { width: 40, height: 40 },
  name: { ...typography.bodyStrong, color: colors.textOnBrand, textAlign: 'center' },
  badge: {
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
