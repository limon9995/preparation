// CRUD and authorization checks for live session records. Does not touch the real-time
// gameplay state (question timers, live answers, leaderboard) — that's LiveGateway's job;
// this service only manages the session row and who's allowed to control it.
import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { LiveSessionStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateLiveSessionDto } from './dto/create-live-session.dto';
import { UpdateLiveSessionDto } from './dto/update-live-session.dto';

@Injectable()
export class LiveSessionsService {
  constructor(private readonly prisma: PrismaService) {}

  // Creates a scheduled live session tied to an exam. Requires the exam to already have
  // questions, otherwise there'd be nothing to broadcast once it starts.
  async create(dto: CreateLiveSessionDto, hostUserId: string) {
    const exam = await this.prisma.exam.findUnique({ where: { id: dto.examId }, include: { _count: { select: { examQuestions: true } } } });
    if (!exam) throw new NotFoundException('Exam not found');
    if (exam._count.examQuestions === 0) throw new BadRequestException('This exam has no questions yet');

    return this.prisma.liveSession.create({
      data: {
        examId: dto.examId,
        title: dto.title,
        questionDurationSeconds: dto.questionDurationSeconds ?? 20,
        hostUserId,
      },
    });
  }

  // Lists sessions for the lobby view. Without an explicit status filter, only shows
  // sessions still relevant to join (scheduled or currently live) — ended ones are hidden.
  async findMany(status?: LiveSessionStatus) {
    const sessions = await this.prisma.liveSession.findMany({
      where: status ? { status } : { status: { in: ['SCHEDULED', 'LIVE'] } },
      include: { exam: { include: { subject: true } }, _count: { select: { participants: true } } },
      orderBy: { scheduledAt: 'asc' },
    });
    return sessions.map((s) => ({
      id: s.id,
      title: s.title,
      status: s.status,
      subjectName: s.exam.subject?.name ?? null,
      questionDurationSeconds: s.questionDurationSeconds,
      participantCount: s._count.participants,
      scheduledAt: s.scheduledAt,
      startedAt: s.startedAt,
    }));
  }

  // Fetches one session by id, 404s if it doesn't exist.
  async findOne(id: string) {
    const session = await this.prisma.liveSession.findUnique({
      where: { id },
      include: { exam: { include: { subject: true } }, _count: { select: { participants: true } } },
    });
    if (!session) throw new NotFoundException('Live session not found');
    return session;
  }

  // Authorization check: only the session's original host or an admin may control it
  // (e.g. start it). Throws 403 otherwise.
  async assertCanHost(id: string, userId: string, isAdmin: boolean) {
    const session = await this.findOne(id);
    if (session.hostUserId !== userId && !isAdmin) {
      throw new ForbiddenException('Only the host or an admin can control this session');
    }
    return session;
  }

  // Admin-only edit of a session's title/timing. Only permitted while the session is
  // still SCHEDULED — once it's LIVE, participants have already joined against the
  // original title/duration, and once ENDED, editing it would be pointless/misleading.
  async update(id: string, dto: UpdateLiveSessionDto) {
    const session = await this.findOne(id);
    if (session.status !== 'SCHEDULED') {
      throw new BadRequestException('Cannot edit a session that has already started');
    }
    return this.prisma.liveSession.update({
      where: { id },
      data: {
        ...(dto.title !== undefined ? { title: dto.title } : {}),
        ...(dto.questionDurationSeconds !== undefined ? { questionDurationSeconds: dto.questionDurationSeconds } : {}),
        ...(dto.scheduledAt !== undefined ? { scheduledAt: new Date(dto.scheduledAt) } : {}),
      },
    });
  }

  // Admin-only delete of a session. Only permitted while still SCHEDULED — deleting a
  // LIVE or ENDED session would destroy real participant history (scores, answers).
  async remove(id: string) {
    const session = await this.findOne(id);
    if (session.status !== 'SCHEDULED') {
      throw new BadRequestException('Cannot delete a session that has already started');
    }
    await this.prisma.liveSession.delete({ where: { id } });
    return { ok: true };
  }
}
