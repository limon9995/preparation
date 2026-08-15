import type { CqQuestionDto } from '@prepstation/shared-types';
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

// Untimed, self-paced CQ (Creative Question) browse: the CQ counterpart to
// QuestionBankScreen's MCQ flow. Unlike MCQ there's no option to tap and no
// auto-computed correctness — each sub-question (ক/খ/গ/ঘ) has its own
// reveal-to-self-check model answer instead.

type Props = NativeStackScreenProps<LibraryStackParamList, 'CqBrowse'>;

// The four sub-question parts, in the fixed order every CQ question follows,
// with their Bengali label and standard mark value.
const PARTS = [
  { key: 'knowledge', label: 'ক', marks: 1 },
  { key: 'comprehension', label: 'খ', marks: 2 },
  { key: 'application', label: 'গ', marks: 3 },
  { key: 'higherOrder', label: 'ঘ', marks: 4 },
] as const;

export function CqBrowseScreen({ route }: Props) {
  const { chapterId, subjectId } = route.params;
  const [questions, setQuestions] = useState<CqQuestionDto[] | null>(null);
  const [index, setIndex] = useState(0);
  // Which sub-question parts (of the *current* item) have had their model answer revealed —
  // reset every time `index` changes so a new CQ question starts fully collapsed.
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const load = chapterId ? api.getCqQuestionsByChapter(chapterId) : api.getCqQuestionsBySubject(subjectId!);
    load.then(setQuestions);
  }, [chapterId, subjectId]);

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
        <EmptyState title="No CQ questions yet" subtitle="This section's creative-question set is being built." />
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
            {questions.length} CQ question{questions.length === 1 ? '' : 's'} reviewed
          </Text>
        </View>
      </ScreenContainer>
    );
  }

  const question = questions[index];
  const toggle = (key: string) => setRevealed((r) => ({ ...r, [key]: !r[key] }));

  const onNext = () => {
    setRevealed({});
    setIndex((i) => i + 1);
  };

  return (
    <ScreenContainer>
      <Text style={styles.progress}>
        Question {index + 1} of {questions.length}
      </Text>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <FadeIn key={question.id} distance={10}>
          <Card style={styles.stimulusCard}>
            <Text style={styles.stimulusLabel}>উদ্দীপক</Text>
            <Text style={styles.stimulusText}>{question.stimulus}</Text>
          </Card>

          <View style={styles.parts}>
            {PARTS.map(({ key, label, marks }) => {
              const questionText = question[`${key}Question` as keyof CqQuestionDto] as string;
              const answerText = question[`${key}Answer` as keyof CqQuestionDto] as string | null;
              const isRevealed = revealed[key];

              return (
                <Card key={key} style={styles.partCard}>
                  <View style={styles.partHeader}>
                    <View style={styles.partBadge}>
                      <Text style={styles.partBadgeText}>{label}</Text>
                    </View>
                    <Text style={styles.partMarks}>{marks} মার্ক</Text>
                  </View>
                  <Text style={styles.partQuestion}>{questionText}</Text>

                  {answerText && (
                    <>
                      <Pressable onPress={() => toggle(key)} style={styles.revealButton}>
                        <Text style={styles.revealButtonText}>{isRevealed ? 'Hide answer' : 'Reveal answer'}</Text>
                      </Pressable>
                      {isRevealed && (
                        <FadeIn distance={6}>
                          <View style={styles.answerBox}>
                            <Text style={styles.answerText}>{answerText}</Text>
                          </View>
                        </FadeIn>
                      )}
                    </>
                  )}
                </Card>
              );
            })}
          </View>
        </FadeIn>
      </ScrollView>

      <Button label={index + 1 < questions.length ? 'Next question' : 'Finish'} onPress={onNext} style={styles.next} />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  progress: { ...typography.captionStrong, color: colors.textSecondary, marginTop: spacing.md, marginBottom: spacing.sm },
  scroll: { flexGrow: 1, gap: spacing.md, paddingBottom: spacing.md },
  stimulusCard: { gap: spacing.xs },
  stimulusLabel: { ...typography.captionStrong, color: colors.brandPrimary },
  stimulusText: { ...typography.body, color: colors.textPrimary },
  parts: { gap: spacing.sm },
  partCard: { gap: spacing.sm },
  partHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  partBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.brandPrimaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  partBadgeText: { ...typography.captionStrong, color: colors.brandPrimary },
  partMarks: { ...typography.caption, color: colors.textSecondary },
  partQuestion: { ...typography.body, color: colors.textPrimary },
  revealButton: { alignSelf: 'flex-start' },
  revealButtonText: { ...typography.captionStrong, color: colors.brandPrimary },
  answerBox: { backgroundColor: colors.brandPrimaryLight, borderRadius: radius.md, padding: spacing.md },
  answerText: { ...typography.body, color: colors.textPrimary },
  next: { marginTop: spacing.lg },
  doneWrap: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.sm },
  doneTitle: { ...typography.h1, color: colors.textPrimary },
  doneSubtitle: { ...typography.body, color: colors.textSecondary },
});
