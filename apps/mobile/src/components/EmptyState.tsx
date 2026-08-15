// Shared "nothing to show" placeholder (empty lists, no results, etc.), branded with
// the panda mascot instead of a generic icon.
import { StyleSheet, Text, View } from 'react-native';
import { PandaMascot } from './PandaMascot';
import { Pulse } from './Pulse';
import { colors, spacing, typography } from '../theme/tokens';

interface EmptyStateProps {
  title: string;
  subtitle?: string;
}

// Renders a gently pulsing mascot with a title and optional subtitle, for use wherever
// a screen has no data to display.
export function EmptyState({ title, subtitle }: EmptyStateProps) {
  return (
    <View style={styles.wrap}>
      <Pulse>
        <PandaMascot pose="empty" size={72} />
      </Pulse>
      <Text style={styles.title}>{title}</Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', paddingVertical: spacing.lg, gap: spacing.sm },
  title: { ...typography.bodyStrong, color: colors.textPrimary, textAlign: 'center' },
  subtitle: { ...typography.caption, color: colors.textSecondary, textAlign: 'center' },
});
