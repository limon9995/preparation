// Wires up the subjects feature (listing subjects by class tier/group).
// Exports SubjectsService so other modules can reuse subject lookups.

import { Module } from '@nestjs/common';
import { SubjectsController } from './subjects.controller';
import { SubjectsService } from './subjects.service';

@Module({
  controllers: [SubjectsController],
  providers: [SubjectsService],
  exports: [SubjectsService],
})
export class SubjectsModule {}
