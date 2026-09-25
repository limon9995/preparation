// Shared "nothing to show" placeholder (empty lists, no results, etc.), branded with
// the panda mascot instead of a generic icon.
import { StyleSheet, Text, View } from 'react-native';
import { PandaMascot } from './PandaMascot';
import { Pulse } from './Pulse';
import { colors, radius, spacing, typography } from '../theme/tokens';

interface EmptyStateProps {
  title: string;
  subtitle?: string;
}

// Renders a gently pulsing mascot (on a soft tinted "poster" circle) with a title and
// optional subtitle, for use wherever a screen has no data to display.
export function EmptyState({ title, subtitle }: EmptyStateProps) {
  return (
    <View style={styles.wrap}>
      <View style={styles.tintCircle}>
        <Pulse>
          <PandaMascot pose="empty" size={96} />
        </Pulse>
      </View>
      <Text style={styles.title}>{title}</Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', paddingVertical: spacing.lg, gap: spacing.md },
  tintCircle: {
    width: 132,
    height: 132,
    borderRadius: radius.pill,
    backgroundColor: colors.brandPrimaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { ...typography.h2, color: colors.textPrimary, textAlign: 'center' },
  subtitle: { ...typography.caption, color: colors.textSecondary, textAlign: 'center' },
});
