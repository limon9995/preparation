import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { FlatList, Pressable, StyleSheet, Text } from 'react-native';
import { EmptyState } from '../../components/EmptyState';
import { ScreenContainer } from '../../components/ScreenContainer';
import type { LibraryStackParamList } from '../../navigation/LibraryNavigator';
import { colors, radius, spacing, typography } from '../../theme/tokens';

// One level of the category browse tree (e.g. Admission's Medical/Engineering/
// University/Nursing cards, or Nursing's BSc Nursing/Diploma+Midwifery cards). Tapping a
// card with its own children pushes another CategoryPickerScreen for that node's
// children; tapping a leaf (no children) jumps straight to its subject list. This one
// generic, recursive screen is what lets the whole Class 6-8 / SSC / HSC / Admission
// drill-down work without a dedicated screen per level.

type Props = NativeStackScreenProps<LibraryStackParamList, 'CategoryPicker'>;

export function CategoryPickerScreen({ route, navigation }: Props) {
  const { categories } = route.params;

  return (
    <ScreenContainer>
      <FlatList
        data={categories}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <Pressable
            style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
            onPress={() => {
              if (item.children && item.children.length > 0) {
                navigation.push('CategoryPicker', { categories: item.children, title: item.name });
              } else {
                navigation.navigate('SubjectList', { categoryId: item.id, title: item.name });
              }
            }}
          >
            <Text style={styles.rowLabel}>{item.name}</Text>
            <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
          </Pressable>
        )}
        ListEmptyComponent={<EmptyState title="Nothing here yet" subtitle="This category has no subjects yet." />}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.sm, paddingTop: spacing.md, paddingBottom: spacing.xl },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
  rowPressed: { opacity: 0.7, transform: [{ scale: 0.99 }] },
  rowLabel: { ...typography.bodyStrong, color: colors.textPrimary },
});
