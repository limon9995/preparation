// Thin wrapper around lottie-react-native for one-shot celebration bursts (exam pass,
// streak milestones). NOTE: unlike the rest of this app's animation (all Reanimated,
// works in plain Expo Go), Lottie needs a custom dev client build — it isn't part of
// Expo Go's bundled native modules. `expo-dev-client` is installed and an `eas.json`
// "development" build profile is set up; run `eas build --profile development` (or
// `npx expo run:android` / `run:ios` locally) to get a build that can actually render
// this. Wired into ExamResultScreen (score >= 90%) and JourneyScreen (league tier-up)
// via `apps/mobile/assets/lottie/confetti.json`.
import { useEffect, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import LottieView, { LottieViewProps } from 'lottie-react-native';

interface ConfettiProps {
  /** A required lottie JSON — pass `require('../../assets/lottie/confetti.json')` or a `{ uri }`. */
  source: LottieViewProps['source'];
  /** Fires once the burst finishes playing, e.g. to unmount this component. */
  onDone?: () => void;
}

// Plays the given lottie animation once, full-screen and non-interactive — wrapped in a
// `pointerEvents="none"` View (rather than on LottieView itself, which doesn't expose
// that prop) so it never blocks taps on whatever it's layered over — then calls `onDone`.
export function Confetti({ source, onDone }: ConfettiProps) {
  const ref = useRef<LottieView>(null);

  useEffect(() => {
    ref.current?.play();
  }, []);

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <LottieView ref={ref} source={source} loop={false} autoPlay onAnimationFinish={onDone} style={StyleSheet.absoluteFill} />
    </View>
  );
}
