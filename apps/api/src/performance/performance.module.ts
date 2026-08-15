// Wires up the performance/leaderboard feature. Exports PerformanceService so other
// modules (e.g. HomeModule) can reuse its ranking logic without duplicating it.
import { Module } from '@nestjs/common';
import { PerformanceController } from './performance.controller';
import { PerformanceService } from './performance.service';

@Module({
  controllers: [PerformanceController],
  providers: [PerformanceService],
  exports: [PerformanceService],
})
export class PerformanceModule {}
