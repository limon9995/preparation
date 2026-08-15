// REST endpoints for written admission-exam questions. Listing stays public; create/update/
// delete are admin-only.
import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';
import { WrittenQuestionsService } from './written-questions.service';
import { CreateWrittenQuestionDto } from './dto/create-written-question.dto';
import { UpdateWrittenQuestionDto } from './dto/update-written-question.dto';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller()
export class WrittenQuestionsController {
  constructor(private readonly writtenQuestionsService: WrittenQuestionsService) {}

  // Lists all written questions in an exam paper, in display order. Public.
  @Get('exams/:examId/written-questions')
  findByExam(@Param('examId') examId: string) {
    return this.writtenQuestionsService.findByExam(examId);
  }

  // Creates a single written question under an exam paper. Admin-only.
  @Roles('ADMIN')
  @Post('exams/:examId/written-questions')
  create(@Param('examId') examId: string, @Body() dto: CreateWrittenQuestionDto) {
    return this.writtenQuestionsService.create(examId, dto);
  }

  // Updates a written question. Admin-only.
  @Roles('ADMIN')
  @Patch('written-questions/:id')
  update(@Param('id') id: string, @Body() dto: UpdateWrittenQuestionDto) {
    return this.writtenQuestionsService.update(id, dto);
  }

  // Deletes a written question. Admin-only.
  @Roles('ADMIN')
  @Delete('written-questions/:id')
  remove(@Param('id') id: string) {
    return this.writtenQuestionsService.remove(id);
  }
}
