// Stack shown by RootNavigator when auth status is 'onboarding': the user is signed in
// but hasn't completed their student profile (class tier/group/etc.) yet. Completing
// this flow calls authStore's completeOnboarding(), which flips status to 'signedIn'.
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { MascotWelcomeScreen } from '../screens/onboarding/MascotWelcomeScreen';
import { TrackSelectionScreen } from '../screens/onboarding/TrackSelectionScreen';

export type OnboardingStackParamList = {
  TrackSelection: undefined;
  MascotWelcome: { profile: Record<string, unknown> };
};

const Stack = createNativeStackNavigator<OnboardingStackParamList>();

// Two-step onboarding: pick a study track/profile, then a mascot-hosted welcome screen
// that carries the chosen profile forward as a route param.
export function OnboardingNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="TrackSelection" component={TrackSelectionScreen} />
      <Stack.Screen name="MascotWelcome" component={MascotWelcomeScreen} />
    </Stack.Navigator>
  );
}
