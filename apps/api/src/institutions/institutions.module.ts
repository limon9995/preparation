// Wires up institutions (e.g. DU, BUP) and their admission units.
import { Module } from '@nestjs/common';
import { InstitutionsController } from './institutions.controller';
import { InstitutionsService } from './institutions.service';
import { InstitutionUnitsController } from './institution-units.controller';
import { InstitutionUnitsService } from './institution-units.service';

@Module({
  controllers: [InstitutionsController, InstitutionUnitsController],
  providers: [InstitutionsService, InstitutionUnitsService],
})
export class InstitutionsModule {}
