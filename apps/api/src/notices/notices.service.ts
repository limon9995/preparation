// Data access for notices/announcements (home screen's "Notice" Quick Resources tile).

import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { NoticeCategory } from '@prisma/client';
import { CreateNoticeDto } from './dto/create-notice.dto';
import { UpdateNoticeDto } from './dto/update-notice.dto';

@Injectable()
export class NoticesService {
  constructor(private readonly prisma: PrismaService) {}

  // Returns active notices, optionally filtered by category, newest first.
  findActive(category?: NoticeCategory) {
    return this.prisma.notice.findMany({
      where: {
        isActive: true,
        ...(category ? { category } : {}),
      },
      orderBy: [{ order: 'asc' }, { publishedAt: 'desc' }],
    });
  }

  findAll() {
    return this.prisma.notice.findMany({ orderBy: [{ order: 'asc' }, { publishedAt: 'desc' }] });
  }

  create(dto: CreateNoticeDto) {
    return this.prisma.notice.create({
      data: {
        title: dto.title,
        body: dto.body ?? null,
        fileUrl: dto.fileUrl ?? null,
        category: dto.category ?? 'GENERAL',
        order: dto.order ?? 0,
        isActive: dto.isActive ?? true,
      },
    });
  }

  async update(id: string, dto: UpdateNoticeDto) {
    await this.assertExists(id);
    return this.prisma.notice.update({
      where: { id },
      data: {
        ...(dto.title !== undefined ? { title: dto.title } : {}),
        ...(dto.body !== undefined ? { body: dto.body } : {}),
        ...(dto.fileUrl !== undefined ? { fileUrl: dto.fileUrl } : {}),
        ...(dto.category !== undefined ? { category: dto.category } : {}),
        ...(dto.order !== undefined ? { order: dto.order } : {}),
        ...(dto.isActive !== undefined ? { isActive: dto.isActive } : {}),
      },
    });
  }

  async remove(id: string) {
    await this.assertExists(id);
    await this.prisma.notice.delete({ where: { id } });
    return { ok: true };
  }

  private async assertExists(id: string) {
    const notice = await this.prisma.notice.findUnique({ where: { id } });
    if (!notice) throw new NotFoundException('Notice not found');
  }
}
