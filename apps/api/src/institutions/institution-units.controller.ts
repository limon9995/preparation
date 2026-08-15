// REST endpoints for institution units (e.g. DU's "Unit A"). Listing routes stay public;
// create/update/delete routes are admin-only.
import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';
import { InstitutionUnitsService } from './institution-units.service';
import { CreateInstitutionUnitDto } from './dto/create-institution-unit.dto';
import { UpdateInstitutionUnitDto } from './dto/update-institution-unit.dto';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller()
export class InstitutionUnitsController {
  constructor(private readonly institutionUnitsService: InstitutionUnitsService) {}

  // Lists an institution's active units, in display order. Public.
  @Get('institutions/:institutionId/units')
  findByInstitution(@Param('institutionId') institutionId: string) {
    return this.institutionUnitsService.findByInstitution(institutionId);
  }

  // Same as above, but includes disabled units too — the admin panel's list view. Admin-only.
  @Roles('ADMIN')
  @Get('institutions/:institutionId/units/all')
  findAllByInstitutionForAdmin(@Param('institutionId') institutionId: string) {
    return this.institutionUnitsService.findAllByInstitutionForAdmin(institutionId);
  }

  // Creates a new unit under an institution. Admin-only.
  @Roles('ADMIN')
  @Post('institutions/:institutionId/units')
  create(@Param('institutionId') institutionId: string, @Body() dto: CreateInstitutionUnitDto) {
    return this.institutionUnitsService.create(institutionId, dto);
  }

  // Updates a unit's name/order. Admin-only.
  @Roles('ADMIN')
  @Patch('institution-units/:id')
  update(@Param('id') id: string, @Body() dto: UpdateInstitutionUnitDto) {
    return this.institutionUnitsService.update(id, dto);
  }

  // Deletes a unit (cascades to its exam papers). Admin-only.
  @Roles('ADMIN')
  @Delete('institution-units/:id')
  remove(@Param('id') id: string) {
    return this.institutionUnitsService.remove(id);
  }
}
