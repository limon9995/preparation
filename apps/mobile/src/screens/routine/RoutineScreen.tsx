// Routine tab screen: published exam/class routines (schedules), toggled between the two
// types, plus a "তথ্য ও পরামর্শ" (Info & Advice) section below — তথ্য being board-issued
// routines/announcements (Routine rows with boardName set) and পরামর্শ being mentor advice
// content (RoutineAdvice, from a MentorBrand). Tapping a routine with a fileUrl opens it;
// entries-only rows just show their structured schedule inline.
import { useEffect, useState } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { RoutineAdviceDto, RoutineDto, RoutineType } from '@prepstation/shared-types';
import { api } from '../../api/client';
import { EmptyState } from '../../components/EmptyState';
import { ScreenContainer } from '../../components/ScreenContainer';
import { SkeletonList } from '../../components/Skeleton';
import { colors, radius, spacing, typography } from '../../theme/tokens';

const TYPES: { type: RoutineType; label: string }[] = [
  { type: 'EXAM', label: 'Exam Routine' },
  { type: 'CLASS', label: 'Class Routine' },
];

export function RoutineScreen() {
  const [activeType, setActiveType] = useState<RoutineType>('EXAM');
  const [routines, setRoutines] = useState<RoutineDto[] | null>(null);
  const [advice, setAdvice] = useState<RoutineAdviceDto[] | null>(null);

  useEffect(() => {
    setRoutines(null);
    api.getRoutines(activeType).then(setRoutines);
  }, [activeType]);

  useEffect(() => {
    api.getRoutineAdvice().then(setAdvice);
  }, []);

  // তথ্য (board-issued routines/announcements) and PrepStation's own routines are the
  // same model, split by whether boardName is set.
  const boardInfo = routines?.filter((r) => r.boardName) ?? [];
  const ownRoutines = routines?.filter((r) => !r.boardName) ?? [];

  return (
    <ScreenContainer>
      <Text style={styles.title}>Routine</Text>
      <Text style={styles.subtitle}>Exam and class schedules, plus board info and mentor advice.</Text>

      <View style={styles.toggleRow}>
        {TYPES.map(({ type, label }) => (
          <Pressable
            key={type}
            style={[styles.togglePill, activeType === type && styles.togglePillActive]}
            onPress={() => setActiveType(type)}
          >
            <Text style={[styles.toggleLabel, activeType === type && styles.toggleLabelActive]} numberOfLines={1}>
              {label}
            </Text>
          </Pressable>
        ))}
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        {!routines ? (
          <SkeletonList count={3} />
        ) : ownRoutines.length === 0 ? (
          <EmptyState title="No routine published yet" subtitle="Check back once it's added." />
        ) : (
          <View style={styles.list}>
            {ownRoutines.map((r) => (
              <RoutineCard key={r.id} routine={r} accent={colors.sky} />
            ))}
          </View>
        )}

        <Text style={styles.sectionTitle}>তথ্য ও পরামর্শ · Info &amp; Advice</Text>

        <Text style={styles.subsectionTitle}>তথ্য · Board info</Text>
        {boardInfo.length === 0 ? (
          <EmptyState title="No board announcements yet" />
        ) : (
          <View style={styles.list}>
            {boardInfo.map((r) => (
              <RoutineCard key={r.id} routine={r} accent={colors.mint} />
            ))}
          </View>
        )}

        <Text style={styles.subsectionTitle}>পরামর্শ · Mentor advice</Text>
        {!advice ? (
          <SkeletonList count={2} />
        ) : advice.length === 0 ? (
          <EmptyState title="No advice posted yet" />
        ) : (
          <View style={styles.list}>
            {advice.map((a) => (
              <Pressable
                key={a.id}
                style={({ pressed }) => [styles.card, { borderLeftColor: colors.coral }, pressed && styles.cardPressed]}
                onPress={() => a.fileUrl && Linking.openURL(a.fileUrl)}
              >
                <Text style={styles.cardTitle}>{a.title}</Text>
                {a.body && (
                  <Text style={styles.cardMeta} numberOfLines={3}>
                    {a.body}
                  </Text>
                )}
              </Pressable>
            ))}
          </View>
        )}
      </ScrollView>
    </ScreenContainer>
  );
}

function RoutineCard({ routine, accent }: { routine: RoutineDto; accent: string }) {
  return (
    <Pressable
      style={({ pressed }) => [styles.card, { borderLeftColor: accent }, pressed && styles.cardPressed]}
      onPress={() => routine.fileUrl && Linking.openURL(routine.fileUrl)}
    >
      <Text style={styles.cardTitle}>{routine.title}</Text>
      {routine.boardName && <Text style={styles.cardMeta}>{routine.boardName}</Text>}
      {routine.entries && routine.entries.length > 0 && (
        <View style={styles.entries}>
          {routine.entries.map((e, i) => (
            <Text key={i} style={styles.entryLine}>
              {e.date} · {e.subject} · {e.time}
            </Text>
          ))}
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  title: { ...typography.h1, color: colors.textPrimary, marginTop: spacing.lg },
  subtitle: { ...typography.body, color: colors.textSecondary, marginBottom: spacing.md },
  // Same track-with-solid-pill pattern as SubjectListScreen's HUB_TABS switcher, reused
  // here for visual consistency across the app's tab-like toggles.
  toggleRow: {
    flexDirection: 'row',
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.pill,
    padding: 4,
    marginBottom: spacing.md,
  },
  togglePill: { flex: 1, alignItems: 'center', paddingVertical: spacing.sm, borderRadius: radius.pill },
  togglePillActive: { backgroundColor: colors.brandPrimary },
  toggleLabel: { ...typography.bodyStrong, color: colors.textSecondary },
  toggleLabelActive: { color: colors.textOnBrand },
  scroll: { paddingBottom: spacing.xxxl },
  sectionTitle: { ...typography.h2, color: colors.textPrimary, marginTop: spacing.xl, marginBottom: spacing.sm },
  subsectionTitle: { ...typography.bodyStrong, color: colors.textSecondary, marginTop: spacing.md, marginBottom: spacing.xs },
  list: { gap: spacing.sm },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
    borderLeftWidth: 4,
    padding: spacing.md,
    gap: 4,
  },
  cardPressed: { opacity: 0.7 },
  cardTitle: { ...typography.bodyStrong, color: colors.textPrimary },
  cardMeta: { ...typography.caption, color: colors.textSecondary },
  entries: { marginTop: spacing.xs, gap: 2 },
  entryLine: { ...typography.caption, color: colors.textSecondary },
});
