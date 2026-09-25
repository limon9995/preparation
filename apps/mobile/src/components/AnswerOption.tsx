// One MCQ answer row, shared by every quiz/exam surface that renders A/B/C/D options —
// self-check practice (QuestionBankScreen, CustomPracticeScreen), the timed exam attempt
// (ExamAttemptScreen), and the graded review list (ExamResultScreen). Previously each
// screen hand-duplicated its own option/optionCorrect/optionWrong styling; this is the
// app's actual "Duolingo moment" (the correct/wrong reveal), so it only has one
// implementation now — solid-color feedback with a pop (correct) / shake (wrong) reveal.
import { Ionicons } from '@expo/vector-icons';
import { useEffect } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withSpring, withTiming } from 'react-native-reanimated';
import { colors, radius, spacing, typography } from '../theme/tokens';

export type AnswerOptionState = 'default' | 'selected' | 'correct' | 'wrong';

interface AnswerOptionProps {
  label: string;
  text: string;
  state: AnswerOptionState;
  /** Omit (or pass `disabled`) to render a non-interactive row — used by the graded
   * review list, where tapping shouldn't do anything. */
  onPress?: () => void;
  disabled?: boolean;
  /** Small trailing "Your answer" tag — the graded review list shows this on whichever
   * option the student actually picked, independent of `state` (correct or wrong). */
  showYourAnswer?: boolean;
}

interface Tone {
  bg: string;
  border: string;
  fg: string;
  badgeBg: string;
  badgeFg: string;
  icon?: keyof typeof Ionicons.glyphMap;
}

const TONES: Record<AnswerOptionState, Tone> = {
  default: { bg: colors.surface, border: colors.borderStrong, fg: colors.textPrimary, badgeBg: colors.surfaceMuted, badgeFg: colors.textSecondary },
  selected: {
    bg: colors.brandPrimary,
    border: colors.brandPrimary,
    fg: colors.textOnBrand,
    badgeBg: 'rgba(255,255,255,0.25)',
    badgeFg: colors.textOnBrand,
  },
  correct: {
    bg: colors.success,
    border: colors.success,
    fg: colors.textOnBrand,
    badgeBg: 'rgba(255,255,255,0.25)',
    badgeFg: colors.textOnBrand,
    icon: 'checkmark-circle',
  },
  wrong: {
    bg: colors.danger,
    border: colors.danger,
    fg: colors.textOnBrand,
    badgeBg: 'rgba(255,255,255,0.25)',
    badgeFg: colors.textOnBrand,
    icon: 'close-circle',
  },
};

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function AnswerOption({ label, text, state, onPress, disabled, showYourAnswer }: AnswerOptionProps) {
  const scale = useSharedValue(1);
  const shakeX = useSharedValue(0);

  // Fires once when a row's fate is revealed (state flips to correct/wrong) — a quick pop
  // for a correct pick, a sharp shake for a wrong one — rather than animating on every render.
  useEffect(() => {
    if (state === 'correct') {
      scale.value = withSequence(
        withSpring(1.045, { damping: 10, stiffness: 300 }),
        withSpring(1, { damping: 12, stiffness: 260 }),
      );
    } else if (state === 'wrong') {
      shakeX.value = withSequence(
        withTiming(-6, { duration: 45 }),
        withTiming(6, { duration: 45 }),
        withTiming(-4, { duration: 45 }),
        withTiming(0, { duration: 45 }),
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }, { translateX: shakeX.value }],
  }));

  const tone = TONES[state];
  const interactive = !!onPress && !disabled;

  return (
    <AnimatedPressable
      onPress={onPress}
      disabled={!interactive}
      style={[styles.option, { backgroundColor: tone.bg, borderColor: tone.border }, animatedStyle]}
    >
      {tone.icon && <Ionicons name={tone.icon} size={20} color={tone.fg} />}
      <Animated.View style={[styles.badge, { backgroundColor: tone.badgeBg }]}>
        <Text style={[styles.badgeText, { color: tone.badgeFg }]}>{label}</Text>
      </Animated.View>
      <Text style={[styles.text, { color: tone.fg }]}>{text}</Text>
      {showYourAnswer && <Text style={[styles.yourAnswer, { color: tone.fg }]}>Your answer</Text>}
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderWidth: 1.5,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  badge: {
    width: 26,
    height: 26,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: { ...typography.captionStrong },
  text: { ...typography.body, flex: 1 },
  yourAnswer: { ...typography.label, opacity: 0.85 },
});
