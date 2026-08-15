// Data access for chapters and the two content types nested under them (study materials,
// video classes): read-only listing/detail for all users, plus admin-only CRUD used by the
// admin panel to manage curriculum content.
import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateChapterDto } from './dto/create-chapter.dto';
import { UpdateChapterDto } from './dto/update-chapter.dto';
import { CreateStudyMaterialDto } from './dto/create-study-material.dto';
import { UpdateStudyMaterialDto } from './dto/update-study-material.dto';
import { CreateVideoClassDto } from './dto/create-video-class.dto';
import { UpdateVideoClassDto } from './dto/update-video-class.dto';

@Injectable()
export class ChaptersService {
  constructor(private readonly prisma: PrismaService) {}

  // Lists a subject's active chapters in display order, with counts of their
  // questions/materials/videos. Student-facing — disabled chapters are left out.
  findBySubject(subjectId: string) {
    return this.prisma.chapter.findMany({
      where: { subjectId, isActive: true },
      orderBy: { order: 'asc' },
      include: { _count: { select: { questions: true, cqQuestions: true, studyMaterials: true, videoClasses: true } } },
    });
  }

  // Same as above, but includes disabled chapters too — the admin panel's list view.
  findAllBySubjectForAdmin(subjectId: string) {
    return this.prisma.chapter.findMany({
      where: { subjectId },
      orderBy: { order: 'asc' },
      include: { _count: { select: { questions: true, cqQuestions: true, studyMaterials: true, videoClasses: true } } },
    });
  }

  // Fetches one chapter with its ordered study materials and video classes; 404s if missing.
  async findOne(chapterId: string) {
    const chapter = await this.prisma.chapter.findUnique({
      where: { id: chapterId },
      include: {
        studyMaterials: { orderBy: { order: 'asc' } },
        videoClasses: { orderBy: { order: 'asc' } },
        _count: { select: { questions: true, cqQuestions: true } },
      },
    });
    if (!chapter) {
      throw new NotFoundException('Chapter not found');
    }
    return chapter;
  }

  // Admin: creates a new chapter under a subject. Verifies the subject exists first so
  // a bad subjectId fails with a clear 404 rather than a Prisma FK error.
  async create(subjectId: string, dto: CreateChapterDto) {
    const subject = await this.prisma.subject.findUnique({ where: { id: subjectId } });
    if (!subject) throw new NotFoundException('Subject not found');

    return this.prisma.chapter.create({
      data: { subjectId, name: dto.name, order: dto.order ?? 0, isActive: dto.isActive ?? true },
    });
  }

  // Admin: partially updates a chapter's name/order/isActive. 404s if the chapter doesn't exist.
  async update(chapterId: string, dto: UpdateChapterDto) {
    await this.assertChapterExists(chapterId);
    return this.prisma.chapter.update({ where: { id: chapterId }, data: dto });
  }

  // Admin: deletes a chapter. Cascades to its study materials/video classes/questions
  // per the `onDelete: Cascade` relations in schema.prisma.
  async remove(chapterId: string) {
    await this.assertChapterExists(chapterId);
    await this.prisma.chapter.delete({ where: { id: chapterId } });
    return { ok: true };
  }

  // Admin: attaches a study material (PDF/note/link) to a chapter.
  async createStudyMaterial(chapterId: string, dto: CreateStudyMaterialDto) {
    await this.assertChapterExists(chapterId);
    return this.prisma.studyMaterial.create({
      data: {
        chapterId,
        title: dto.title,
        type: dto.type,
        fileUrl: dto.fileUrl,
        order: dto.order ?? 0,
      },
    });
  }

  // Admin: partially updates a study material. 404s if it doesn't exist.
  async updateStudyMaterial(id: string, dto: UpdateStudyMaterialDto) {
    const existing = await this.prisma.studyMaterial.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Study material not found');
    return this.prisma.studyMaterial.update({ where: { id }, data: dto });
  }

  // Admin: deletes a study material.
  async removeStudyMaterial(id: string) {
    const existing = await this.prisma.studyMaterial.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Study material not found');
    await this.prisma.studyMaterial.delete({ where: { id } });
    return { ok: true };
  }

  // Admin: attaches a video class to a chapter.
  async createVideoClass(chapterId: string, dto: CreateVideoClassDto) {
    await this.assertChapterExists(chapterId);
    return this.prisma.videoClass.create({
      data: {
        chapterId,
        title: dto.title,
        videoUrl: dto.videoUrl,
        durationMinutes: dto.durationMinutes ?? null,
        thumbnailUrl: dto.thumbnailUrl ?? null,
        order: dto.order ?? 0,
      },
    });
  }

  // Admin: partially updates a video class. 404s if it doesn't exist.
  async updateVideoClass(id: string, dto: UpdateVideoClassDto) {
    const existing = await this.prisma.videoClass.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Video class not found');
    return this.prisma.videoClass.update({ where: { id }, data: dto });
  }

  // Admin: deletes a video class.
  async removeVideoClass(id: string) {
    const existing = await this.prisma.videoClass.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Video class not found');
    await this.prisma.videoClass.delete({ where: { id } });
    return { ok: true };
  }

  // Shared existence check used before mutating a chapter or creating children under it.
  private async assertChapterExists(chapterId: string) {
    const chapter = await this.prisma.chapter.findUnique({ where: { id: chapterId } });
    if (!chapter) throw new NotFoundException('Chapter not found');
    return chapter;
  }
}
