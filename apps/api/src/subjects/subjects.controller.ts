// Endpoints for browsing subjects (e.g. Physics, Bangla), optionally filtered by class
// tier (SSC/HSC) and student group (Science/Commerce/Arts). Listing is public; creating,
// updating, and deleting subjects is admin-only (used by the admin panel's content editor).
//
// Note: guards are applied per-route rather than at the class level (unlike
// LiveSessionsController) because GET /subjects must stay reachable without a login —
// gating the whole controller with JwtAuthGuard would 401 that public route too.

import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { SubjectsService } from './subjects.service';
import { ClassTier, StudentGroup } from '@prisma/client';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';
import { CreateSubjectDto } from './dto/create-subject.dto';
import { UpdateSubjectDto } from './dto/update-subject.dto';

@Controller('subjects')
export class SubjectsController {
  constructor(private readonly subjectsService: SubjectsService) {}

  // categoryId is the primary filter (the leaf category the student drilled into);
  // classTier/group remain as a legacy fallback for callers not yet migrated. All optional
  // query params. Only active subjects are returned — a subject an admin has disabled stays
  // in the database (with its chapters/content intact) but is invisible here. Public — no
  // auth required.
  @Get()
  findMany(
    @Query('categoryId') categoryId?: string,
    @Query('classTier') classTier?: ClassTier,
    @Query('group') group?: StudentGroup,
  ) {
    return this.subjectsService.findMany(categoryId, classTier, group);
  }

  // Subject chips (with MCQ/CQ counts) for the "টপিক ভিত্তিক প্রশ্ন" browse screen. Public.
  @Get('topic-summary')
  findTopicSummary(@Query('classTier') classTier?: ClassTier, @Query('group') group?: StudentGroup) {
    return this.subjectsService.findTopicSummary(classTier, group);
  }

  // Same filters as above, but includes disabled subjects too — the admin panel's list view,
  // which needs to see (and re-enable) everything, not just what's currently shown to
  // students. Admin-only.
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Get('all')
  findAllForAdmin(
    @Query('categoryId') categoryId?: string,
    @Query('classTier') classTier?: ClassTier,
    @Query('group') group?: StudentGroup,
  ) {
    return this.subjectsService.findAllForAdmin(categoryId, classTier, group);
  }

  // Creates a new subject. Admin-only, used by the admin panel's subject editor.
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Post()
  create(@Body() dto: CreateSubjectDto) {
    return this.subjectsService.create(dto);
  }

  // Updates an existing subject's fields. Admin-only.
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateSubjectDto) {
    return this.subjectsService.update(id, dto);
  }

  // Deletes a subject (and, via DB cascade, its chapters/exams). Admin-only.
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.subjectsService.remove(id);
  }
}
