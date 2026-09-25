import { Ionicons } from '@expo/vector-icons';
import type { SubjectDto } from '@prepstation/shared-types';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useEffect, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text } from 'react-native';
import { api } from '../../api/client';
import { Button } from '../../components/Button';
import { EmptyState } from '../../components/EmptyState';
import { ScreenContainer } from '../../components/ScreenContainer';
import { SkeletonList } from '../../components/Skeleton';
import { useAuthStore } from '../../store/authStore';
import type { LibraryStackParamList } from '../../navigation/LibraryNavigator';
import { colors, radius, spacing, typography } from '../../theme/tokens';

type Props = NativeStackScreenProps<LibraryStackParamList, 'PracticeBuilder'>;

// "প্র্যাকটিস" builder: pick any combination of subjects, then start one untimed MCQ
// session mixing questions from all of them — the custom-session counterpart to the fixed
// chapter/subject-scoped Practice Mode already on ChapterDetailScreen.
export function PracticeBuilderScreen({ navigation }: Props) {
  const profile = useAuthStore((s) => s.me?.profile);
  const [subjects, setSubjects] = useState<SubjectDto[] | null>(null);
  const [selected, setSelected] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!profile) return;
    api.getSubjects(profile.classTier, profile.group ?? undefined).then(setSubjects);
  }, [profile]);

  const toggle = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  if (!subjects) {
    return (
      <ScreenContainer>
        <SkeletonList count={6} />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <Text style={styles.intro}>Pick one or more subjects, then start a mixed MCQ practice session.</Text>
      <FlatList
        data={subjects}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => {
          const isSelected = selected.has(item.id);
          return (
            <Pressable style={({ pressed }) => [styles.row, pressed && styles.rowPressed]} onPress={() => toggle(item.id)}>
              <Ionicons
                name={isSelected ? 'checkbox' : 'square-outline'}
                size={22}
                color={isSelected ? colors.brandPrimary : colors.textMuted}
              />
              <Text style={styles.rowLabel}>{item.name}</Text>
            </Pressable>
          );
        }}
        ListEmptyComponent={<EmptyState title="No subjects yet" subtitle="Set up your class in Profile first." />}
      />
      <Button
        label="শুরু করো"
        onPress={() => navigation.navigate('CustomPractice', { subjectIds: Array.from(selected) })}
        disabled={selected.size === 0}
        style={styles.start}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  intro: { ...typography.caption, color: colors.textSecondary, marginTop: spacing.md, marginBottom: spacing.md },
  list: { gap: spacing.xs, paddingBottom: spacing.md },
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
  rowPressed: { opacity: 0.7 },
  rowLabel: { ...typography.body, color: colors.textPrimary, flex: 1 },
  start: { marginTop: spacing.md },
});
