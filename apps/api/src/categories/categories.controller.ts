// Endpoints exposing the content category hierarchy (e.g. used to organize learning
// materials/resources by topic). Reading the tree is public; creating, updating, and
// deleting categories is admin-only (used by the admin panel's content editor).
//
// Note: guards are applied per-route rather than at the class level (unlike
// LiveSessionsController) because GET /categories must stay reachable without a login —
// gating the whole controller with JwtAuthGuard would 401 that public route too.

import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ClassTier, StudentGroup } from '@prisma/client';
import { CategoriesService } from './categories.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';

@Controller('categories')
export class CategoriesController {
  constructor(private readonly categoriesService: CategoriesService) {}

  // Full tree (Class 6-8 / SSC / HSC / Admission and every descendant, 3 levels deep) when
  // called with no query — used by the admin panel to render the whole tree in one fetch.
  // The mobile Home screen instead passes the signed-up student's own classTier (and group,
  // for SSC/HSC), which skips straight to that branch since the tier/group were already
  // chosen at registration — no reason to make them tap "HSC" then "Science" again just to
  // see they're the only relevant options. Public — no auth required.
  @Get()
  findTree(@Query('classTier') classTier?: ClassTier, @Query('group') group?: StudentGroup) {
    return this.categoriesService.findTree(classTier, group);
  }

  // One level of a category's children, fetched lazily as the student drills down
  // (e.g. Admission -> Nursing -> BSc Nursing/Diploma+Midwifery). Empty array = leaf,
  // meaning the caller should fetch subjects for this categoryId instead.
  // Public — no auth required.
  @Get(':id/children')
  findChildren(@Param('id') id: string) {
    return this.categoriesService.findChildren(id);
  }

  // Creates a new category, optionally nested under a parent. Admin-only.
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Post()
  create(@Body() dto: CreateCategoryDto) {
    return this.categoriesService.create(dto);
  }

  // Updates an existing category's fields. Admin-only.
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateCategoryDto) {
    return this.categoriesService.update(id, dto);
  }

  // Deletes a category (and, via DB cascade, its children). Admin-only.
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.categoriesService.remove(id);
  }
}
