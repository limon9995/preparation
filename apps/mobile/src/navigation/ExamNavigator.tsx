// Nested stack for the "Exam" tab (see MainTabs.tsx): browsing exams, taking an attempt,
// viewing results, and joining a live session, all under one header-styled stack so the
// bottom tab bar stays visible while these screens push/pop.
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { colors } from '../theme/tokens';
import { ExamAttemptScreen } from '../screens/exam/ExamAttemptScreen';
import { ExamListScreen } from '../screens/exam/ExamListScreen';
import { ExamResultScreen } from '../screens/exam/ExamResultScreen';
import { LiveSessionScreen } from '../screens/exam/LiveSessionScreen';

export type ExamStackParamList = {
  // Filter params are set when arriving from the chapter leaf's "3 modes" screen (Practice
  // Mode / Exam Mode) instead of the Exam tab's own default (the student's
  // profile-personalized exam list) — see ExamListScreen.
  ExamList: { subjectId?: string; chapterId?: string; type?: 'MCQ_PRACTICE' | 'MODEL_TEST' | 'FULL_EXAM'; title?: string } | undefined;
  ExamAttempt: { examId: string; examTitle: string };
  ExamResult: { attemptId: string };
  LiveSession: { sessionId: string; sessionTitle: string };
};

const Stack = createNativeStackNavigator<ExamStackParamList>();

export function ExamNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerTintColor: colors.brandPrimary,
        headerTitleStyle: { color: colors.textPrimary },
        headerShadowVisible: false,
        headerStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen
        name="ExamList"
        component={ExamListScreen}
        options={({ route }) => ({ title: route.params?.title ?? 'Exam' })}
      />
      {/* Back navigation and swipe-back are disabled once an attempt is in progress
          so the student can't accidentally abandon it mid-exam. */}
      <Stack.Screen
        name="ExamAttempt"
        component={ExamAttemptScreen}
        options={({ route }) => ({ title: route.params.examTitle, headerBackVisible: false, gestureEnabled: false })}
      />
      {/* Same reasoning: results are a terminal step, not something to swipe away from. */}
      <Stack.Screen
        name="ExamResult"
        component={ExamResultScreen}
        options={{ title: 'Result', headerBackVisible: false, gestureEnabled: false }}
      />
      <Stack.Screen
        name="LiveSession"
        component={LiveSessionScreen}
        options={({ route }) => ({ title: route.params.sessionTitle, headerBackVisible: false, gestureEnabled: false })}
      />
    </Stack.Navigator>
  );
}
