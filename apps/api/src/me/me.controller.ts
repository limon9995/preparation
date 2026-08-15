// Endpoints for the currently authenticated user to view their account and
// manage their student profile (class tier, group, year, medium, avatar).

import { Body, Controller, Get, Patch, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import type { RequestUser } from '../common/decorators/current-user.decorator';
import { MeService } from './me.service';
import { UpdateProfileDto } from './dto/update-profile.dto';

// All routes here require a valid access token; the user is identified from
// the token rather than a route param, so there's no way to view/edit another user.
@UseGuards(JwtAuthGuard)
@Controller()
export class MeController {
  constructor(private readonly meService: MeService) {}

  @Get('me')
  getMe(@CurrentUser() user: RequestUser) {
    return this.meService.getMe(user.id);
  }

  @Patch('me/profile')
  updateProfile(@CurrentUser() user: RequestUser, @Body() dto: UpdateProfileDto) {
    return this.meService.upsertProfile(user.id, dto);
  }
}
