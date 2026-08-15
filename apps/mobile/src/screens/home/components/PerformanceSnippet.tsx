// Renders the "Performance snippet" section — the last section on
// HomeScreen. A small reflective summary card (rank + day streak) that
// closes out the home feed after all the actionable sections above it.
import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';
import { AnimatedNumber } from '../../../components/AnimatedNumber';
import { Card } from '../../../components/Card';
import { Pulse } from '../../../components/Pulse';
import { colors, spacing, typography } from '../../../theme/tokens';

// Two-stat card: leaderboard rank (dash when the user has no rank yet) and
// current daily practice streak. Both numbers count up on mount/change
// instead of snapping straight to their value, and the streak flame gets a
// gentle looping pulse — small touches that make an otherwise static
// summary card feel a little more alive.
export function PerformanceSnippet({ rank, streakDays }: { rank: number | null; streakDays: number }) {
  return (
    <Card style={styles.card}>
      <View style={styles.stat}>
        <Ionicons name="trophy-outline" size={20} color={colors.premium} />
        {rank === null ? <Text style={styles.value}>—</Text> : <AnimatedNumber value={rank} style={styles.value} />}
        <Text style={styles.label}>Rank</Text>
      </View>
      <View style={styles.divider} />
      <View style={styles.stat}>
        <Pulse>
          <Ionicons name="flame" size={20} color={colors.accent} />
        </Pulse>
        <AnimatedNumber value={streakDays} style={styles.value} />
        <Text style={styles.label}>Day streak</Text>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around' },
  stat: { alignItems: 'center', gap: 2 },
  value: { ...typography.h1, color: colors.textPrimary },
  label: { ...typography.caption, color: colors.textSecondary },
  divider: { width: 1, height: 36, backgroundColor: colors.border },
});
