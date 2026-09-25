import { Ionicons } from '@expo/vector-icons';
import type { ChapterDetailDto } from '@prepstation/shared-types';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useEffect, useState } from 'react';
import { Linking, Modal, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Pressable } from 'react-native';
import { api } from '../../api/client';
import { Button } from '../../components/Button';
import { EmptyState } from '../../components/EmptyState';
import { ScreenContainer } from '../../components/ScreenContainer';
import { SkeletonList } from '../../components/Skeleton';
import type { LibraryStackParamList } from '../../navigation/LibraryNavigator';
import { colors, radius, spacing, typography } from '../../theme/tokens';

// Detail screen for a single chapter within a subject: entry point into
// practicing that chapter's questions, plus lists of its study materials
// (PDFs/notes/links) and video classes.

type Props = NativeStackScreenProps<LibraryStackParamList, 'ChapterDetail'>;

// Maps each study material type to the icon shown next to it in the list.
const MATERIAL_ICON = {
  PDF: 'document-text-outline',
  NOTE: 'reader-outline',
  LINK: 'link-outline',
  MARKED_BOOK: 'bookmark-outline', // দাগানো বই — a scanned/highlighted textbook, shown as a labeled study material
} as const;

// Loads and renders one chapter's content: the universal "3 modes" row (Question Bank /
// Practice Mode / Exam Mode — only shown if the chapter has questions), its study
// materials, and its videos.
export function ChapterDetailScreen({ route, navigation }: Props) {
  const { chapterId, chapterName, subjectId, subjectName } = route.params;
  const [chapter, setChapter] = useState<ChapterDetailDto | null>(null);
  // Which of the two timed modes the student just tapped, while they're choosing MCQ vs CQ —
  // null means the picker is closed. Practice Mode scopes CQ to this chapter; Exam Mode
  // scopes it to the whole subject, mirroring the existing MCQ Practice/Model Test split.
  const [modePicker, setModePicker] = useState<'practice' | 'exam' | null>(null);

  useEffect(() => {
    api.getChapter(chapterId).then(setChapter);
  }, [chapterId]);

  if (!chapter) {
    return (
      <ScreenContainer>
        <SkeletonList count={3} />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        {/* Only offer the 3 modes when the chapter actually has content — every leaf
            subject/chapter in the app funnels into exactly these three: browse the MCQ
            question bank untimed, practice this chapter (MCQ or CQ), or sit the subject's
            Exam Mode (MCQ Model Test or a subject-wide CQ review). */}
        {(chapter._count.questions > 0 || chapter._count.cqQuestions > 0) && (
          <View style={styles.modesRow}>
            <Button label="Q. Bank" onPress={() => navigation.navigate('QuestionBank', { chapterId, chapterName })} style={styles.modeButton} />
            <Button label="Practice" variant="secondary" onPress={() => setModePicker('practice')} style={styles.modeButton} />
            <Button label="Exam" variant="secondary" onPress={() => setModePicker('exam')} style={styles.modeButton} />
          </View>
        )}

        {/* MCQ-vs-CQ choice for whichever of Practice/Exam was just tapped. MCQ keeps the
            existing timed/scored Exam-engine flow; CQ goes to the untimed self-check browse
            (CqBrowseScreen) since creative-question answers aren't auto-gradable. */}
        <Modal visible={modePicker !== null} transparent animationType="fade" onRequestClose={() => setModePicker(null)}>
          <Pressable style={styles.modalBackdrop} onPress={() => setModePicker(null)}>
            <Pressable style={styles.modalSheet} onPress={(e) => e.stopPropagation()}>
              <Text style={styles.modalTitle}>{modePicker === 'practice' ? 'Practice Mode' : 'Exam Mode'}</Text>
              <Text style={styles.modalSubtitle}>Choose a question type</Text>
              <Button
                label="MCQ"
                onPress={() => {
                  setModePicker(null);
                  if (modePicker === 'practice') {
                    (navigation as any).navigate('Exam', { screen: 'ExamList', params: { chapterId, type: 'MCQ_PRACTICE', title: `Practice — ${chapterName}` } });
                  } else {
                    (navigation as any).navigate('Exam', { screen: 'ExamList', params: { subjectId, type: 'MODEL_TEST', title: `${subjectName} — Model Test` } });
                  }
                }}
                style={styles.modalButton}
              />
              <Button
                label="CQ"
                variant="secondary"
                onPress={() => {
                  setModePicker(null);
                  if (modePicker === 'practice') {
                    navigation.navigate('CqBrowse', { chapterId, title: `CQ Practice — ${chapterName}` });
                  } else {
                    navigation.navigate('CqBrowse', { subjectId, title: `${subjectName} — CQ` });
                  }
                }}
                style={styles.modalButton}
              />
            </Pressable>
          </Pressable>
        </Modal>

        <Text style={styles.sectionTitle}>Study materials</Text>
        {chapter.studyMaterials.length === 0 ? (
          <EmptyState title="No materials yet" />
        ) : (
          <View style={styles.list}>
            {chapter.studyMaterials.map((m) => (
              <Pressable
                key={m.id}
                style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
                onPress={() => Linking.openURL(m.fileUrl)}
              >
                <Ionicons name={MATERIAL_ICON[m.type]} size={18} color={colors.brandPrimary} />
                <Text style={styles.rowLabel} numberOfLines={1}>
                  {m.title}
                </Text>
                <Ionicons name="open-outline" size={16} color={colors.textMuted} />
              </Pressable>
            ))}
          </View>
        )}

        <Text style={styles.sectionTitle}>Video classes</Text>
        {chapter.videoClasses.length === 0 ? (
          <EmptyState title="No video classes yet" />
        ) : (
          <View style={styles.list}>
            {chapter.videoClasses.map((v) => (
              <Pressable
                key={v.id}
                style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
                onPress={() => navigation.navigate('VideoPlayer', { title: v.title, videoUrl: v.videoUrl })}
              >
                <Ionicons name="play-circle-outline" size={18} color={colors.brandPrimary} />
                <Text style={styles.rowLabel} numberOfLines={1}>
                  {v.title}
                </Text>
                {v.durationMinutes ? <Text style={styles.meta}>{v.durationMinutes}m</Text> : null}
              </Pressable>
            ))}
          </View>
        )}
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingVertical: spacing.md, paddingBottom: spacing.xxxl, gap: spacing.xs },
  modesRow: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.lg },
  modeButton: { flex: 1 },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
  modalSheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  modalTitle: { ...typography.h2, color: colors.textPrimary },
  modalSubtitle: { ...typography.caption, color: colors.textSecondary, marginBottom: spacing.sm },
  modalButton: { marginBottom: spacing.xs },
  sectionTitle: { ...typography.h2, color: colors.textPrimary, marginTop: spacing.md, marginBottom: spacing.sm },
  list: { gap: spacing.sm },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  rowPressed: { opacity: 0.7 },
  rowLabel: { ...typography.body, color: colors.textPrimary, flex: 1 },
  meta: { ...typography.caption, color: colors.textSecondary },
});
