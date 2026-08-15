// Data access for "Our Team" cards.

import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTeamMemberDto } from './dto/create-team-member.dto';
import { UpdateTeamMemberDto } from './dto/update-team-member.dto';

@Injectable()
export class TeamService {
  constructor(private readonly prisma: PrismaService) {}

  findActive() {
    return this.prisma.teamMember.findMany({ where: { isActive: true }, orderBy: { order: 'asc' } });
  }

  findAll() {
    return this.prisma.teamMember.findMany({ orderBy: { order: 'asc' } });
  }

  create(dto: CreateTeamMemberDto) {
    return this.prisma.teamMember.create({
      data: {
        name: dto.name,
        roleTag: dto.roleTag,
        bio: dto.bio ?? null,
        photoUrl: dto.photoUrl ?? null,
        order: dto.order ?? 0,
        isActive: dto.isActive ?? true,
      },
    });
  }

  async update(id: string, dto: UpdateTeamMemberDto) {
    await this.assertExists(id);
    return this.prisma.teamMember.update({
      where: { id },
      data: {
        ...(dto.name !== undefined ? { name: dto.name } : {}),
        ...(dto.roleTag !== undefined ? { roleTag: dto.roleTag } : {}),
        ...(dto.bio !== undefined ? { bio: dto.bio } : {}),
        ...(dto.photoUrl !== undefined ? { photoUrl: dto.photoUrl } : {}),
        ...(dto.order !== undefined ? { order: dto.order } : {}),
        ...(dto.isActive !== undefined ? { isActive: dto.isActive } : {}),
      },
    });
  }

  async remove(id: string) {
    await this.assertExists(id);
    await this.prisma.teamMember.delete({ where: { id } });
    return { ok: true };
  }

  private async assertExists(id: string) {
    const member = await this.prisma.teamMember.findUnique({ where: { id } });
    if (!member) throw new NotFoundException('Team member not found');
  }
}
