// Data access for institution units (e.g. DU's "Unit A") — read-only listing for all users,
// plus admin-only CRUD used by the admin panel.
import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateInstitutionUnitDto } from './dto/create-institution-unit.dto';
import { UpdateInstitutionUnitDto } from './dto/update-institution-unit.dto';

@Injectable()
export class InstitutionUnitsService {
  constructor(private readonly prisma: PrismaService) {}

  // Lists an institution's active units in display order, with a count of their exam
  // papers. Student-facing.
  findByInstitution(institutionId: string) {
    return this.prisma.institutionUnit.findMany({
      where: { institutionId, isActive: true },
      orderBy: { order: 'asc' },
      include: { _count: { select: { exams: true } } },
    });
  }

  // Same as above, but includes disabled units too — the admin panel's list view.
  findAllByInstitutionForAdmin(institutionId: string) {
    return this.prisma.institutionUnit.findMany({
      where: { institutionId },
      orderBy: { order: 'asc' },
      include: { _count: { select: { exams: true } } },
    });
  }

  // Admin: creates a new unit under an institution. Verifies the institution exists first
  // so a bad institutionId fails with a clear 404 rather than a Prisma FK error.
  async create(institutionId: string, dto: CreateInstitutionUnitDto) {
    const institution = await this.prisma.institution.findUnique({ where: { id: institutionId } });
    if (!institution) throw new NotFoundException('Institution not found');

    return this.prisma.institutionUnit.create({
      data: {
        institutionId,
        name: dto.name,
        order: dto.order ?? 0,
        isActive: dto.isActive ?? true,
      },
    });
  }

  // Admin: partially updates a unit. 404s if it doesn't exist.
  async update(id: string, dto: UpdateInstitutionUnitDto) {
    await this.assertExists(id);
    return this.prisma.institutionUnit.update({ where: { id }, data: dto });
  }

  // Admin: deletes a unit (cascades to its exam papers via onDelete: Cascade).
  async remove(id: string) {
    await this.assertExists(id);
    await this.prisma.institutionUnit.delete({ where: { id } });
    return { ok: true };
  }

  private async assertExists(id: string) {
    const existing = await this.prisma.institutionUnit.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Institution unit not found');
    return existing;
  }
}
