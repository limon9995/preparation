// Renders the "Free resources" section on HomeScreen — a vertical list of
// curated external links (articles, videos, etc.) that open outside the app.
import { Ionicons } from '@expo/vector-icons';
import type { FreeResourceDto } from '@prepstation/shared-types';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing, typography } from '../../../theme/tokens';

// Lists each free resource as a row; tapping opens its URL in the device's
// external browser/app via Linking.openURL (not an in-app webview). Renders
// nothing when there are no resources — HomeScreen also guards this section
// with a length check, so this is a defensive second guard.
export function FreeResourcesList({ resources }: { resources: FreeResourceDto[] }) {
  if (resources.length === 0) return null;

  return (
    <View style={styles.wrap}>
      {resources.map((resource) => (
        <Pressable
          key={resource.id}
          style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
          onPress={() => Linking.openURL(resource.url)}
        >
          <View style={styles.iconWrap}>
            <Ionicons name="book-outline" size={18} color={colors.brandPrimary} />
          </View>
          <Text style={styles.title} numberOfLines={1}>
            {resource.title}
          </Text>
          <Ionicons name="open-outline" size={18} color={colors.textMuted} />
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.sm },
  row: {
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
  rowPressed: { opacity: 0.7 },
  iconWrap: {
    width: 32,
    height: 32,
    borderRadius: radius.sm,
    backgroundColor: colors.brandPrimaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { ...typography.body, color: colors.textPrimary, flex: 1 },
});
