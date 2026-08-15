// Endpoints for mentor brands: a public read of active brands, plus admin-only CRUD.

import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';
import { MentorBrandsService } from './mentor-brands.service';
import { CreateMentorBrandDto } from './dto/create-mentor-brand.dto';
import { UpdateMentorBrandDto } from './dto/update-mentor-brand.dto';

@Controller('mentor-brands')
export class MentorBrandsController {
  constructor(private readonly mentorBrandsService: MentorBrandsService) {}

  // Public — no auth required.
  @Get()
  findActive() {
    return this.mentorBrandsService.findActive();
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Get('all')
  findAll() {
    return this.mentorBrandsService.findAll();
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Post()
  create(@Body() dto: CreateMentorBrandDto) {
    return this.mentorBrandsService.create(dto);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateMentorBrandDto) {
    return this.mentorBrandsService.update(id, dto);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.mentorBrandsService.remove(id);
  }
}
