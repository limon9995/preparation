import type { ExamListItemDto, InstitutionDto, SubjectDto } from '@prepstation/shared-types';
import { useEffect, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { api } from '../../api/client';
import { Button } from '../../components/Button';
import { EmptyState } from '../../components/EmptyState';
import { InstitutionCard } from '../../components/InstitutionCard';
import { ModelTestCard } from '../../components/ModelTestCard';
import { ScreenContainer } from '../../components/ScreenContainer';
import { SkeletonList } from '../../components/Skeleton';
import { SubjectCard } from '../../components/SubjectCard';
import { useAuthStore } from '../../store/authStore';
import { colors, radius, spacing, typography } from '../../theme/tokens';
import { getSubjectVisual } from '../../theme/subjectVisuals';
import { getInstitutionGradient } from '../../theme/institutionVisuals';
import type { LibraryStackParamList } from '../../navigation/LibraryNavigator';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

// Root screen of the Library tab. Two modes:
// - Arriving with a `categoryId` (drill-down from Home's "Browse by category") shows a
//   plain, scoped subject grid — the student already picked their branch, no need for the
//   hub tabs below.
// - The Library tab's own default landing (no categoryId) is the question-bank hub: a
//   3-way tab switcher — মডেল টেস্ট (Model Test) / প্রতিষ্ঠান ভিত্তিক (Institution-based) /
//   বিষয় ভিত্তিক (Subject-based) — mirroring the reference app's question-bank home.

type Props = NativeStackScreenProps<LibraryStackParamList, 'SubjectList'>;
type HubTab = 'model-test' | 'institution' | 'subject';

const HUB_TABS: { key: HubTab; label: string }[] = [
  { key: 'model-test', label: 'মডেল টেস্ট' },
  { key: 'institution', label: 'প্রতিষ্ঠান ভিত্তিক' },
  { key: 'subject', label: 'বিষয় ভিত্তিক' },
];

export function SubjectListScreen({ navigation, route }: Props) {
  const categoryId = route.params?.categoryId;

  if (categoryId) {
    return <ScopedSubjectGrid navigation={navigation} categoryId={categoryId} title={route.params?.title} />;
  }
  return <QuestionBankHub navigation={navigation} initialTab={route.params?.initialTab} />;
}

// The plain, category-scoped subject grid (unchanged behavior from before the hub existed).
function ScopedSubjectGrid({ navigation, categoryId }: { navigation: Props['navigation']; categoryId: string; title?: string }) {
  const [subjects, setSubjects] = useState<SubjectDto[] | null>(null);

  useEffect(() => {
    api.getSubjectsByCategory(categoryId).then(setSubjects);
  }, [categoryId]);

  if (!subjects) {
    return (
      <ScreenContainer>
        <SkeletonList count={6} />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <FlatList
        data={subjects}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={styles.column}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <SubjectCard
            name={item.name}
            chapterCount={item._count.chapters}
            visual={getSubjectVisual(item.name)}
            onPress={() => navigation.navigate('ChapterList', { subjectId: item.id, subjectName: item.name })}
          />
        )}
        ListEmptyComponent={<EmptyState title="No subjects yet" subtitle="Set up your class in Profile first." />}
      />
    </ScreenContainer>
  );
}

// The Library tab's default landing: a 3-way tab switcher over Model Test / Institution /
// Subject browsing, each tab lazily fetching its own data the first time it's selected.
function QuestionBankHub({ navigation, initialTab }: { navigation: Props['navigation']; initialTab?: HubTab }) {
  const [activeTab, setActiveTab] = useState<HubTab>(initialTab ?? 'subject');

  return (
    <ScreenContainer>
      <View style={styles.tabRow}>
        {HUB_TABS.map((tab) => (
          <Pressable
            key={tab.key}
            onPress={() => setActiveTab(tab.key)}
            style={[styles.tabPill, activeTab === tab.key && styles.tabPillActive]}
          >
            <Text style={[styles.tabLabel, activeTab === tab.key && styles.tabLabelActive]} numberOfLines={1}>
              {tab.label}
            </Text>
          </Pressable>
        ))}
      </View>

      {activeTab === 'model-test' && <ModelTestTab navigation={navigation} />}
      {activeTab === 'institution' && <InstitutionTab navigation={navigation} />}
      {activeTab === 'subject' && <SubjectTab navigation={navigation} />}
    </ScreenContainer>
  );
}

function ModelTestTab({ navigation }: { navigation: Props['navigation'] }) {
  const profile = useAuthStore((s) => s.me?.profile);
  const [exams, setExams] = useState<ExamListItemDto[] | null>(null);

  useEffect(() => {
    if (!profile) return;
    api.getModelTests(profile.classTier, profile.group ?? undefined).then(setExams);
  }, [profile]);

  if (!exams) return <SkeletonList count={6} />;

  return (
    <FlatList
      data={exams}
      keyExtractor={(item) => item.id}
      numColumns={2}
      columnWrapperStyle={styles.column}
      contentContainerStyle={styles.list}
      renderItem={({ item }) => (
        <ModelTestCard
          title={item.title}
          durationMinutes={item.durationMinutes}
          questionCount={item.questionCount}
          gradient={getInstitutionGradient(item.title)}
          onPress={() => (navigation as any).navigate('Exam', { screen: 'ExamAttempt', params: { examId: item.id, examTitle: item.title } })}
        />
      )}
      ListEmptyComponent={<EmptyState title="No model tests yet" subtitle="Model tests for your class will show up here." />}
    />
  );
}

function InstitutionTab({ navigation }: { navigation: Props['navigation'] }) {
  const [institutions, setInstitutions] = useState<InstitutionDto[] | null>(null);

  useEffect(() => {
    api.getInstitutions().then(setInstitutions);
  }, []);

  if (!institutions) return <SkeletonList count={6} />;

  return (
    <FlatList
      data={institutions}
      keyExtractor={(item) => item.id}
      numColumns={2}
      columnWrapperStyle={styles.column}
      contentContainerStyle={styles.list}
      renderItem={({ item }) => (
        <InstitutionCard
          name={item.name}
          logoUrl={item.logoUrl}
          count={item._count.units}
          countLabel="units"
          gradient={getInstitutionGradient(item.name)}
          onPress={() =>
            navigation.navigate('InstitutionUnitList', {
              institutionId: item.id,
              institutionName: item.name,
              institutionLogoUrl: item.logoUrl,
            })
          }
        />
      )}
      ListEmptyComponent={<EmptyState title="No institutions yet" subtitle="Admission archives are being added." />}
    />
  );
}

function SubjectTab({ navigation }: { navigation: Props['navigation'] }) {
  const profile = useAuthStore((s) => s.me?.profile);
  const [subjects, setSubjects] = useState<SubjectDto[] | null>(null);

  useEffect(() => {
    if (!profile) return;
    api.getSubjects(profile.classTier, profile.group ?? undefined).then(setSubjects);
  }, [profile]);

  if (!subjects) return <SkeletonList count={6} />;

  return (
    <FlatList
      data={subjects}
      keyExtractor={(item) => item.id}
      numColumns={2}
      columnWrapperStyle={styles.column}
      contentContainerStyle={styles.list}
      ListHeaderComponent={
        <View style={styles.modesRow}>
          <Button label="Topic-wise" variant="secondary" onPress={() => navigation.navigate('TopicBrowse')} style={styles.modeButton} />
          <Button label="Practice" variant="secondary" onPress={() => navigation.navigate('PracticeBuilder')} style={styles.modeButton} />
        </View>
      }
      renderItem={({ item }) => (
        <SubjectCard
          name={item.name}
          chapterCount={item._count.chapters}
          visual={getSubjectVisual(item.name)}
          onPress={() => navigation.navigate('ChapterList', { subjectId: item.id, subjectName: item.name })}
        />
      )}
      ListEmptyComponent={<EmptyState title="No subjects yet" subtitle="Set up your class in Profile first." />}
    />
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.md, paddingBottom: spacing.xl },
  column: { gap: spacing.md },
  modesRow: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.md },
  modeButton: { flex: 1 },
  tabRow: {
    flexDirection: 'row',
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.pill,
    padding: 4,
    marginTop: spacing.md,
    marginBottom: spacing.md,
  },
  tabPill: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
  },
  tabPillActive: { backgroundColor: colors.brandPrimary },
  tabLabel: { ...typography.captionStrong, color: colors.textSecondary },
  tabLabelActive: { color: colors.textOnBrand },
});
