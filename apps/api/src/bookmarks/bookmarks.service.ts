// A student's saved MCQ questions, for a "Bookmarked" review list (chorcha-style).
import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class BookmarksService {
  constructor(private readonly prisma: PrismaService) {}

  // Toggles a bookmark on/off for one question and returns the resulting state, so the
  // mobile client can flip a single icon without needing to know which state it started in.
  async toggle(userId: string, questionId: string) {
    const question = await this.prisma.question.findUnique({ where: { id: questionId } });
    if (!question) {
      throw new NotFoundException('Question not found');
    }

    const existing = await this.prisma.bookmark.findUnique({
      where: { userId_questionId: { userId, questionId } },
    });

    if (existing) {
      await this.prisma.bookmark.delete({ where: { id: existing.id } });
      return { bookmarked: false };
    }

    await this.prisma.bookmark.create({ data: { userId, questionId } });
    return { bookmarked: true };
  }

  // Lists the student's bookmarked questions, most-recently-bookmarked first, with enough
  // chapter/subject context for the mobile app to group/label them without extra round trips.
  async findMine(userId: string) {
    const bookmarks = await this.prisma.bookmark.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      include: { question: { include: { chapter: { include: { subject: true } } } } },
    });

    return bookmarks.map((b) => ({
      bookmarkId: b.id,
      bookmarkedAt: b.createdAt,
      question: {
        id: b.question.id,
        chapterId: b.question.chapterId,
        text: b.question.text,
        optionA: b.question.optionA,
        optionB: b.question.optionB,
        optionC: b.question.optionC,
        optionD: b.question.optionD,
        correctOption: b.question.correctOption,
        explanation: b.question.explanation,
        order: b.question.order,
      },
      chapterName: b.question.chapter.name,
      subjectName: b.question.chapter.subject.name,
    }));
  }
}
