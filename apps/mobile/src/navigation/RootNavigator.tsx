// Top of the navigation tree. Switches between the auth flow, onboarding flow, and the
// main app based on `authStore`'s `status`, so this is effectively the view layer of the
// auth state machine defined in store/authStore.ts (hydrating -> signedOut/onboarding/signedIn).
import { NavigationContainer } from '@react-navigation/native';
import { useEffect } from 'react';
import { useAuthStore } from '../store/authStore';
import { SplashScreen } from '../screens/onboarding/SplashScreen';
import { AuthNavigator } from './AuthNavigator';
import { OnboardingNavigator } from './OnboardingNavigator';
import { MainTabs } from './MainTabs';

// Renders exactly one of: splash (while checking for a saved session), the auth stack
// (login/register), the onboarding stack (profile setup), or the main tab navigator —
// chosen by the current auth status. This is the single place that decides which part
// of the app is reachable at any given time.
export function RootNavigator() {
  const status = useAuthStore((s) => s.status);
  const hydrate = useAuthStore((s) => s.hydrate);

  // Kick off session restoration (reading persisted tokens + verifying them) once,
  // on mount.
  useEffect(() => {
    hydrate();
  }, [hydrate]);

  // Show the splash screen while we don't yet know whether the user has a valid
  // session, instead of flashing the auth screen first.
  if (status === 'hydrating') {
    return <SplashScreen />;
  }

  return (
    <NavigationContainer>
      {status === 'signedOut' && <AuthNavigator />}
      {status === 'onboarding' && <OnboardingNavigator />}
      {status === 'signedIn' && <MainTabs />}
    </NavigationContainer>
  );
}
