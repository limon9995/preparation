import type { InstitutionUnitDto } from '@prepstation/shared-types';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useEffect, useState } from 'react';
import { FlatList, StyleSheet, Text } from 'react-native';
import { api } from '../../api/client';
import { EmptyState } from '../../components/EmptyState';
import { InstitutionCard } from '../../components/InstitutionCard';
import { ScreenContainer } from '../../components/ScreenContainer';
import { SkeletonList } from '../../components/Skeleton';
import type { LibraryStackParamList } from '../../navigation/LibraryNavigator';
import { colors, spacing, typography } from '../../theme/tokens';
import { getInstitutionGradient } from '../../theme/institutionVisuals';

// Lists one institution's admission units (e.g. DU's "Unit A"/"Unit B"); tapping one opens
// its year-wise exam-paper archive (AdmissionPaperListScreen).

type Props = NativeStackScreenProps<LibraryStackParamList, 'InstitutionUnitList'>;

export function InstitutionUnitListScreen({ route, navigation }: Props) {
  const { institutionId, institutionLogoUrl } = route.params;
  const [units, setUnits] = useState<InstitutionUnitDto[] | null>(null);

  useEffect(() => {
    api.getInstitutionUnits(institutionId).then(setUnits);
  }, [institutionId]);

  if (!units) {
    return (
      <ScreenContainer>
        <SkeletonList count={6} />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <Text style={styles.intro}>Pick a unit to see its year-wise archive.</Text>
      <FlatList
        data={units}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={styles.column}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <InstitutionCard
            name={item.name}
            logoUrl={institutionLogoUrl}
            count={item._count.exams}
            countLabel="papers"
            gradient={getInstitutionGradient(item.name)}
            onPress={() => navigation.navigate('AdmissionPaperList', { institutionUnitId: item.id, unitName: item.name })}
          />
        )}
        ListEmptyComponent={<EmptyState title="No units yet" subtitle="Units for this institution are being added." />}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  intro: { ...typography.caption, color: colors.textSecondary, marginTop: spacing.md, marginBottom: spacing.md },
  list: { gap: spacing.md, paddingBottom: spacing.xl },
  column: { gap: spacing.md },
});
