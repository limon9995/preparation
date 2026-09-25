import { Ionicons } from '@expo/vector-icons';
import type { ChapterListItemDto } from '@prepstation/shared-types';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useEffect, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { api } from '../../api/client';
import { EmptyState } from '../../components/EmptyState';
import { ScreenContainer } from '../../components/ScreenContainer';
import { SkeletonList } from '../../components/Skeleton';
import type { LibraryStackParamList } from '../../navigation/LibraryNavigator';
import { colors, radius, spacing, typography } from '../../theme/tokens';

// Lists the chapters within a subject, each showing counts of its videos,
// study materials, and questions; tapping one opens ChapterDetailScreen.

type Props = NativeStackScreenProps<LibraryStackParamList, 'ChapterList'>;

export function ChapterListScreen({ route, navigation }: Props) {
  const { subjectId, subjectName } = route.params;
  const [chapters, setChapters] = useState<ChapterListItemDto[] | null>(null);

  useEffect(() => {
    api.getChapters(subjectId).then(setChapters);
  }, [subjectId]);

  if (!chapters) {
    return (
      <ScreenContainer>
        <SkeletonList count={5} />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <FlatList
        data={chapters}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item, index }) => (
          <Pressable
            style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
            onPress={() => navigation.navigate('ChapterDetail', { chapterId: item.id, chapterName: item.name, subjectId, subjectName })}
          >
            <View style={styles.badge}>
              <Text style={styles.badgeLabel}>{index + 1}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.rowLabel}>{item.name}</Text>
              <Text style={styles.meta}>
                {item._count.videoClasses} video · {item._count.studyMaterials} material · {item._count.questions} questions
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
          </Pressable>
        )}
        ListEmptyComponent={
          <EmptyState title="No chapters yet" subtitle="Chapters for this subject are being added." />
        }
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.sm, paddingTop: spacing.md, paddingBottom: spacing.xl },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
  rowPressed: { opacity: 0.7, transform: [{ scale: 0.99 }] },
  badge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.brandPrimaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeLabel: { ...typography.captionStrong, color: colors.brandPrimary },
  rowLabel: { ...typography.bodyStrong, color: colors.textPrimary },
  meta: { ...typography.caption, color: colors.textSecondary, marginTop: 2 },
});
