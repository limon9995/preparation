import type { InstitutionDto } from '@prepstation/shared-types';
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

// "প্রতিষ্ঠান ভিত্তিক" root screen: lists universities whose past admission-test papers are
// archived in the app; tapping one opens its unit list (e.g. DU's Unit A/B/C/D).

type Props = NativeStackScreenProps<LibraryStackParamList, 'InstitutionList'>;

export function InstitutionListScreen({ navigation }: Props) {
  const [institutions, setInstitutions] = useState<InstitutionDto[] | null>(null);

  useEffect(() => {
    api.getInstitutions().then(setInstitutions);
  }, []);

  if (!institutions) {
    return (
      <ScreenContainer>
        <SkeletonList count={6} />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <Text style={styles.intro}>Past admission-test papers, archived by institution.</Text>
      <FlatList
        data={institutions}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={styles.column}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <InstitutionCard
            name={item.name}
            logoUrl={item.logoUrl}
            count={item._count.units}
            countLabel="units"
            gradient={getInstitutionGradient(item.name)}
            onPress={() =>
              navigation.navigate('InstitutionUnitList', {
                institutionId: item.id,
                institutionName: item.name,
                institutionLogoUrl: item.logoUrl,
              })
            }
          />
        )}
        ListEmptyComponent={<EmptyState title="No institutions yet" subtitle="Admission archives are being added." />}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  intro: { ...typography.caption, color: colors.textSecondary, marginTop: spacing.md, marginBottom: spacing.md },
  list: { gap: spacing.md, paddingBottom: spacing.xl },
  column: { gap: spacing.md },
});
