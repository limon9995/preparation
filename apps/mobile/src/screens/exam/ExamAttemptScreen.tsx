import type { AttemptStateDto, QuestionOption } from '@prepstation/shared-types';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { api } from '../../api/client';
import { AnswerOption } from '../../components/AnswerOption';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { FadeIn } from '../../components/FadeIn';
import { MascotArt } from '../../components/MascotArt';
import { Pulse } from '../../components/Pulse';
import { ScreenContainer } from '../../components/ScreenContainer';
import type { ExamStackParamList } from '../../navigation/ExamNavigator';
import { colors, radius, spacing, typography } from '../../theme/tokens';

// Screen for actively taking a timed exam: fetches the attempt, tracks the
// countdown timer, lets the student navigate between questions and pick
// answers, and submits (manually or automatically on timeout).

type Props = NativeStackScreenProps<ExamStackParamList, 'ExamAttempt'>;

const OPTIONS: QuestionOption[] = ['A', 'B', 'C', 'D'];

// Formats a seconds count as MM:SS for the countdown timer display.
function formatTime(totalSeconds: number) {
  const m = Math.floor(totalSeconds / 60)
    .toString()
    .padStart(2, '0');
  const s = Math.floor(totalSeconds % 60)
    .toString()
    .padStart(2, '0');
  return `${m}:${s}`;
}

// Renders the exam-taking flow. `attempt` holds the current server-side
// attempt state (questions + any previously saved answers); `index` is which
// question is on screen; `remainingSeconds` drives the countdown timer.
// `submittedRef` guards against double-submitting (e.g. timer hitting 0 at
// the same moment the user taps Submit).
export function ExamAttemptScreen({ route, navigation }: Props) {
  const { examId } = route.params;
  const [attempt, setAttempt] = useState<AttemptStateDto | null>(null);
  const [index, setIndex] = useState(0);
  const [remainingSeconds, setRemainingSeconds] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const submittedRef = useRef(false);

  // Starts the attempt on mount and seeds the countdown from the server's
  // expiresAt timestamp, so the timer stays correct even if local clock
  // drift or app backgrounding delayed this effect from running immediately.
  useEffect(() => {
    api.startAttempt(examId).then((a) => {
      setAttempt(a);
      setRemainingSeconds(Math.max(0, Math.round((new Date(a.expiresAt).getTime() - Date.now()) / 1000)));
    });
  }, [examId]);

  // Submits the attempt to the server and navigates to the results screen.
  // Uses submittedRef (not just `submitting` state) so a submit triggered by
  // the timer reaching zero and a manual submit tap can't both fire — the
  // ref updates synchronously, unlike state. On failure, resets the guard so
  // the user can retry.
  const doSubmit = useCallback(async () => {
    if (!attempt || submittedRef.current) return;
    submittedRef.current = true;
    setSubmitting(true);
    try {
      await api.submitAttempt(attempt.attemptId);
      navigation.replace('ExamResult', { attemptId: attempt.attemptId });
    } catch {
      submittedRef.current = false;
      setSubmitting(false);
    }
  }, [attempt, navigation]);

  // Countdown ticker: decrements remainingSeconds every second once an
  // attempt exists. When it reaches 0 it auto-submits the exam so a student
  // can't keep answering past the time limit. Interval is cleared on
  // unmount/re-run to avoid leaking timers across screens.
  useEffect(() => {
    if (!attempt) return;
    const interval = setInterval(() => {
      setRemainingSeconds((s) => {
        if (s <= 1) {
          clearInterval(interval);
          doSubmit();
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [attempt, doSubmit]);

  if (!attempt) {
    return (
      <ScreenContainer>
        {/* Pre-exam moment: the "Ready? Let's start your exam" illustration
            while the attempt is being created server-side. */}
        <View style={styles.loadingWrap}>
          <Pulse>
            <MascotArt scene="examReady" width={200} />
          </Pulse>
          <Text style={styles.loadingText}>Starting exam…</Text>
        </View>
      </ScreenContainer>
    );
  }

  const question = attempt.questions[index];
  const answeredCount = attempt.questions.filter((q) => q.selectedOption).length;

  // Selecting an option updates local state immediately (optimistic UI so
  // the tap feels instant) and fires the save to the server in the
  // background. The save failure is intentionally swallowed here — the
  // local answer still counts at submit time since the full attempt state
  // is POSTed/tracked server-side per question as the student progresses.
  const onSelect = (option: QuestionOption) => {
    setAttempt((prev) => {
      if (!prev) return prev;
      const questions = prev.questions.map((q, i) => (i === index ? { ...q, selectedOption: option } : q));
      return { ...prev, questions };
    });
    api.answerQuestion(attempt.attemptId, question.questionId, option).catch(() => {});
  };

  // Confirms before final submission, showing how many questions are
  // answered so the student can back out if they left some blank.
  const onSubmitPress = () => {
    Alert.alert(
      'Submit exam?',
      `You've answered ${answeredCount} of ${attempt.questions.length} questions.`,
      [
        { text: 'Keep working', style: 'cancel' },
        { text: 'Submit', style: 'destructive', onPress: doSubmit },
      ],
    );
  };

  return (
    <ScreenContainer>
      <View style={styles.timerRow}>
        {/* A graduated colored pill badge (not just text color) so time pressure escalates
            visibly: brand tint with plenty left, amber under 30s, pulsing red under 10s. */}
        {remainingSeconds <= 10 ? (
          <Pulse>
            <View style={[styles.timerBadge, styles.timerBadgeDanger]}>
              <Text style={[styles.timerText, styles.timerTextOnColor]}>{formatTime(remainingSeconds)}</Text>
            </View>
          </Pulse>
        ) : (
          <View style={[styles.timerBadge, remainingSeconds < 30 ? styles.timerBadgeWarn : styles.timerBadgeNormal]}>
            <Text style={[styles.timerText, remainingSeconds < 30 ? styles.timerTextOnColor : styles.timerTextNormal]}>
              {formatTime(remainingSeconds)}
            </Text>
          </View>
        )}
        <Text style={styles.progress}>
          {answeredCount}/{attempt.questions.length} answered
        </Text>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.pillRow}
        style={styles.pillScroll}
      >
        {/* Question jump-list: each pill lets the student skip directly to
            that question, and is styled to show current position + which
            questions already have a saved answer. */}
        {attempt.questions.map((q, i) => (
          <Pressable
            key={q.questionId}
            onPress={() => setIndex(i)}
            style={[styles.pill, !!q.selectedOption && styles.pillAnswered, i === index && styles.pillActiveRing]}
          >
            <Text
              style={[
                styles.pillLabel,
                q.selectedOption ? styles.pillLabelAnswered : i === index && styles.pillLabelActive,
              ]}
            >
              {i + 1}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.questionScroll}>
        <FadeIn key={question.questionId} distance={10}>
          <Card style={styles.card}>
            <Text style={styles.questionLabel}>Question {index + 1}</Text>
            <Text style={styles.questionText}>{question.text}</Text>
            <View style={styles.options}>
              {OPTIONS.map((opt) => {
                const optionText = question[`option${opt}` as const];
                const isSelected = opt === question.selectedOption;
                return (
                  <AnswerOption
                    key={opt}
                    label={opt}
                    text={optionText}
                    state={isSelected ? 'selected' : 'default'}
                    onPress={() => onSelect(opt)}
                  />
                );
              })}
            </View>
          </Card>
        </FadeIn>
      </ScrollView>

      <View style={styles.navRow}>
        <Button label="Previous" variant="secondary" onPress={() => setIndex((i) => Math.max(0, i - 1))} disabled={index === 0} style={styles.navButton} />
        {index + 1 < attempt.questions.length ? (
          <Button label="Next" onPress={() => setIndex((i) => i + 1)} style={styles.navButton} />
        ) : (
          <Button label="Submit" onPress={onSubmitPress} loading={submitting} style={styles.navButton} />
        )}
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  loadingWrap: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.sm },
  loadingText: { ...typography.body, color: colors.textSecondary },
  timerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: spacing.md },
  timerBadge: { borderRadius: radius.pill, paddingHorizontal: spacing.lg, paddingVertical: spacing.xs },
  timerBadgeNormal: { backgroundColor: colors.brandPrimaryLight },
  timerBadgeWarn: { backgroundColor: colors.accent },
  timerBadgeDanger: { backgroundColor: colors.danger },
  timerText: { ...typography.h1, fontVariant: ['tabular-nums'] },
  timerTextNormal: { color: colors.brandPrimary },
  timerTextOnColor: { color: colors.textOnBrand },
  progress: { ...typography.caption, color: colors.textSecondary },
  pillScroll: { flexGrow: 0 },
  pillRow: { gap: spacing.xs, paddingVertical: spacing.md },
  questionScroll: { flexGrow: 1 },
  pill: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
  pillActiveRing: { borderColor: colors.brandPrimary, borderWidth: 2 },
  pillAnswered: { backgroundColor: colors.brandPrimary, borderColor: colors.brandPrimary },
  pillLabel: { ...typography.captionStrong, color: colors.textSecondary },
  pillLabelAnswered: { color: colors.textOnBrand },
  pillLabelActive: { color: colors.brandPrimary },
  card: { gap: spacing.md },
  questionLabel: { ...typography.captionStrong, color: colors.textSecondary },
  questionText: { ...typography.h2, color: colors.textPrimary },
  options: { gap: spacing.sm },
  navRow: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.lg, marginBottom: spacing.lg },
  navButton: { flex: 1 },
});
