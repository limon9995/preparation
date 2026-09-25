// Renders the "Your subjects" section on HomeScreen — the second half of the
// class/subject funnel (after ClassTierSelector). Shows one row per subject
// with a progress bar; tapping a row expands it into a set of action chips.
import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { AnimatedNumber } from '../../../components/AnimatedNumber';
import { colors, radius, spacing, typography } from '../../../theme/tokens';
import { getSubjectVisual, SubjectVisual } from '../../../theme/subjectVisuals';

// One subject's summary data as shown in the hub.
export interface SubjectRow {
  subjectId: string;
  subjectName: string;
  progressPercent: number;
}

// The set of actions available per subject once its row is expanded.
export type SubjectAction = 'Registration' | 'Live MCQ' | 'Practice' | 'Model Test' | 'Routine' | 'Info';
const ACTIONS: SubjectAction[] = ['Registration', 'Live MCQ', 'Practice', 'Model Test', 'Routine', 'Info'];

// A single subject's row (+ its expanded action chips). Split out from SubjectHub so its
// progress-bar-fill animation gets its own Reanimated shared value per row (hooks can't
// be called inside a .map callback in the parent component).
function SubjectHubRow({
  subject,
  visual,
  expanded,
  onToggle,
  onAction,
}: {
  subject: SubjectRow;
  visual: SubjectVisual;
  expanded: boolean;
  onToggle: () => void;
  onAction: (action: SubjectAction) => void;
}) {
  const fill = useSharedValue(0);

  // Animate the bar filling in from empty on mount, in this subject's own color, rather
  // than the fill just appearing at full width.
  useEffect(() => {
    fill.value = withTiming(subject.progressPercent, { duration: 700, easing: Easing.out(Easing.cubic) });
  }, [subject.progressPercent, fill]);

  const fillStyle = useAnimatedStyle(() => ({ width: `${fill.value}%` }));

  return (
    <View style={styles.card}>
      <Pressable style={styles.row} onPress={onToggle}>
        <View style={[styles.iconWrap, { backgroundColor: visual.light }]}>
          <Ionicons name={visual.icon} size={16} color={visual.color} />
        </View>
        <Text style={styles.subjectName} numberOfLines={1}>
          {subject.subjectName}
        </Text>
        <View style={styles.progressTrack}>
          <Animated.View style={[styles.progressFill, { backgroundColor: visual.color }, fillStyle]} />
        </View>
        <AnimatedNumber value={subject.progressPercent} formatter={(n) => `${n}%`} style={styles.progressLabel} />
      </Pressable>

      {expanded && (
        <View style={styles.actionsRow}>
          {ACTIONS.map((action) => (
            <Pressable key={action} style={styles.actionChip} onPress={() => onAction(action)}>
              <Text style={styles.actionLabel}>{action}</Text>
            </Pressable>
          ))}
        </View>
      )}
    </View>
  );
}

// Renders a vertical list of subject cards. Tapping a card's row toggles it
// open to reveal an action-chip row for that subject; only one subject can
// be expanded at a time (accordion-style, tracked by expandedId). Actual
// navigation for each action is handled by the parent via onAction.
export function SubjectHub({
  subjects,
  onAction,
}: {
  subjects: SubjectRow[];
  onAction: (subject: SubjectRow, action: SubjectAction) => void;
}) {
  // Tracks which single subject card is expanded (accordion behavior) —
  // null means all collapsed.
  const [expandedId, setExpandedId] = useState<string | null>(null);

  return (
    <View style={styles.wrap}>
      {subjects.map((subject) => (
        <SubjectHubRow
          key={subject.subjectId}
          subject={subject}
          visual={getSubjectVisual(subject.subjectName)}
          expanded={expandedId === subject.subjectId}
          // Tapping an already-expanded card collapses it; tapping any
          // other card expands it (and implicitly collapses whichever
          // one was open, since expandedId only ever holds one id).
          onToggle={() => setExpandedId(expandedId === subject.subjectId ? null : subject.subjectId)}
          onAction={(action) => onAction(subject, action)}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.sm },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
    padding: spacing.md,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  iconWrap: { width: 28, height: 28, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center' },
  subjectName: { ...typography.bodyStrong, color: colors.textPrimary, flex: 1 },
  progressLabel: { ...typography.caption, color: colors.textSecondary },
  progressTrack: {
    width: 60,
    height: 6,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceMuted,
    overflow: 'hidden',
  },
  progressFill: { height: '100%', borderRadius: radius.pill },
  actionsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs, marginTop: spacing.sm },
  actionChip: {
    borderRadius: radius.pill,
    backgroundColor: colors.brandPrimaryLight,
    paddingHorizontal: spacing.sm,
    paddingVertical: 6,
  },
  actionLabel: { ...typography.captionStrong, color: colors.brandPrimary },
});
