// Computes per-student performance stats and cross-student leaderboard rankings from
// submitted exam attempts. The leaderboard is cohort-scoped (by class tier / group) and
// is recomputed on demand rather than cached, since it's driven by a Prisma groupBy over
// ExamAttempt rather than a precomputed ranking table.
import { Injectable, NotFoundException } from '@nestjs/common';
import { AccountStatus, ClassTier, StudentGroup } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { AdminUpdateStudentProfileDto } from './dto/admin-update-student-profile.dto';
import { computeLeague } from './league';

@Injectable()
export class PerformanceService {
  constructor(private readonly prisma: PrismaService) {}

  // Builds the "my performance" summary shown to a student: overall average score,
  // per-subject breakdown (best subject first), current daily-practice streak, and this
  // student's rank within their class-tier/group cohort on the leaderboard.
  async getMyPerformance(userId: string) {
    const profile = await this.prisma.studentProfile.findUnique({ where: { userId } });

    const attempts = await this.prisma.examAttempt.findMany({
      where: { userId, status: 'SUBMITTED' },
      include: { exam: { include: { subject: true } } },
    });

    const totalAttempts = attempts.length;
    const totalScore = attempts.reduce((sum, a) => sum + (a.score ?? 0), 0);
    const totalMarks = attempts.reduce((sum, a) => sum + (a.totalMarks ?? 0), 0);
    // Overall average is marks-weighted (total score / total marks across all attempts),
    // not a simple average of each attempt's own percentage — so longer exams count more.
    const averageScorePercent = totalMarks > 0 ? Math.round((totalScore / totalMarks) * 100) : 0;

    // Aggregate score/marks per subject so each subject's average is computed the same
    // marks-weighted way, across however many attempts the student made in it.
    const bySubject = new Map<string, { subjectId: string; subjectName: string; score: number; marks: number; count: number }>();
    for (const attempt of attempts) {
      const subject = attempt.exam.subject;
      if (!subject) continue; // Exams with no subject (e.g. mixed mock exams) aren't attributed to any subject breakdown.
      const entry = bySubject.get(subject.id) ?? { subjectId: subject.id, subjectName: subject.name, score: 0, marks: 0, count: 0 };
      entry.score += attempt.score ?? 0;
      entry.marks += attempt.totalMarks ?? 0;
      entry.count += 1;
      bySubject.set(subject.id, entry);
    }
    // Sorted best-to-worst; callers (e.g. HomeService) rely on this order to find the
    // strongest/weakest subject without re-sorting.
    const subjectBreakdown = Array.from(bySubject.values())
      .map((s) => ({
        subjectId: s.subjectId,
        subjectName: s.subjectName,
        attemptCount: s.count,
        averageScorePercent: s.marks > 0 ? Math.round((s.score / s.marks) * 100) : 0,
      }))
      .sort((a, b) => b.averageScorePercent - a.averageScorePercent);
    const bestSubject = subjectBreakdown[0]?.subjectName ?? null;

    const streakDays = computeStreak(attempts.map((a) => a.submittedAt!).filter(Boolean));

    let rank: number | null = null;
    let cohortSize = 0;
    if (profile) {
      // Reuse the leaderboard computation with a very high limit to get every ranked
      // student in this cohort, then find this user's position within it. Not the most
      // efficient way to get one person's rank, but keeps ranking logic in one place.
      const leaderboard = await this.computeLeaderboard(profile.classTier, profile.group, 10_000);
      cohortSize = leaderboard.length;
      const position = leaderboard.findIndex((e) => e.userId === userId);
      rank = position >= 0 ? position + 1 : null;
    }

    const league = computeLeague(totalScore);

    return { totalAttempts, averageScorePercent, bestSubject, subjectBreakdown, streakDays, rank, cohortSize, totalScore, league };
  }

  // Public leaderboard query, optionally scoped to a class tier/group and capped at `limit`.
  async getLeaderboard(classTier?: ClassTier, group?: StudentGroup, limit = 20) {
    const entries = await this.computeLeaderboard(classTier, group, limit);
    return entries;
  }

  // Ranks students within a cohort (optionally filtered by class tier and/or group) by
  // their total score summed across all submitted exam attempts — highest total wins.
  private async computeLeaderboard(classTier: ClassTier | undefined, group: StudentGroup | undefined | null, limit: number) {
    // First narrow to the set of students in the requested cohort via their profile...
    const profiles = await this.prisma.studentProfile.findMany({
      where: {
        ...(classTier ? { classTier } : {}),
        ...(group ? { group } : {}),
      },
      select: { userId: true },
    });
    const userIds = profiles.map((p) => p.userId);
    if (userIds.length === 0) return [];

    // ...then aggregate their submitted attempts in one query: sum of scores and count of
    // attempts per user, done in the database rather than pulling all attempt rows in.
    const grouped = await this.prisma.examAttempt.groupBy({
      by: ['userId'],
      where: { userId: { in: userIds }, status: 'SUBMITTED' },
      _sum: { score: true },
      _count: { _all: true },
    });

    const ranked = grouped
      .map((g) => ({ userId: g.userId, totalScore: g._sum.score ?? 0, attemptCount: g._count._all }))
      .sort((a, b) => b.totalScore - a.totalScore)
      .slice(0, limit);

    // Resolve display names only for the users who made the cut, to avoid an unnecessary
    // lookup of the full cohort.
    const users = await this.prisma.user.findMany({ where: { id: { in: ranked.map((r) => r.userId) } } });
    const nameById = new Map(users.map((u) => [u.id, u.name]));

    return ranked.map((r, i) => ({
      rank: i + 1,
      userId: r.userId,
      name: nameById.get(r.userId) ?? 'Student',
      totalScore: r.totalScore,
      attemptCount: r.attemptCount,
    }));
  }

  // ==========================================================================
  // Admin student management — roster, detail view, profile correction, ban/unban.
  // Lives here (rather than a separate module) because this service already owns
  // the cross-student aggregation logic (leaderboard groupBy) that the roster/detail
  // views build on.
  // ==========================================================================

  // Paginated roster of all students, newest-first, with their profile basics and a
  // count of exam attempts (used for a quick "how active is this student" signal).
  // `skip`/`take` are plain offset pagination — fine at this scale, no cursor needed.
  async getStudentRoster(skip = 0, take = 50) {
    const students = await this.prisma.user.findMany({
      where: { role: 'STUDENT' },
      include: { profile: true, _count: { select: { examAttempts: true } } },
      orderBy: { createdAt: 'desc' },
      skip,
      take,
    });

    return students.map((s) => ({
      userId: s.id,
      name: s.name,
      email: s.email,
      classTier: s.profile?.classTier ?? null,
      group: s.profile?.group ?? null,
      classYear: s.profile?.classYear ?? null,
      accountStatus: s.accountStatus,
      attemptCount: s._count.examAttempts,
      createdAt: s.createdAt,
    }));
  }

  // Full admin-facing detail view for one student: their account/profile info, the same
  // performance summary they see themselves (reusing getMyPerformance so the scoring
  // logic isn't duplicated), and their complete exam attempt history.
  async getStudentDetail(userId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId }, include: { profile: true } });
    if (!user) throw new NotFoundException('Student not found');

    // Performance stats are computed by the exact same method the student's own
    // "me/performance" route uses — it's already parameterized by userId.
    const performance = await this.getMyPerformance(userId);

    const attempts = await this.prisma.examAttempt.findMany({
      where: { userId },
      include: { exam: true },
      orderBy: { startedAt: 'desc' },
    });

    return {
      userId: user.id,
      name: user.name,
      email: user.email,
      accountStatus: user.accountStatus,
      createdAt: user.createdAt,
      profile: user.profile
        ? {
            classTier: user.profile.classTier,
            group: user.profile.group,
            classYear: user.profile.classYear,
            medium: user.profile.medium,
            avatarUrl: user.profile.avatarUrl,
          }
        : null,
      performance,
      attempts: attempts.map((a) => ({
        attemptId: a.id,
        examId: a.examId,
        examTitle: a.exam.title,
        status: a.status,
        score: a.score,
        totalMarks: a.totalMarks,
        submittedAt: a.submittedAt,
      })),
    };
  }

  // Admin correction of a student's self-reported profile fields (wrong classTier/group
  // picked at onboarding, etc). 404s if the user doesn't exist or hasn't completed
  // onboarding yet (no StudentProfile row to correct — they need to complete it first).
  async updateStudentProfile(userId: string, dto: AdminUpdateStudentProfileDto) {
    const profile = await this.prisma.studentProfile.findUnique({ where: { userId } });
    if (!profile) throw new NotFoundException('Student profile not found');

    return this.prisma.studentProfile.update({
      where: { userId },
      data: {
        ...(dto.classTier !== undefined ? { classTier: dto.classTier } : {}),
        ...(dto.group !== undefined ? { group: dto.group } : {}),
        ...(dto.classYear !== undefined ? { classYear: dto.classYear } : {}),
        ...(dto.medium !== undefined ? { medium: dto.medium } : {}),
      },
    });
  }

  // Shared implementation for ban/unban: flips accountStatus on the User row. 404s if
  // the user doesn't exist. Returns just the fields the admin panel needs to confirm
  // the change without pulling the whole user record back.
  private async setAccountStatus(userId: string, accountStatus: AccountStatus) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('Student not found');

    const updated = await this.prisma.user.update({ where: { id: userId }, data: { accountStatus } });
    return { userId: updated.id, accountStatus: updated.accountStatus };
  }

  // Suspends a student's access. JwtStrategy/AuthService already reject BANNED users at
  // token-validation/login/refresh time — this is the admin-facing switch that flips it.
  banStudent(userId: string) {
    return this.setAccountStatus(userId, 'BANNED');
  }

  // Restores a previously banned student's access.
  unbanStudent(userId: string) {
    return this.setAccountStatus(userId, 'ACTIVE');
  }
}

/** Consecutive-day streak ending today or yesterday, from a list of submission timestamps. */
function computeStreak(submittedAts: Date[]): number {
  if (submittedAts.length === 0) return 0;

  // Reduce each submission timestamp to a calendar-day key so multiple attempts on the
  // same day only count once toward the streak.
  const dateKeys = new Set(submittedAts.map((d) => toDateKey(d)));
  const today = new Date();
  let cursor = new Date(today);

  // If nothing today, the streak can still count from yesterday backwards.
  if (!dateKeys.has(toDateKey(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
    if (!dateKeys.has(toDateKey(cursor))) return 0;
  }

  let streak = 0;
  while (dateKeys.has(toDateKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

function toDateKey(d: Date) {
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
}
