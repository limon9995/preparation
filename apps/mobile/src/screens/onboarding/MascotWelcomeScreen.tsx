// Final screen of onboarding (Splash -> TrackSelection -> MascotWelcome).
// Greets the student by name and, on confirmation, persists the profile
// collected in TrackSelectionScreen by calling completeOnboarding() — after
// this the auth store's onboarding flag flips and the root navigator sends
// the user into the main app (Home, etc.) instead of the onboarding stack.
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Button } from '../../components/Button';
import { FadeIn } from '../../components/FadeIn';
import { MascotArt } from '../../components/MascotArt';
import { ScreenContainer } from '../../components/ScreenContainer';
import { useAuthStore } from '../../store/authStore';
import { colors, spacing, typography } from '../../theme/tokens';

// Reads the `profile` object passed via navigation params from
// TrackSelectionScreen and submits it when the user taps "Let's get started".
export function MascotWelcomeScreen({ route }: any) {
  const { profile } = route.params;
  const completeOnboarding = useAuthStore((s) => s.completeOnboarding);
  const me = useAuthStore((s) => s.me);
  const [loading, setLoading] = useState(false);

  // Personalizes the greeting with just the first name; falls back to
  // "there" if the profile hasn't loaded yet or has no name set.
  const firstName = me?.name?.split(' ')[0] ?? 'there';

  // Sends the collected profile to the backend via the auth store, which
  // marks onboarding complete and triggers the navigator to switch stacks.
  const onGetStarted = async () => {
    setLoading(true);
    try {
      await completeOnboarding(profile);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenContainer>
      <FadeIn style={styles.wrap} distance={20}>
        {/* Illustrated "buddy intro" mascot — the student's first real look at
            their PrepStation panda, introduced here rather than a generic pose. */}
        <MascotArt scene="hello" width={200} />
        <Text style={styles.title}>Welcome to PrepStation, {firstName}!</Text>
        <Text style={styles.body}>
          I'm here to help you track your prep, practice smarter, and stay on top of exams — every step of the way.
        </Text>
        <Button label="Let's get started" onPress={onGetStarted} loading={loading} style={styles.cta} />
      </FadeIn>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.md },
  title: { ...typography.h1, color: colors.textPrimary, textAlign: 'center' },
  body: { ...typography.body, color: colors.textSecondary, textAlign: 'center', paddingHorizontal: spacing.lg },
  cta: { alignSelf: 'stretch', marginTop: spacing.lg },
});
