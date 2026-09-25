// Course Details screen: metadata plus its linked subjects, each an entry point back into
// the normal chapter/question-bank/exam drill-down — a course is a thin bundle over
// existing Subjects, not a parallel content tree, so "taking the course" just means
// working through these subjects' chapters.
import { Ionicons } from '@expo/vector-icons';
import type { CourseDetailDto } from '@prepstation/shared-types';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { api } from '../../api/client';
import { ScreenContainer } from '../../components/ScreenContainer';
import { SkeletonList } from '../../components/Skeleton';
import { Tag } from '../../components/Tag';
import type { LibraryStackParamList } from '../../navigation/LibraryNavigator';
import { colors, radius, spacing, typography } from '../../theme/tokens';

type Props = NativeStackScreenProps<LibraryStackParamList, 'CourseDetail'>;

export function CourseDetailScreen({ route, navigation }: Props) {
  const { courseId } = route.params;
  const [course, setCourse] = useState<CourseDetailDto | null>(null);

  useEffect(() => {
    api.getCourse(courseId).then(setCourse);
  }, [courseId]);

  if (!course) {
    return (
      <ScreenContainer>
        <SkeletonList count={4} />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <View style={styles.headerRow}>
          <Tag label={course.isPremium ? 'Premium' : 'Free'} tone={course.isPremium ? 'premium' : 'free'} />
          {course.price != null && <Text style={styles.price}>৳{course.price}</Text>}
        </View>
        <Text style={styles.title}>{course.title}</Text>
        {course.description && <Text style={styles.description}>{course.description}</Text>}

        <Text style={styles.sectionTitle}>What's included</Text>
        {course.subjects.length === 0 ? (
          <Text style={styles.empty}>Subjects for this course are being added.</Text>
        ) : (
          <View style={styles.list}>
            {course.subjects.map((s) => (
              <Pressable
                key={s.subjectId}
                style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
                onPress={() => navigation.navigate('ChapterList', { subjectId: s.subjectId, subjectName: s.subjectName })}
              >
                <Text style={styles.rowLabel}>{s.subjectName}</Text>
                <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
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
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  price: { ...typography.h2, color: colors.brandPrimary },
  title: { ...typography.h1, color: colors.textPrimary, marginTop: spacing.sm },
  description: { ...typography.body, color: colors.textSecondary, marginTop: spacing.xs },
  sectionTitle: { ...typography.h2, color: colors.textPrimary, marginTop: spacing.xl, marginBottom: spacing.sm },
  empty: { ...typography.body, color: colors.textSecondary },
  list: { gap: spacing.sm },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
  rowPressed: { opacity: 0.7 },
  rowLabel: { ...typography.bodyStrong, color: colors.textPrimary },
});
