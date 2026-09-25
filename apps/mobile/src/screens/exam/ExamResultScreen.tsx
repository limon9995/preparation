import type { AttemptResultDto } from '@prepstation/shared-types';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { api } from '../../api/client';
import { AnimatedNumber } from '../../components/AnimatedNumber';
import { AnswerOption } from '../../components/AnswerOption';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { Confetti } from '../../components/Confetti';
import { EmptyState } from '../../components/EmptyState';
import { FadeIn } from '../../components/FadeIn';
import { MascotArt, type MascotScene } from '../../components/MascotArt';
import { ScreenContainer } from '../../components/ScreenContainer';
import type { ExamStackParamList } from '../../navigation/ExamNavigator';
import { colors, radius, spacing, typography } from '../../theme/tokens';

// Post-exam results screen: shows the overall score, a correct/wrong/skipped
// breakdown, and a per-question review with the correct answer, the
// student's answer, and any explanation text.

type Props = NativeStackScreenProps<ExamStackParamList, 'ExamResult'>;

const OPTIONS = ['A', 'B', 'C', 'D'] as const;

// Fetches and displays the graded result for a single exam attempt. `result`
// is null while the score is being fetched/computed server-side.
export function ExamResultScreen({ route, navigation }: Props) {
  const { attemptId } = route.params;
  const [result, setResult] = useState<AttemptResultDto | null>(null);
  const [showConfetti, setShowConfetti] = useState(false);

  useEffect(() => {
    api.getAttemptResult(attemptId).then((r) => {
      setResult(r);
      const p = r.totalMarks ? Math.round(((r.score ?? 0) / r.totalMarks) * 100) : 0;
      if (p >= 90) setShowConfetti(true);
    });
  }, [attemptId]);

  if (!result) {
    return (
      <ScreenContainer>
        <EmptyState title="Calculating your result…" />
      </ScreenContainer>
    );
  }

  // Guards against a zero-mark exam causing a divide-by-zero; falls back to
  // 0% rather than NaN.
  const percent = result.totalMarks ? Math.round(((result.score ?? 0) / result.totalMarks) * 100) : 0;

  // Graduated mascot reaction to the score, mirroring how Duolingo varies Duo's
  // illustration by outcome instead of one static "results" icon: a standout
  // score (>=90%) earns the certificate art, a solid pass (>=60%) the "correct
  // answer" celebration, and anything below still gets the neutral "result's
  // ready" art rather than an implicitly discouraging image.
  const heroScene: MascotScene = percent >= 90 ? 'certificate' : percent >= 60 ? 'correct' : 'resultReady';

  return (
    <ScreenContainer>
      {showConfetti && (
        <Confetti source={require('../../../assets/lottie/confetti.json')} onDone={() => setShowConfetti(false)} />
      )}
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <FadeIn style={styles.summaryWrap} distance={16}>
          <MascotArt scene={heroScene} width={160} />
          <View style={styles.scoreRow}>
            <AnimatedNumber value={result.score ?? 0} style={styles.scoreText} />
            <Text style={styles.scoreText}> / {result.totalMarks}</Text>
          </View>
          <Text style={styles.percentText}>{percent}% correct</Text>
        </FadeIn>

        <View style={styles.statsRow}>
          <View style={[styles.statBox, { backgroundColor: colors.successLight }]}>
            <AnimatedNumber value={result.correctCount ?? 0} style={[styles.statValue, { color: colors.success }]} />
            <Text style={styles.statLabel}>Correct</Text>
          </View>
          <View style={[styles.statBox, { backgroundColor: colors.dangerLight }]}>
            <AnimatedNumber value={result.wrongCount ?? 0} style={[styles.statValue, { color: colors.danger }]} />
            <Text style={styles.statLabel}>Wrong</Text>
          </View>
          <View style={[styles.statBox, { backgroundColor: colors.surfaceMuted }]}>
            <AnimatedNumber value={result.skippedCount ?? 0} style={[styles.statValue, { color: colors.textSecondary }]} />
            <Text style={styles.statLabel}>Skipped</Text>
          </View>
        </View>

        <Text style={styles.reviewTitle}>Review</Text>
        <View style={styles.reviewList}>
          {result.questions.map((q, i) => (
            <Card key={q.questionId} style={styles.reviewCard}>
              <Text style={styles.reviewQuestionText}>
                {i + 1}. {q.text}
              </Text>
              <View style={styles.optionsWrap}>
                {OPTIONS.map((opt) => {
                  const optionText = q[`option${opt}` as const];
                  const isCorrect = opt === q.correctOption;
                  const isSelected = opt === q.selectedOption;
                  // Highlight the correct option in green always; highlight
                  // the student's own pick in red only when it was wrong
                  // (a correct selection just gets the green "correct" style).
                  return (
                    <AnswerOption
                      key={opt}
                      label={opt}
                      text={optionText}
                      state={isCorrect ? 'correct' : isSelected ? 'wrong' : 'default'}
                      showYourAnswer={isSelected}
                    />
                  );
                })}
              </View>
              {q.explanation && (
                <View style={styles.explanationBox}>
                  <Text style={styles.explanationText}>{q.explanation}</Text>
                </View>
              )}
            </Card>
          ))}
        </View>

        <Button label="Done" onPress={() => navigation.popToTop()} style={styles.done} />
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingVertical: spacing.md, paddingBottom: spacing.xxxl, gap: spacing.xs },
  summaryWrap: { alignItems: 'center', gap: 4, marginBottom: spacing.lg },
  scoreRow: { flexDirection: 'row' },
  scoreText: { ...typography.display, color: colors.textPrimary },
  percentText: { ...typography.body, color: colors.textSecondary },
  statsRow: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.lg },
  statBox: { flex: 1, alignItems: 'center', borderRadius: radius.lg, paddingVertical: spacing.md },
  statValue: { ...typography.h1 },
  statLabel: { ...typography.caption, color: colors.textSecondary },
  reviewTitle: { ...typography.h2, color: colors.textPrimary, marginBottom: spacing.sm },
  reviewList: { gap: spacing.md },
  reviewCard: { gap: spacing.sm },
  reviewQuestionText: { ...typography.bodyStrong, color: colors.textPrimary },
  optionsWrap: { gap: spacing.xs },
  explanationBox: { backgroundColor: colors.brandPrimaryLight, borderRadius: radius.sm, padding: spacing.sm },
  explanationText: { ...typography.caption, color: colors.textPrimary },
  done: { marginTop: spacing.lg },
});
