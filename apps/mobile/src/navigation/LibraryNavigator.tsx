// Nested stack for the "Library" tab (see MainTabs.tsx): drill-down browsing from
// subjects -> chapters -> chapter detail -> question bank / video player.
import { Ionicons } from '@expo/vector-icons';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import type { CategoryDto } from '@prepstation/shared-types';
import { Pressable } from 'react-native';
import { colors } from '../theme/tokens';
import { CategoryPickerScreen } from '../screens/library/CategoryPickerScreen';
import { ChapterDetailScreen } from '../screens/library/ChapterDetailScreen';
import { ChapterListScreen } from '../screens/library/ChapterListScreen';
import { DownloadsScreen } from '../screens/library/DownloadsScreen';
import { NoticeListScreen } from '../screens/home/NoticeListScreen';
import { CourseDetailScreen } from '../screens/courses/CourseDetailScreen';
import { CoursesListScreen } from '../screens/courses/CoursesListScreen';
import { CqBrowseScreen } from '../screens/library/CqBrowseScreen';
import { QuestionBankScreen } from '../screens/library/QuestionBankScreen';
import { SubjectListScreen } from '../screens/library/SubjectListScreen';
import { VideoPlayerScreen } from '../screens/library/VideoPlayerScreen';
import { InstitutionUnitListScreen } from '../screens/library/InstitutionUnitListScreen';
import { AdmissionPaperListScreen } from '../screens/library/AdmissionPaperListScreen';
import { WrittenBrowseScreen } from '../screens/library/WrittenBrowseScreen';
import { TopicBrowseScreen } from '../screens/library/TopicBrowseScreen';
import { PracticeBuilderScreen } from '../screens/library/PracticeBuilderScreen';
import { CustomPracticeScreen } from '../screens/library/CustomPracticeScreen';

export type LibraryStackParamList = {
  // categoryId/title are set when arriving from the browse-tree drill-down (a specific
  // leaf, e.g. "SSC > Science") instead of the Library tab's own default (the student's
  // profile-personalized subject list) — see SubjectListScreen.
  // initialTab picks which of the hub's 3 tabs (model-test/institution/subject) is
  // selected on arrival — set by entry points that target a specific tab (e.g. Home's
  // "Admission" quick tool jumps straight to the institution tab).
  SubjectList: { categoryId?: string; title?: string; initialTab?: 'model-test' | 'institution' | 'subject' } | undefined;
  // One level of the category browse tree (e.g. Admission's Medical/Engineering/
  // University/Nursing cards). Pushes itself again for a node with children, or
  // SubjectList for a leaf — see CategoryPickerScreen.
  CategoryPicker: { categories: CategoryDto[]; title: string };
  NoticeList: undefined;
  CoursesList: undefined;
  CourseDetail: { courseId: string; title: string };
  ChapterList: { subjectId: string; subjectName: string };
  // subjectId/subjectName are threaded through from ChapterList so the chapter leaf's "3
  // modes" screen can offer Exam Mode (a subject-wide Model Test), not just Practice Mode
  // (chapter-scoped) and Question Bank (also chapter-scoped).
  ChapterDetail: { chapterId: string; chapterName: string; subjectId: string; subjectName: string };
  QuestionBank: { chapterId: string; chapterName: string };
  // Chapter-scoped for Practice Mode's CQ option, subject-scoped (spans every chapter) for
  // Exam Mode's — exactly one of chapterId/subjectId is set, mirroring the MCQ Exam tab's
  // Practice-vs-Model-Test scoping (see ExamStackParamList).
  CqBrowse: { chapterId?: string; subjectId?: string; title: string };
  VideoPlayer: { title: string; videoUrl: string };
  // "প্রতিষ্ঠান ভিত্তিক" admission archive: Institution -> InstitutionUnit -> year-wise Exam
  // papers (ADMISSION_MCQ jumps into the Exam tab's scored attempt flow; ADMISSION_WRITTEN
  // stays here in WrittenBrowse, the untimed self-check counterpart to CqBrowse).
  InstitutionList: undefined;
  InstitutionUnitList: { institutionId: string; institutionName: string; institutionLogoUrl?: string | null };
  AdmissionPaperList: { institutionUnitId: string; unitName: string };
  WrittenBrowse: { examId: string; title: string };
  // Phase 2/3 of the Chorcha-style question bank: browse by subject/topic, or build a
  // custom multi-subject practice session.
  TopicBrowse: undefined;
  PracticeBuilder: undefined;
  CustomPractice: { subjectIds: string[] };
  // Content saved locally for offline reading (see offlineStore.ts) — reachable from a
  // header button on the Library tab's landing screen.
  Downloads: undefined;
};

const Stack = createNativeStackNavigator<LibraryStackParamList>();

export function LibraryNavigator() {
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
        name="SubjectList"
        component={SubjectListScreen}
        options={({ route, navigation }) => ({
          title: route.params?.title ?? 'Library',
          headerRight: () => (
            <Pressable onPress={() => navigation.navigate('Downloads')} hitSlop={8}>
              <Ionicons name="cloud-download-outline" size={22} color={colors.brandPrimary} />
            </Pressable>
          ),
        })}
      />
      <Stack.Screen name="Downloads" component={DownloadsScreen} options={{ title: 'Saved Offline' }} />
      <Stack.Screen
        name="CategoryPicker"
        component={CategoryPickerScreen}
        options={({ route }) => ({ title: route.params.title })}
      />
      <Stack.Screen name="NoticeList" component={NoticeListScreen} options={{ title: 'Notices' }} />
      <Stack.Screen name="CoursesList" component={CoursesListScreen} options={{ title: 'Courses' }} />
      <Stack.Screen
        name="CourseDetail"
        component={CourseDetailScreen}
        options={({ route }) => ({ title: route.params.title })}
      />
      <Stack.Screen
        name="ChapterList"
        component={ChapterListScreen}
        options={({ route }) => ({ title: route.params.subjectName })}
      />
      <Stack.Screen
        name="ChapterDetail"
        component={ChapterDetailScreen}
        options={({ route }) => ({ title: route.params.chapterName })}
      />
      <Stack.Screen
        name="QuestionBank"
        component={QuestionBankScreen}
        options={({ route }) => ({ title: `Practice — ${route.params.chapterName}` })}
      />
      <Stack.Screen
        name="CqBrowse"
        component={CqBrowseScreen}
        options={({ route }) => ({ title: route.params.title })}
      />
      <Stack.Screen
        name="InstitutionUnitList"
        component={InstitutionUnitListScreen}
        options={({ route }) => ({ title: route.params.institutionName })}
      />
      <Stack.Screen
        name="AdmissionPaperList"
        component={AdmissionPaperListScreen}
        options={({ route }) => ({ title: route.params.unitName })}
      />
      <Stack.Screen
        name="WrittenBrowse"
        component={WrittenBrowseScreen}
        options={({ route }) => ({ title: route.params.title })}
      />
      <Stack.Screen name="TopicBrowse" component={TopicBrowseScreen} options={{ title: 'Topic-wise' }} />
      <Stack.Screen name="PracticeBuilder" component={PracticeBuilderScreen} options={{ title: 'Practice' }} />
      <Stack.Screen name="CustomPractice" component={CustomPracticeScreen} options={{ title: 'Practice', headerBackVisible: false, gestureEnabled: false }} />
      {/* Video player gets a dark header (black bg, white text) instead of the stack's
          usual light theme, to match the video's black letterboxing. */}
      <Stack.Screen
        name="VideoPlayer"
        component={VideoPlayerScreen}
        options={({ route }) => ({ title: route.params.title, headerStyle: { backgroundColor: '#000' }, headerTintColor: '#fff', headerTitleStyle: { color: '#fff' } })}
      />
    </Stack.Navigator>
  );
}
