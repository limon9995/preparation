// Shared pressable button used across the app, with primary/secondary/ghost/gradient
// visual variants plus built-in loading and disabled states so screens don't reimplement
// them. All variants share a Reanimated spring "press bounce" (scale down slightly on
// press-in, spring back on release) instead of the old opacity-only pressed state.
import { LinearGradient } from 'expo-linear-gradient';
import { ActivityIndicator, Pressable, StyleSheet, Text, ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { colors, glow, gradients, radius, spacing, typography } from '../theme/tokens';

interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'ghost' | 'gradient';
  loading?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

// Renders one of four visual styles (filled/outlined/text-only/gradient) and swaps its
// label for a spinner while `loading`. Disabled whenever explicitly `disabled` or
// `loading`, so callers don't need to remember to disable it themselves during async
// actions. `gradient` is the highest-attention variant (aurora indigo->violet + a
// colored glow shadow) — meant for a screen's single primary call-to-action, not every
// button, so the app doesn't lose visual hierarchy.
export function Button({ label, onPress, variant = 'primary', loading, disabled, style }: ButtonProps) {
  const isDisabled = disabled || loading;
  const isLight = variant === 'primary' || variant === 'gradient'; // variants with a dark-enough fill for white text/spinner
  const scale = useSharedValue(1);

  // Spring scale-down on press-in / spring back on release, run on the UI thread so it
  // stays smooth even while `onPress`'s async work is in flight on the JS thread.
  const bounceStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const onPressIn = () => {
    scale.value = withSpring(0.96, { damping: 14, stiffness: 220 });
  };
  const onPressOut = () => {
    scale.value = withSpring(1, { damping: 14, stiffness: 220 });
  };

  const content = loading ? (
    <ActivityIndicator color={isLight ? colors.textOnBrand : colors.brandPrimary} />
  ) : (
    <Text
      style={[
        styles.label,
        isLight && styles.labelPrimary,
        variant === 'secondary' && styles.labelSecondary,
        variant === 'ghost' && styles.labelGhost,
      ]}
    >
      {label}
    </Text>
  );

  if (variant === 'gradient') {
    return (
      <AnimatedPressable
        onPress={onPress}
        onPressIn={onPressIn}
        onPressOut={onPressOut}
        disabled={isDisabled}
        style={[styles.gradientWrap, isDisabled && styles.disabled, bounceStyle, style]}
      >
        <LinearGradient colors={gradients.aurora} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.gradientFill}>
          {content}
        </LinearGradient>
      </AnimatedPressable>
    );
  }

  return (
    <AnimatedPressable
      onPress={onPress}
      onPressIn={onPressIn}
      onPressOut={onPressOut}
      disabled={isDisabled}
      style={[
        styles.base,
        variant === 'primary' && styles.primary,
        variant === 'secondary' && styles.secondary,
        variant === 'ghost' && styles.ghost,
        isDisabled && styles.disabled,
        bounceStyle,
        style,
      ]}
    >
      {content}
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  base: {
    height: 52,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
  },
  primary: { backgroundColor: colors.brandPrimary },
  secondary: { backgroundColor: colors.surface, borderWidth: 1.5, borderColor: colors.brandPrimary },
  ghost: { backgroundColor: 'transparent' },
  // Outer wrap carries the colored shadow (must stay overflow: visible for the shadow to
  // render); the LinearGradient inside clips its own corners.
  gradientWrap: { borderRadius: radius.md, ...glow(colors.brandPrimary) },
  gradientFill: {
    height: 52,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    overflow: 'hidden',
  },
  disabled: { opacity: 0.5 },
  label: { ...typography.bodyStrong },
  labelPrimary: { color: colors.textOnBrand },
  labelSecondary: { color: colors.brandPrimary },
  labelGhost: { color: colors.brandPrimary },
});
