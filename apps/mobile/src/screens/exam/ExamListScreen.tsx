import { Ionicons } from '@expo/vector-icons';
import type { ExamListItemDto, LiveSessionListItemDto } from '@prepstation/shared-types';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useCallback, useEffect, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { api } from '../../api/client';
import { EmptyState } from '../../components/EmptyState';
import { Pulse } from '../../components/Pulse';
import { ScreenContainer } from '../../components/ScreenContainer';
import { SkeletonList } from '../../components/Skeleton';
import { Tag } from '../../components/Tag';
import { useAuthStore } from '../../store/authStore';
import type { ExamStackParamList } from '../../navigation/ExamNavigator';
import { colors, radius, spacing, typography } from '../../theme/tokens';

// Landing screen for the Exams tab: lists any currently-live MCQ sessions
// up top, followed by the student's available exams (practice/model
// test/full exam) filtered to their class tier and group.

type Props = NativeStackScreenProps<ExamStackParamList, 'ExamList'>;

const TYPE_LABEL: Record<ExamListItemDto['type'], string> = {
  MCQ_PRACTICE: 'MCQ Practice',
  MODEL_TEST: 'Model Test',
  FULL_EXAM: 'Full Exam',
  ADMISSION_MCQ: 'Admission MCQ',
  ADMISSION_WRITTEN: 'Admission Written',
};

// Renders the exam list plus a "Live MCQ" section. Manages `exams` (the
// student's assigned exams) and `liveSessions` (live/upcoming sessions they
// can join) as independent loads.
export function ExamListScreen({ navigation, route }: Props) {
  const profile = useAuthStore((s) => s.me?.profile);
  const [exams, setExams] = useState<ExamListItemDto[] | null>(null);
  const [liveSessions, setLiveSessions] = useState<LiveSessionListItemDto[] | null>(null);
  const { subjectId, chapterId, type } = route.params ?? {};
  const isFiltered = Boolean(subjectId || chapterId || type);

  // Arriving from the chapter leaf's "3 modes" screen (a specific subject/chapter + mode)
  // takes priority over the Exam tab's own default (the student's profile-personalized
  // list + live sessions — live sessions don't apply to a single filtered mode view).
  const load = useCallback(() => {
    if (isFiltered) {
      api.getExamsFiltered({ subjectId, chapterId, type }).then(setExams);
      return;
    }
    if (!profile) return;
    api.getExams(profile.classTier, profile.group ?? undefined).then(setExams);
    api.getLiveSessions().then(setLiveSessions);
  }, [isFiltered, subjectId, chapterId, type, profile]);

  // Reloads on mount and every time this screen regains focus (e.g.
  // returning from an exam) so newly published exams or live sessions show
  // up without requiring a manual refresh.
  useEffect(() => {
    load();
    const unsubscribe = navigation.addListener('focus', load);
    return unsubscribe;
  }, [load, navigation]);

  if (!exams) {
    return (
      <ScreenContainer>
        <SkeletonList count={5} />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <Text style={styles.intro}>Timed MCQ practice, model tests, and full exams.</Text>
      <FlatList
        data={exams}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          liveSessions && liveSessions.length > 0 ? (
            <View style={styles.liveSection}>
              <Text style={styles.sectionTitle}>Live MCQ</Text>
              {liveSessions.map((session) => (
                <Pressable
                  key={session.id}
                  style={({ pressed }) => [styles.liveCard, pressed && styles.livePressed]}
                  onPress={() => navigation.navigate('LiveSession', { sessionId: session.id, sessionTitle: session.title })}
                >
                  <View style={styles.liveCardHeader}>
                    {/* Pulsing dot + "LIVE NOW" only shows once the session
                        has actually started; otherwise show a "Starts soon" tag. */}
                    {session.status === 'LIVE' ? (
                      <View style={styles.liveDotRow}>
                        <Pulse>
                          <View style={styles.liveDot} />
                        </Pulse>
                        <Text style={styles.liveNowLabel}>LIVE NOW</Text>
                      </View>
                    ) : (
                      <Tag label="Starts soon" tone="brand" />
                    )}
                    <Text style={styles.liveParticipants}>
                      <Ionicons name="people-outline" size={12} /> {session.participantCount}
                    </Text>
                  </View>
                  <Text style={styles.liveTitle} numberOfLines={1}>
                    {session.title}
                  </Text>
                  {session.subjectName && (
                    <Text style={styles.liveMeta} numberOfLines={1}>
                      {session.subjectName}
                    </Text>
                  )}
                </Pressable>
              ))}
              <Text style={styles.sectionTitle}>Exams</Text>
            </View>
          ) : null
        }
        renderItem={({ item }) => (
          <Pressable
            style={({ pressed }) => [styles.card, pressed && styles.rowPressed]}
            onPress={() => navigation.navigate('ExamAttempt', { examId: item.id, examTitle: item.title })}
          >
            <View style={styles.cardHeader}>
              <Tag label={TYPE_LABEL[item.type]} tone="brand" />
              <Tag label={item.isPremium ? 'Premium' : 'Free'} tone={item.isPremium ? 'premium' : 'free'} />
            </View>
            <Text style={styles.title} numberOfLines={1}>
              {item.title}
            </Text>
            <View style={styles.metaRow}>
              <Ionicons name="help-circle-outline" size={14} color={colors.textSecondary} />
              <Text style={styles.meta}>{item.questionCount} questions</Text>
              <Ionicons name="time-outline" size={14} color={colors.textSecondary} style={{ marginLeft: spacing.sm }} />
              <Text style={styles.meta}>{item.durationMinutes} min</Text>
            </View>
          </Pressable>
        )}
        ListEmptyComponent={
          <EmptyState title="No exams yet" subtitle="Exams for your subjects will show up here." />
        }
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  intro: { ...typography.caption, color: colors.textSecondary, marginTop: spacing.md, marginBottom: spacing.md },
  list: { gap: spacing.sm, paddingBottom: spacing.xl },
  liveSection: { gap: spacing.sm, marginBottom: spacing.xs },
  sectionTitle: { ...typography.h2, color: colors.textPrimary, marginTop: spacing.sm, marginBottom: spacing.xs },
  liveCard: {
    backgroundColor: colors.brandPrimary,
    borderRadius: radius.md,
    padding: spacing.md,
    gap: spacing.xs,
  },
  livePressed: { opacity: 0.85, transform: [{ scale: 0.99 }] },
  liveCardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  liveDotRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  liveDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.accent },
  liveNowLabel: { ...typography.label, color: colors.accent },
  liveParticipants: { ...typography.caption, color: 'rgba(255,255,255,0.85)' },
  liveTitle: { ...typography.bodyStrong, color: colors.textOnBrand },
  liveMeta: { ...typography.caption, color: 'rgba(255,255,255,0.75)' },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
    padding: spacing.md,
    gap: spacing.xs,
  },
  rowPressed: { opacity: 0.7, transform: [{ scale: 0.99 }] },
  cardHeader: { flexDirection: 'row', gap: spacing.xs },
  title: { ...typography.bodyStrong, color: colors.textPrimary },
  metaRow: { flexDirection: 'row', alignItems: 'center' },
  meta: { ...typography.caption, color: colors.textSecondary, marginLeft: 4 },
});
