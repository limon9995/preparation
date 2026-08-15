import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Pressable, StyleSheet, Text, View } from 'react-native';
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

      <Pressable
        style={({ pressed }) => [styles.performanceRow, pressed && styles.performanceRowPressed]}
        onPress={() => navigation.navigate('Performance')}
      >
        <View style={styles.performanceIconWrap}>
          <Ionicons name="trophy-outline" size={20} color={colors.premium} />
        </View>
        <Text style={styles.performanceLabel}>Performance & Ranking</Text>
        <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
      </Pressable>

      <Pressable
        style={({ pressed }) => [styles.performanceRow, pressed && styles.performanceRowPressed]}
        onPress={() => navigation.navigate('About')}
      >
        <View style={styles.performanceIconWrap}>
          <Ionicons name="information-circle-outline" size={20} color={colors.brandPrimary} />
        </View>
        <Text style={styles.performanceLabel}>About Us & Team</Text>
        <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
      </Pressable>

      <Pressable
        style={({ pressed }) => [styles.performanceRow, pressed && styles.performanceRowPressed]}
        onPress={() => navigation.navigate('Contact')}
      >
        <View style={styles.performanceIconWrap}>
          <Ionicons name="call-outline" size={20} color={colors.brandPrimary} />
        </View>
        <Text style={styles.performanceLabel}>Contact Us</Text>
        <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
      </Pressable>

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
  performanceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    marginTop: spacing.md,
  },
  performanceRowPressed: { opacity: 0.7 },
  performanceIconWrap: {
    width: 36,
    height: 36,
    borderRadius: radius.sm,
    backgroundColor: colors.premiumLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  performanceLabel: { ...typography.bodyStrong, color: colors.textPrimary, flex: 1 },
  logout: { marginTop: spacing.xl },
});
