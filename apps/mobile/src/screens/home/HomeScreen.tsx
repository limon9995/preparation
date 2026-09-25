// The app's main landing screen after onboarding/login. Composes the
// home/components/* building blocks into a single scrollable feed, in a
// deliberate order (top to bottom): promo banner -> curated quick-action
// tools -> browse-by-category -> free external resources -> class/subject
// selection funnel -> recommendations -> performance snippet. That ordering
// intentionally goes from "grab attention / easy wins" at the top to
// "personalize your track" in the middle to "reflect on progress" at the
// bottom — see the per-section comments below for the reasoning.
import { useCallback, useEffect, useState } from 'react';
import { Alert, Linking, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { BannerDto, CategoryDto, CourseListItemDto, FreeResourceDto, HomeSummaryResponse } from '@prepstation/shared-types';
import { api } from '../../api/client';
import { EmptyState } from '../../components/EmptyState';
import { FadeIn } from '../../components/FadeIn';
import { MascotArt } from '../../components/MascotArt';
import { Pulse } from '../../components/Pulse';
import { ScreenContainer } from '../../components/ScreenContainer';
import { useAuthStore } from '../../store/authStore';
import { colors, spacing, typography } from '../../theme/tokens';
import { BannerCarousel } from './components/BannerCarousel';
import { CategoryBrowse } from './components/CategoryBrowse';
import { ClassTierSelector } from './components/ClassTierSelector';
import { CourseCard } from './components/CourseCard';
import { FreeResourcesList } from './components/FreeResourcesList';
import { PerformanceSnippet } from './components/PerformanceSnippet';
import { QuickResourcesGrid } from './components/QuickResourcesGrid';
import { QuickToolsRow } from './components/QuickToolsRow';
import { SectionHeader } from './components/SectionHeader';
import { SubjectAction, SubjectHub } from './components/SubjectHub';

// Aggregated payload the home screen needs, fetched together on load/refresh.
interface HomeData {
  banners: BannerDto[];
  categories: CategoryDto[];
  freeResources: FreeResourceDto[];
  summary: HomeSummaryResponse;
  featuredCourses: CourseListItemDto[];
  courses: CourseListItemDto[];
}

// Main Home tab screen. Fetches all the data the home sections need in
// parallel, then renders each section (see the ordered comments in the JSX
// below for why they're arranged the way they are).
export function HomeScreen({ navigation }: any) {
  const me = useAuthStore((s) => s.me);
  const completeOnboarding = useAuthStore((s) => s.completeOnboarding);
  const refreshMe = useAuthStore((s) => s.refreshMe);
  const [data, setData] = useState<HomeData | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  // Fetches banners, categories, free resources, courses, and the
  // performance/subject summary in parallel (independent endpoints) and
  // stores them together so the screen renders once all are ready rather
  // than piecemeal. Categories/courses are scoped to the student's own
  // classTier/group (chosen once at registration) so an HSC student only ever
  // sees HSC-relevant browsing and course content, never every tier at once —
  // free resources, banners, and the subject-progress summary stay
  // unscoped/global since they aren't tier-specific data.
  const load = useCallback(async () => {
    const classTier = me?.profile?.classTier;
    const group = me?.profile?.group;
    const [banners, categories, freeResources, summary, featuredCourses, courses] = await Promise.all([
      api.getBanners(),
      api.getCategories(classTier, group),
      api.getFreeResources(),
      api.getHomeSummary(),
      api.getFeaturedCourses(classTier, group),
      api.getCourses(classTier, group),
    ]);
    setData({ banners, categories, freeResources, summary, featuredCourses, courses });
  }, [me?.profile?.classTier, me?.profile?.group]);

  useEffect(() => {
    load();
  }, [load]);

  // Pull-to-refresh: reloads home data and the user's profile (me) together
  // so profile-derived UI (tier, streak, etc.) and content stay in sync.
  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([load(), refreshMe()]);
    setRefreshing(false);
  };

  const goTo = (tab: string) => navigation.navigate(tab);

  // Routes a tap on a "Browse by category" card/chip into the Library tab's drill-down
  // stack: a node with children pushes CategoryPicker for its children, a leaf (e.g. "SSC
  // > Science") jumps straight to that leaf's subject list.
  const onSelectCategory = (category: CategoryDto) => {
    if (category.children && category.children.length > 0) {
      navigation.navigate('Library', { screen: 'CategoryPicker', params: { categories: category.children, title: category.name } });
    } else {
      navigation.navigate('Library', { screen: 'SubjectList', params: { categoryId: category.id, title: category.name } });
    }
  };

  // Depth-first search through the (already tier-scoped) category tree for the node whose
  // stable `code` matches a CATEGORY-type banner's linkTarget — banners reference the code
  // rather than the cuid so admins can set it up without knowing the id (see Category.code
  // in schema.prisma).
  const findCategoryByCode = (categories: CategoryDto[], code: string): CategoryDto | null => {
    for (const category of categories) {
      if (category.code === code) return category;
      const found = category.children ? findCategoryByCode(category.children, code) : null;
      if (found) return found;
    }
    return null;
  };

  // Routes a banner tap based on the admin-configured linkType/linkTarget (see
  // BannerCarousel): SUBJECT jumps straight into that subject's chapter list, CATEGORY
  // reuses the same browse-tree routing as tapping a category card, EXTERNAL_URL opens
  // outside the app, and NONE (or a missing target) is a no-op.
  const onBannerPress = (banner: BannerDto) => {
    if (!banner.linkTarget) return;
    if (banner.linkType === 'SUBJECT') {
      navigation.navigate('Library', {
        screen: 'ChapterList',
        params: { subjectId: banner.linkTarget, subjectName: banner.title ?? 'Subject' },
      });
    } else if (banner.linkType === 'CATEGORY') {
      const category = data && findCategoryByCode(data.categories, banner.linkTarget);
      if (category) onSelectCategory(category);
    } else if (banner.linkType === 'EXTERNAL_URL') {
      Linking.openURL(banner.linkTarget).catch(() => Alert.alert('Could not open link', banner.linkTarget ?? ''));
    }
  };

  // Routes a tap on a subject's action chip (from SubjectHub) to the right
  // tab. Several distinct actions (Live MCQ/Model Test/Practice/Registration)
  // all currently funnel into the Exam tab since that flow isn't split out
  // per-action yet; anything else just shows a placeholder alert.
  const onSubjectAction = (subject: { subjectName: string }, action: SubjectAction) => {
    if (action === 'Routine') return goTo('Routine');
    if (action === 'Live MCQ' || action === 'Model Test' || action === 'Practice' || action === 'Registration') {
      return goTo('Exam');
    }
    Alert.alert(subject.subjectName, 'More details coming soon.');
  };

  // Flips Bangla/English medium via the same completeOnboarding save used
  // for tier changes. No data reload here (medium doesn't change which
  // categories/subjects exist, just display language elsewhere in the app).
  const onToggleMedium = async () => {
    if (!me?.profile) return;
    await completeOnboarding({
      classTier: me.profile.classTier,
      group: me.profile.group ?? undefined,
      classYear: me.profile.classYear,
      medium: me.profile.medium === 'BANGLA' ? 'ENGLISH' : 'BANGLA',
    });
  };

  if (!data || !me?.profile) {
    return (
      <ScreenContainer>
        <EmptyState title="Loading your prep space…" />
      </ScreenContainer>
    );
  }

  const initials = me.name
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  // Time-of-day mascot greeting: a "good morning" nudge before noon, a
  // "day's study is done, go rest" moment in the evening, and nothing extra
  // mid-day so the mascot doesn't crowd the screen every single visit.
  const hour = new Date().getHours();
  const greetingScene = hour < 12 ? 'goodMorning' : hour >= 19 ? 'dayDone' : null;

  // Previews streak state on the avatar ring without a dedicated league-tier fetch (that
  // full picture lives on JourneyScreen) — a hot coral ring at a longer streak, a warmer
  // amber ring once one's going, and a neutral brand ring before any streak exists.
  const streakDays = data.summary.performance.streakDays;
  const avatarRingColor = streakDays >= 7 ? colors.coral : streakDays >= 3 ? colors.accent : colors.brandPrimaryLight;

  // Each top-level Home section fades/slides in with an increasing delay (capped so the
  // bottom of a long scroll doesn't take forever to appear) so the screen cascades in on
  // load section-by-section instead of popping in all at once.
  let stagger = 0;
  const nextDelay = () => Math.min(stagger++ * 60, 480);

  return (
    <ScreenContainer padded={false}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.brandPrimary} />}
      >
        {/* Profile strip */}
        <FadeIn style={styles.profileStrip} distance={16} delay={nextDelay()}>
          {streakDays >= 3 ? (
            <Pulse>
              <View style={[styles.avatarRing, { borderColor: avatarRingColor }]}>
                <View style={styles.avatar}>
                  <Text style={styles.avatarLabel}>{initials}</Text>
                </View>
              </View>
            </Pulse>
          ) : (
            <View style={[styles.avatarRing, { borderColor: avatarRingColor }]}>
              <View style={styles.avatar}>
                <Text style={styles.avatarLabel}>{initials}</Text>
              </View>
            </View>
          )}
          <View style={{ flex: 1 }}>
            <Text style={styles.greeting}>Hi, {me.name.split(' ')[0]}</Text>
            <Text style={styles.trackBadge}>
              {me.profile.classTier.replace('_', ' ')} {me.profile.group ? `· ${me.profile.group}` : ''}
            </Text>
          </View>
        </FadeIn>

        {/* 0. Time-of-day mascot greeting — a small daily-engagement touch, shown
            only in the morning/evening windows rather than on every load. */}
        {greetingScene && (
          <FadeIn style={styles.section} distance={16} delay={nextDelay()}>
            <MascotArt scene={greetingScene} width={180} />
          </FadeIn>
        )}

        {/* 1. Banner: promo/announcement carousel. Placed first because it's
            the highest-attention slot on the screen — used for timely,
            editorially-curated content (announcements, promos). */}
        <FadeIn style={styles.section} distance={16} delay={nextDelay()}>
          <BannerCarousel banners={data.banners} onPress={onBannerPress} />
        </FadeIn>

        {/* 2. Quick Tools: a fixed row of the app's core actions (Model Test,
            Question Bank, Practice, Live MCQ, Routine). Comes right after the
            banner so returning users can jump straight to what they came for
            without scrolling, before any browsing/discovery sections. */}
        <FadeIn style={styles.section} distance={16} delay={nextDelay()}>
          <QuickToolsRow
            tools={[
              { key: 'model-test', label: 'Model Test', icon: 'document-text-outline', onPress: () => goTo('Exam') },
              { key: 'qbank', label: 'Question Bank', icon: 'library-outline', onPress: () => goTo('Library') },
              { key: 'practice', label: 'Practice', icon: 'create-outline', onPress: () => goTo('Exam') },
              { key: 'live', label: 'Live MCQ', icon: 'radio-outline', onPress: () => goTo('Exam') },
              {
                key: 'admission',
                label: 'Admission',
                icon: 'school-outline',
                onPress: () => navigation.navigate('Library', { screen: 'SubjectList', params: { initialTab: 'institution' } }),
              },
              { key: 'routine', label: 'Routine', icon: 'calendar-outline', onPress: () => goTo('Routine') },
            ]}
          />
        </FadeIn>

        {/* 3. Category / Model Test browse: lets users explore by exam
            category rather than a specific quick-tool shortcut. Sits after
            Quick Tools since it's a secondary, more exploratory path. */}
        <FadeIn style={styles.section} distance={16} delay={nextDelay()}>
          <SectionHeader title="Browse by category" />
          <CategoryBrowse categories={data.categories} onSelect={onSelectCategory} />
        </FadeIn>

        {/* 3b. Quick Resources: fixed shortcuts into the drill-down flow (Subject-wise
            Notes, দাগানো বই), the Notice feed, and the Routine tab's routine/advice
            content — the "কুইক রিসোর্স" grid from the spec. Sits right after category
            browse since these are the app's other core content shortcuts. */}
        <FadeIn style={styles.section} distance={16} delay={nextDelay()}>
          <SectionHeader title="Quick resources" />
          <QuickResourcesGrid
            tiles={[
              {
                key: 'notes',
                label: 'Subject-wise Notes',
                icon: 'document-text-outline',
                onPress: () => navigation.navigate('Library', { screen: 'CategoryPicker', params: { categories: data.categories, title: 'Subject-wise Notes' } }),
              },
              { key: 'notice', label: 'Notice', icon: 'megaphone-outline', onPress: () => navigation.navigate('Library', { screen: 'NoticeList' }) },
              {
                key: 'marked-book',
                label: 'দাগানো বই',
                icon: 'bookmark-outline',
                onPress: () => navigation.navigate('Library', { screen: 'CategoryPicker', params: { categories: data.categories, title: 'দাগানো বই' } }),
              },
              {
                key: 'model-test',
                label: 'Model Test',
                icon: 'document-text-outline',
                onPress: () => navigation.navigate('Library', { screen: 'CategoryPicker', params: { categories: data.categories, title: 'Model Test' } }),
              },
              { key: 'routine', label: 'Routine', icon: 'calendar-outline', onPress: () => goTo('Routine') },
              { key: 'advice', label: 'চর্চা ও পরামর্শ', icon: 'bulb-outline', onPress: () => goTo('Routine') },
            ]}
          />
        </FadeIn>

        {/* 4. Free Resources: curated external links (opens outside the
            app). Placed after in-app browsing so it doesn't compete with
            core app actions, but still high enough to be easily found.
            Conditionally rendered — hidden entirely when there are none. */}
        {data.freeResources.length > 0 && (
          <FadeIn style={styles.section} distance={16} delay={nextDelay()}>
            <SectionHeader title="Free resources" subtitle="Curated links, opens outside the app" />
            <FreeResourcesList resources={data.freeResources} />
          </FadeIn>
        )}

        {/* 5. Class-tier selector: the start of the class/subject funnel —
            shows the tier/group already chosen at onboarding (not a switcher —
            changing track is a Profile setting, not a casual Home tap) plus a
            medium toggle. Comes after the generic browse/resources sections
            since it's about narrowing to "my" content specifically. */}
        <FadeIn style={styles.section} distance={16} delay={nextDelay()}>
          <SectionHeader title="Your class" />
          <ClassTierSelector
            activeTier={me.profile.classTier}
            group={me.profile.group}
            medium={me.profile.medium}
            onToggleMedium={onToggleMedium}
          />
        </FadeIn>

        {/* 6. Subject Selection hub: the second half of the class/subject
            funnel — per-subject progress and actions for the tier chosen
            just above. Falls back to an EmptyState when the tier has no
            subjects loaded yet. */}
        <FadeIn style={styles.section} distance={16} delay={nextDelay()}>
          <SectionHeader title="Your subjects" subtitle="Tap a subject to see what you can do" />
          {data.summary.subjectProgress.length > 0 ? (
            <SubjectHub subjects={data.summary.subjectProgress} onAction={onSubjectAction} />
          ) : (
            <View style={styles.mascotEmpty}>
              <MascotArt scene="chooseSubject" width={160} />
              <EmptyState title="No subjects yet" subtitle="Subjects for your class will show up here." />
            </View>
          )}
        </FadeIn>

        {/* 7. Practice suggestion: personalized nudge based on recent activity. Shows an
            EmptyState until the backend has enough signal to recommend something. (Not to
            be confused with the "Recommended for you" courses slider below — this one is
            about which subject to practice next, that one is about premium courses.) */}
        <FadeIn style={styles.section} distance={16} delay={nextDelay()}>
          <SectionHeader title="Keep practicing" />
          {data.summary.recommendedPractice ? (
            <Text>{data.summary.recommendedPractice.title}</Text>
          ) : (
            <View style={styles.mascotEmpty}>
              <MascotArt scene="startStudy" width={160} />
              <EmptyState
                title="Recommendations are warming up"
                subtitle="Practice a little and PrepStation will start suggesting what to study next."
              />
            </View>
          )}
        </FadeIn>

        {/* 7b. Recommended for you: premium courses as a slider — tapping a card opens
            Course Details. Conditionally rendered since it's only useful once courses
            exist. */}
        {data.featuredCourses.length > 0 && (
          <FadeIn style={styles.section} distance={16} delay={nextDelay()}>
            <SectionHeader title="Recommended for you" />
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.courseRow}>
              {data.featuredCourses.map((course) => (
                <CourseCard
                  key={course.id}
                  course={course}
                  onPress={() => navigation.navigate('Library', { screen: 'CourseDetail', params: { courseId: course.id, title: course.title } })}
                />
              ))}
            </ScrollView>
          </FadeIn>
        )}

        {/* 7c. Available courses: the plain list below the slider. */}
        {data.courses.length > 0 && (
          <FadeIn style={styles.section} distance={16} delay={nextDelay()}>
            <SectionHeader title="Available courses" />
            <View style={styles.courseList}>
              {data.courses.map((course) => (
                <CourseCard
                  key={course.id}
                  course={course}
                  wide
                  onPress={() => navigation.navigate('Library', { screen: 'CourseDetail', params: { courseId: course.id, title: course.title } })}
                />
              ))}
            </View>
          </FadeIn>
        )}

        {/* 8. Performance snippet: rank + streak. Placed last — a reflective
            "look how you're doing" summary rather than an action, so it
            closes out the scroll instead of competing with the actionable
            sections above. */}
        <FadeIn style={[styles.section, styles.lastSection]} distance={16} delay={nextDelay()}>
          <PerformanceSnippet rank={data.summary.performance.rank} streakDays={data.summary.performance.streakDays} />
        </FadeIn>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingHorizontal: spacing.lg, paddingBottom: spacing.xxxl },
  courseRow: { gap: spacing.md },
  courseList: { gap: spacing.sm },
  profileStrip: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.md },
  avatarRing: {
    width: 56,
    height: 56,
    borderRadius: 28,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatar: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: colors.brandPrimary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarLabel: { ...typography.bodyStrong, color: colors.textOnBrand },
  greeting: { ...typography.h2, color: colors.textPrimary },
  trackBadge: { ...typography.caption, color: colors.textSecondary, textTransform: 'capitalize' },
  section: { marginTop: spacing.lg },
  lastSection: { marginBottom: spacing.xl },
  mascotEmpty: { alignItems: 'center' },
});
