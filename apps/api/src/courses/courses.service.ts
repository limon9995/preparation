// Data access for courses — premium bundles over existing Subjects (via CourseSubject),
// not a parallel content tree. Course *content* is whatever's already in the linked
// subjects' chapters/materials/questions/exams; this service only manages the bundle
// itself and which subjects it points at.

import { Injectable, NotFoundException } from '@nestjs/common';
import { ClassTier, Prisma, StudentGroup } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCourseDto } from './dto/create-course.dto';
import { UpdateCourseDto } from './dto/update-course.dto';
import { SetCourseSubjectsDto } from './dto/set-course-subjects.dto';

@Injectable()
export class CoursesService {
  constructor(private readonly prisma: PrismaService) {}

  // A course has no classTier/group of its own — it only reaches those through the
  // Subjects it bundles (via CourseSubject). "Relevant to this student" means at least one
  // linked subject matches their tier (and, when the subject has a group set, their group
  // too — a null group on the subject means "common to every group", same rule findMany()
  // in subjects.service.ts already uses).
  private subjectTierFilter(classTier?: ClassTier, group?: StudentGroup): Prisma.CourseWhereInput {
    if (!classTier) return {};
    return {
      subjects: {
        some: {
          subject: {
            classTier,
            ...(group ? { OR: [{ group }, { group: null }] } : {}),
          },
        },
      },
    };
  }

  // Active courses, ordered — the Home screen's plain "available courses" list.
  async findActive(classTier?: ClassTier, group?: StudentGroup) {
    const courses = await this.prisma.course.findMany({
      where: { isActive: true, ...this.subjectTierFilter(classTier, group) },
      orderBy: { order: 'asc' },
      include: { _count: { select: { subjects: true } } },
    });
    return courses.map(this.toListItem);
  }

  // Active + featured courses — the Home screen's "Recommended for you" slider.
  async findFeatured(classTier?: ClassTier, group?: StudentGroup) {
    const courses = await this.prisma.course.findMany({
      where: { isActive: true, isFeatured: true, ...this.subjectTierFilter(classTier, group) },
      orderBy: { order: 'asc' },
      include: { _count: { select: { subjects: true } } },
    });
    return courses.map(this.toListItem);
  }

  // Every course including inactive ones — for the admin panel's management list.
  async findAll() {
    const courses = await this.prisma.course.findMany({
      orderBy: { order: 'asc' },
      include: { _count: { select: { subjects: true } } },
    });
    return courses.map(this.toListItem);
  }

  // Full detail for the Course Details screen: metadata plus its linked subjects, each an
  // entry point back into the normal chapter/question-bank/exam drill-down.
  async findOne(id: string) {
    const course = await this.prisma.course.findUnique({
      where: { id },
      include: { subjects: { include: { subject: true }, orderBy: { order: 'asc' } } },
    });
    if (!course) throw new NotFoundException('Course not found');

    return {
      id: course.id,
      title: course.title,
      description: course.description,
      imageUrl: course.imageUrl,
      isPremium: course.isPremium,
      isFeatured: course.isFeatured,
      price: course.price,
      order: course.order,
      isActive: course.isActive,
      subjects: course.subjects.map((cs) => ({ subjectId: cs.subjectId, subjectName: cs.subject.name, order: cs.order })),
    };
  }

  create(dto: CreateCourseDto) {
    return this.prisma.course.create({
      data: {
        title: dto.title,
        description: dto.description ?? null,
        imageUrl: dto.imageUrl ?? null,
        isPremium: dto.isPremium ?? true,
        isFeatured: dto.isFeatured ?? false,
        price: dto.price ?? null,
        order: dto.order ?? 0,
        isActive: dto.isActive ?? true,
      },
    });
  }

  async update(id: string, dto: UpdateCourseDto) {
    await this.assertExists(id);
    return this.prisma.course.update({
      where: { id },
      data: {
        ...(dto.title !== undefined ? { title: dto.title } : {}),
        ...(dto.description !== undefined ? { description: dto.description } : {}),
        ...(dto.imageUrl !== undefined ? { imageUrl: dto.imageUrl } : {}),
        ...(dto.isPremium !== undefined ? { isPremium: dto.isPremium } : {}),
        ...(dto.isFeatured !== undefined ? { isFeatured: dto.isFeatured } : {}),
        ...(dto.price !== undefined ? { price: dto.price } : {}),
        ...(dto.order !== undefined ? { order: dto.order } : {}),
        ...(dto.isActive !== undefined ? { isActive: dto.isActive } : {}),
      },
    });
  }

  async remove(id: string) {
    await this.assertExists(id);
    await this.prisma.course.delete({ where: { id } });
    return { ok: true };
  }

  // Replaces a course's entire linked-subject set in one transaction — same "wipe and
  // recreate" approach as ExamsService.setExamQuestions, for the same reason: simpler
  // than incremental add/remove/reorder for a UI where the admin picks a fresh list.
  async setSubjects(id: string, dto: SetCourseSubjectsDto) {
    await this.assertExists(id);
    await this.prisma.$transaction([
      this.prisma.courseSubject.deleteMany({ where: { courseId: id } }),
      this.prisma.courseSubject.createMany({
        data: dto.subjects.map((s) => ({ courseId: id, subjectId: s.subjectId, order: s.order })),
      }),
    ]);
    return { ok: true };
  }

  private toListItem(course: { id: string; title: string; description: string | null; imageUrl: string | null; isPremium: boolean; isFeatured: boolean; price: number | null; order: number; isActive: boolean; _count: { subjects: number } }) {
    return {
      id: course.id,
      title: course.title,
      description: course.description,
      imageUrl: course.imageUrl,
      isPremium: course.isPremium,
      isFeatured: course.isFeatured,
      price: course.price,
      order: course.order,
      isActive: course.isActive,
      subjectCount: course._count.subjects,
    };
  }

  private async assertExists(id: string) {
    const course = await this.prisma.course.findUnique({ where: { id } });
    if (!course) throw new NotFoundException('Course not found');
  }
}
