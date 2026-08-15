// Shared surface component: a white, rounded, shadowed container used throughout the
// app as the base for list items, summary panels, etc.
import { StyleSheet, View, ViewProps } from 'react-native';
import { colors, glow, radius, shadow, spacing } from '../theme/tokens';

interface CardProps extends ViewProps {
  /** Optional accent (e.g. a subject's color from subjectVisuals) — renders a thin
   * colored top bar and tints the card's shadow toward that color, so cards tied to a
   * specific subject/category read as intentionally themed rather than uniform white
   * boxes. Omit for the plain neutral card used everywhere else. */
  accentColor?: string;
}

// Thin wrapper around View with the app's standard "card" styling; accepts all normal
// View props and lets callers override/extend the style.
export function Card({ style, accentColor, children, ...rest }: CardProps) {
  return (
    <View style={[styles.card, accentColor ? glow(accentColor) : shadow.card, style]} {...rest}>
      {accentColor && <View style={[styles.accentBar, { backgroundColor: accentColor }]} />}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
  },
  // Rounded to match the card's own top corners (rather than clipping via overflow:
  // hidden on `card`, which would also clip — and flatten — the shadow/glow above).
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
