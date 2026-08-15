// Small "count-up" number display — animates from its previous value to a new `value`
// whenever it changes, instead of the text just snapping. Used for stats that should
// feel alive (rank, streak, subject progress %) rather than plainly re-rendered.
import { useEffect, useState } from 'react';
import { Text, TextProps } from 'react-native';
import { Easing, runOnJS, useAnimatedReaction, useSharedValue, withTiming } from 'react-native-reanimated';

interface AnimatedNumberProps extends TextProps {
  value: number;
  duration?: number;
  /** Formats the rounded, in-progress number for display, e.g. `(n) => \`${n}%\`` */
  formatter?: (n: number) => string;
}

export function AnimatedNumber({ value, duration = 700, formatter, ...rest }: AnimatedNumberProps) {
  const animated = useSharedValue(0);
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    animated.value = withTiming(value, { duration, easing: Easing.out(Easing.cubic) });
  }, [value, duration, animated]);

  // Mirrors the UI-thread animated value into JS-thread state (rounded) so it can be
  // rendered as normal Text content — Reanimated has no native "animated Text content"
  // primitive, only animated styles/props.
  useAnimatedReaction(
    () => Math.round(animated.value),
    (current, previous) => {
      if (current !== previous) runOnJS(setDisplay)(current);
    },
  );

  return <Text {...rest}>{formatter ? formatter(display) : display}</Text>;
}
