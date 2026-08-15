// Data access for written admission-exam questions: public read access (by exam paper) plus
// admin-only single-question CRUD. Mirrors questions.service.ts (the MCQ equivalent) minus
// the bulk-import path.
import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateWrittenQuestionDto } from './dto/create-written-question.dto';
import { UpdateWrittenQuestionDto } from './dto/update-written-question.dto';

@Injectable()
export class WrittenQuestionsService {
  constructor(private readonly prisma: PrismaService) {}

  // Lists an exam paper's written questions in display order.
  findByExam(examId: string) {
    return this.prisma.writtenQuestion.findMany({
      where: { examId },
      orderBy: { order: 'asc' },
    });
  }

  // Admin: creates a single written question under an exam paper, appended after existing
  // ones unless an explicit order is given.
  async create(examId: string, dto: CreateWrittenQuestionDto) {
    await this.assertExamExists(examId);
    const order = dto.order ?? (await this.nextOrder(examId));
    return this.prisma.writtenQuestion.create({
      data: { examId, text: dto.text, answer: dto.answer ?? null, order },
    });
  }

  // Admin: partially updates a written question. 404s if it doesn't exist.
  async update(id: string, dto: UpdateWrittenQuestionDto) {
    await this.assertExists(id);
    return this.prisma.writtenQuestion.update({ where: { id }, data: dto });
  }

  // Admin: deletes a written question.
  async remove(id: string) {
    await this.assertExists(id);
    await this.prisma.writtenQuestion.delete({ where: { id } });
    return { ok: true };
  }

  private async nextOrder(examId: string): Promise<number> {
    const last = await this.prisma.writtenQuestion.findFirst({
      where: { examId },
      orderBy: { order: 'desc' },
      select: { order: true },
    });
    return (last?.order ?? -1) + 1;
  }

  private async assertExamExists(examId: string) {
    const exam = await this.prisma.exam.findUnique({ where: { id: examId } });
    if (!exam) throw new NotFoundException('Exam not found');
    return exam;
  }

  private async assertExists(id: string) {
    const existing = await this.prisma.writtenQuestion.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Written question not found');
    return existing;
  }
}
