// Contact Us screen: address/phone/email info block, admin-editable via the singleton
// AppSettings row (see api/settings module). Tapping phone/email opens the dialer/mail app.
import { Ionicons } from '@expo/vector-icons';
import type { ContactInfoDto } from '@prepstation/shared-types';
import { useEffect, useState } from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { api } from '../../api/client';
import { EmptyState } from '../../components/EmptyState';
import { ScreenContainer } from '../../components/ScreenContainer';
import { SkeletonList } from '../../components/Skeleton';
import { colors, radius, spacing, typography } from '../../theme/tokens';

export function ContactScreen() {
  const [info, setInfo] = useState<ContactInfoDto | null>(null);

  useEffect(() => {
    api.getContactInfo().then(setInfo);
  }, []);

  if (!info) {
    return (
      <ScreenContainer>
        <SkeletonList count={3} />
      </ScreenContainer>
    );
  }

  const rows = [
    { key: 'address', icon: 'location-outline' as const, label: 'Address', value: info.address, onPress: undefined },
    { key: 'phone', icon: 'call-outline' as const, label: 'Phone', value: info.phone, onPress: info.phone ? () => Linking.openURL(`tel:${info.phone}`) : undefined },
    { key: 'email', icon: 'mail-outline' as const, label: 'Email', value: info.email, onPress: info.email ? () => Linking.openURL(`mailto:${info.email}`) : undefined },
  ].filter((r) => r.value);

  return (
    <ScreenContainer>
      <Text style={styles.title}>Contact Us</Text>
      {rows.length === 0 ? (
        <EmptyState title="Contact info coming soon" />
      ) : (
        <View style={styles.list}>
          {rows.map((row) => (
            <Pressable key={row.key} style={styles.row} onPress={row.onPress} disabled={!row.onPress}>
              <View style={styles.iconWrap}>
                <Ionicons name={row.icon} size={18} color={colors.brandPrimary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>{row.label}</Text>
                <Text style={styles.value}>{row.value}</Text>
              </View>
            </Pressable>
          ))}
        </View>
      )}
      {info.note && <Text style={styles.note}>{info.note}</Text>}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  title: { ...typography.h1, color: colors.textPrimary, marginTop: spacing.lg, marginBottom: spacing.lg },
  list: { gap: spacing.sm },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: radius.sm,
    backgroundColor: colors.brandPrimaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: { ...typography.caption, color: colors.textSecondary },
  value: { ...typography.bodyStrong, color: colors.textPrimary, marginTop: 2 },
  note: { ...typography.caption, color: colors.textSecondary, marginTop: spacing.lg },
});
