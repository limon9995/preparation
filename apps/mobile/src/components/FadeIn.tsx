// Reusable entrance-animation wrapper (fade + slide-up) applied to screen content on mount.
// Built on Reanimated so it runs on the UI thread and composes cleanly with the other
// spring/press animations in the app (see Button, CustomTabBar).
import { ReactNode, useEffect } from 'react';
import { StyleProp, ViewStyle } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';

interface FadeInProps {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  delay?: number;
  /** Vertical distance (px) the content slides up from while fading in. */
  distance?: number;
}

/** One-shot fade + slide-up entrance, used for screen content on mount (not a loop). */
export function FadeIn({ children, style, delay = 0, distance = 12 }: FadeInProps) {
  const progress = useSharedValue(0);

  // Animate 0 -> 1 once on mount (optionally after `delay`, so multiple FadeIns can be
  // staggered by passing an increasing delay per item).
  useEffect(() => {
    progress.value = withDelay(delay, withTiming(1, { duration: 420, easing: Easing.out(Easing.cubic) }));
  }, [delay, progress]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: progress.value,
    transform: [{ translateY: (1 - progress.value) * distance }],
  }));

  return (
    <Animated.View style={[style, animatedStyle]}>
      {children}
    </Animated.View>
  );
}
