// Socket.IO gateway powering the "Live MCQ" real-time competition feature. Clients connect
// to the /live namespace, join a session room, and receive broadcast questions on a timer;
// answers submitted within the time window are scored server-side and update a shared
// per-session leaderboard. Session lifecycle (create/list/authorize) is handled by
// LiveSessionsController/Service — this class owns everything that happens once a session
// is actually running: question broadcast timing, answer scoring, and leaderboard state.
import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import {
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { PrismaService } from '../prisma/prisma.service';

// Minimal identity attached to each authenticated socket connection (mirrors the JWT payload).
interface SocketUser {
  id: string;
  role: 'STUDENT' | 'ADMIN';
}

// Strips a question down to only what's safe to broadcast to clients — notably omitting
// correctOption so participants can't read the answer out of the socket payload.
function sanitizeQuestion(q: { id: string; text: string; optionA: string; optionB: string; optionC: string; optionD: string }) {
  return { questionId: q.id, text: q.text, optionA: q.optionA, optionB: q.optionB, optionC: q.optionC, optionD: q.optionD };
}

// Real-time gateway for the live MCQ competition: authenticates sockets, manages room
// membership per session, drives the question-advance timer, and scores answers.
@WebSocketGateway({ namespace: '/live', cors: { origin: '*' } })
export class LiveGateway implements OnGatewayConnection {
  @WebSocketServer()
  server!: Server;

  private readonly logger = new Logger(LiveGateway.name);
  // One auto-advance timer per active session, keyed by session id, so timers can be
  // cleared/replaced when a session ends or a question is manually advanced.
  private readonly timers = new Map<string, NodeJS.Timeout>();

  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
  ) {}

  // Runs on every new socket connection: verifies the JWT passed in the handshake auth
  // payload and attaches the decoded user to the socket, or disconnects the client if the
  // token is missing/invalid. Unlike the REST JwtAuthGuard, this is done manually because
  // Socket.IO connections don't go through Nest's HTTP guard pipeline.
  async handleConnection(client: Socket) {
    const token = client.handshake.auth?.token as string | undefined;
    if (!token) {
      client.emit('error', { message: 'Missing auth token' });
      client.disconnect();
      return;
    }
    try {
      const payload = await this.jwt.verifyAsync<{ sub: string; role: 'STUDENT' | 'ADMIN' }>(token, {
        secret: this.config.getOrThrow<string>('JWT_ACCESS_SECRET'),
      });
      client.data.user = { id: payload.sub, role: payload.role } satisfies SocketUser;
    } catch {
      client.emit('error', { message: 'Invalid or expired token' });
      client.disconnect();
    }
  }

  // Client-initiated event: join a live session's room to start receiving its broadcasts.
  // Registers (or re-registers, via upsert) the user as a participant, sends them the
  // current session state (so late joiners can catch up mid-question), and notifies the
  // room of the updated participant count.
  @SubscribeMessage('join')
  async handleJoin(@ConnectedSocket() client: Socket, @MessageBody() payload: { sessionId: string }) {
    const user: SocketUser = client.data.user;
    const session = await this.prisma.liveSession.findUnique({
      where: { id: payload.sessionId },
      include: { exam: { include: { examQuestions: { orderBy: { order: 'asc' }, include: { question: true } } } } },
    });
    if (!session) {
      client.emit('error', { message: 'Session not found' });
      return;
    }

    const room = this.roomName(session.id);
    await client.join(room);

    await this.prisma.liveParticipant.upsert({
      where: { sessionId_userId: { sessionId: session.id, userId: user.id } },
      create: { sessionId: session.id, userId: user.id },
      update: {},
    });

    client.emit('state', await this.buildState(session.id));

    const count = await this.prisma.liveParticipant.count({ where: { sessionId: session.id } });
    this.server.to(room).emit('participant_joined', { count });
  }

  // Client-initiated event: submit an answer to the currently broadcast question.
  // Validates that the session is live, the answer targets the actual current question
  // (not a stale/future one), and that time hasn't run out — then scores it with a
  // speed bonus and updates the participant's running total.
  @SubscribeMessage('answer')
  async handleAnswer(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { sessionId: string; questionId: string; selectedOption: 'A' | 'B' | 'C' | 'D' },
  ) {
    const user: SocketUser = client.data.user;
    const session = await this.prisma.liveSession.findUnique({ where: { id: payload.sessionId } });
    if (!session || session.status !== 'LIVE' || !session.currentQuestionStartedAt) {
      client.emit('answer_ack', { error: 'Session is not live' });
      return;
    }

    const examQuestion = await this.prisma.examQuestion.findFirst({
      where: { examId: session.examId, questionId: payload.questionId },
      include: { question: true },
    });
    if (!examQuestion || examQuestion.order !== session.currentQuestionIndex) {
      // Guards against answers to a question that's already been advanced past (client lag)
      // or one that isn't part of this exam at all.
      client.emit('answer_ack', { error: 'This is not the current question' });
      return;
    }

    const durationMs = session.questionDurationSeconds * 1000;
    const elapsedMs = Date.now() - session.currentQuestionStartedAt.getTime();
    const remainingMs = Math.max(0, Math.min(durationMs, durationMs - elapsedMs));
    if (elapsedMs > durationMs) {
      client.emit('answer_ack', { error: 'Time is up for this question' });
      return;
    }

    // Scoring: a correct answer always earns a 500-point base, plus up to another 500
    // scaled by how much time was left when answered (i.e. answering instantly can earn
    // up to 1000 points, answering right at the buzzer earns close to 500). Wrong answers score 0.
    const isCorrect = payload.selectedOption === examQuestion.question.correctOption;
    const points = isCorrect ? Math.round(500 + 500 * (remainingMs / durationMs)) : 0;

    try {
      // The unique constraint on (sessionId, userId, questionIndex) — enforced at the DB
      // level — is what actually prevents double-answering; the catch below just turns
      // that constraint violation into a friendly ack instead of an unhandled error.
      await this.prisma.liveAnswer.create({
        data: {
          sessionId: session.id,
          userId: user.id,
          questionId: payload.questionId,
          questionIndex: session.currentQuestionIndex,
          selectedOption: payload.selectedOption,
          isCorrect,
          pointsAwarded: points,
        },
      });
    } catch {
      client.emit('answer_ack', { error: 'You already answered this question' });
      return;
    }

    const participant = await this.prisma.liveParticipant.update({
      where: { sessionId_userId: { sessionId: session.id, userId: user.id } },
      data: { totalScore: { increment: points } },
    });

    // Ack goes only to the answering client (with their new total); the room-wide event
    // below just broadcasts how many people have answered so far, without leaking who or what.
    client.emit('answer_ack', { questionId: payload.questionId, isCorrect, points, totalScore: participant.totalScore });

    const answeredCount = await this.prisma.liveAnswer.count({
      where: { sessionId: session.id, questionIndex: session.currentQuestionIndex },
    });
    this.server.to(this.roomName(session.id)).emit('answer_count', { questionIndex: session.currentQuestionIndex, count: answeredCount });
  }

  /** Called from the REST controller once the host is authorized to start. */
  // Flips the session to LIVE, broadcasts the first question to everyone in the room, and
  // kicks off the auto-advance timer chain (scheduleAdvance -> advanceQuestion -> repeat).
  async startSession(sessionId: string) {
    const session = await this.prisma.liveSession.findUniqueOrThrow({
      where: { id: sessionId },
      include: { exam: { include: { examQuestions: { orderBy: { order: 'asc' }, include: { question: true } } } } },
    });

    const now = new Date();
    await this.prisma.liveSession.update({
      where: { id: sessionId },
      data: { status: 'LIVE', currentQuestionIndex: 0, currentQuestionStartedAt: now, startedAt: now },
    });

    const firstQuestion = session.exam.examQuestions[0]?.question;
    if (firstQuestion) {
      this.server.to(this.roomName(sessionId)).emit('question', {
        index: 0,
        total: session.exam.examQuestions.length,
        durationSeconds: session.questionDurationSeconds,
        startedAt: now.toISOString(),
        ...sanitizeQuestion(firstQuestion),
      });
    }

    this.scheduleAdvance(sessionId, session.questionDurationSeconds);
  }

  // Arms (or re-arms) the timer that will automatically move a session to its next
  // question once the current one's time runs out. Any existing timer for this session
  // is cleared first so a session never ends up with two competing timers.
  private scheduleAdvance(sessionId: string, seconds: number) {
    const existing = this.timers.get(sessionId);
    if (existing) clearTimeout(existing);
    const timer = setTimeout(() => this.advanceQuestion(sessionId).catch((e) => this.logger.error(e)), seconds * 1000);
    this.timers.set(sessionId, timer);
  }

  // Fires when a question's timer expires: reveals the correct answer and leaderboard for
  // the question that just ended, then either broadcasts the next question and re-arms the
  // timer, or — if that was the last question — ends the session entirely.
  private async advanceQuestion(sessionId: string) {
    const session = await this.prisma.liveSession.findUniqueOrThrow({
      where: { id: sessionId },
      include: { exam: { include: { examQuestions: { orderBy: { order: 'asc' }, include: { question: true } } } } },
    });
    // Session may have been ended/cancelled elsewhere between scheduling and firing.
    if (session.status !== 'LIVE') return;

    const room = this.roomName(sessionId);
    const finishedQuestion = session.exam.examQuestions[session.currentQuestionIndex]?.question;
    const leaderboard = await this.getLeaderboard(sessionId);

    if (finishedQuestion) {
      this.server.to(room).emit('question_ended', {
        index: session.currentQuestionIndex,
        correctOption: finishedQuestion.correctOption,
        leaderboard,
      });
    }

    const nextIndex = session.currentQuestionIndex + 1;
    const nextQuestion = session.exam.examQuestions[nextIndex]?.question;

    if (nextQuestion) {
      const now = new Date();
      await this.prisma.liveSession.update({
        where: { id: sessionId },
        data: { currentQuestionIndex: nextIndex, currentQuestionStartedAt: now },
      });
      this.server.to(room).emit('question', {
        index: nextIndex,
        total: session.exam.examQuestions.length,
        durationSeconds: session.questionDurationSeconds,
        startedAt: now.toISOString(),
        ...sanitizeQuestion(nextQuestion),
      });
      this.scheduleAdvance(sessionId, session.questionDurationSeconds);
    } else {
      // No more questions — the session is over. Broadcast the final leaderboard and
      // drop the timer reference since there's nothing left to schedule.
      await this.prisma.liveSession.update({ where: { id: sessionId }, data: { status: 'ENDED', endedAt: new Date() } });
      this.server.to(room).emit('session_ended', { leaderboard });
      this.timers.delete(sessionId);
    }
  }

  // Top 20 participants by total score, ranked. Used both mid-session (after each
  // question) and for the final leaderboard once a session ends.
  private async getLeaderboard(sessionId: string) {
    const participants = await this.prisma.liveParticipant.findMany({
      where: { sessionId },
      orderBy: { totalScore: 'desc' },
      take: 20,
      include: { user: true },
    });
    return participants.map((p, i) => ({ rank: i + 1, userId: p.userId, name: p.user.name, score: p.totalScore }));
  }

  // Builds a snapshot of the session for a client that just joined (or reconnected), so
  // they can catch up without having missed broadcast events. The shape returned depends
  // on the session's current status: mid-question state (with time remaining) while LIVE,
  // the final leaderboard once ENDED, or just basic info while still SCHEDULED.
  private async buildState(sessionId: string) {
    const session = await this.prisma.liveSession.findUniqueOrThrow({
      where: { id: sessionId },
      include: { exam: { include: { examQuestions: { orderBy: { order: 'asc' }, include: { question: true } } } } },
    });
    const participantCount = await this.prisma.liveParticipant.count({ where: { sessionId } });

    if (session.status === 'LIVE' && session.currentQuestionStartedAt) {
      const question = session.exam.examQuestions[session.currentQuestionIndex]?.question;
      const elapsedMs = Date.now() - session.currentQuestionStartedAt.getTime();
      const remainingMs = Math.max(0, session.questionDurationSeconds * 1000 - elapsedMs);
      return {
        status: session.status,
        title: session.title,
        participantCount,
        currentQuestion: question
          ? {
              index: session.currentQuestionIndex,
              total: session.exam.examQuestions.length,
              durationSeconds: session.questionDurationSeconds,
              remainingMs,
              ...sanitizeQuestion(question),
            }
          : null,
      };
    }

    if (session.status === 'ENDED') {
      return { status: session.status, title: session.title, participantCount, leaderboard: await this.getLeaderboard(sessionId) };
    }

    return { status: session.status, title: session.title, participantCount, scheduledAt: session.scheduledAt };
  }

  // Socket.IO room name for a session — all broadcasts for a session are scoped to this room.
  private roomName(sessionId: string) {
    return `live:${sessionId}`;
  }
}
