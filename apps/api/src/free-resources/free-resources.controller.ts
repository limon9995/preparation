// Endpoints for the home-screen "Free Resources" link-outs: a public read of active
// resources, plus admin-only CRUD used by the Next.js admin panel to manage them.
//
// Note: guards are applied per-route rather than at the class level (same convention as
// CategoriesController/SubjectsController) because GET /free-resources must stay
// reachable without a login — gating the whole controller with JwtAuthGuard would 401
// that existing public route too.

import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';
import { FreeResourcesService } from './free-resources.service';
import { CreateFreeResourceDto } from './dto/create-free-resource.dto';
import { UpdateFreeResourceDto } from './dto/update-free-resource.dto';

@Controller('free-resources')
export class FreeResourcesController {
  constructor(private readonly freeResourcesService: FreeResourcesService) {}

  // Public — no auth required. Only active resources, for the home screen list.
  @Get()
  findActive() {
    return this.freeResourcesService.findActive();
  }

  // Every resource including inactive ones, for the admin panel's management list. Admin-only.
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Get('all')
  findAll() {
    return this.freeResourcesService.findAll();
  }

  // Creates a new free resource. Admin-only.
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Post()
  create(@Body() dto: CreateFreeResourceDto) {
    return this.freeResourcesService.create(dto);
  }

  // Partially updates a free resource. Admin-only.
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateFreeResourceDto) {
    return this.freeResourcesService.update(id, dto);
  }

  // Deletes a free resource. Admin-only.
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.freeResourcesService.remove(id);
  }
}
