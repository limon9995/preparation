import type { ChapterListItemDto, SubjectTopicSummaryDto } from '@prepstation/shared-types';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { api } from '../../api/client';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { Chip } from '../../components/Chip';
import { EmptyState } from '../../components/EmptyState';
import { FadeIn } from '../../components/FadeIn';
import { ScreenContainer } from '../../components/ScreenContainer';
import { SkeletonList } from '../../components/Skeleton';
import { useAuthStore } from '../../store/authStore';
import type { LibraryStackParamList } from '../../navigation/LibraryNavigator';
import { colors, spacing, typography } from '../../theme/tokens';

type Props = NativeStackScreenProps<LibraryStackParamList, 'TopicBrowse'>;

// "টপিক ভিত্তিক প্রশ্ন": pick a subject (chip, labeled with its MCQ+CQ count), then a chapter
// ("topic") within it, then MCQ or CQ — reuses the existing untimed browse screens
// (QuestionBankScreen / CqBrowseScreen) rather than building a new question-list UI, since
// PrepStation's Subject -> Chapter hierarchy already is the "topic" level the reference
// app's sub-topic chips (গদ্য/পদ্য/...) point at.
export function TopicBrowseScreen({ navigation }: Props) {
  const profile = useAuthStore((s) => s.me?.profile);
  const [subjects, setSubjects] = useState<SubjectTopicSummaryDto[] | null>(null);
  const [selectedSubjectId, setSelectedSubjectId] = useState<string | null>(null);
  const [chapters, setChapters] = useState<ChapterListItemDto[] | null>(null);

  useEffect(() => {
    if (!profile) return;
    api.getSubjectTopicSummary(profile.classTier, profile.group ?? undefined).then(setSubjects);
  }, [profile]);

  const onSelectSubject = (subject: SubjectTopicSummaryDto) => {
    setSelectedSubjectId(subject.id);
    setChapters(null);
    api.getChapters(subject.id).then(setChapters);
  };

  if (!subjects) {
    return (
      <ScreenContainer>
        <SkeletonList count={6} />
      </ScreenContainer>
    );
  }

  const selectedSubject = subjects.find((s) => s.id === selectedSubjectId) ?? null;

  return (
    <ScreenContainer>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <Text style={styles.sectionTitle}>Subjects</Text>
        {subjects.length === 0 ? (
          <EmptyState title="No subjects yet" />
        ) : (
          <View style={styles.chipRow}>
            {subjects.map((s) => (
              <Chip
                key={s.id}
                label={`${s.name} (${s.mcqCount + s.cqCount})`}
                selected={selectedSubjectId === s.id}
                onPress={() => onSelectSubject(s)}
              />
            ))}
          </View>
        )}

        {selectedSubject && (
          <FadeIn distance={10}>
            <Text style={styles.sectionTitle}>Topics in {selectedSubject.name}</Text>
            {!chapters ? (
              <SkeletonList count={4} />
            ) : chapters.length === 0 ? (
              <EmptyState title="No chapters yet" />
            ) : (
              <View style={styles.list}>
                {chapters.map((chapter) => (
                  <Card key={chapter.id} style={styles.chapterCard}>
                    <Text style={styles.chapterName}>{chapter.name}</Text>
                    <View style={styles.buttonRow}>
                      <Button
                        label={`MCQ (${chapter._count.questions})`}
                        variant="secondary"
                        onPress={() => navigation.navigate('QuestionBank', { chapterId: chapter.id, chapterName: chapter.name })}
                        style={styles.typeButton}
                      />
                      <Button
                        label={`CQ (${chapter._count.cqQuestions})`}
                        variant="secondary"
                        onPress={() => navigation.navigate('CqBrowse', { chapterId: chapter.id, title: `CQ — ${chapter.name}` })}
                        style={styles.typeButton}
                      />
                    </View>
                  </Card>
                ))}
              </View>
            )}
          </FadeIn>
        )}
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingBottom: spacing.xl, gap: spacing.xs },
  sectionTitle: { ...typography.h2, color: colors.textPrimary, marginTop: spacing.md, marginBottom: spacing.sm },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  list: { gap: spacing.sm },
  chapterCard: { gap: spacing.sm },
  chapterName: { ...typography.bodyStrong, color: colors.textPrimary },
  buttonRow: { flexDirection: 'row', gap: spacing.sm },
  typeButton: { flex: 1 },
});
