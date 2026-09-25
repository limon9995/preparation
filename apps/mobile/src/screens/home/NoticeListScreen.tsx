// Flat announcement feed for the home screen's "Notice" Quick Resources tile.
import { useEffect, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import type { NoticeDto } from '@prepstation/shared-types';
import { api } from '../../api/client';
import { EmptyState } from '../../components/EmptyState';
import { ScreenContainer } from '../../components/ScreenContainer';
import { SkeletonList } from '../../components/Skeleton';
import { colors, radius, spacing, typography } from '../../theme/tokens';

export function NoticeListScreen() {
  const [notices, setNotices] = useState<NoticeDto[] | null>(null);

  useEffect(() => {
    api.getNotices().then(setNotices);
  }, []);

  if (!notices) {
    return (
      <ScreenContainer>
        <SkeletonList count={5} />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <FlatList
        data={notices}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.title}>{item.title}</Text>
            {item.body && <Text style={styles.body}>{item.body}</Text>}
            <Text style={styles.date}>{new Date(item.publishedAt).toLocaleDateString()}</Text>
          </View>
        )}
        ListEmptyComponent={<EmptyState title="No notices yet" subtitle="Announcements will show up here." />}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.sm, paddingTop: spacing.md, paddingBottom: spacing.xl },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
    padding: spacing.md,
    gap: 4,
  },
  title: { ...typography.bodyStrong, color: colors.textPrimary },
  body: { ...typography.body, color: colors.textSecondary },
  date: { ...typography.caption, color: colors.textMuted, marginTop: 2 },
});
