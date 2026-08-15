import type { WrittenQuestionDto } from '@prepstation/shared-types';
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

// Untimed, self-paced browse for an ADMISSION_WRITTEN exam paper: one free-response
// question at a time with an optional model answer to reveal — the written-paper
// counterpart to QuestionBankScreen (MCQ) and CqBrowseScreen (CQ). No auto-grading, same
// reasoning as CqBrowseScreen: free-text answers aren't objectively scorable.

type Props = NativeStackScreenProps<LibraryStackParamList, 'WrittenBrowse'>;

export function WrittenBrowseScreen({ route }: Props) {
  const { examId } = route.params;
  const [questions, setQuestions] = useState<WrittenQuestionDto[] | null>(null);
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    api.getWrittenQuestions(examId).then(setQuestions);
  }, [examId]);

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
        <EmptyState title="No questions yet" subtitle="This paper's written questions are being added." />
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
            {questions.length} question{questions.length === 1 ? '' : 's'} reviewed
          </Text>
        </View>
      </ScreenContainer>
    );
  }

  const question = questions[index];

  const onNext = () => {
    setRevealed(false);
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
            {question.answer && (
              <>
                <Pressable onPress={() => setRevealed((r) => !r)} style={styles.revealButton}>
                  <Text style={styles.revealButtonText}>{revealed ? 'Hide answer' : 'Reveal answer'}</Text>
                </Pressable>
                {revealed && (
                  <FadeIn distance={6}>
                    <View style={styles.answerBox}>
                      <Text style={styles.answerText}>{question.answer}</Text>
                    </View>
                  </FadeIn>
                )}
              </>
            )}
          </Card>
        </FadeIn>
      </ScrollView>

      <Button label={index + 1 < questions.length ? 'Next question' : 'Finish'} onPress={onNext} style={styles.next} />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  progress: { ...typography.captionStrong, color: colors.textSecondary, marginTop: spacing.md, marginBottom: spacing.sm },
  scroll: { flexGrow: 1 },
  card: { gap: spacing.md },
  questionText: { ...typography.h2, color: colors.textPrimary },
  revealButton: { alignSelf: 'flex-start' },
  revealButtonText: { ...typography.captionStrong, color: colors.brandPrimary },
  answerBox: { backgroundColor: colors.brandPrimaryLight, borderRadius: radius.md, padding: spacing.md },
  answerText: { ...typography.body, color: colors.textPrimary },
  next: { marginTop: spacing.lg },
  doneWrap: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.sm },
  doneTitle: { ...typography.h1, color: colors.textPrimary },
  doneSubtitle: { ...typography.body, color: colors.textSecondary },
});
