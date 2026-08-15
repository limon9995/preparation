import type { SubjectDto } from '@prepstation/shared-types';
import { useEffect, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { api } from '../../api/client';
import { Button } from '../../components/Button';
import { EmptyState } from '../../components/EmptyState';
import { ScreenContainer } from '../../components/ScreenContainer';
import { SkeletonList } from '../../components/Skeleton';
import { SubjectCard } from '../../components/SubjectCard';
import { useAuthStore } from '../../store/authStore';
import { colors, spacing, typography } from '../../theme/tokens';
import { getSubjectVisual } from '../../theme/subjectVisuals';
import type { LibraryStackParamList } from '../../navigation/LibraryNavigator';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

// Root screen of the Library tab: lists the subjects available for the
// student's class tier/group, each with a themed icon; tapping one opens
// its chapter list.

type Props = NativeStackScreenProps<LibraryStackParamList, 'SubjectList'>;

export function SubjectListScreen({ navigation, route }: Props) {
  const profile = useAuthStore((s) => s.me?.profile);
  const [subjects, setSubjects] = useState<SubjectDto[] | null>(null);
  const categoryId = route.params?.categoryId;

  useEffect(() => {
    // Arriving from the browse-tree drill-down (a specific leaf category) takes priority
    // over the Library tab's own default (the student's profile-personalized subject list).
    if (categoryId) {
      api.getSubjectsByCategory(categoryId).then(setSubjects);
      return;
    }
    if (!profile) return;
    api.getSubjects(profile.classTier, profile.group ?? undefined).then(setSubjects);
  }, [categoryId, profile]);

  if (!subjects) {
    return (
      <ScreenContainer>
        <Text style={styles.intro}>Subject &amp; chapter learning, study materials, and question bank.</Text>
        <SkeletonList count={6} />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <Text style={styles.intro}>Subject &amp; chapter learning, study materials, and question bank.</Text>
      <FlatList
        data={subjects}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={styles.column}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <View style={styles.modesRow}>
            <Button label="Topic-wise" variant="secondary" onPress={() => navigation.navigate('TopicBrowse')} style={styles.modeButton} />
            <Button label="Practice" variant="secondary" onPress={() => navigation.navigate('PracticeBuilder')} style={styles.modeButton} />
          </View>
        }
        renderItem={({ item }) => (
          <SubjectCard
            name={item.name}
            chapterCount={item._count.chapters}
            visual={getSubjectVisual(item.name)}
            onPress={() => navigation.navigate('ChapterList', { subjectId: item.id, subjectName: item.name })}
          />
        )}
        ListEmptyComponent={<EmptyState title="No subjects yet" subtitle="Set up your class in Profile first." />}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  intro: { ...typography.caption, color: colors.textSecondary, marginTop: spacing.md, marginBottom: spacing.md },
  list: { gap: spacing.md, paddingBottom: spacing.xl },
  column: { gap: spacing.md },
  modesRow: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.md },
  modeButton: { flex: 1 },
});
