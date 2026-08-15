// Data access for the category hierarchy.

import { Injectable, NotFoundException } from '@nestjs/common';
import { ClassTier, StudentGroup } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';

@Injectable()
export class CategoriesService {
  constructor(private readonly prisma: PrismaService) {}

  // Returns the full top-level tree (Class 6-8 / SSC / HSC / Admission and every
  // descendant), each level ordered by its configured display order. Nested 3 levels deep
  // explicitly — the deepest real branch today is Admission -> Nursing -> BSc/Diploma —
  // rather than recursing indefinitely, since the category count is small (dozens) and a
  // fixed-depth include is simpler than a recursive CTE. Used by the admin panel, which
  // wants the whole tree in one fetch to render it recursively.
  //
  // When `classTier` is given (the mobile Home screen's case), the single top-level root
  // matching that tier (e.g. "HSC") is resolved and its children are returned as the
  // top-level array instead — the tier itself was already chosen at registration, so
  // there's no reason to show it as its own redundant tile, and every other tier's branch
  // (irrelevant to this student) is left out entirely rather than just displayed alongside.
  //
  // When `group` is also given (SSC/HSC students, who additionally picked Science/Arts/
  // Commerce), the same reasoning applies one level deeper: skip past the group picker too
  // and resolve straight to the student's own group leaf, so "Browse by category" shows
  // only what's actually relevant to them instead of their classmates' other two groups.
  async findTree(classTier?: ClassTier, group?: StudentGroup) {
    if (classTier) {
      const root = await this.prisma.category.findFirst({
        where: { parentId: null, kind: classTier },
        orderBy: { order: 'asc' },
      });
      if (!root) return [];

      if (group) {
        // Matches the `${tier}-${group}` slug convention seeded for every SSC/HSC group
        // leaf (e.g. "hsc-science") — see prisma/seed.ts.
        const groupCode = `${classTier.toLowerCase()}-${group.toLowerCase()}`;
        const leaf = await this.prisma.category.findUnique({
          where: { code: groupCode },
          include: { children: { orderBy: { order: 'asc' } } },
        });
        if (leaf) return [leaf];
      }

      return this.prisma.category.findMany({
        where: { parentId: root.id },
        orderBy: { order: 'asc' },
        include: { children: { orderBy: { order: 'asc' } } },
      });
    }

    return this.prisma.category.findMany({
      where: { parentId: null },
      orderBy: { order: 'asc' },
      include: {
        children: {
          orderBy: { order: 'asc' },
          include: { children: { orderBy: { order: 'asc' } } },
        },
      },
    });
  }

  // Returns the direct children of a category (one level), ordered by display order. Used
  // by the mobile drill-down screen to lazily fetch each level as the student taps deeper,
  // instead of pulling the whole tree like the admin panel does via findTree().
  // An empty result means `id` is a leaf — the caller should look up subjects for it instead.
  async findChildren(id: string) {
    const parent = await this.prisma.category.findUnique({ where: { id } });
    if (!parent) throw new NotFoundException('Category not found');

    return this.prisma.category.findMany({
      where: { parentId: id },
      orderBy: { order: 'asc' },
    });
  }

  // Creates a new category, optionally nested under a parent (used for the
  // self-referential Class 6-8 / SSC / HSC / Admission sub-category trees). Admin-only.
  create(dto: CreateCategoryDto) {
    return this.prisma.category.create({
      data: {
        name: dto.name,
        kind: dto.kind,
        code: dto.code ?? null,
        parentId: dto.parentId ?? null,
        order: dto.order ?? 0,
      },
    });
  }

  // Updates an existing category's fields. 404s if the category doesn't exist.
  async update(id: string, dto: UpdateCategoryDto) {
    const existing = await this.prisma.category.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Category not found');

    return this.prisma.category.update({
      where: { id },
      data: {
        ...(dto.name !== undefined ? { name: dto.name } : {}),
        ...(dto.kind !== undefined ? { kind: dto.kind } : {}),
        ...(dto.code !== undefined ? { code: dto.code } : {}),
        ...(dto.parentId !== undefined ? { parentId: dto.parentId } : {}),
        ...(dto.order !== undefined ? { order: dto.order } : {}),
      },
    });
  }

  // Deletes a category. Since Category is self-referential (parent/children) with
  // onDelete: Cascade on the parent relation (see schema.prisma), deleting a parent
  // automatically deletes its children at the database level — no manual recursion needed.
  async remove(id: string) {
    const existing = await this.prisma.category.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Category not found');

    return this.prisma.category.delete({ where: { id } });
  }
}
