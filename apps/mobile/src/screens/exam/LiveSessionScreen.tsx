import type {
  LeaderboardEntry,
  LiveAnswerAckPayload,
  LiveQuestionEndedPayload,
  LiveQuestionPayload,
  LiveSessionEndedPayload,
  LiveStatePayload,
  QuestionOption,
} from '@prepstation/shared-types';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { Socket } from 'socket.io-client';
import { api } from '../../api/client';
import { connectLiveSocket } from '../../api/liveSocket';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { EmptyState } from '../../components/EmptyState';
import { FadeIn } from '../../components/FadeIn';
import { PandaMascot } from '../../components/PandaMascot';
import { Pulse } from '../../components/Pulse';
import { ScreenContainer } from '../../components/ScreenContainer';
import { useAuthStore } from '../../store/authStore';
import type { ExamStackParamList } from '../../navigation/ExamNavigator';
import { colors, radius, spacing, typography } from '../../theme/tokens';

// Screen for a real-time "Live MCQ" session: connects to the Socket.IO
// server (via connectLiveSocket, see api/liveSocket.ts) and renders whatever
// the session is currently doing — waiting to start, showing a live
// question with a countdown, showing the answer + leaderboard between
// questions, or the final leaderboard once the session ends. All screen
// state here is driven by socket events, not REST polling.

type Props = NativeStackScreenProps<ExamStackParamList, 'LiveSession'>;

// Which UI the screen is currently showing, mirrored from the session's
// server-side status plus local connection state.
type Phase = 'connecting' | 'scheduled' | 'question' | 'question_ended' | 'ended' | 'error';

const OPTIONS: QuestionOption[] = ['A', 'B', 'C', 'D'];

// Hosts the live socket connection and renders the current phase of the
// session. `phase` is the umbrella state machine; the various pieces of
// per-question data (question, questionEndAt, selectedOption, ack,
// correctOption, leaderboard) are set by the corresponding socket events
// below and reset whenever a new question arrives.
export function LiveSessionScreen({ route }: Props) {
  const { sessionId } = route.params;
  const accessToken = useAuthStore((s) => s.accessToken);
  const isHost = useAuthStore((s) => s.me?.role === 'ADMIN');

  const socketRef = useRef<Socket | null>(null);
  const [phase, setPhase] = useState<Phase>('connecting');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [participantCount, setParticipantCount] = useState(0);
  const [question, setQuestion] = useState<Omit<LiveQuestionPayload, 'startedAt'> | null>(null);
  const [questionEndAt, setQuestionEndAt] = useState<number>(0);
  const [selectedOption, setSelectedOption] = useState<QuestionOption | null>(null);
  const [ack, setAck] = useState<LiveAnswerAckPayload | null>(null);
  const [correctOption, setCorrectOption] = useState<QuestionOption | null>(null);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [starting, setStarting] = useState(false);
  const [tick, setTick] = useState(0);

  // Simple 1-second ticker used only to force remainingSeconds (below) to
  // re-derive; the actual countdown value is always computed from
  // questionEndAt vs. Date.now(), not from this counter itself, so the
  // timer stays correct even if a tick is missed.
  useEffect(() => {
    const interval = setInterval(() => setTick((t) => t + 1), 1000);
    return () => clearInterval(interval);
  }, []);

  // Opens the live socket connection and wires up all server -> client
  // events for this session. Runs once per (accessToken, sessionId) pair
  // and cleans up by disconnecting on unmount so a student leaving the
  // screen doesn't leave a stale connection registered on the server.
  useEffect(() => {
    if (!accessToken) return;
    const socket = connectLiveSocket(accessToken);
    socketRef.current = socket;

    // On connect (including reconnects), (re-)join this session's room.
    socket.on('connect', () => socket.emit('join', { sessionId }));

    // Full state snapshot, sent right after joining (and potentially again
    // on reconnect) so a client that connects mid-session can catch up
    // instead of waiting for the next discrete event.
    socket.on('state', (s: LiveStatePayload) => {
      setParticipantCount(s.participantCount);
      if (s.status === 'SCHEDULED') {
        setPhase('scheduled');
      } else if (s.status === 'LIVE' && s.currentQuestion) {
        setQuestion(s.currentQuestion);
        // remainingMs comes from the server (time left when this snapshot
        // was taken), so the local countdown deadline is computed relative
        // to "now" rather than trusting a client-side elapsed timer.
        setQuestionEndAt(Date.now() + s.currentQuestion.remainingMs);
        setPhase('question');
      } else if (s.status === 'ENDED') {
        setLeaderboard(s.leaderboard ?? []);
        setPhase('ended');
      }
    });

    // Live headcount update whenever another student joins.
    socket.on('participant_joined', (p: { count: number }) => setParticipantCount(p.count));

    // A new question has been pushed to the room. Resets all
    // per-question state (selection, ack, correct answer) since these
    // belong to the previous question.
    socket.on('question', (q: LiveQuestionPayload) => {
      setQuestion(q);
      setQuestionEndAt(new Date(q.startedAt).getTime() + q.durationSeconds * 1000);
      setSelectedOption(null);
      setAck(null);
      setCorrectOption(null);
      setPhase('question');
    });

    // Server's acknowledgement of this student's submitted answer —
    // whether it was correct, points earned, and running total score.
    socket.on('answer_ack', (a: LiveAnswerAckPayload) => setAck(a));

    // Question's answer window closed: reveal the correct option and the
    // updated leaderboard before the next question (or session end) arrives.
    socket.on('question_ended', (payload: LiveQuestionEndedPayload) => {
      setCorrectOption(payload.correctOption);
      setLeaderboard(payload.leaderboard);
      setPhase('question_ended');
    });

    // Whole session is over: show the final leaderboard.
    socket.on('session_ended', (payload: LiveSessionEndedPayload) => {
      setLeaderboard(payload.leaderboard);
      setPhase('ended');
    });

    // Application-level error from the server (e.g. rejected join) and
    // transport-level connection failure both route to the same error UI.
    socket.on('error', (e: { message: string }) => {
      setErrorMessage(e.message);
      setPhase('error');
    });
    socket.on('connect_error', (e) => {
      setErrorMessage(e.message);
      setPhase('error');
    });

    return () => {
      socket.disconnect();
    };
  }, [accessToken, sessionId]);

  // Derives seconds remaining in the current question from the absolute
  // deadline (questionEndAt) rather than counting down a stored number, so
  // it can't drift; `tick` just forces this to recompute every second.
  const remainingSeconds = useMemo(() => {
    void tick;
    return Math.max(0, Math.ceil((questionEndAt - Date.now()) / 1000));
  }, [questionEndAt, tick]);

  // Locks in the student's answer: ignores taps once an option is already
  // selected (answers can't be changed) and emits it to the server, which
  // will respond asynchronously via the 'answer_ack' event above.
  const onSelect = (option: QuestionOption) => {
    if (selectedOption || !question) return;
    setSelectedOption(option);
    socketRef.current?.emit('answer', { sessionId, questionId: question.questionId, selectedOption: option });
  };

  // Host-only action (see isHost below) to kick off a scheduled session
  // early via REST; the resulting state change then arrives back over the
  // socket as a 'question'/'state' event for everyone in the room.
  const onStart = async () => {
    setStarting(true);
    try {
      await api.startLiveSession(sessionId);
    } finally {
      setStarting(false);
    }
  };

  if (phase === 'connecting') {
    return (
      <ScreenContainer>
        <EmptyState title="Connecting…" />
      </ScreenContainer>
    );
  }

  if (phase === 'error') {
    return (
      <ScreenContainer>
        <EmptyState title="Couldn't join" subtitle={errorMessage ?? 'Please try again.'} />
      </ScreenContainer>
    );
  }

  if (phase === 'scheduled') {
    return (
      <ScreenContainer>
        <View style={styles.centerWrap}>
          <Pulse>
            <PandaMascot pose="welcome" size={96} />
          </Pulse>
          <Text style={styles.centerTitle}>Waiting for the host to start…</Text>
          <Text style={styles.centerSubtitle}>{participantCount} students waiting</Text>
          {isHost && <Button label="Start Now" onPress={onStart} loading={starting} style={styles.startButton} />}
        </View>
      </ScreenContainer>
    );
  }

  if (phase === 'ended') {
    return (
      <ScreenContainer>
        <FadeIn style={styles.centerWrap} distance={16}>
          <PandaMascot pose="celebration" size={96} />
          <Text style={styles.centerTitle}>Live MCQ finished!</Text>
          <LeaderboardList entries={leaderboard} />
        </FadeIn>
      </ScreenContainer>
    );
  }

  if (phase === 'question_ended') {
    return (
      <ScreenContainer>
        <FadeIn style={styles.centerWrap} distance={16}>
          <Text style={styles.centerTitle}>Correct answer: {correctOption}</Text>
          <Text style={styles.centerSubtitle}>Next question coming up…</Text>
          <LeaderboardList entries={leaderboard} />
        </FadeIn>
      </ScreenContainer>
    );
  }

  if (!question) return null;

  return (
    <ScreenContainer>
      <View style={styles.timerRow}>
        {remainingSeconds <= 5 ? (
          <Pulse>
            <Text style={[styles.timer, styles.timerLow]}>{remainingSeconds}s</Text>
          </Pulse>
        ) : (
          <Text style={styles.timer}>{remainingSeconds}s</Text>
        )}
        <Text style={styles.progress}>
          Question {question.index + 1} of {question.total}
        </Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <FadeIn key={question.questionId} distance={10}>
          <Card style={styles.card}>
            <Text style={styles.questionText}>{question.text}</Text>
            <View style={styles.options}>
              {OPTIONS.map((opt) => {
                const optionText = question[`option${opt}` as const];
                const isSelected = opt === selectedOption;
                return (
                  <Pressable
                    key={opt}
                    onPress={() => onSelect(opt)}
                    disabled={!!selectedOption}
                    style={({ pressed }) => [styles.option, isSelected && styles.optionSelected, pressed && styles.optionPressed]}
                  >
                    <Text style={[styles.optionLabel, isSelected && styles.optionLabelSelected]}>{opt}</Text>
                    <Text style={styles.optionText}>{optionText}</Text>
                  </Pressable>
                );
              })}
            </View>
          </Card>
        </FadeIn>

        {ack && !ack.error && (
          <View style={styles.ackBox}>
            <Text style={styles.ackText}>
              {ack.isCorrect ? `Correct! +${ack.points} points` : 'Not quite — 0 points'} · Total: {ack.totalScore}
            </Text>
          </View>
        )}
        {selectedOption && !ack && <Text style={styles.waitingText}>Answer locked in — waiting for others…</Text>}
      </ScrollView>
    </ScreenContainer>
  );
}

// Renders the top 5 leaderboard entries; hides itself entirely when there's
// no data yet (e.g. before the first question has been answered by anyone).
function LeaderboardList({ entries }: { entries: LeaderboardEntry[] }) {
  if (entries.length === 0) return null;
  return (
    <View style={styles.leaderboard}>
      {entries.slice(0, 5).map((entry) => (
        <View key={entry.userId} style={styles.leaderboardRow}>
          <Text style={styles.leaderboardRank}>#{entry.rank}</Text>
          <Text style={styles.leaderboardName} numberOfLines={1}>
            {entry.name}
          </Text>
          <Text style={styles.leaderboardScore}>{entry.score}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  centerWrap: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.sm, paddingHorizontal: spacing.lg },
  centerTitle: { ...typography.h1, color: colors.textPrimary, textAlign: 'center' },
  centerSubtitle: { ...typography.body, color: colors.textSecondary, textAlign: 'center' },
  startButton: { marginTop: spacing.lg, alignSelf: 'stretch' },
  timerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: spacing.md, marginBottom: spacing.md },
  scroll: { flexGrow: 1, paddingBottom: spacing.lg },
  timer: { ...typography.h1, color: colors.brandPrimary, fontVariant: ['tabular-nums'] },
  timerLow: { color: colors.danger },
  progress: { ...typography.caption, color: colors.textSecondary },
  card: { gap: spacing.md },
  questionText: { ...typography.h2, color: colors.textPrimary },
  options: { gap: spacing.sm },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  optionSelected: { borderColor: colors.brandPrimary, backgroundColor: colors.brandPrimaryLight },
  optionPressed: { opacity: 0.8 },
  optionLabel: { ...typography.captionStrong, color: colors.textSecondary, width: 20 },
  optionLabelSelected: { color: colors.brandPrimary },
  optionText: { ...typography.body, color: colors.textPrimary, flex: 1 },
  ackBox: { marginTop: spacing.md, backgroundColor: colors.brandPrimaryLight, borderRadius: radius.md, padding: spacing.md },
  ackText: { ...typography.bodyStrong, color: colors.brandPrimary, textAlign: 'center' },
  waitingText: { ...typography.caption, color: colors.textSecondary, textAlign: 'center', marginTop: spacing.md },
  leaderboard: { alignSelf: 'stretch', gap: spacing.xs, marginTop: spacing.lg },
  leaderboardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  leaderboardRank: { ...typography.captionStrong, color: colors.premium, width: 28 },
  leaderboardName: { ...typography.body, color: colors.textPrimary, flex: 1 },
  leaderboardScore: { ...typography.bodyStrong, color: colors.textPrimary },
});
