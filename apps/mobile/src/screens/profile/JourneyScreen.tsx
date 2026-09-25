import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { LeagueTier, MyPerformanceDto } from '@prepstation/shared-types';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { api } from '../../api/client';
import { AnimatedNumber } from '../../components/AnimatedNumber';
import { Card } from '../../components/Card';
import { Confetti } from '../../components/Confetti';
import { EmptyState } from '../../components/EmptyState';
import { FadeIn } from '../../components/FadeIn';
import { MascotArt } from '../../components/MascotArt';
import { Pulse } from '../../components/Pulse';
import { ScreenContainer } from '../../components/ScreenContainer';
import { colors, darken, glow, radius, spacing, typography } from '../../theme/tokens';

// Ladder order (lowest to highest) so a fresh league tier can be compared against the
// last one this device saw — a real rank increase, not just "the tier value changed".
const TIER_ORDER: LeagueTier[] = ['IRON', 'BRONZE', 'SILVER', 'GOLD', 'PLATINUM', 'DIAMOND'];
const LAST_TIER_KEY = 'journey_last_tier_v1';

// "Iron League" journey screen (chorcha clone, simplified — see apps/api's league.ts for
// why this is a static score-ladder, not a real weekly-cohort league). Reuses the existing
// getMyPerformance() endpoint (streak/rank/score all already computed there) rather than
// adding new backend state — this screen is purely a more game-like presentation layer.

function tierMeta(color: string, label: string, icon: keyof typeof Ionicons.glyphMap) {
  return { label, color, icon, gradient: [color, darken(color, 0.35)] as [string, string] };
}

// Each tier gets a full gradient fill (its color -> a darkened stop of itself, the same
// technique as subjectVisuals.ts) instead of a flat tinted box, so climbing tiers feels
// like unlocking a distinct badge "world" rather than a palette swap.
const TIER_META: Record<LeagueTier, ReturnType<typeof tierMeta>> = {
  IRON: tierMeta('#8A8AA3', 'Iron', 'shield-outline'),
  BRONZE: tierMeta(colors.premium, 'Bronze', 'shield-half-outline'),
  SILVER: tierMeta('#94A3B8', 'Silver', 'shield-outline'),
  GOLD: tierMeta(colors.accent, 'Gold', 'shield-checkmark-outline'),
  PLATINUM: tierMeta(colors.sky, 'Platinum', 'diamond-outline'),
  DIAMOND: tierMeta(colors.brandPrimary, 'Diamond', 'diamond'),
};

// The league card's progress bar, split out so its fill-in animation gets its own
// Reanimated shared value (hooks can't live directly in the middle of JourneyScreen's
// conditional render). Animates from empty up to `progress` on mount/change rather than
// snapping straight to its value.
function LeagueProgress({ progress }: { progress: number }) {
  const fill = useSharedValue(0);

  useEffect(() => {
    fill.value = withTiming(progress * 100, { duration: 700, easing: Easing.out(Easing.cubic) });
  }, [progress, fill]);

  const fillStyle = useAnimatedStyle(() => ({ width: `${fill.value}%` }));

  return (
    <View style={styles.progressWrap}>
      <View style={styles.progressTrack}>
        <Animated.View style={[styles.progressFill, fillStyle]} />
      </View>
    </View>
  );
}

export function JourneyScreen() {
  const [performance, setPerformance] = useState<MyPerformanceDto | null>(null);
  const [showConfetti, setShowConfetti] = useState(false);

  useEffect(() => {
    api.getMyPerformance().then(async (p) => {
      setPerformance(p);
      const lastTier = await AsyncStorage.getItem(LAST_TIER_KEY);
      // Only celebrate a real climb (last-seen tier known and strictly lower on the
      // ladder) — not the very first time this device has ever loaded the screen.
      if (lastTier && TIER_ORDER.indexOf(p.league.tier) > TIER_ORDER.indexOf(lastTier as LeagueTier)) {
        setShowConfetti(true);
      }
      await AsyncStorage.setItem(LAST_TIER_KEY, p.league.tier);
    });
  }, []);

  if (!performance) {
    return (
      <ScreenContainer>
        <EmptyState title="Loading your journey…" />
      </ScreenContainer>
    );
  }

  const tier = TIER_META[performance.league.tier];

  return (
    <ScreenContainer>
      {showConfetti && (
        <Confetti source={require('../../../assets/lottie/confetti.json')} onDone={() => setShowConfetti(false)} />
      )}
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <FadeIn distance={12}>
          <View style={[styles.leagueCard, glow(tier.color)]}>
            <LinearGradient colors={tier.gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
            <Ionicons name={tier.icon} size={48} color={colors.textOnBrand} />
            <Text style={styles.leagueTierName}>{tier.label} League</Text>
            <AnimatedNumber value={performance.totalScore} formatter={(n) => `${n} total points`} style={styles.leagueScore} />
            {performance.league.nextTierScore !== null ? (
              <LeagueProgress progress={performance.league.progress} />
            ) : null}
            <Text style={styles.progressLabel}>
              {performance.league.nextTierScore !== null
                ? `${performance.league.nextTierScore - performance.totalScore} points to the next league`
                : "You've reached the top league!"}
            </Text>
          </View>
        </FadeIn>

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
              {performance.streakDays >= 3 ? (
                <Pulse>
                  <Ionicons name="flame" size={22} color={colors.coral} />
                </Pulse>
              ) : (
                <Ionicons name="flame" size={22} color={colors.coral} />
              )}
              <AnimatedNumber value={performance.streakDays} style={styles.statValue} />
              <Text style={styles.statLabel}>Day streak</Text>
            </Card>
            <Card style={styles.statCard}>
              <Ionicons name="trophy" size={22} color={colors.premium} />
              {performance.rank ? (
                <AnimatedNumber value={performance.rank} formatter={(n) => `#${n}`} style={styles.statValue} />
              ) : (
                <Text style={styles.statValue}>—</Text>
              )}
              <Text style={styles.statLabel}>Rank</Text>
            </Card>
            <Card style={styles.statCard}>
              <Ionicons name="checkmark-done" size={22} color={colors.success} />
              <AnimatedNumber value={performance.totalAttempts} style={styles.statValue} />
              <Text style={styles.statLabel}>Exams done</Text>
            </Card>
          </View>
        </FadeIn>

        <Text style={styles.hint}>
          Points come from your submitted exam scores — every correct answer on a Model Test or Practice exam
          adds to your total.
        </Text>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingVertical: spacing.md, paddingBottom: spacing.xxxl, gap: spacing.lg },
  leagueCard: {
    alignItems: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.xl,
    borderRadius: radius.xl,
    overflow: 'hidden',
  },
  leagueTierName: { ...typography.h1, color: colors.textOnBrand },
  leagueScore: { ...typography.body, color: colors.textOnBrand, opacity: 0.9 },
  progressWrap: { width: '100%', gap: 4, marginTop: spacing.sm, paddingHorizontal: spacing.lg },
  progressTrack: { height: 8, borderRadius: radius.pill, backgroundColor: 'rgba(255,255,255,0.3)', overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: radius.pill, backgroundColor: colors.textOnBrand },
  progressLabel: { ...typography.caption, color: colors.textOnBrand, opacity: 0.85, textAlign: 'center' },
  mascotBanner: { alignItems: 'center' },
  statsRow: { flexDirection: 'row', gap: spacing.sm },
  statCard: { flex: 1, alignItems: 'center', gap: 4 },
  statValue: { ...typography.h2, color: colors.textPrimary },
  statLabel: { ...typography.caption, color: colors.textSecondary, textAlign: 'center' },
  hint: { ...typography.caption, color: colors.textMuted, textAlign: 'center', paddingHorizontal: spacing.lg },
});
