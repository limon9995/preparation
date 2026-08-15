// The main app shell shown by RootNavigator once auth status is 'signedIn'. Defines the
// five bottom tabs; each of Library/Exam/Profile is itself a nested stack navigator so
// those sections can push detail screens while keeping the tab bar visible.
import { createBottomTabNavigator, BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { HomeScreen } from '../screens/home/HomeScreen';
import { RoutineScreen } from '../screens/routine/RoutineScreen';
import { CustomTabBar } from './CustomTabBar';
import { ExamNavigator } from './ExamNavigator';
import { LibraryNavigator } from './LibraryNavigator';
import { ProfileNavigator } from './ProfileNavigator';

export type MainTabParamList = {
  Home: undefined;
  Library: undefined;
  Exam: undefined;
  Routine: undefined;
  Profile: undefined;
};

const Tab = createBottomTabNavigator<MainTabParamList>();

// Bottom tab navigator for the signed-in app. Uses CustomTabBar instead of the default
// tab bar for the floating pill-style look (see CustomTabBar.tsx).
export function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={{ headerShown: false }}
      tabBar={(props: BottomTabBarProps) => <CustomTabBar {...props} />}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Library" component={LibraryNavigator} />
      <Tab.Screen name="Exam" component={ExamNavigator} />
      <Tab.Screen name="Routine" component={RoutineScreen} />
      <Tab.Screen name="Profile" component={ProfileNavigator} />
    </Tab.Navigator>
  );
}
