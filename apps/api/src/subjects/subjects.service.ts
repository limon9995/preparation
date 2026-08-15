// Data access for subjects (e.g. Physics, Bangla) shown in the catalog.

import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ClassTier, StudentGroup } from '@prisma/client';
import { CreateSubjectDto } from './dto/create-subject.dto';
import { UpdateSubjectDto } from './dto/update-subject.dto';

@Injectable()
export class SubjectsService {
  constructor(private readonly prisma: PrismaService) {}

  // Filters subjects by categoryId when provided — the leaf category the student drilled
  // into (e.g. "SSC > Science", "Admission > Nursing > BSc Nursing"). Falls back to the
  // legacy classTier/group filter when categoryId is omitted, for callers not yet migrated
  // (e.g. HomeService's personalized summary, until StudentProfile gains a default category).
  // Results are ordered by their configured display order. Only active subjects — this is
  // the student-facing listing.
  findMany(categoryId?: string, classTier?: ClassTier, group?: StudentGroup) {
    return this.queryMany(categoryId, classTier, group, true);
  }

  // Same filters, but includes disabled subjects too — the admin panel's list view.
  findAllForAdmin(categoryId?: string, classTier?: ClassTier, group?: StudentGroup) {
    return this.queryMany(categoryId, classTier, group, false);
  }

  private queryMany(categoryId: string | undefined, classTier: ClassTier | undefined, group: StudentGroup | undefined, activeOnly: boolean) {
    if (categoryId) {
      return this.prisma.subject.findMany({
        where: { categoryId, ...(activeOnly ? { isActive: true } : {}) },
        orderBy: { order: 'asc' },
        include: { _count: { select: { chapters: true } } },
      });
    }

    return this.prisma.subject.findMany({
      where: {
        ...(classTier ? { classTier } : {}),
        ...(group ? { OR: [{ group }, { group: null }] } : {}),
        ...(activeOnly ? { isActive: true } : {}),
      },
      orderBy: { order: 'asc' },
      include: { _count: { select: { chapters: true } } },
    });
  }

  // Powers the "টপিক ভিত্তিক প্রশ্ন" (topic-based) browse screen's subject chips: each
  // subject's MCQ/CQ counts, summed across its chapters (Prisma's `_count` can't count
  // through a doubly-nested relation in one query, so this fetches chapter-level counts and
  // sums them in JS — fine at this scale, one query per subject list rather than per chapter).
  async findTopicSummary(classTier?: ClassTier, group?: StudentGroup) {
    const subjects = await this.prisma.subject.findMany({
      where: {
        isActive: true,
        ...(classTier ? { classTier } : {}),
        ...(group ? { OR: [{ group }, { group: null }] } : {}),
      },
      orderBy: { order: 'asc' },
      include: { chapters: { select: { _count: { select: { questions: true, cqQuestions: true } } } } },
    });

    return subjects.map((s) => ({
      id: s.id,
      name: s.name,
      mcqCount: s.chapters.reduce((sum, c) => sum + c._count.questions, 0),
      cqCount: s.chapters.reduce((sum, c) => sum + c._count.cqQuestions, 0),
    }));
  }

  // Creates a new subject. Admin-only, called from the admin panel's subject editor.
  // classTier/group are still required for now (legacy columns, not yet dropped — see
  // schema.prisma) but categoryId is the field that actually drives browse/drill-down.
  create(dto: CreateSubjectDto) {
    return this.prisma.subject.create({
      data: {
        name: dto.name,
        classTier: dto.classTier,
        group: dto.group ?? null,
        categoryId: dto.categoryId ?? null,
        order: dto.order ?? 0,
        isActive: dto.isActive ?? true,
      },
    });
  }

  // Updates an existing subject's fields. 404s if the subject doesn't exist so the
  // admin panel can surface a clear error instead of a silent no-op.
  async update(id: string, dto: UpdateSubjectDto) {
    const existing = await this.prisma.subject.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Subject not found');

    return this.prisma.subject.update({
      where: { id },
      data: {
        ...(dto.name !== undefined ? { name: dto.name } : {}),
        ...(dto.classTier !== undefined ? { classTier: dto.classTier } : {}),
        ...(dto.group !== undefined ? { group: dto.group } : {}),
        ...(dto.categoryId !== undefined ? { categoryId: dto.categoryId } : {}),
        ...(dto.order !== undefined ? { order: dto.order } : {}),
        ...(dto.isActive !== undefined ? { isActive: dto.isActive } : {}),
      },
    });
  }

  // Deletes a subject. Chapters and exams referencing this subject cascade-delete at the
  // database level (see Chapter.subject / Exam.subject onDelete: Cascade in schema.prisma),
  // so no manual cleanup of dependent rows is needed here.
  async remove(id: string) {
    const existing = await this.prisma.subject.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Subject not found');

    return this.prisma.subject.delete({ where: { id } });
  }
}
