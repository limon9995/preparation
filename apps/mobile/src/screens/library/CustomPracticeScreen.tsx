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

type Props = NativeStackScreenProps<LibraryStackParamList, 'CustomPractice'>;

const OPTIONS: QuestionOption[] = ['A', 'B', 'C', 'D'];

// Runs the multi-subject MCQ set assembled by PracticeBuilderScreen through the same
// untimed, self-check flow as QuestionBankScreen (one question at a time, immediate
// correct/wrong + explanation) — just sourced from every selected subject's chapters
// instead of one chapter.
export function CustomPracticeScreen({ route }: Props) {
  const { subjectIds } = route.params;
  const [questions, setQuestions] = useState<QuestionDto[] | null>(null);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<QuestionOption | null>(null);
  const [correctCount, setCorrectCount] = useState(0);

  useEffect(() => {
    (async () => {
      const chapterLists = await Promise.all(subjectIds.map((id) => api.getChapters(id)));
      const chapterIds = chapterLists.flat().map((c) => c.id);
      const questionLists = await Promise.all(chapterIds.map((id) => api.getQuestions(id)));
      setQuestions(questionLists.flat());
    })();
  }, [subjectIds]);

  if (!questions) {
    return (
      <ScreenContainer>
        <EmptyState title="Building your practice set…" />
      </ScreenContainer>
    );
  }

  if (questions.length === 0) {
    return (
      <ScreenContainer>
        <EmptyState title="No questions yet" subtitle="The selected subjects don't have any MCQ questions yet." />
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

  const onSelect = (option: QuestionOption) => {
    if (selected) return;
    setSelected(option);
    if (option === question.correctOption) setCorrectCount((c) => c + 1);
  };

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
