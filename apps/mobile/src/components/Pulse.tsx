// Reusable looping "breathing" scale animation wrapper, mainly used around PandaMascot.
// Built on Reanimated so the loop runs on the UI thread instead of the JS thread.
import { ReactNode, useEffect } from 'react';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated';

/** Gentle, looping breathing scale animation — used to keep the mascot feeling alive during loading/empty states. */
export function Pulse({ children }: { children: ReactNode }) {
  const scale = useSharedValue(1);

  // Infinite scale up/down loop; Reanimated tears the shared value down automatically on
  // unmount, so no manual stop/cleanup is needed here (unlike the old Animated.loop API).
  useEffect(() => {
    scale.value = withRepeat(
      withSequence(
        withTiming(1.06, { duration: 900, easing: Easing.inOut(Easing.sin) }),
        withTiming(1, { duration: 900, easing: Easing.inOut(Easing.sin) }),
      ),
      -1,
    );
  }, [scale]);

  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return <Animated.View style={animatedStyle}>{children}</Animated.View>;
}
