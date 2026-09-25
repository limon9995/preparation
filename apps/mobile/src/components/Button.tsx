// Shared pressable button used across the app, with primary/secondary/ghost/gradient
// visual variants plus built-in loading and disabled states so screens don't reimplement
// them. `primary`/`secondary`/`gradient` use the app's "3D press" signature — a solid
// color edge that the button visually sits on top of and sinks into on press, springing
// back on release — instead of a scale-only bounce. `ghost` (a low-emphasis text button)
// stays edge-less so it doesn't compete with a screen's real actions.
import { LinearGradient } from 'expo-linear-gradient';
import { ActivityIndicator, Pressable, StyleSheet, Text, View, ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { colors, gradients, pressDepth, radius, spacing, typography } from '../theme/tokens';

interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'ghost' | 'gradient';
  loading?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);
const PRESS_SPRING = { damping: 14, stiffness: 260 };

// Per-variant surface/edge colors, including a desaturated flat-gray pair for the
// disabled state (rather than a blanket opacity, which would muddy the crisp edge).
function getColors(variant: ButtonProps['variant'], isDisabled: boolean) {
  if (isDisabled) {
    return {
      surface: colors.surfaceMuted,
      edge: colors.border,
      label: colors.textMuted,
    };
  }
  switch (variant) {
    case 'secondary':
      return { surface: colors.surface, edge: colors.borderStrong, label: colors.brandPrimary };
    case 'ghost':
      return { surface: 'transparent', edge: 'transparent', label: colors.brandPrimary };
    case 'gradient':
      return { surface: colors.brandPrimary, edge: colors.brandPrimaryDark, label: colors.textOnBrand };
    case 'primary':
    default:
      return { surface: colors.brandPrimary, edge: colors.brandPrimaryDark, label: colors.textOnBrand };
  }
}

// Renders one of four visual styles (filled/outlined/text-only/gradient) and swaps its
// label for a spinner while `loading`. Disabled whenever explicitly `disabled` or
// `loading`, so callers don't need to remember to disable it themselves during async
// actions. `gradient` is the highest-attention variant (aurora indigo->violet fill) —
// meant for a screen's single primary call-to-action, not every button, so the app
// doesn't lose visual hierarchy.
export function Button({ label, onPress, variant = 'primary', loading, disabled, style }: ButtonProps) {
  const isDisabled = disabled || loading;
  const isSecondary = variant === 'secondary';
  const isGhost = variant === 'ghost';
  const isGradient = variant === 'gradient' && !isDisabled;
  const tone = getColors(variant, !!isDisabled);
  const press = useSharedValue(0);

  const pressStyle = useAnimatedStyle(() => ({ transform: [{ translateY: press.value }] }));
  const onPressIn = () => {
    if (isGhost) return;
    press.value = withSpring(pressDepth, PRESS_SPRING);
  };
  const onPressOut = () => {
    if (isGhost) return;
    press.value = withSpring(0, PRESS_SPRING);
  };

  const content = loading ? (
    <ActivityIndicator color={tone.label} />
  ) : (
    <Text style={[styles.label, { color: tone.label }]}>{label}</Text>
  );

  // Ghost buttons are a flat text tap — no edge/lip, just a gentle opacity dip on press.
  if (isGhost) {
    return (
      <Pressable
        onPress={onPress}
        disabled={isDisabled}
        style={({ pressed }) => [styles.base, styles.ghostBase, pressed && styles.ghostPressed, style]}
      >
        {content}
      </Pressable>
    );
  }

  return (
    <View style={[styles.edgeWrap, { backgroundColor: tone.edge }, style]}>
      <AnimatedPressable onPress={onPress} onPressIn={onPressIn} onPressOut={onPressOut} disabled={isDisabled} style={pressStyle}>
        {isGradient ? (
          <LinearGradient colors={gradients.aurora} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.base}>
            {content}
          </LinearGradient>
        ) : (
          <View
            style={[
              styles.base,
              { backgroundColor: tone.surface },
              isSecondary && { borderWidth: 1.5, borderColor: colors.brandPrimary },
            ]}
          >
            {content}
          </View>
        )}
      </AnimatedPressable>
    </View>
  );
}

const styles = StyleSheet.create({
  // The edge/lip layer: same radius as the surface, with `pressDepth` of its own color
  // reserved below via paddingBottom — the surface sinks down to meet it on press.
  edgeWrap: { borderRadius: radius.md, paddingBottom: pressDepth },
  base: {
    height: 52,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
  },
  ghostBase: { backgroundColor: 'transparent' },
  ghostPressed: { opacity: 0.6 },
  label: { ...typography.bodyStrong },
});
