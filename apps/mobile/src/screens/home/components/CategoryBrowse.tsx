// Renders the "Browse by category" section on HomeScreen — a horizontally
// scrolling row of top-level exam categories, each with an optional row of
// sub-category chips beneath it for drilling down further.
import type { CategoryDto } from '@prepstation/shared-types';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing, typography } from '../../../theme/tokens';

// Displays one card per top-level category (tappable via onSelect) plus,
// when a category has children, a secondary horizontal chip row of
// sub-categories directly beneath its card — both call the same onSelect
// callback so the parent screen doesn't need to distinguish depth.
export function CategoryBrowse({ categories, onSelect }: { categories: CategoryDto[]; onSelect: (c: CategoryDto) => void }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
      {categories.map((category) => (
        <View key={category.id} style={styles.group}>
          <Pressable style={({ pressed }) => [styles.card, pressed && styles.cardPressed]} onPress={() => onSelect(category)}>
            <Text style={styles.cardTitle}>{category.name}</Text>
            <Text style={styles.cardSubtitle}>Model Test</Text>
          </Pressable>
          {category.children && category.children.length > 0 && (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.subRow}>
              {category.children.map((child) => (
                <Pressable key={child.id} style={styles.subChip} onPress={() => onSelect(child)}>
                  <Text style={styles.subChipLabel}>{child.name}</Text>
                </Pressable>
              ))}
            </ScrollView>
          )}
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: { gap: spacing.md },
  group: { gap: spacing.xs },
  card: {
    width: 130,
    height: 76,
    borderRadius: radius.lg,
    backgroundColor: colors.brandPrimary,
    padding: spacing.md,
    justifyContent: 'center',
    gap: 2,
  },
  cardPressed: { opacity: 0.85, transform: [{ scale: 0.98 }] },
  cardTitle: { ...typography.bodyStrong, color: colors.textOnBrand },
  cardSubtitle: { ...typography.caption, color: 'rgba(255,255,255,0.75)' },
  subRow: { gap: spacing.xs, paddingTop: 2 },
  subChip: {
    borderRadius: radius.pill,
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
  },
  subChipLabel: { ...typography.caption, color: colors.textSecondary },
});
