import { Ionicons } from '@expo/vector-icons';
import type { QuestionDto, QuestionOption } from '@prepstation/shared-types';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { api, ApiError } from '../../api/client';
import { AnimatedNumber } from '../../components/AnimatedNumber';
import { AnswerOption } from '../../components/AnswerOption';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { Confetti } from '../../components/Confetti';
import { EmptyState } from '../../components/EmptyState';
import { FadeIn } from '../../components/FadeIn';
import { PandaMascot } from '../../components/PandaMascot';
import { ScreenContainer } from '../../components/ScreenContainer';
import type { LibraryStackParamList } from '../../navigation/LibraryNavigator';
import { offlineStore } from '../../store/offlineStore';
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
  const { chapterId, chapterName } = route.params;
  const [questions, setQuestions] = useState<QuestionDto[] | null>(null);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<QuestionOption | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [isOfflineCopy, setIsOfflineCopy] = useState(false);
  const [isDownloaded, setIsDownloaded] = useState(false);
  const [downloading, setDownloading] = useState(false);
  // Bookmarked-state is tracked purely client-side per question id, optimistically toggled
  // on tap — there's no bulk "is this question bookmarked" endpoint, so it starts empty and
  // only reflects taps made during this session rather than a student's full saved history
  // (that full list lives on the separate BookmarksScreen).
  const [bookmarkedIds, setBookmarkedIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    offlineStore.isDownloaded('mcq', chapterId).then(setIsDownloaded);
    // Network first; only fall back to a locally cached copy (if one was downloaded
    // earlier) when the request can't reach the server at all — a real ApiError (bad
    // chapter id, server 500, etc.) should surface normally, not silently swap to cache.
    api
      .getQuestions(chapterId)
      .then(setQuestions)
      .catch(async (err) => {
        if (err instanceof ApiError && err.status === 0) {
          const cached = await offlineStore.getContent<QuestionDto[]>('mcq', chapterId);
          if (cached) {
            setQuestions(cached);
            setIsOfflineCopy(true);
            return;
          }
        }
        throw err;
      });
  }, [chapterId]);

  const onDownload = async () => {
    if (!questions || downloading) return;
    setDownloading(true);
    try {
      await offlineStore.download({ id: chapterId, type: 'mcq', title: chapterName, subtitle: 'MCQ Question Bank' }, questions);
      setIsDownloaded(true);
    } finally {
      setDownloading(false);
    }
  };

  const onToggleBookmark = (questionId: string) => {
    setBookmarkedIds((prev) => {
      const next = new Set(prev);
      if (next.has(questionId)) next.delete(questionId);
      else next.add(questionId);
      return next;
    });
    api.toggleBookmark(questionId).catch(() => {
      // Revert on failure so the icon doesn't lie about server state.
      setBookmarkedIds((prev) => {
        const next = new Set(prev);
        if (next.has(questionId)) next.delete(questionId);
        else next.add(questionId);
        return next;
      });
    });
  };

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
    const strongScore = questions.length > 0 && correctCount / questions.length >= 0.9;
    return (
      <ScreenContainer>
        {strongScore && <Confetti source={require('../../../assets/lottie/confetti.json')} />}
        <View style={styles.doneWrap}>
          <PandaMascot pose="celebration" size={96} />
          <Text style={styles.doneTitle}>Nice work!</Text>
          <View style={styles.doneScoreRow}>
            <AnimatedNumber value={correctCount} style={styles.doneSubtitle} />
            <Text style={styles.doneSubtitle}> / {questions.length} correct</Text>
          </View>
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
      <View style={styles.topRow}>
        <Text style={styles.progress}>
          Question {index + 1} of {questions.length}
        </Text>
        {isOfflineCopy ? (
          <View style={styles.offlineBadge}>
            <Ionicons name="cloud-offline-outline" size={14} color={colors.textSecondary} />
            <Text style={styles.offlineBadgeText}>Offline copy</Text>
          </View>
        ) : (
          <Pressable onPress={onDownload} disabled={downloading || isDownloaded} hitSlop={8} style={styles.downloadButton}>
            <Ionicons
              name={isDownloaded ? 'checkmark-circle' : 'cloud-download-outline'}
              size={16}
              color={isDownloaded ? colors.success : colors.brandPrimary}
            />
            <Text style={[styles.downloadButtonText, isDownloaded && { color: colors.success }]}>
              {isDownloaded ? 'Saved offline' : downloading ? 'Saving…' : 'Save offline'}
            </Text>
          </Pressable>
        )}
      </View>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <FadeIn key={question.id} distance={10}>
          <Card style={styles.card}>
            <View style={styles.questionHeader}>
              <Text style={[styles.questionText, styles.questionTextFlex]}>{question.text}</Text>
              <Pressable
                onPress={() => onToggleBookmark(question.id)}
                hitSlop={8}
                style={styles.bookmarkButton}
              >
                <Ionicons
                  name={bookmarkedIds.has(question.id) ? 'bookmark' : 'bookmark-outline'}
                  size={22}
                  color={bookmarkedIds.has(question.id) ? colors.premium : colors.textMuted}
                />
              </Pressable>
            </View>
            <View style={styles.options}>
              {OPTIONS.map((opt) => {
                const optionText = question[`option${opt}` as const];
                const isCorrect = opt === question.correctOption;
                const isSelected = opt === selected;
                const showResult = selected !== null;

                return (
                  <AnswerOption
                    key={opt}
                    label={opt}
                    text={optionText}
                    state={showResult ? (isCorrect ? 'correct' : isSelected ? 'wrong' : 'default') : 'default'}
                    onPress={showResult ? undefined : () => onSelect(opt)}
                  />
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
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.md,
    marginBottom: spacing.sm,
  },
  progress: { ...typography.captionStrong, color: colors.textSecondary },
  downloadButton: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  downloadButtonText: { ...typography.caption, color: colors.brandPrimary },
  offlineBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
  },
  offlineBadgeText: { ...typography.caption, color: colors.textSecondary },
  scroll: { flexGrow: 1 },
  card: { gap: spacing.md },
  questionHeader: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  questionText: { ...typography.h2, color: colors.textPrimary },
  questionTextFlex: { flex: 1 },
  bookmarkButton: { padding: 2 },
  options: { gap: spacing.sm },
  explanationBox: { backgroundColor: colors.brandPrimaryLight, borderRadius: radius.md, padding: spacing.md, gap: 4 },
  explanationLabel: { ...typography.captionStrong, color: colors.brandPrimary },
  explanationText: { ...typography.body, color: colors.textPrimary },
  next: { marginTop: spacing.lg },
  doneWrap: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.sm },
  doneTitle: { ...typography.h1, color: colors.textPrimary },
  doneScoreRow: { flexDirection: 'row' },
  doneSubtitle: { ...typography.body, color: colors.textSecondary },
});
