// REST endpoints for managing live MCQ competition sessions (create/list/read/start).
// The actual real-time gameplay (joining, answering, question timers) happens over the
// WebSocket gateway (LiveGateway) — this controller only handles session lifecycle setup.
import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { LiveSessionStatus } from '@prisma/client';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import type { RequestUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';
import { CreateLiveSessionDto } from './dto/create-live-session.dto';
import { UpdateLiveSessionDto } from './dto/update-live-session.dto';
import { LiveGateway } from './live.gateway';
import { LiveSessionsService } from './live-sessions.service';

// Manages the lifecycle of live sessions: admins create and start them, anyone logged in can browse them.
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('live-sessions')
export class LiveSessionsController {
  constructor(
    private readonly liveSessionsService: LiveSessionsService,
    private readonly liveGateway: LiveGateway,
  ) {}

  // Creates a new scheduled live session for an exam. Admin-only.
  @Roles('ADMIN')
  @Post()
  create(@Body() dto: CreateLiveSessionDto, @CurrentUser() user: RequestUser) {
    return this.liveSessionsService.create(dto, user.id);
  }

  // Lists sessions, optionally filtered by status (defaults to upcoming/in-progress ones).
  @Get()
  findMany(@Query('status') status?: LiveSessionStatus) {
    return this.liveSessionsService.findMany(status);
  }

  // Fetches a single session's details.
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.liveSessionsService.findOne(id);
  }

  // Starts a session's live gameplay: verifies the caller is the host (or an admin), then
  // hands off to the WebSocket gateway to begin broadcasting questions to joined clients.
  @Post(':id/start')
  async start(@Param('id') id: string, @CurrentUser() user: RequestUser) {
    await this.liveSessionsService.assertCanHost(id, user.id, user.role === 'ADMIN');
    await this.liveGateway.startSession(id);
    return { ok: true };
  }

  // Edits a session's title/duration/schedule. Admin-only, and only while the session
  // hasn't started yet (service enforces the SCHEDULED-only restriction).
  @Roles('ADMIN')
  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateLiveSessionDto) {
    return this.liveSessionsService.update(id, dto);
  }

  // Deletes a session outright. Admin-only, and only while still SCHEDULED — once it's
  // LIVE or ENDED it has real participant data that shouldn't be destroyed.
  @Roles('ADMIN')
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.liveSessionsService.remove(id);
  }
}
