// Second screen of onboarding (Splash -> TrackSelection -> MascotWelcome).
// Collects the student's academic profile (class tier, group, medium, exam
// year) so the rest of the app can be personalized. Nothing is persisted
// here yet — the collected `profile` is only handed forward via navigation
// params to MascotWelcomeScreen, which calls completeOnboarding() to save it.
import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Button } from '../../components/Button';
import { Chip } from '../../components/Chip';
import { ScreenContainer } from '../../components/ScreenContainer';
import { colors, spacing, typography } from '../../theme/tokens';

type ClassTier = 'CLASS_6_TO_8' | 'SSC' | 'HSC';
type StudentGroup = 'SCIENCE' | 'ARTS' | 'COMMERCE';
type Medium = 'BANGLA' | 'ENGLISH';

const TIERS: { value: ClassTier; label: string }[] = [
  { value: 'CLASS_6_TO_8', label: 'Class 6–8' },
  { value: 'SSC', label: 'SSC (Class 9–10)' },
  { value: 'HSC', label: 'HSC' },
];

const GROUPS: { value: StudentGroup; label: string }[] = [
  { value: 'SCIENCE', label: 'Science' },
  { value: 'ARTS', label: 'Arts' },
  { value: 'COMMERCE', label: 'Commerce' },
];

// Lets the student pick their class tier, subject group (HSC only),
// medium of instruction, and target exam year, then forwards that profile
// to MascotWelcomeScreen for final submission.
export function TrackSelectionScreen({ navigation }: any) {
  const [classTier, setClassTier] = useState<ClassTier | null>(null);
  const [group, setGroup] = useState<StudentGroup | null>(null);
  const [medium, setMedium] = useState<Medium>('BANGLA');
  const currentYear = new Date().getFullYear();
  const [classYear, setClassYear] = useState<number>(currentYear);

  // Subject group (Science/Arts/Commerce) only applies to HSC students —
  // SSC and Class 6-8 students don't choose a group in Bangladesh's system.
  const requiresGroup = classTier === 'HSC';
  // Continue is enabled once a class tier is picked, and — only when a group
  // selector is showing (HSC) — a group is picked too.
  const canContinue = useMemo(
    () => Boolean(classTier) && (!requiresGroup || Boolean(group)),
    [classTier, group, requiresGroup],
  );

  // Bundles the selections into a `profile` object and passes it as a nav
  // param to MascotWelcomeScreen, which is responsible for actually saving
  // it via completeOnboarding(). Group is omitted entirely when not required
  // rather than sent as null, keeping the payload shape consistent with the API.
  const onContinue = () => {
    navigation.navigate('MascotWelcome', {
      profile: { classTier, group: requiresGroup ? group : undefined, classYear, medium },
    });
  };

  return (
    <ScreenContainer>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <Text style={styles.title}>Tell us about your prep</Text>
        <Text style={styles.subtitle}>This personalizes everything you see next.</Text>

        <Text style={styles.sectionLabel}>Class tier</Text>
        <View style={styles.chipRow}>
          {TIERS.map((tier) => (
            <Chip key={tier.value} label={tier.label} selected={classTier === tier.value} onPress={() => setClassTier(tier.value)} />
          ))}
        </View>

        {requiresGroup && (
          <>
            <Text style={styles.sectionLabel}>Group</Text>
            <View style={styles.chipRow}>
              {GROUPS.map((g) => (
                <Chip key={g.value} label={g.label} selected={group === g.value} onPress={() => setGroup(g.value)} />
              ))}
            </View>
          </>
        )}

        <Text style={styles.sectionLabel}>Medium</Text>
        <View style={styles.chipRow}>
          <Chip label="Bangla" selected={medium === 'BANGLA'} onPress={() => setMedium('BANGLA')} />
          <Chip label="English" selected={medium === 'ENGLISH'} onPress={() => setMedium('ENGLISH')} />
        </View>

        <Text style={styles.sectionLabel}>Exam year</Text>
        <View style={styles.chipRow}>
          {[currentYear, currentYear + 1, currentYear + 2].map((year) => (
            <Chip key={year} label={String(year)} selected={classYear === year} onPress={() => setClassYear(year)} />
          ))}
        </View>
      </ScrollView>

      <Button label="Continue" onPress={onContinue} disabled={!canContinue} />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingBottom: spacing.xl, gap: spacing.xs },
  title: { ...typography.h1, color: colors.textPrimary, marginTop: spacing.lg },
  subtitle: { ...typography.body, color: colors.textSecondary, marginBottom: spacing.lg },
  sectionLabel: { ...typography.captionStrong, color: colors.textSecondary, marginTop: spacing.lg, marginBottom: spacing.sm },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
});
