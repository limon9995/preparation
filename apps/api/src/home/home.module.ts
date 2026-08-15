// Wires up the home dashboard feature, which aggregates data from the subjects and
// performance modules rather than owning its own data.
import { Module } from '@nestjs/common';
import { HomeController } from './home.controller';
import { HomeService } from './home.service';
import { SubjectsModule } from '../subjects/subjects.module';
import { PerformanceModule } from '../performance/performance.module';

@Module({
  imports: [SubjectsModule, PerformanceModule],
  controllers: [HomeController],
  providers: [HomeService],
})
export class HomeModule {}
