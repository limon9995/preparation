// Wires up the routines feature: exam/class schedules + board announcements (Routine),
// and mentor advice (RoutineAdvice) — bundled together since both back the same
// "Quick Resources > Routine" screen on the home page.

import { Module } from '@nestjs/common';
import { RoutinesController } from './routines.controller';
import { RoutinesService } from './routines.service';
import { RoutineAdviceController } from './routine-advice.controller';
import { RoutineAdviceService } from './routine-advice.service';

@Module({
  controllers: [RoutinesController, RoutineAdviceController],
  providers: [RoutinesService, RoutineAdviceService],
})
export class RoutinesModule {}
