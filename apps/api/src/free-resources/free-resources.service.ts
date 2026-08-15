// Data access for free study resources: a public read of active resources for the home
// screen, plus admin CRUD (list-all, create, update, delete) for managing them from the
// admin panel.

import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateFreeResourceDto } from './dto/create-free-resource.dto';
import { UpdateFreeResourceDto } from './dto/update-free-resource.dto';

@Injectable()
export class FreeResourcesService {
  constructor(private readonly prisma: PrismaService) {}

  // Returns only currently active free resources, ordered by their configured
  // display order. Used by the public home screen.
  findActive() {
    return this.prisma.freeResource.findMany({
      where: { isActive: true },
      orderBy: { order: 'asc' },
    });
  }

  // Returns every free resource, including inactive ones — used by the admin panel so
  // admins can see and re-enable resources currently hidden from students.
  findAll() {
    return this.prisma.freeResource.findMany({
      orderBy: { order: 'asc' },
    });
  }

  // Creates a new free resource.
  create(dto: CreateFreeResourceDto) {
    return this.prisma.freeResource.create({ data: dto });
  }

  // Updates an existing free resource. Throws 404 if it doesn't exist so the admin
  // panel can show a clear error instead of Prisma's raw "record not found" error.
  async update(id: string, dto: UpdateFreeResourceDto) {
    await this.assertExists(id);
    return this.prisma.freeResource.update({ where: { id }, data: dto });
  }

  // Deletes a free resource. Throws 404 if it doesn't exist.
  async remove(id: string) {
    await this.assertExists(id);
    await this.prisma.freeResource.delete({ where: { id } });
    return { ok: true };
  }

  // Shared existence check used by update/remove so both give a clean 404 instead of
  // a raw Prisma "record to update/delete not found" error.
  private async assertExists(id: string) {
    const resource = await this.prisma.freeResource.findUnique({ where: { id } });
    if (!resource) throw new NotFoundException('Free resource not found');
  }
}
