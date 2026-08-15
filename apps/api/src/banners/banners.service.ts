// Data access for promotional banners: a public read of active banners for the home
// screen, plus admin CRUD (list-all, create, update, delete) for managing them from the
// admin panel.

import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBannerDto } from './dto/create-banner.dto';
import { UpdateBannerDto } from './dto/update-banner.dto';

@Injectable()
export class BannersService {
  constructor(private readonly prisma: PrismaService) {}

  // Returns only currently active banners (inactive/disabled ones are excluded),
  // ordered by their configured display order. Used by the public home screen.
  findActive() {
    return this.prisma.banner.findMany({
      where: { isActive: true },
      orderBy: { order: 'asc' },
    });
  }

  // Returns every banner, including inactive ones — used by the admin panel so admins
  // can see and re-enable banners that are currently hidden from students.
  findAll() {
    return this.prisma.banner.findMany({
      orderBy: { order: 'asc' },
    });
  }

  // Creates a new banner. All fields are optional at the DB level (a banner can start
  // as a blank slide and be filled in later), so we simply pass through whatever the
  // admin supplied.
  create(dto: CreateBannerDto) {
    return this.prisma.banner.create({ data: dto });
  }

  // Updates an existing banner. Throws 404 if it doesn't exist so the admin panel can
  // show a clear error instead of Prisma's raw "record not found" error.
  async update(id: string, dto: UpdateBannerDto) {
    await this.assertExists(id);
    return this.prisma.banner.update({ where: { id }, data: dto });
  }

  // Deletes a banner. Throws 404 if it doesn't exist.
  async remove(id: string) {
    await this.assertExists(id);
    await this.prisma.banner.delete({ where: { id } });
    return { ok: true };
  }

  // Shared existence check used by update/remove so both give a clean 404 instead of
  // a raw Prisma "record to update/delete not found" error.
  private async assertExists(id: string) {
    const banner = await this.prisma.banner.findUnique({ where: { id } });
    if (!banner) throw new NotFoundException('Banner not found');
  }
}
