// Nested stack for the "Profile" tab (see MainTabs.tsx): the profile home screen (its
// own header, since it draws a custom one) and a Performance/ranking detail screen.
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { colors } from '../theme/tokens';
import { AboutScreen } from '../screens/profile/AboutScreen';
import { ContactScreen } from '../screens/profile/ContactScreen';
import { PerformanceScreen } from '../screens/profile/PerformanceScreen';
import { ProfileScreen } from '../screens/profile/ProfileScreen';

export type ProfileStackParamList = {
  ProfileHome: undefined;
  Performance: undefined;
  About: undefined;
  Contact: undefined;
};

const Stack = createNativeStackNavigator<ProfileStackParamList>();

export function ProfileNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerTintColor: colors.brandPrimary,
        headerTitleStyle: { color: colors.textPrimary },
        headerShadowVisible: false,
        headerStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen name="ProfileHome" component={ProfileScreen} options={{ title: 'Profile', headerShown: false }} />
      <Stack.Screen name="Performance" component={PerformanceScreen} options={{ title: 'Performance & Ranking' }} />
      <Stack.Screen name="About" component={AboutScreen} options={{ title: 'About Us' }} />
      <Stack.Screen name="Contact" component={ContactScreen} options={{ title: 'Contact Us' }} />
    </Stack.Navigator>
  );
}
