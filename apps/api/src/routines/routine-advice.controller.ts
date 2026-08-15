// Endpoints for mentor advice entries ("পরামর্শ"): a public read of active advice, plus
// admin-only CRUD.

import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';
import { RoutineAdviceService } from './routine-advice.service';
import { CreateRoutineAdviceDto } from './dto/create-routine-advice.dto';
import { UpdateRoutineAdviceDto } from './dto/update-routine-advice.dto';

@Controller('routine-advice')
export class RoutineAdviceController {
  constructor(private readonly routineAdviceService: RoutineAdviceService) {}

  // Public — no auth required. Optionally filtered to one mentor brand's advice.
  @Get()
  findActive(@Query('mentorBrandId') mentorBrandId?: string) {
    return this.routineAdviceService.findActive(mentorBrandId);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Get('all')
  findAll() {
    return this.routineAdviceService.findAll();
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Post()
  create(@Body() dto: CreateRoutineAdviceDto) {
    return this.routineAdviceService.create(dto);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateRoutineAdviceDto) {
    return this.routineAdviceService.update(id, dto);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.routineAdviceService.remove(id);
  }
}
