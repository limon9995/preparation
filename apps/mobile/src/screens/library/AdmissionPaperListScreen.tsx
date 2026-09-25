import { Ionicons } from '@expo/vector-icons';
import type { ExamListItemDto } from '@prepstation/shared-types';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useEffect, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { api } from '../../api/client';
import { EmptyState } from '../../components/EmptyState';
import { ScreenContainer } from '../../components/ScreenContainer';
import { SkeletonList } from '../../components/Skeleton';
import type { LibraryStackParamList } from '../../navigation/LibraryNavigator';
import { colors, radius, spacing, typography } from '../../theme/tokens';

// Lists one institution unit's year-wise admission papers (e.g. "DU 25-26 MCQ", "DU A
// 25-26 Written"). Tapping an MCQ paper goes into the existing scored Exam-attempt flow;
// tapping a Written paper goes to the untimed self-check WrittenBrowseScreen.

type Props = NativeStackScreenProps<LibraryStackParamList, 'AdmissionPaperList'>;

function formatExamDate(iso: string | null): string {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function AdmissionPaperListScreen({ route, navigation }: Props) {
  const { institutionUnitId } = route.params;
  const [papers, setPapers] = useState<ExamListItemDto[] | null>(null);

  useEffect(() => {
    api.getExamsFiltered({ institutionUnitId }).then(setPapers);
  }, [institutionUnitId]);

  if (!papers) {
    return (
      <ScreenContainer>
        <SkeletonList count={6} />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <FlatList
        data={papers}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <Pressable
            style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
            onPress={() => {
              if (item.type === 'ADMISSION_WRITTEN') {
                navigation.navigate('WrittenBrowse', { examId: item.id, title: item.title });
              } else {
                (navigation as any).navigate('Exam', { screen: 'ExamAttempt', params: { examId: item.id, examTitle: item.title } });
              }
            }}
          >
            <Text style={styles.title}>{item.title}</Text>
            <View style={styles.metaRow}>
              <Ionicons name="time-outline" size={14} color={colors.danger} />
              <Text style={styles.meta}>{item.durationMinutes} min</Text>
              <Ionicons name="create-outline" size={14} color={colors.success} style={styles.metaIcon} />
              <Text style={styles.meta}>{item.questionCount} questions</Text>
              <Ionicons name="calendar-outline" size={14} color={colors.brandPrimary} style={styles.metaIcon} />
              <Text style={styles.meta}>{formatExamDate(item.examDate)}</Text>
            </View>
          </Pressable>
        )}
        ListEmptyComponent={<EmptyState title="No papers yet" subtitle="Papers for this unit are being added." />}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.sm, paddingTop: spacing.md, paddingBottom: spacing.xl },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
    padding: spacing.md,
    gap: spacing.sm,
  },
  cardPressed: { opacity: 0.7, transform: [{ scale: 0.99 }] },
  title: { ...typography.bodyStrong, color: colors.textPrimary },
  metaRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap' },
  metaIcon: { marginLeft: spacing.sm },
  meta: { ...typography.caption, color: colors.textSecondary, marginLeft: 4 },
});
