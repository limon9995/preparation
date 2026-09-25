// "Iron League"-style tier badge (chorcha clone, simplified — a static score-threshold
// ladder, not a real weekly-cohort competitive league with promotion/demotion; that would
// need scheduled jobs and league-membership tracking, out of scope for now). Tiers are
// derived purely from a student's total summed score across all submitted exam attempts —
// the same metric PerformanceService.computeLeaderboard() already ranks by.
export type LeagueTier = 'IRON' | 'BRONZE' | 'SILVER' | 'GOLD' | 'PLATINUM' | 'DIAMOND';

const LEAGUE_THRESHOLDS: { tier: LeagueTier; minScore: number }[] = [
  { tier: 'DIAMOND', minScore: 3000 },
  { tier: 'PLATINUM', minScore: 1500 },
  { tier: 'GOLD', minScore: 700 },
  { tier: 'SILVER', minScore: 300 },
  { tier: 'BRONZE', minScore: 100 },
  { tier: 'IRON', minScore: 0 },
];

export interface LeagueInfo {
  tier: LeagueTier;
  /** Score needed to reach the next tier, or null if already at the top tier. */
  nextTierScore: number | null;
  /** 0-1 progress toward the next tier (1 if at the top tier). */
  progress: number;
}

export function computeLeague(totalScore: number): LeagueInfo {
  const sorted = LEAGUE_THRESHOLDS; // already sorted highest-to-lowest
  const currentIndex = sorted.findIndex((t) => totalScore >= t.minScore);
  const current = sorted[currentIndex];
  const next = currentIndex > 0 ? sorted[currentIndex - 1] : null;

  if (!next) {
    return { tier: current.tier, nextTierScore: null, progress: 1 };
  }

  const span = next.minScore - current.minScore;
  const progress = span > 0 ? (totalScore - current.minScore) / span : 1;
  return { tier: current.tier, nextTierScore: next.minScore, progress: Math.min(1, Math.max(0, progress)) };
}
