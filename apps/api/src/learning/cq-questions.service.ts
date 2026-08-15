// Data access for CQ (Creative Question) content: public read access (by chapter, and by
// subject for the subject-wide "Exam Mode" browse) plus admin-only single-question CRUD.
import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCqQuestionDto } from './dto/create-cq-question.dto';
import { UpdateCqQuestionDto } from './dto/update-cq-question.dto';

@Injectable()
export class CqQuestionsService {
  constructor(private readonly prisma: PrismaService) {}

  // Lists a chapter's CQ questions in display order — backs chapter-scoped "Practice Mode".
  findByChapter(chapterId: string) {
    return this.prisma.cqQuestion.findMany({
      where: { chapterId },
      orderBy: { order: 'asc' },
    });
  }

  // Lists every CQ question across a subject's chapters — backs subject-wide "Exam Mode"
  // (the CQ equivalent of a Model Test, without the timed/scored exam-attempt machinery
  // that MCQ Model Tests use, since CQ answers aren't auto-gradable).
  findBySubject(subjectId: string) {
    return this.prisma.cqQuestion.findMany({
      where: { chapter: { subjectId } },
      orderBy: [{ chapter: { order: 'asc' } }, { order: 'asc' }],
    });
  }

  // Admin: creates a single CQ question under a chapter, appended after existing ones
  // unless an explicit order is given.
  async create(chapterId: string, dto: CreateCqQuestionDto) {
    await this.assertChapterExists(chapterId);
    const order = dto.order ?? (await this.nextOrder(chapterId));
    return this.prisma.cqQuestion.create({
      data: {
        chapterId,
        stimulus: dto.stimulus,
        knowledgeQuestion: dto.knowledgeQuestion,
        knowledgeAnswer: dto.knowledgeAnswer ?? null,
        comprehensionQuestion: dto.comprehensionQuestion,
        comprehensionAnswer: dto.comprehensionAnswer ?? null,
        applicationQuestion: dto.applicationQuestion,
        applicationAnswer: dto.applicationAnswer ?? null,
        higherOrderQuestion: dto.higherOrderQuestion,
        higherOrderAnswer: dto.higherOrderAnswer ?? null,
        order,
      },
    });
  }

  // Admin: partially updates a CQ question. 404s if it doesn't exist.
  async update(id: string, dto: UpdateCqQuestionDto) {
    await this.assertExists(id);
    return this.prisma.cqQuestion.update({ where: { id }, data: dto });
  }

  // Admin: deletes a CQ question.
  async remove(id: string) {
    await this.assertExists(id);
    await this.prisma.cqQuestion.delete({ where: { id } });
    return { ok: true };
  }

  // Computes the next `order` value for a new CQ question in a chapter, continuing from the
  // current highest order (rather than always appending at count, which would collide if
  // rows were ever deleted/reordered out of sequence).
  private async nextOrder(chapterId: string): Promise<number> {
    const last = await this.prisma.cqQuestion.findFirst({
      where: { chapterId },
      orderBy: { order: 'desc' },
      select: { order: true },
    });
    return (last?.order ?? -1) + 1;
  }

  private async assertChapterExists(chapterId: string) {
    const chapter = await this.prisma.chapter.findUnique({ where: { id: chapterId } });
    if (!chapter) throw new NotFoundException('Chapter not found');
    return chapter;
  }

  private async assertExists(id: string) {
    const existing = await this.prisma.cqQuestion.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('CQ question not found');
    return existing;
  }
}
