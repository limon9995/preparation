// Second screen of onboarding (Splash -> TrackSelection -> MascotWelcome).
// Collects the student's academic profile (class tier, group, medium, exam
// year) so the rest of the app can be personalized. Nothing is persisted
// here yet — the collected `profile` is only handed forward via navigation
// params to MascotWelcomeScreen, which calls completeOnboarding() to save it.
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { Button } from '../../components/Button';
import { Chip } from '../../components/Chip';
import { ScreenContainer } from '../../components/ScreenContainer';
import { colors, darken, gradients, pressDepth, radius, spacing, typography } from '../../theme/tokens';

type ClassTier = 'CLASS_6_TO_8' | 'SSC' | 'HSC';
type StudentGroup = 'SCIENCE' | 'ARTS' | 'COMMERCE';
type Medium = 'BANGLA' | 'ENGLISH';

// A distinct icon + gradient per tier so "pick your class" reads as choosing a path (like
// a character-select screen) rather than a plain settings list.
const TIERS: { value: ClassTier; label: string; icon: keyof typeof Ionicons.glyphMap; gradient: [string, string] }[] = [
  { value: 'CLASS_6_TO_8', label: 'Class 6–8', icon: 'book-outline', gradient: gradients.mint },
  { value: 'SSC', label: 'SSC (Class 9–10)', icon: 'library-outline', gradient: gradients.ocean },
  { value: 'HSC', label: 'HSC', icon: 'ribbon-outline', gradient: gradients.aurora },
];

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

// One tappable tier tile: full-color gradient, a checkmark badge + white ring when
// selected, dimmed when not — the tier-selection counterpart to SubjectCard's 3D-press tiles.
function TierCard({
  label,
  icon,
  gradient,
  selected,
  onPress,
}: {
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  gradient: [string, string];
  selected: boolean;
  onPress: () => void;
}) {
  const press = useSharedValue(0);
  const pressStyle = useAnimatedStyle(() => ({ transform: [{ translateY: press.value }] }));
  const edgeColor = darken(gradient[1], 0.18);

  return (
    <View style={[styles.tierWrap, { backgroundColor: edgeColor }]}>
      <AnimatedPressable
        onPress={onPress}
        onPressIn={() => {
          press.value = withSpring(pressDepth, { damping: 14, stiffness: 260 });
        }}
        onPressOut={() => {
          press.value = withSpring(0, { damping: 14, stiffness: 260 });
        }}
        style={pressStyle}
      >
        <LinearGradient
          colors={gradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.tierCard, selected && styles.tierCardSelected, !selected && styles.tierCardDimmed]}
        >
          <Ionicons name={icon} size={26} color={colors.textOnBrand} />
          <Text style={styles.tierLabel}>{label}</Text>
          {selected && (
            <View style={styles.tierCheck}>
              <Ionicons name="checkmark-circle" size={18} color={colors.textOnBrand} />
            </View>
          )}
        </LinearGradient>
      </AnimatedPressable>
    </View>
  );
}

const GROUPS: { value: StudentGroup; label: string }[] = [
  { value: 'SCIENCE', label: 'Science' },
  { value: 'ARTS', label: 'Arts' },
  { value: 'COMMERCE', label: 'Commerce' },
];

// Lets the student pick their class tier, subject group (SSC/HSC only),
// medium of instruction, and target exam year, then forwards that profile
// to MascotWelcomeScreen for final submission.
export function TrackSelectionScreen({ navigation }: any) {
  const [classTier, setClassTier] = useState<ClassTier | null>(null);
  const [group, setGroup] = useState<StudentGroup | null>(null);
  const [medium, setMedium] = useState<Medium>('BANGLA');
  const currentYear = new Date().getFullYear();
  const [classYear, setClassYear] = useState<number>(currentYear);

  // Subject group (Science/Arts/Commerce) applies to SSC and HSC students —
  // Bangladesh's system groups students from class 9 onward. Only Class 6-8
  // students don't choose a group yet.
  const requiresGroup = classTier === 'SSC' || classTier === 'HSC';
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
        <View style={styles.tierRow}>
          {TIERS.map((tier) => (
            <TierCard
              key={tier.value}
              label={tier.label}
              icon={tier.icon}
              gradient={tier.gradient}
              selected={classTier === tier.value}
              onPress={() => setClassTier(tier.value)}
            />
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
  tierRow: { flexDirection: 'row', gap: spacing.sm },
  tierWrap: { flex: 1, borderRadius: radius.lg, paddingBottom: pressDepth },
  tierCard: {
    aspectRatio: 0.85,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    padding: spacing.sm,
  },
  tierCardSelected: { borderWidth: 2, borderColor: colors.textOnBrand },
  tierCardDimmed: { opacity: 0.55 },
  tierLabel: { ...typography.captionStrong, color: colors.textOnBrand, textAlign: 'center' },
  tierCheck: { position: 'absolute', top: 6, right: 6 },
});
