// REST endpoints for institutions (e.g. DU, BUP). Listing/detail routes stay public (used by
// the student app's "প্রতিষ্ঠান ভিত্তিক" browse); create/update/delete routes are admin-only.
import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';
import { InstitutionsService } from './institutions.service';
import { CreateInstitutionDto } from './dto/create-institution.dto';
import { UpdateInstitutionDto } from './dto/update-institution.dto';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('institutions')
export class InstitutionsController {
  constructor(private readonly institutionsService: InstitutionsService) {}

  // Lists active institutions in display order. Public.
  @Get()
  findMany() {
    return this.institutionsService.findMany();
  }

  // Same as above, but includes disabled institutions too — the admin panel's list view.
  // Admin-only.
  @Roles('ADMIN')
  @Get('all')
  findAllForAdmin() {
    return this.institutionsService.findAllForAdmin();
  }

  // Fetches a single institution by id. Public.
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.institutionsService.findOne(id);
  }

  // Creates a new institution. Admin-only.
  @Roles('ADMIN')
  @Post()
  create(@Body() dto: CreateInstitutionDto) {
    return this.institutionsService.create(dto);
  }

  // Updates an institution's name/logo/order. Admin-only.
  @Roles('ADMIN')
  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateInstitutionDto) {
    return this.institutionsService.update(id, dto);
  }

  // Deletes an institution (cascades to its units/exam papers). Admin-only.
  @Roles('ADMIN')
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.institutionsService.remove(id);
  }
}
