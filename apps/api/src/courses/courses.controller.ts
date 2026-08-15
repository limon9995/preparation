// Endpoints for browsing courses (public) and the admin-only course management surface
// (CRUD + linked-subject builder), mirroring the exams module's shape.

import { Body, Controller, Delete, Get, Param, Patch, Post, Put, Query, UseGuards } from '@nestjs/common';
import { ClassTier, StudentGroup } from '@prisma/client';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';
import { CoursesService } from './courses.service';
import { CreateCourseDto } from './dto/create-course.dto';
import { UpdateCourseDto } from './dto/update-course.dto';
import { SetCourseSubjectsDto } from './dto/set-course-subjects.dto';

@Controller('courses')
export class CoursesController {
  constructor(private readonly coursesService: CoursesService) {}

  // Home screen's plain "available courses" list. classTier/group (the mobile Home screen
  // passes the signed-in student's own profile) narrow this to courses with at least one
  // linked subject in that tier — irrelevant-tier courses are left out rather than shown
  // alongside. Both optional so other callers keep seeing every active course. Public — no
  // auth required.
  @Get()
  findActive(@Query('classTier') classTier?: ClassTier, @Query('group') group?: StudentGroup) {
    return this.coursesService.findActive(classTier, group);
  }

  // Home screen's "Recommended for you" slider — same optional tier/group narrowing as
  // findActive() above. Public — no auth required.
  @Get('featured')
  findFeatured(@Query('classTier') classTier?: ClassTier, @Query('group') group?: StudentGroup) {
    return this.coursesService.findFeatured(classTier, group);
  }

  // Every course including inactive ones, for the admin panel. Admin-only.
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Get('all')
  findAll() {
    return this.coursesService.findAll();
  }

  // Course Details screen: metadata plus its linked subjects. Public — no auth required.
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.coursesService.findOne(id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Post()
  create(@Body() dto: CreateCourseDto) {
    return this.coursesService.create(dto);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateCourseDto) {
    return this.coursesService.update(id, dto);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.coursesService.remove(id);
  }

  // Replaces a course's full linked-subject set in one call. Admin-only.
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Put(':id/subjects')
  setSubjects(@Param('id') id: string, @Body() dto: SetCourseSubjectsDto) {
    return this.coursesService.setSubjects(id, dto);
  }
}
