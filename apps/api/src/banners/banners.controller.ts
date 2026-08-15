// Endpoints for the home-screen promotional banners: a public read of active banners,
// plus admin-only CRUD used by the Next.js admin panel to manage them.
//
// Note: guards are applied per-route rather than at the class level (same convention as
// CategoriesController/SubjectsController) because GET /banners must stay reachable
// without a login — gating the whole controller with JwtAuthGuard would 401 that
// existing public route too.

import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';
import { BannersService } from './banners.service';
import { CreateBannerDto } from './dto/create-banner.dto';
import { UpdateBannerDto } from './dto/update-banner.dto';

@Controller('banners')
export class BannersController {
  constructor(private readonly bannersService: BannersService) {}

  // Public — no auth required. Only active banners, for the home screen carousel.
  @Get()
  findActive() {
    return this.bannersService.findActive();
  }

  // Every banner including inactive ones, for the admin panel's management list. Admin-only.
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Get('all')
  findAll() {
    return this.bannersService.findAll();
  }

  // Creates a new banner. Admin-only.
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Post()
  create(@Body() dto: CreateBannerDto) {
    return this.bannersService.create(dto);
  }

  // Partially updates a banner (e.g. toggle isActive, change image/order). Admin-only.
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateBannerDto) {
    return this.bannersService.update(id, dto);
  }

  // Deletes a banner. Admin-only.
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.bannersService.remove(id);
  }
}
