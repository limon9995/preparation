// Data access for institutions (e.g. DU, BUP) whose past admission papers are archived —
// read-only listing for all users, plus admin-only CRUD used by the admin panel.
import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateInstitutionDto } from './dto/create-institution.dto';
import { UpdateInstitutionDto } from './dto/update-institution.dto';

@Injectable()
export class InstitutionsService {
  constructor(private readonly prisma: PrismaService) {}

  // Lists active institutions in display order, with a count of their units. Student-facing.
  findMany() {
    return this.prisma.institution.findMany({
      where: { isActive: true },
      orderBy: { order: 'asc' },
      include: { _count: { select: { units: true } } },
    });
  }

  // Same as above, but includes disabled institutions too — the admin panel's list view.
  findAllForAdmin() {
    return this.prisma.institution.findMany({
      orderBy: { order: 'asc' },
      include: { _count: { select: { units: true } } },
    });
  }

  // Fetches a single institution by id, 404s if it doesn't exist.
  async findOne(id: string) {
    const institution = await this.prisma.institution.findUnique({
      where: { id },
      include: { _count: { select: { units: true } } },
    });
    if (!institution) throw new NotFoundException('Institution not found');
    return institution;
  }

  // Admin: creates a new institution.
  create(dto: CreateInstitutionDto) {
    return this.prisma.institution.create({
      data: {
        name: dto.name,
        logoUrl: dto.logoUrl ?? null,
        order: dto.order ?? 0,
        isActive: dto.isActive ?? true,
      },
    });
  }

  // Admin: partially updates an institution. 404s if it doesn't exist.
  async update(id: string, dto: UpdateInstitutionDto) {
    await this.assertExists(id);
    return this.prisma.institution.update({ where: { id }, data: dto });
  }

  // Admin: deletes an institution (cascades to its units, and their exam papers, via
  // onDelete: Cascade in schema.prisma).
  async remove(id: string) {
    await this.assertExists(id);
    await this.prisma.institution.delete({ where: { id } });
    return { ok: true };
  }

  private async assertExists(id: string) {
    const existing = await this.prisma.institution.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Institution not found');
    return existing;
  }
}
