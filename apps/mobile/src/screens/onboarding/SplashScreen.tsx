// First screen of the one-time onboarding flow: Splash -> TrackSelection ->
// MascotWelcome. Purely a branded loading/welcome moment shown while the app
// boots (auth check, etc.); the navigator advances past it automatically.
import { StyleSheet, Text, View } from 'react-native';
import { FadeIn } from '../../components/FadeIn';
import { PandaMascot } from '../../components/PandaMascot';
import { Pulse } from '../../components/Pulse';
import { colors, spacing, typography } from '../../theme/tokens';

// Renders the animated PrepStation logo/mascot splash. No navigation logic
// lives here — this screen is display-only, the pulsing mascot and fade-in
// text are just branding while the app determines where to route next.
export function SplashScreen() {
  return (
    <View style={styles.wrap}>
      <FadeIn style={styles.content} distance={20}>
        <Pulse>
          <PandaMascot pose="welcome" size={140} />
        </Pulse>
        <Text style={styles.title}>PrepStation</Text>
        <Text style={styles.subtitle}>Your SSC & HSC prep, in one place</Text>
      </FadeIn>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center' },
  content: { alignItems: 'center', gap: spacing.sm },
  title: { ...typography.display, color: colors.brandPrimary },
  subtitle: { ...typography.body, color: colors.textSecondary },
});
