import { Ionicons } from '@expo/vector-icons';
import type { LeaderboardEntryDto, MyPerformanceDto } from '@prepstation/shared-types';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { api } from '../../api/client';
import { AnimatedNumber } from '../../components/AnimatedNumber';
import { Card } from '../../components/Card';
import { EmptyState } from '../../components/EmptyState';
import { FadeIn } from '../../components/FadeIn';
import { MascotArt } from '../../components/MascotArt';
import { ScreenContainer } from '../../components/ScreenContainer';
import { useAuthStore } from '../../store/authStore';
import { getSubjectVisual } from '../../theme/subjectVisuals';
import { colors, radius, spacing, typography } from '../../theme/tokens';

// Stats screen for the student's own performance (rank, streak, average
// score, per-subject breakdown) plus a class-wide leaderboard scoped to
// their class tier/group, with the student's own row highlighted.
export function PerformanceScreen() {
  const me = useAuthStore((s) => s.me);
  const profile = me?.profile;
  const [performance, setPerformance] = useState<MyPerformanceDto | null>(null);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntryDto[] | null>(null);

  // Personal performance stats load independently of the leaderboard.
  useEffect(() => {
    api.getMyPerformance().then(setPerformance);
  }, []);

  // Leaderboard is scoped to the student's own class tier/group, so it
  // waits until the profile (which supplies those) is available.
  useEffect(() => {
    if (!profile) return;
    api.getLeaderboard(profile.classTier, profile.group ?? undefined).then(setLeaderboard);
  }, [profile]);

  if (!performance) {
    return (
      <ScreenContainer>
        <EmptyState title="Crunching your numbers…" />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        {/* Streak celebration — only shown once the streak is meaningful (3+
            days), so a fresh/zero streak doesn't get an oddly congratulatory image. */}
        {performance.streakDays >= 3 && (
          <FadeIn distance={12}>
            <View style={styles.mascotBanner}>
              <MascotArt scene="streak" width={150} />
            </View>
          </FadeIn>
        )}

        <FadeIn distance={12}>
          <View style={styles.statsRow}>
            <Card style={styles.statCard}>
              {performance.rank ? (
                <AnimatedNumber value={performance.rank} formatter={(n) => `#${n}`} style={styles.statValue} />
              ) : (
                <Text style={styles.statValue}>—</Text>
              )}
              <Text style={styles.statLabel}>Rank{performance.cohortSize ? ` of ${performance.cohortSize}` : ''}</Text>
            </Card>
            <Card style={styles.statCard}>
              <AnimatedNumber value={performance.streakDays} style={styles.statValue} />
              <Text style={styles.statLabel}>Day streak</Text>
            </Card>
            <Card style={styles.statCard}>
              <AnimatedNumber value={performance.averageScorePercent} formatter={(n) => `${n}%`} style={styles.statValue} />
              <Text style={styles.statLabel}>Avg. score</Text>
            </Card>
          </View>
        </FadeIn>

        <Text style={styles.sectionTitle}>Subject performance</Text>
        {performance.subjectBreakdown.length > 0 && (
          <View style={styles.mascotBanner}>
            <MascotArt scene="progress" width={150} />
          </View>
        )}
        {performance.subjectBreakdown.length === 0 ? (
          <EmptyState title="No exams taken yet" subtitle="Complete a Model Test or Quick Practice to see your breakdown here." />
        ) : (
          <View style={styles.list}>
            {performance.subjectBreakdown.map((s) => {
              const visual = getSubjectVisual(s.subjectName);
              return (
                <View key={s.subjectId} style={styles.subjectRow}>
                  <View style={[styles.iconWrap, { backgroundColor: visual.light }]}>
                    <Ionicons name={visual.icon} size={16} color={visual.color} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.subjectName}>{s.subjectName}</Text>
                    <Text style={styles.subjectMeta}>{s.attemptCount} exam{s.attemptCount === 1 ? '' : 's'} taken</Text>
                  </View>
                  <View style={styles.progressTrack}>
                    <View style={[styles.progressFill, { width: `${s.averageScorePercent}%`, backgroundColor: visual.color }]} />
                  </View>
                  <Text style={styles.subjectPercent}>{s.averageScorePercent}%</Text>
                </View>
              );
            })}
          </View>
        )}

        <Text style={styles.sectionTitle}>Leaderboard</Text>
        {/* Top-3 climb celebration — only when the student's own rank earns it. */}
        {performance.rank !== null && performance.rank <= 3 && (
          <View style={styles.mascotBanner}>
            <MascotArt scene="leaderboard" width={150} />
          </View>
        )}
        {!leaderboard ? (
          <EmptyState title="Loading leaderboard…" />
        ) : leaderboard.length === 0 ? (
          <EmptyState title="No ranked students yet" subtitle="Be the first to submit an exam in your class!" />
        ) : (
          <View style={styles.list}>
            {leaderboard.map((entry) => {
              // Cross-user leaderboard: flag and visually distinguish the
              // row that belongs to the signed-in student.
              const isMe = entry.userId === me?.id;
              return (
                <View key={entry.userId} style={[styles.leaderRow, isMe && styles.leaderRowMe]}>
                  <Text style={[styles.leaderRank, isMe && styles.leaderTextMe]}>#{entry.rank}</Text>
                  <Text style={[styles.leaderName, isMe && styles.leaderTextMe]} numberOfLines={1}>
                    {isMe ? `${entry.name} (You)` : entry.name}
                  </Text>
                  <Text style={[styles.leaderScore, isMe && styles.leaderTextMe]}>{entry.totalScore}</Text>
                </View>
              );
            })}
          </View>
        )}
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingVertical: spacing.md, paddingBottom: spacing.xxxl, gap: spacing.xs },
  mascotBanner: { alignItems: 'center', marginBottom: spacing.sm },
  statsRow: { flexDirection: 'row', gap: spacing.sm },
  statCard: { flex: 1, alignItems: 'center', gap: 2 },
  statValue: { ...typography.h1, color: colors.textPrimary },
  statLabel: { ...typography.caption, color: colors.textSecondary, textAlign: 'center' },
  sectionTitle: { ...typography.h2, color: colors.textPrimary, marginTop: spacing.xl, marginBottom: spacing.sm },
  list: { gap: spacing.sm },
  subjectRow: {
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
  iconWrap: { width: 32, height: 32, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center' },
  subjectName: { ...typography.bodyStrong, color: colors.textPrimary },
  subjectMeta: { ...typography.caption, color: colors.textSecondary },
  progressTrack: { width: 48, height: 6, borderRadius: radius.pill, backgroundColor: colors.surfaceMuted, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: radius.pill },
  subjectPercent: { ...typography.captionStrong, color: colors.textSecondary, width: 36, textAlign: 'right' },
  leaderRow: {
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
  leaderRowMe: { backgroundColor: colors.brandPrimaryLight, borderColor: colors.brandPrimary },
  leaderRank: { ...typography.captionStrong, color: colors.premium, width: 32 },
  leaderName: { ...typography.body, color: colors.textPrimary, flex: 1 },
  leaderScore: { ...typography.bodyStrong, color: colors.textPrimary },
  leaderTextMe: { color: colors.brandPrimary },
});
