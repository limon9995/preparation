import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { StyleSheet, Text, View } from 'react-native';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { PandaMascot } from '../../components/PandaMascot';
import { ScreenContainer } from '../../components/ScreenContainer';
import { Tag } from '../../components/Tag';
import type { ProfileStackParamList } from '../../navigation/ProfileNavigator';
import { useAuthStore } from '../../store/authStore';
import { colors, radius, spacing, typography } from '../../theme/tokens';

// Root screen of the Profile tab: shows the signed-in student's identity
// and class/group/medium details, a link into the Performance & Ranking
// screen, and the log-out action.

type Props = NativeStackScreenProps<ProfileStackParamList, 'ProfileHome'>;

// One tappable nav row — built on the interactive `Card` (3D-press edge + sink), with a
// solid-color icon chip in the row's own accent rather than a uniform gray circle.
function NavRow({
  icon,
  accent,
  label,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  accent: string;
  label: string;
  onPress: () => void;
}) {
  return (
    <Card onPress={onPress} accentColor={accent} style={styles.navRow}>
      <View style={styles.navRowContent}>
        <View style={[styles.navIconChip, { backgroundColor: accent }]}>
          <Ionicons name={icon} size={20} color={colors.textOnBrand} />
        </View>
        <Text style={styles.performanceLabel}>{label}</Text>
        <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
      </View>
    </Card>
  );
}

export function ProfileScreen({ navigation }: Props) {
  const me = useAuthStore((s) => s.me);
  const logout = useAuthStore((s) => s.logout);

  // Nothing to show before auth state has loaded the current user.
  if (!me) return null;

  return (
    <ScreenContainer>
      <View style={styles.header}>
        <PandaMascot pose="welcome" size={64} />
        <View style={styles.headerText}>
          <Text style={styles.name} numberOfLines={1}>
            {me.name}
          </Text>
          <Text style={styles.email} numberOfLines={1}>
            {me.email}
          </Text>
        </View>
      </View>

      {me.profile && (
        <Card style={styles.card}>
          <View style={styles.row}>
            <Text style={styles.label}>Class tier</Text>
            <Tag label={me.profile.classTier.replace('_', ' ')} tone="brand" />
          </View>
          {me.profile.group && (
            <View style={styles.row}>
              <Text style={styles.label}>Group</Text>
              <Tag label={me.profile.group} tone="brand" />
            </View>
          )}
          <View style={styles.row}>
            <Text style={styles.label}>Exam year</Text>
            <Text style={styles.value}>{me.profile.classYear}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Medium</Text>
            <Text style={styles.value}>{me.profile.medium === 'BANGLA' ? 'বাংলা' : 'English'}</Text>
          </View>
        </Card>
      )}

      <NavRow icon="trophy" accent={colors.premium} label="Performance & Ranking" onPress={() => navigation.navigate('Performance')} />
      <NavRow icon="flame" accent={colors.coral} label="Your Journey" onPress={() => navigation.navigate('Journey')} />
      <NavRow icon="bookmark" accent={colors.premium} label="Bookmarked Questions" onPress={() => navigation.navigate('Bookmarks')} />
      <NavRow icon="information-circle" accent={colors.brandPrimary} label="About Us & Team" onPress={() => navigation.navigate('About')} />
      <NavRow icon="call" accent={colors.brandPrimary} label="Contact Us" onPress={() => navigation.navigate('Contact')} />

      <Button label="Log out" variant="secondary" onPress={logout} style={styles.logout} />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginTop: spacing.lg, marginBottom: spacing.lg },
  headerText: { flex: 1 },
  name: { ...typography.h1, color: colors.textPrimary },
  email: { ...typography.caption, color: colors.textSecondary },
  card: { gap: spacing.md },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  label: { ...typography.body, color: colors.textSecondary },
  value: { ...typography.bodyStrong, color: colors.textPrimary },
  navRow: { marginTop: spacing.md },
  navRowContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  navIconChip: {
    width: 36,
    height: 36,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  performanceLabel: { ...typography.bodyStrong, color: colors.textPrimary, flex: 1 },
  logout: { marginTop: spacing.xl },
});
