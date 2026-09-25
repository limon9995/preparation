import { Ionicons } from '@expo/vector-icons';
import type { BookmarkedQuestionDto } from '@prepstation/shared-types';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { api } from '../../api/client';
import { EmptyState } from '../../components/EmptyState';
import { FadeIn } from '../../components/FadeIn';
import { ScreenContainer } from '../../components/ScreenContainer';
import { colors, radius, spacing, typography } from '../../theme/tokens';

// A student's saved MCQ questions (chorcha-style bookmarks), each shown collapsed with a
// subject/chapter label; tapping one expands it in place to reveal the options and correct
// answer (a lightweight self-check reveal, mirroring QuestionBankScreen's pattern but without
// needing a full practice-session flow for a single saved question).
export function BookmarksScreen() {
  const [bookmarks, setBookmarks] = useState<BookmarkedQuestionDto[] | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const load = () => api.getBookmarks().then(setBookmarks);

  useEffect(() => {
    load();
  }, []);

  const onRemove = (bookmark: BookmarkedQuestionDto) => {
    // Optimistic removal from the list — toggling an already-bookmarked question always
    // unbookmarks it, so no need to check the server's response.
    setBookmarks((prev) => prev?.filter((b) => b.bookmarkId !== bookmark.bookmarkId) ?? prev);
    api.toggleBookmark(bookmark.question.id).catch(load); // re-sync from server on failure
  };

  if (!bookmarks) {
    return (
      <ScreenContainer>
        <EmptyState title="Loading your bookmarks…" />
      </ScreenContainer>
    );
  }

  if (bookmarks.length === 0) {
    return (
      <ScreenContainer>
        <EmptyState
          title="No bookmarks yet"
          subtitle="Tap the bookmark icon on any question in the Question Bank to save it here for later review."
        />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        {bookmarks.map((b) => {
          const isExpanded = expandedId === b.bookmarkId;
          return (
            <FadeIn key={b.bookmarkId} distance={8}>
              <Pressable
                style={styles.card}
                onPress={() => setExpandedId(isExpanded ? null : b.bookmarkId)}
              >
                <View style={styles.headerRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.meta}>
                      {b.subjectName} · {b.chapterName}
                    </Text>
                    <Text style={styles.questionText} numberOfLines={isExpanded ? undefined : 2}>
                      {b.question.text}
                    </Text>
                  </View>
                  <Pressable onPress={() => onRemove(b)} hitSlop={8} style={styles.removeButton}>
                    <Ionicons name="bookmark" size={22} color={colors.premium} />
                  </Pressable>
                </View>

                {isExpanded && (
                  <View style={styles.options}>
                    {(['A', 'B', 'C', 'D'] as const).map((opt) => {
                      const isCorrect = opt === b.question.correctOption;
                      return (
                        <View key={opt} style={[styles.option, isCorrect && styles.optionCorrect]}>
                          <Text style={styles.optionLabel}>{opt}</Text>
                          <Text style={styles.optionText}>{b.question[`option${opt}` as const]}</Text>
                          {isCorrect && <Ionicons name="checkmark-circle" size={18} color={colors.success} />}
                        </View>
                      );
                    })}
                    {b.question.explanation && (
                      <View style={styles.explanationBox}>
                        <Text style={styles.explanationLabel}>Explanation</Text>
                        <Text style={styles.explanationText}>{b.question.explanation}</Text>
                      </View>
                    )}
                  </View>
                )}
              </Pressable>
            </FadeIn>
          );
        })}
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingVertical: spacing.md, paddingBottom: spacing.xxxl, gap: spacing.sm },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
    padding: spacing.md,
    gap: spacing.sm,
  },
  headerRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  meta: { ...typography.caption, color: colors.textSecondary, marginBottom: 2 },
  questionText: { ...typography.bodyStrong, color: colors.textPrimary },
  removeButton: { padding: 2 },
  options: { gap: spacing.xs, marginTop: spacing.xs },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  optionCorrect: { borderColor: colors.success, backgroundColor: colors.successLight },
  optionLabel: { ...typography.captionStrong, color: colors.textSecondary, width: 18 },
  optionText: { ...typography.body, color: colors.textPrimary, flex: 1 },
  explanationBox: { backgroundColor: colors.brandPrimaryLight, borderRadius: radius.sm, padding: spacing.sm, gap: 2, marginTop: spacing.xs },
  explanationLabel: { ...typography.captionStrong, color: colors.brandPrimary },
  explanationText: { ...typography.body, color: colors.textPrimary },
});
