// REST endpoints for CQ (Creative Question) content. Listing stays public (chapter-scoped for
// Practice Mode, subject-scoped for Exam Mode); create/update/delete are admin-only.
import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';
import { CqQuestionsService } from './cq-questions.service';
import { CreateCqQuestionDto } from './dto/create-cq-question.dto';
import { UpdateCqQuestionDto } from './dto/update-cq-question.dto';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller()
export class CqQuestionsController {
  constructor(private readonly cqQuestionsService: CqQuestionsService) {}

  // Lists all CQ questions in a chapter, in display order. Public.
  @Get('chapters/:chapterId/cq-questions')
  findByChapter(@Param('chapterId') chapterId: string) {
    return this.cqQuestionsService.findByChapter(chapterId);
  }

  // Lists all CQ questions across a subject's chapters. Public.
  @Get('subjects/:subjectId/cq-questions')
  findBySubject(@Param('subjectId') subjectId: string) {
    return this.cqQuestionsService.findBySubject(subjectId);
  }

  // Creates a single CQ question under a chapter. Admin-only.
  @Roles('ADMIN')
  @Post('chapters/:chapterId/cq-questions')
  create(@Param('chapterId') chapterId: string, @Body() dto: CreateCqQuestionDto) {
    return this.cqQuestionsService.create(chapterId, dto);
  }

  // Updates a CQ question. Admin-only.
  @Roles('ADMIN')
  @Patch('cq-questions/:id')
  update(@Param('id') id: string, @Body() dto: UpdateCqQuestionDto) {
    return this.cqQuestionsService.update(id, dto);
  }

  // Deletes a CQ question. Admin-only.
  @Roles('ADMIN')
  @Delete('cq-questions/:id')
  remove(@Param('id') id: string) {
    return this.cqQuestionsService.remove(id);
  }
}
