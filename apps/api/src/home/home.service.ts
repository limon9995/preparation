// Assembles the home dashboard by combining the student's subject list with their
// performance stats — it doesn't own any data of its own, just composes other services.
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { SubjectsService } from '../subjects/subjects.service';
import { PerformanceService } from '../performance/performance.service';

@Injectable()
export class HomeService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly subjectsService: SubjectsService,
    private readonly performanceService: PerformanceService,
  ) {}

  // Builds the dashboard payload: subjects for the student's class/group with their
  // per-subject progress, a "practice this" recommendation pointing at the weakest
  // subject, and a compact performance summary (rank, streak).
  async getSummary(userId: string) {
    const profile = await this.prisma.studentProfile.findUnique({ where: { userId } });

    // No profile yet (onboarding incomplete) means no class/group to filter subjects by.
    // Falls back to the legacy classTier/group filter (no categoryId) since StudentProfile
    // doesn't yet carry a default category — see schema.prisma Subject comment.
    const subjects = profile
      ? await this.subjectsService.findMany(undefined, profile.classTier, profile.group ?? undefined)
      : [];

    const performance = await this.performanceService.getMyPerformance(userId);
    const progressBySubjectId = new Map(performance.subjectBreakdown.map((s) => [s.subjectId, s.averageScorePercent]));

    // subjectBreakdown is sorted best-to-worst by PerformanceService, so the last entry
    // is the subject the student is scoring lowest in — used as the practice nudge below.
    const weakestSubject = performance.subjectBreakdown.length
      ? performance.subjectBreakdown[performance.subjectBreakdown.length - 1]
      : null;

    return {
      continueLearning: null,
      upcomingExam: null,
      subjectProgress: subjects.map((subject) => ({
        subjectId: subject.id,
        subjectName: subject.name,
        progressPercent: progressBySubjectId.get(subject.id) ?? 0,
      })),
      recommendedPractice: weakestSubject
        ? { title: `Practice ${weakestSubject.subjectName} — your weakest subject so far`, subjectId: weakestSubject.subjectId }
        : null,
      performance: { rank: performance.rank, streakDays: performance.streakDays },
    };
  }
}
