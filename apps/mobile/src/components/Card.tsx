// Shared surface component: a white, rounded container used throughout the app as the
// base for list items, summary panels, etc. Two tiers: a static card (crisp outline +
// a barely-there shadow) for non-interactive content, and — when `onPress` is passed — an
// interactive card that picks up the app's "3D press" edge and sinks down on tap, the
// same mechanic as Button.
import { Pressable, StyleSheet, View, ViewProps } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { colors, darken, pressDepth, radius, shadow, spacing } from '../theme/tokens';

interface CardProps extends ViewProps {
  /** Optional accent (e.g. a subject's color from subjectVisuals) — renders a thin
   * colored top bar so cards tied to a specific subject/category read as intentionally
   * themed rather than uniform white boxes. Omit for the plain neutral card used
   * everywhere else. Also used to derive the press edge color when `onPress` is set. */
  accentColor?: string;
  /** Makes the card tappable and gives it the 3D-press edge + sink animation instead of
   * the static outline/shadow treatment. Omit for non-interactive content cards. */
  onPress?: () => void;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function Card({ style, accentColor, onPress, children, ...rest }: CardProps) {
  const press = useSharedValue(0);
  const pressStyle = useAnimatedStyle(() => ({ transform: [{ translateY: press.value }] }));

  if (onPress) {
    const edgeColor = darken(accentColor ?? colors.brandPrimary, 0.25);
    return (
      <View style={[styles.edgeWrap, { backgroundColor: edgeColor }, style]}>
        <AnimatedPressable
          onPress={onPress}
          onPressIn={() => {
            press.value = withSpring(pressDepth, { damping: 14, stiffness: 260 });
          }}
          onPressOut={() => {
            press.value = withSpring(0, { damping: 14, stiffness: 260 });
          }}
          style={[styles.card, pressStyle]}
          {...rest}
        >
          {accentColor && <View style={[styles.accentBar, { backgroundColor: accentColor }]} />}
          {children}
        </AnimatedPressable>
      </View>
    );
  }

  return (
    <View style={[styles.card, styles.staticCard, shadow.card, style]} {...rest}>
      {accentColor && <View style={[styles.accentBar, { backgroundColor: accentColor }]} />}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  edgeWrap: { borderRadius: radius.lg, paddingBottom: pressDepth },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
  },
  staticCard: {
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
  },
  // Rounded to match the card's own top corners (rather than clipping via overflow:
  // hidden on `card`, which would also clip — and flatten — the shadow/edge above).
  accentBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 4,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
  },
});
