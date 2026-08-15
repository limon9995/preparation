// Data access for mentor advice entries ("পরামর্শ") shown alongside routines.

import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateRoutineAdviceDto } from './dto/create-routine-advice.dto';
import { UpdateRoutineAdviceDto } from './dto/update-routine-advice.dto';

@Injectable()
export class RoutineAdviceService {
  constructor(private readonly prisma: PrismaService) {}

  findActive(mentorBrandId?: string) {
    return this.prisma.routineAdvice.findMany({
      where: {
        isActive: true,
        ...(mentorBrandId ? { mentorBrandId } : {}),
      },
      orderBy: { order: 'asc' },
    });
  }

  findAll() {
    return this.prisma.routineAdvice.findMany({ orderBy: { order: 'asc' } });
  }

  create(dto: CreateRoutineAdviceDto) {
    return this.prisma.routineAdvice.create({
      data: {
        title: dto.title,
        body: dto.body ?? null,
        fileUrl: dto.fileUrl ?? null,
        mentorBrandId: dto.mentorBrandId ?? null,
        order: dto.order ?? 0,
        isActive: dto.isActive ?? true,
      },
    });
  }

  async update(id: string, dto: UpdateRoutineAdviceDto) {
    await this.assertExists(id);
    return this.prisma.routineAdvice.update({
      where: { id },
      data: {
        ...(dto.title !== undefined ? { title: dto.title } : {}),
        ...(dto.body !== undefined ? { body: dto.body } : {}),
        ...(dto.fileUrl !== undefined ? { fileUrl: dto.fileUrl } : {}),
        ...(dto.mentorBrandId !== undefined ? { mentorBrandId: dto.mentorBrandId } : {}),
        ...(dto.order !== undefined ? { order: dto.order } : {}),
        ...(dto.isActive !== undefined ? { isActive: dto.isActive } : {}),
      },
    });
  }

  async remove(id: string) {
    await this.assertExists(id);
    await this.prisma.routineAdvice.delete({ where: { id } });
    return { ok: true };
  }

  private async assertExists(id: string) {
    const advice = await this.prisma.routineAdvice.findUnique({ where: { id } });
    if (!advice) throw new NotFoundException('Routine advice not found');
  }
}
