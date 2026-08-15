// Endpoints for the About Us stats block and Contact Us info (public reads), plus the
// admin-only settings form (raw fields + update).

import { Body, Controller, Get, Patch, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';
import { SettingsService } from './settings.service';
import { UpdateAppSettingsDto } from './dto/update-app-settings.dto';

@Controller('settings')
export class SettingsController {
  constructor(private readonly settingsService: SettingsService) {}

  // Public — no auth required. About Us stats with overrides resolved against live counts.
  @Get('about')
  getAboutStats() {
    return this.settingsService.getAboutStats();
  }

  // Public — no auth required.
  @Get('contact')
  getContactInfo() {
    return this.settingsService.getContactInfo();
  }

  // Raw settings row for the admin panel's settings form. Admin-only.
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Get()
  getRaw() {
    return this.settingsService.getRaw();
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Patch()
  update(@Body() dto: UpdateAppSettingsDto) {
    return this.settingsService.update(dto);
  }
}
