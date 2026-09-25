import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useCallback, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { EmptyState } from '../../components/EmptyState';
import { FadeIn } from '../../components/FadeIn';
import { ScreenContainer } from '../../components/ScreenContainer';
import type { LibraryStackParamList } from '../../navigation/LibraryNavigator';
import { offlineStore, type OfflineManifestEntry } from '../../store/offlineStore';
import { colors, radius, spacing, typography } from '../../theme/tokens';

type Props = NativeStackScreenProps<LibraryStackParamList, 'Downloads'>;

// Lists everything saved for offline reading (MCQ question banks + admission Written
// papers — see offlineStore.ts for why timed/scored exams aren't part of this). Reloads
// on every focus (not just mount) so a fresh download from QuestionBank/WrittenBrowse
// shows up immediately when the student navigates back here.
export function DownloadsScreen({ navigation }: Props) {
  const [entries, setEntries] = useState<OfflineManifestEntry[] | null>(null);

  useFocusEffect(
    useCallback(() => {
      offlineStore.list().then(setEntries);
    }, []),
  );

  const onOpen = (entry: OfflineManifestEntry) => {
    if (entry.type === 'mcq') {
      navigation.navigate('QuestionBank', { chapterId: entry.id, chapterName: entry.title });
    } else {
      navigation.navigate('WrittenBrowse', { examId: entry.id, title: entry.title });
    }
  };

  const onRemove = async (entry: OfflineManifestEntry) => {
    await offlineStore.remove(entry.type, entry.id);
    setEntries((prev) => prev?.filter((e) => !(e.type === entry.type && e.id === entry.id)) ?? prev);
  };

  if (!entries) {
    return (
      <ScreenContainer>
        <EmptyState title="Loading downloads…" />
      </ScreenContainer>
    );
  }

  if (entries.length === 0) {
    return (
      <ScreenContainer>
        <EmptyState
          title="Nothing saved offline yet"
          subtitle="Open a Question Bank chapter or an admission Written paper and tap “Save offline” to read it without a connection."
        />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        {entries.map((entry) => (
          <FadeIn key={`${entry.type}-${entry.id}`} distance={8}>
            <Pressable style={styles.row} onPress={() => onOpen(entry)}>
              <View style={[styles.iconWrap, { backgroundColor: entry.type === 'mcq' ? colors.brandPrimaryLight : colors.mintLight }]}>
                <Ionicons
                  name={entry.type === 'mcq' ? 'help-circle' : 'document-text'}
                  size={20}
                  color={entry.type === 'mcq' ? colors.brandPrimary : colors.mint}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.title} numberOfLines={1}>{entry.title}</Text>
                <Text style={styles.subtitle}>{entry.subtitle}</Text>
              </View>
              <Pressable onPress={() => onRemove(entry)} hitSlop={8} style={styles.removeButton}>
                <Ionicons name="trash-outline" size={18} color={colors.textMuted} />
              </Pressable>
            </Pressable>
          </FadeIn>
        ))}
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingVertical: spacing.md, paddingBottom: spacing.xxxl, gap: spacing.sm },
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
  title: { ...typography.bodyStrong, color: colors.textPrimary },
  subtitle: { ...typography.caption, color: colors.textSecondary },
  removeButton: { padding: 4 },
});
