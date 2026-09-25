// Endpoints for a student to bookmark/unbookmark MCQ questions and view their saved list.
// User-scoped only (via the token), same as the me.* endpoints — no route lets one student
// see another's bookmarks.
import { Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import type { RequestUser } from '../common/decorators/current-user.decorator';
import { BookmarksService } from './bookmarks.service';

@UseGuards(JwtAuthGuard)
@Controller()
export class BookmarksController {
  constructor(private readonly bookmarksService: BookmarksService) {}

  @Post('questions/:id/bookmark')
  toggle(@Param('id') questionId: string, @CurrentUser() user: RequestUser) {
    return this.bookmarksService.toggle(user.id, questionId);
  }

  @Get('me/bookmarks')
  findMine(@CurrentUser() user: RequestUser) {
    return this.bookmarksService.findMine(user.id);
  }
}
