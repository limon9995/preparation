// A single course card, used both in the Home "Recommended for you" horizontal slider
// (default, fixed width) and the "Available courses" plain list below it (`wide`, fills
// the row). Tapping opens Course Details.
import type { CourseListItemDto } from '@prepstation/shared-types';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Tag } from '../../../components/Tag';
import { colors, radius, spacing, typography } from '../../../theme/tokens';

export function CourseCard({ course, onPress, wide }: { course: CourseListItemDto; onPress: () => void; wide?: boolean }) {
  return (
    <Pressable style={({ pressed }) => [styles.card, wide && styles.cardWide, pressed && styles.cardPressed]} onPress={onPress}>
      <View style={styles.headerRow}>
        <Tag label={course.isPremium ? 'Premium' : 'Free'} tone={course.isPremium ? 'premium' : 'free'} />
        {course.price != null && <Text style={styles.price}>৳{course.price}</Text>}
      </View>
      <Text style={styles.title} numberOfLines={2}>
        {course.title}
      </Text>
      <Text style={styles.meta}>{course.subjectCount} subjects</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    width: 200,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
    padding: spacing.md,
    gap: spacing.xs,
  },
  cardWide: { width: '100%' },
  cardPressed: { opacity: 0.85, transform: [{ scale: 0.98 }] },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  price: { ...typography.captionStrong, color: colors.brandPrimary },
  title: { ...typography.bodyStrong, color: colors.textPrimary },
  meta: { ...typography.caption, color: colors.textSecondary },
});
