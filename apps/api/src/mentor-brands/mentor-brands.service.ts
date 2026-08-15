// Data access for mentor brands ("Join with us" section).

import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateMentorBrandDto } from './dto/create-mentor-brand.dto';
import { UpdateMentorBrandDto } from './dto/update-mentor-brand.dto';

@Injectable()
export class MentorBrandsService {
  constructor(private readonly prisma: PrismaService) {}

  findActive() {
    return this.prisma.mentorBrand.findMany({ where: { isActive: true }, orderBy: { order: 'asc' } });
  }

  findAll() {
    return this.prisma.mentorBrand.findMany({ orderBy: { order: 'asc' } });
  }

  create(dto: CreateMentorBrandDto) {
    return this.prisma.mentorBrand.create({
      data: {
        name: dto.name,
        subjectTag: dto.subjectTag ?? null,
        logoUrl: dto.logoUrl ?? null,
        fbPageUrl: dto.fbPageUrl ?? null,
        fbGroupUrl: dto.fbGroupUrl ?? null,
        youtubeUrl: dto.youtubeUrl ?? null,
        telegramUrl: dto.telegramUrl ?? null,
        whatsappUrl: dto.whatsappUrl ?? null,
        order: dto.order ?? 0,
        isActive: dto.isActive ?? true,
      },
    });
  }

  async update(id: string, dto: UpdateMentorBrandDto) {
    await this.assertExists(id);
    return this.prisma.mentorBrand.update({
      where: { id },
      data: {
        ...(dto.name !== undefined ? { name: dto.name } : {}),
        ...(dto.subjectTag !== undefined ? { subjectTag: dto.subjectTag } : {}),
        ...(dto.logoUrl !== undefined ? { logoUrl: dto.logoUrl } : {}),
        ...(dto.fbPageUrl !== undefined ? { fbPageUrl: dto.fbPageUrl } : {}),
        ...(dto.fbGroupUrl !== undefined ? { fbGroupUrl: dto.fbGroupUrl } : {}),
        ...(dto.youtubeUrl !== undefined ? { youtubeUrl: dto.youtubeUrl } : {}),
        ...(dto.telegramUrl !== undefined ? { telegramUrl: dto.telegramUrl } : {}),
        ...(dto.whatsappUrl !== undefined ? { whatsappUrl: dto.whatsappUrl } : {}),
        ...(dto.order !== undefined ? { order: dto.order } : {}),
        ...(dto.isActive !== undefined ? { isActive: dto.isActive } : {}),
      },
    });
  }

  async remove(id: string) {
    await this.assertExists(id);
    await this.prisma.mentorBrand.delete({ where: { id } });
    return { ok: true };
  }

  private async assertExists(id: string) {
    const brand = await this.prisma.mentorBrand.findUnique({ where: { id } });
    if (!brand) throw new NotFoundException('Mentor brand not found');
  }
}
