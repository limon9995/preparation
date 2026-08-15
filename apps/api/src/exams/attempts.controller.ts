// REST endpoints for a student's exam attempts: viewing progress, answering questions,
// submitting an attempt, and reading the final scored result. Those routes require login
// and are scoped to the current user via AttemptsService's ownership checks. Also hosts
// one admin-only route (GET /exams/:id/attempts) that deliberately looks across every
// student — kept here since AttemptsService already owns all attempt queries.
//
// The controller prefix is left empty and every route below spells out its own full
// path, because the admin route's path (/exams/:id/attempts) doesn't share the
// /attempts/* prefix the student-scoped routes use.
import { Body, Controller, Get, Param, Put, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import type { RequestUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';
import { AttemptsService } from './attempts.service';
import { AnswerQuestionDto } from './dto/answer-question.dto';

// Handles CRUD-style operations over the logged-in user's own exam attempts, plus an
// admin-only view into all attempts on a given exam (see findAllForExam below).
// RolesGuard is a no-op for routes without @Roles(...) (see RolesGuard.canActivate), so
// adding it at class level here doesn't change behavior for the existing student routes
// — it only takes effect on the new @Roles('ADMIN') route below.
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller()
export class AttemptsController {
  constructor(private readonly attemptsService: AttemptsService) {}

  // Lists every attempt (in progress or submitted) belonging to the current user.
  @Get('attempts')
  listMine(@CurrentUser() user: RequestUser) {
    return this.attemptsService.listMine(user.id);
  }

  // Fetches a single attempt's questions/progress, auto-finalizing it first if its time limit has expired.
  @Get('attempts/:id')
  getAttempt(@Param('id') id: string, @CurrentUser() user: RequestUser) {
    return this.attemptsService.getAttempt(id, user.id);
  }

  // Records (or updates) the student's selected option for one question in an in-progress attempt.
  @Put('attempts/:id/answers/:questionId')
  answerQuestion(
    @Param('id') id: string,
    @Param('questionId') questionId: string,
    @CurrentUser() user: RequestUser,
    @Body() dto: AnswerQuestionDto,
  ) {
    return this.attemptsService.answerQuestion(id, questionId, user.id, dto.selectedOption);
  }

  // Finalizes the attempt: scores it and locks it from further edits.
  @Post('attempts/:id/submit')
  submit(@Param('id') id: string, @CurrentUser() user: RequestUser) {
    return this.attemptsService.submit(id, user.id);
  }

  // Returns the scored result (marks, correct/wrong/skipped counts, per-question breakdown) for a submitted attempt.
  @Get('attempts/:id/result')
  getResult(@Param('id') id: string, @CurrentUser() user: RequestUser) {
    return this.attemptsService.getResult(id, user.id);
  }

  // Lists every attempt on the given exam, across all students — the admin panel's view
  // into who has taken an exam and how they scored. Admin-only.
  @Roles('ADMIN')
  @Get('exams/:id/attempts')
  findAllForExam(@Param('id') id: string) {
    return this.attemptsService.findAllForExam(id);
  }
}
