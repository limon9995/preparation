import type { QuestionDto, QuestionOption } from '@prepstation/shared-types';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { api } from '../../api/client';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { EmptyState } from '../../components/EmptyState';
import { FadeIn } from '../../components/FadeIn';
import { PandaMascot } from '../../components/PandaMascot';
import { ScreenContainer } from '../../components/ScreenContainer';
import type { LibraryStackParamList } from '../../navigation/LibraryNavigator';
import { colors, radius, spacing, typography } from '../../theme/tokens';

// Untimed, self-paced practice mode for a chapter's question bank (as
// opposed to the timed ExamAttemptScreen): shows one question at a time,
// reveals the correct answer immediately after each pick, then a final
// score summary once every question has been answered.

type Props = NativeStackScreenProps<LibraryStackParamList, 'QuestionBank'>;

const OPTIONS: QuestionOption[] = ['A', 'B', 'C', 'D'];

// Walks the student through a chapter's questions one at a time. `index`
// past the end of the array is the sentinel for "practice complete", which
// is how the summary screen below is triggered rather than a separate flag.
export function QuestionBankScreen({ route }: Props) {
  const { chapterId } = route.params;
  const [questions, setQuestions] = useState<QuestionDto[] | null>(null);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<QuestionOption | null>(null);
  const [correctCount, setCorrectCount] = useState(0);

  useEffect(() => {
    api.getQuestions(chapterId).then(setQuestions);
  }, [chapterId]);

  if (!questions) {
    return (
      <ScreenContainer>
        <EmptyState title="Loading questions…" />
      </ScreenContainer>
    );
  }

  if (questions.length === 0) {
    return (
      <ScreenContainer>
        <EmptyState title="No questions yet" subtitle="This chapter's question bank is being built." />
      </ScreenContainer>
    );
  }

  if (index >= questions.length) {
    return (
      <ScreenContainer>
        <View style={styles.doneWrap}>
          <PandaMascot pose="celebration" size={96} />
          <Text style={styles.doneTitle}>Nice work!</Text>
          <Text style={styles.doneSubtitle}>
            {correctCount} / {questions.length} correct
          </Text>
        </View>
      </ScreenContainer>
    );
  }

  const question = questions[index];

  // Locks the choice in immediately (no changing answers) and, unlike the
  // exam screens, scores it client-side right away so the correct/wrong
  // styling and explanation can be revealed instantly for learning purposes.
  const onSelect = (option: QuestionOption) => {
    if (selected) return;
    setSelected(option);
    if (option === question.correctOption) setCorrectCount((c) => c + 1);
  };

  // Advances to the next question, clearing the selection so the new
  // question starts unanswered. Advancing past the last question triggers
  // the "done" branch above via the index >= questions.length check.
  const onNext = () => {
    setSelected(null);
    setIndex((i) => i + 1);
  };

  return (
    <ScreenContainer>
      <Text style={styles.progress}>
        Question {index + 1} of {questions.length}
      </Text>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <FadeIn key={question.id} distance={10}>
          <Card style={styles.card}>
            <Text style={styles.questionText}>{question.text}</Text>
            <View style={styles.options}>
              {OPTIONS.map((opt) => {
                const optionText = question[`option${opt}` as const];
                const isCorrect = opt === question.correctOption;
                const isSelected = opt === selected;
                const showResult = selected !== null;

                return (
                  <Pressable
                    key={opt}
                    onPress={() => onSelect(opt)}
                    style={({ pressed }) => [
                      styles.option,
                      showResult && isCorrect && styles.optionCorrect,
                      showResult && isSelected && !isCorrect && styles.optionWrong,
                      pressed && !showResult && styles.optionPressed,
                    ]}
                  >
                    <Text style={styles.optionLabel}>{opt}</Text>
                    <Text style={styles.optionText}>{optionText}</Text>
                  </Pressable>
                );
              })}
            </View>

            {selected && question.explanation && (
              <FadeIn distance={6}>
                <View style={styles.explanationBox}>
                  <Text style={styles.explanationLabel}>Explanation</Text>
                  <Text style={styles.explanationText}>{question.explanation}</Text>
                </View>
              </FadeIn>
            )}
          </Card>
        </FadeIn>
      </ScrollView>

      {selected && (
        <Button label={index + 1 < questions.length ? 'Next question' : 'Finish'} onPress={onNext} style={styles.next} />
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  progress: { ...typography.captionStrong, color: colors.textSecondary, marginTop: spacing.md, marginBottom: spacing.sm },
  scroll: { flexGrow: 1 },
  card: { gap: spacing.md },
  questionText: { ...typography.h2, color: colors.textPrimary },
  options: { gap: spacing.sm },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  optionCorrect: { borderColor: colors.success, backgroundColor: colors.successLight },
  optionWrong: { borderColor: colors.danger, backgroundColor: colors.dangerLight },
  optionPressed: { opacity: 0.8 },
  optionLabel: { ...typography.captionStrong, color: colors.textSecondary, width: 20 },
  optionText: { ...typography.body, color: colors.textPrimary, flex: 1 },
  explanationBox: { backgroundColor: colors.brandPrimaryLight, borderRadius: radius.md, padding: spacing.md, gap: 4 },
  explanationLabel: { ...typography.captionStrong, color: colors.brandPrimary },
  explanationText: { ...typography.body, color: colors.textPrimary },
  next: { marginTop: spacing.lg },
  doneWrap: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.sm },
  doneTitle: { ...typography.h1, color: colors.textPrimary },
  doneSubtitle: { ...typography.body, color: colors.textSecondary },
});
