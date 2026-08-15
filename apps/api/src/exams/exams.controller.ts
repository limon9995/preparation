// REST endpoints for browsing available exams, kicking off an attempt on one, and
// (admin-only) managing the exam catalogue itself: creating/editing/deleting exams and
// building their question sets.
//
// Note: guards are applied per-route rather than at the class level (see the same
// choice in CategoriesController) because GET /exams and GET /exams/:id must stay
// reachable without a login — gating the whole controller with JwtAuthGuard would 401
// those public routes too.
import { Body, Controller, Delete, Get, Param, Patch, Post, Put, Query, UseGuards } from '@nestjs/common';
import { ClassTier, ExamType, StudentGroup } from '@prisma/client';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import type { RequestUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';
import { AttemptsService } from './attempts.service';
import { CreateExamDto } from './dto/create-exam.dto';
import { SetExamQuestionsDto } from './dto/set-exam-questions.dto';
import { UpdateExamDto } from './dto/update-exam.dto';
import { ExamsService } from './exams.service';

// Exposes exam catalogue browsing, the entry point into taking an exam, and the
// admin-only exam management surface (CRUD + question-set builder).
@Controller('exams')
export class ExamsController {
  constructor(
    private readonly examsService: ExamsService,
    private readonly attemptsService: AttemptsService,
  ) {}

  // Lists exams, optionally filtered by class tier, science/arts/commerce group, subject,
  // chapter, or exam type.
  @Get()
  findMany(
    @Query('classTier') classTier?: ClassTier,
    @Query('group') group?: StudentGroup,
    @Query('subjectId') subjectId?: string,
    @Query('chapterId') chapterId?: string,
    @Query('institutionUnitId') institutionUnitId?: string,
    @Query('type') type?: ExamType,
  ) {
    return this.examsService.findMany({ classTier, group, subjectId, chapterId, institutionUnitId, type });
  }

  // Fetches a single exam's metadata (does not include questions — see AttemptsService for that).
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.examsService.findOne(id);
  }

  // Starts (or resumes) the current user's attempt on this exam.
  @UseGuards(JwtAuthGuard)
  @Post(':id/attempts')
  startAttempt(@Param('id') id: string, @CurrentUser() user: RequestUser) {
    return this.attemptsService.startOrResume(id, user.id);
  }

  // Creates a new exam. Admin-only.
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Post()
  create(@Body() dto: CreateExamDto) {
    return this.examsService.create(dto);
  }

  // Updates an existing exam's fields. Admin-only.
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateExamDto) {
    return this.examsService.update(id, dto);
  }

  // Deletes an exam (and, via DB cascade, its questions/attempts/live sessions). Admin-only.
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.examsService.remove(id);
  }

  // Replaces an exam's full question set (which questions, order, marks) in one call.
  // Admin-only — used by the admin panel's "build this exam" screen.
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Put(':id/questions')
  setQuestions(@Param('id') id: string, @Body() dto: SetExamQuestionsDto) {
    return this.examsService.setExamQuestions(id, dto);
  }
}
