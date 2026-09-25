// Plain list of every active course ("Recommended for you" is the featured slider on
// Home; this is the full catalogue below it). Tapping a card opens CourseDetailScreen.
import { Ionicons } from '@expo/vector-icons';
import type { CourseListItemDto } from '@prepstation/shared-types';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useEffect, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { api } from '../../api/client';
import { EmptyState } from '../../components/EmptyState';
import { ScreenContainer } from '../../components/ScreenContainer';
import { SkeletonList } from '../../components/Skeleton';
import { Tag } from '../../components/Tag';
import type { LibraryStackParamList } from '../../navigation/LibraryNavigator';
import { colors, radius, spacing, typography } from '../../theme/tokens';

type Props = NativeStackScreenProps<LibraryStackParamList, 'CoursesList'>;

export function CoursesListScreen({ navigation }: Props) {
  const [courses, setCourses] = useState<CourseListItemDto[] | null>(null);

  useEffect(() => {
    api.getCourses().then(setCourses);
  }, []);

  if (!courses) {
    return (
      <ScreenContainer>
        <SkeletonList count={5} />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <FlatList
        data={courses}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <Pressable
            style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
            onPress={() => navigation.navigate('CourseDetail', { courseId: item.id, title: item.title })}
          >
            <View style={styles.cardHeader}>
              <Text style={styles.title} numberOfLines={1}>
                {item.title}
              </Text>
              <Tag label={item.isPremium ? 'Premium' : 'Free'} tone={item.isPremium ? 'premium' : 'free'} />
            </View>
            {item.description && (
              <Text style={styles.description} numberOfLines={2}>
                {item.description}
              </Text>
            )}
            <View style={styles.metaRow}>
              <Ionicons name="book-outline" size={14} color={colors.textSecondary} />
              <Text style={styles.meta}>{item.subjectCount} subjects</Text>
              {item.price != null && <Text style={styles.price}>৳{item.price}</Text>}
            </View>
          </Pressable>
        )}
        ListEmptyComponent={<EmptyState title="No courses yet" subtitle="Courses will show up here once published." />}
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
    gap: spacing.xs,
  },
  cardPressed: { opacity: 0.7, transform: [{ scale: 0.99 }] },
  cardHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm },
  title: { ...typography.bodyStrong, color: colors.textPrimary, flex: 1 },
  description: { ...typography.caption, color: colors.textSecondary },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 },
  meta: { ...typography.caption, color: colors.textSecondary },
  price: { ...typography.captionStrong, color: colors.brandPrimary, marginLeft: 'auto' },
});
