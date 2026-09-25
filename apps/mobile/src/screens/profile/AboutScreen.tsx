// About Us screen: brand description + live stats (MCQ/Student/CQ/Course counts), "Our
// Team" cards, and "Join with us" — one mentor-brand card per brand (Himel/Biology, the
// Physics-focused brand), each with its full social-link set.
import { Ionicons } from '@expo/vector-icons';
import type { AboutStatsDto, MentorBrandDto, TeamMemberDto } from '@prepstation/shared-types';
import { useEffect, useState } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { api } from '../../api/client';
import { ScreenContainer } from '../../components/ScreenContainer';
import { SkeletonList } from '../../components/Skeleton';
import { colors, radius, spacing, typography } from '../../theme/tokens';

const SOCIAL_LINKS: { key: keyof MentorBrandDto; icon: keyof typeof Ionicons.glyphMap; label: string }[] = [
  { key: 'fbPageUrl', icon: 'logo-facebook', label: 'Page' },
  { key: 'fbGroupUrl', icon: 'people-outline', label: 'Group' },
  { key: 'youtubeUrl', icon: 'logo-youtube', label: 'YouTube' },
  { key: 'telegramUrl', icon: 'paper-plane-outline', label: 'Telegram' },
  { key: 'whatsappUrl', icon: 'logo-whatsapp', label: 'WhatsApp' },
];

export function AboutScreen() {
  const [stats, setStats] = useState<AboutStatsDto | null>(null);
  const [team, setTeam] = useState<TeamMemberDto[] | null>(null);
  const [brands, setBrands] = useState<MentorBrandDto[] | null>(null);

  useEffect(() => {
    api.getAboutStats().then(setStats);
    api.getTeam().then(setTeam);
    api.getMentorBrands().then(setBrands);
  }, []);

  if (!stats || !team || !brands) {
    return (
      <ScreenContainer>
        <SkeletonList count={4} />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <Text style={styles.title}>About Us</Text>
        <Text style={styles.description}>{stats.description ?? 'PrepStation — your SSC, HSC, and Admission prep, all in one place.'}</Text>

        <View style={styles.statsGrid}>
          <StatTile label="MCQ" value={`${stats.mcqCount}+`} />
          <StatTile label="Students" value={`${stats.studentCount}+`} />
          {stats.cqCount != null && <StatTile label="CQ" value={`${stats.cqCount}+`} />}
          <StatTile label="Courses" value={`${stats.courseCount}+`} />
        </View>

        <Text style={styles.sectionTitle}>Our Team</Text>
        <View style={styles.teamRow}>
          {team.map((member) => (
            <View key={member.id} style={styles.teamCard}>
              <View style={styles.teamAvatar}>
                <Text style={styles.teamInitial}>{member.name[0]}</Text>
              </View>
              <Text style={styles.teamName} numberOfLines={1}>
                {member.name}
              </Text>
              <Text style={styles.teamRole} numberOfLines={2}>
                {member.roleTag}
              </Text>
            </View>
          ))}
        </View>

        <Text style={styles.sectionTitle}>Join with us</Text>
        <View style={styles.list}>
          {brands.map((brand) => (
            <View key={brand.id} style={styles.brandCard}>
              <Text style={styles.brandName}>
                {brand.name}
                {brand.subjectTag ? ` · ${brand.subjectTag}` : ''}
              </Text>
              <View style={styles.socialRow}>
                {SOCIAL_LINKS.map(({ key, icon, label }) => {
                  const url = brand[key] as string | null;
                  if (!url) return null;
                  return (
                    <Pressable key={key} style={styles.socialIconWrap} onPress={() => Linking.openURL(url)} accessibilityLabel={label}>
                      <Ionicons name={icon} size={20} color={colors.brandPrimary} />
                    </Pressable>
                  );
                })}
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

function StatTile({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.statTile}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingVertical: spacing.md, paddingBottom: spacing.xxxl, gap: spacing.xs },
  title: { ...typography.h1, color: colors.textPrimary },
  description: { ...typography.body, color: colors.textSecondary, marginTop: spacing.xs },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginTop: spacing.lg },
  statTile: {
    flexGrow: 1,
    minWidth: '22%',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
    paddingVertical: spacing.md,
    alignItems: 'center',
  },
  statValue: { ...typography.h2, color: colors.brandPrimary },
  statLabel: { ...typography.caption, color: colors.textSecondary, marginTop: 2 },
  sectionTitle: { ...typography.h2, color: colors.textPrimary, marginTop: spacing.xl, marginBottom: spacing.sm },
  teamRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  teamCard: {
    width: '31%',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
    padding: spacing.sm,
    alignItems: 'center',
    gap: 4,
  },
  teamAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.brandPrimaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  teamInitial: { ...typography.bodyStrong, color: colors.brandPrimary },
  teamName: { ...typography.captionStrong, color: colors.textPrimary, textAlign: 'center' },
  teamRole: { ...typography.caption, color: colors.textSecondary, textAlign: 'center' },
  list: { gap: spacing.sm },
  brandCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
    padding: spacing.md,
    gap: spacing.sm,
  },
  brandName: { ...typography.bodyStrong, color: colors.textPrimary },
  socialRow: { flexDirection: 'row', gap: spacing.sm },
  socialIconWrap: {
    width: 36,
    height: 36,
    borderRadius: radius.sm,
    backgroundColor: colors.brandPrimaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
