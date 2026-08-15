// REST endpoints for a student's own performance stats and the cross-student leaderboard,
// plus (admin-only) the student roster/detail/profile-correction/ban-unban management surface.
import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ClassTier, StudentGroup } from '@prisma/client';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import type { RequestUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';
import { AdminUpdateStudentProfileDto } from './dto/admin-update-student-profile.dto';
import { PerformanceService } from './performance.service';

// RolesGuard is added at class level alongside JwtAuthGuard, but only routes carrying
// @Roles('ADMIN') are actually restricted — RolesGuard lets any authenticated user through
// on routes with no @Roles metadata (see RolesGuard.canActivate), so the existing
// student-facing routes below stay open to any logged-in user exactly as before.
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller()
export class PerformanceController {
  constructor(private readonly performanceService: PerformanceService) {}

  // Returns the current user's own performance summary (scores, streak, rank, subject breakdown).
  @Get('me/performance')
  getMyPerformance(@CurrentUser() user: RequestUser) {
    return this.performanceService.getMyPerformance(user.id);
  }

  // Returns the top-scoring students, optionally scoped to a class tier/group and capped
  // at `limit` entries (defaults to 20).
  @Get('leaderboard')
  getLeaderboard(@Query('classTier') classTier?: ClassTier, @Query('group') group?: StudentGroup, @Query('limit') limit?: string) {
    return this.performanceService.getLeaderboard(classTier, group, limit ? parseInt(limit, 10) : 20);
  }

  // Paginated student roster for the admin panel. `skip`/`take` are optional plain
  // offset-pagination query params; defaults (0/50) are applied in the service.
  @Roles('ADMIN')
  @Get('admin/students')
  getStudentRoster(@Query('skip') skip?: string, @Query('take') take?: string) {
    return this.performanceService.getStudentRoster(
      skip ? parseInt(skip, 10) : undefined,
      take ? parseInt(take, 10) : undefined,
    );
  }

  // Full detail view for a single student: account info, profile, performance stats,
  // and exam attempt history — the admin panel's student profile page.
  @Roles('ADMIN')
  @Get('admin/students/:id')
  getStudentDetail(@Param('id') id: string) {
    return this.performanceService.getStudentDetail(id);
  }

  // Lets an admin correct a student's self-reported onboarding fields (e.g. wrong
  // classTier/group picked initially).
  @Roles('ADMIN')
  @Patch('admin/students/:id/profile')
  updateStudentProfile(@Param('id') id: string, @Body() dto: AdminUpdateStudentProfileDto) {
    return this.performanceService.updateStudentProfile(id, dto);
  }

  // Suspends a student's account (login/token-refresh is already blocked elsewhere for
  // BANNED users; this is the switch that flips their status).
  @Roles('ADMIN')
  @Post('admin/students/:id/ban')
  banStudent(@Param('id') id: string) {
    return this.performanceService.banStudent(id);
  }

  // Restores a previously banned student's account.
  @Roles('ADMIN')
  @Post('admin/students/:id/unban')
  unbanStudent(@Param('id') id: string) {
    return this.performanceService.unbanStudent(id);
  }
}
