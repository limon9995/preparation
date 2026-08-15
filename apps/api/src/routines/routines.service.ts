// Data access for routines (exam/class schedules, plus board announcements filed under
// the same model when boardName is set — see schema.prisma Routine comment).

import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Prisma, RoutineType } from '@prisma/client';
import { CreateRoutineDto } from './dto/create-routine.dto';
import { UpdateRoutineDto } from './dto/update-routine.dto';

// Prisma's Json columns need the Prisma.JsonNull sentinel for an explicit SQL NULL —
// a plain `null` is ambiguous with a JSON `null` literal, so it isn't accepted directly.
function toJsonInput(entries: CreateRoutineDto['entries']): Prisma.InputJsonValue | typeof Prisma.JsonNull {
  return entries ?? Prisma.JsonNull;
}

@Injectable()
export class RoutinesService {
  constructor(private readonly prisma: PrismaService) {}

  // Returns active routines, optionally filtered by type (EXAM/CLASS) and/or category.
  // Used by the public Quick Resources / Routine screen.
  findActive(type?: RoutineType, categoryId?: string) {
    return this.prisma.routine.findMany({
      where: {
        isActive: true,
        ...(type ? { type } : {}),
        ...(categoryId ? { categoryId } : {}),
      },
      orderBy: { order: 'asc' },
    });
  }

  // Every routine including inactive ones — for the admin panel's management list.
  findAll() {
    return this.prisma.routine.findMany({ orderBy: { order: 'asc' } });
  }

  create(dto: CreateRoutineDto) {
    return this.prisma.routine.create({
      data: {
        type: dto.type,
        categoryId: dto.categoryId ?? null,
        title: dto.title,
        boardName: dto.boardName ?? null,
        fileUrl: dto.fileUrl ?? null,
        entries: toJsonInput(dto.entries),
        order: dto.order ?? 0,
        isActive: dto.isActive ?? true,
      },
    });
  }

  async update(id: string, dto: UpdateRoutineDto) {
    await this.assertExists(id);
    return this.prisma.routine.update({
      where: { id },
      data: {
        ...(dto.type !== undefined ? { type: dto.type } : {}),
        ...(dto.categoryId !== undefined ? { categoryId: dto.categoryId } : {}),
        ...(dto.title !== undefined ? { title: dto.title } : {}),
        ...(dto.boardName !== undefined ? { boardName: dto.boardName } : {}),
        ...(dto.fileUrl !== undefined ? { fileUrl: dto.fileUrl } : {}),
        ...(dto.entries !== undefined ? { entries: toJsonInput(dto.entries) } : {}),
        ...(dto.order !== undefined ? { order: dto.order } : {}),
        ...(dto.isActive !== undefined ? { isActive: dto.isActive } : {}),
      },
    });
  }

  async remove(id: string) {
    await this.assertExists(id);
    await this.prisma.routine.delete({ where: { id } });
    return { ok: true };
  }

  private async assertExists(id: string) {
    const routine = await this.prisma.routine.findUnique({ where: { id } });
    if (!routine) throw new NotFoundException('Routine not found');
  }
}
