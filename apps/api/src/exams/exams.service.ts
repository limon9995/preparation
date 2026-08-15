// Access to the exam catalogue: listing/reading exams (public) plus admin-only
// create/update/delete and question-set management. Attempt-taking logic (starting,
// answering, scoring) lives in AttemptsService, not here.
import { Injectable, NotFoundException } from '@nestjs/common';
import { ClassTier, ExamType, StudentGroup } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateExamDto } from './dto/create-exam.dto';
import { UpdateExamDto } from './dto/update-exam.dto';
import { SetExamQuestionsDto } from './dto/set-exam-questions.dto';

@Injectable()
export class ExamsService {
  constructor(private readonly prisma: PrismaService) {}

  // Lists exams matching the given filters. Exams with no subject (e.g. mock/mixed exams)
  // are always included regardless of classTier/group, since they aren't tied to one subject.
  // chapterId scopes to a single chapter's exams (e.g. MCQ Practice, seeded one-per-chapter);
  // subjectId alone scopes to a whole subject's exams (e.g. Model Test, which aggregates
  // every chapter) — used together by the chapter leaf's "3 modes" (Question Bank/Practice/
  // Exam Mode) screen to fetch each mode's exam list without over- or under-scoping it.
  async findMany(filters: {
    classTier?: ClassTier;
    group?: StudentGroup;
    subjectId?: string;
    chapterId?: string;
    institutionUnitId?: string;
    type?: ExamType;
  }) {
    const exams = await this.prisma.exam.findMany({
      where: {
        ...(filters.subjectId ? { subjectId: filters.subjectId } : {}),
        ...(filters.chapterId ? { chapterId: filters.chapterId } : {}),
        ...(filters.institutionUnitId ? { institutionUnitId: filters.institutionUnitId } : {}),
        ...(filters.type ? { type: filters.type } : {}),
        ...(filters.classTier
          ? {
              // Match exams with no subject at all, OR exams whose subject belongs to the
              // requested class tier and (if given) either the requested group or no group
              // restriction (subjects shared across groups, e.g. common subjects).
              OR: [
                { subjectId: null },
                {
                  subject: {
                    classTier: filters.classTier,
                    ...(filters.group ? { OR: [{ group: filters.group }, { group: null }] } : {}),
                  },
                },
              ],
            }
          : {}),
      },
      include: {
        subject: true,
        chapter: true,
        institutionUnit: { include: { institution: true } },
        _count: { select: { examQuestions: true, writtenQuestions: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    return exams.map((e) => ({
      id: e.id,
      title: e.title,
      type: e.type,
      subjectId: e.subjectId,
      subjectName: e.subject?.name ?? null,
      chapterId: e.chapterId,
      chapterName: e.chapter?.name ?? null,
      institutionUnitId: e.institutionUnitId,
      institutionName: e.institutionUnit?.institution.name ?? null,
      unitName: e.institutionUnit?.name ?? null,
      examDate: e.examDate?.toISOString() ?? null,
      durationMinutes: e.durationMinutes,
      isPremium: e.isPremium,
      // Exactly one of these is ever nonzero — an exam is either an MCQ paper (examQuestions)
      // or a written paper (writtenQuestions), never both.
      questionCount: e._count.examQuestions + e._count.writtenQuestions,
    }));
  }

  // Fetches a single exam's metadata by id, 404s if it doesn't exist.
  async findOne(examId: string) {
    const exam = await this.prisma.exam.findUnique({
      where: { id: examId },
      include: {
        subject: true,
        chapter: true,
        institutionUnit: { include: { institution: true } },
        _count: { select: { examQuestions: true, writtenQuestions: true } },
      },
    });
    if (!exam) throw new NotFoundException('Exam not found');

    return {
      id: exam.id,
      title: exam.title,
      type: exam.type,
      subjectId: exam.subjectId,
      subjectName: exam.subject?.name ?? null,
      chapterId: exam.chapterId,
      chapterName: exam.chapter?.name ?? null,
      institutionUnitId: exam.institutionUnitId,
      institutionName: exam.institutionUnit?.institution.name ?? null,
      unitName: exam.institutionUnit?.name ?? null,
      examDate: exam.examDate?.toISOString() ?? null,
      durationMinutes: exam.durationMinutes,
      isPremium: exam.isPremium,
      questionCount: exam._count.examQuestions + exam._count.writtenQuestions,
    };
  }

  // Creates a new exam shell (no questions yet — those are attached separately via
  // setExamQuestions). Admin-only.
  create(dto: CreateExamDto) {
    return this.prisma.exam.create({
      data: {
        title: dto.title,
        type: dto.type,
        subjectId: dto.subjectId ?? null,
        chapterId: dto.chapterId ?? null,
        institutionUnitId: dto.institutionUnitId ?? null,
        examDate: dto.examDate ? new Date(dto.examDate) : null,
        durationMinutes: dto.durationMinutes,
        isPremium: dto.isPremium ?? false,
      },
    });
  }

  // Updates an existing exam's fields. Only the fields present on the DTO are touched,
  // so a partial patch (e.g. just isPremium) doesn't clobber the rest. 404s if missing.
  async update(examId: string, dto: UpdateExamDto) {
    const existing = await this.prisma.exam.findUnique({ where: { id: examId } });
    if (!existing) throw new NotFoundException('Exam not found');

    return this.prisma.exam.update({
      where: { id: examId },
      data: {
        ...(dto.title !== undefined ? { title: dto.title } : {}),
        ...(dto.type !== undefined ? { type: dto.type } : {}),
        ...(dto.subjectId !== undefined ? { subjectId: dto.subjectId } : {}),
        ...(dto.chapterId !== undefined ? { chapterId: dto.chapterId } : {}),
        ...(dto.institutionUnitId !== undefined ? { institutionUnitId: dto.institutionUnitId } : {}),
        ...(dto.examDate !== undefined ? { examDate: dto.examDate ? new Date(dto.examDate) : null } : {}),
        ...(dto.durationMinutes !== undefined ? { durationMinutes: dto.durationMinutes } : {}),
        ...(dto.isPremium !== undefined ? { isPremium: dto.isPremium } : {}),
      },
    });
  }

  // Deletes an exam. Cascades (via schema.prisma onDelete: Cascade) remove its
  // ExamQuestion, ExamAttempt, and LiveSession rows along with it. 404s if missing.
  async remove(examId: string) {
    const existing = await this.prisma.exam.findUnique({ where: { id: examId } });
    if (!existing) throw new NotFoundException('Exam not found');

    return this.prisma.exam.delete({ where: { id: examId } });
  }

  // Replaces an exam's entire question set in one transaction: wipes the existing
  // ExamQuestion rows for this exam and recreates them from the given list. This
  // "replace the whole set" approach is simpler than incremental add/remove/reorder
  // for a UI where the admin picks a fresh list of questions and their order/marks.
  async setExamQuestions(examId: string, dto: SetExamQuestionsDto) {
    const exam = await this.prisma.exam.findUnique({ where: { id: examId } });
    if (!exam) throw new NotFoundException('Exam not found');

    await this.prisma.$transaction([
      this.prisma.examQuestion.deleteMany({ where: { examId } }),
      this.prisma.examQuestion.createMany({
        data: dto.questions.map((q) => ({
          examId,
          questionId: q.questionId,
          order: q.order,
          marks: q.marks,
        })),
      }),
    ]);

    return { ok: true };
  }
}
