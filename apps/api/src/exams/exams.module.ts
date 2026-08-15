// Wires up the exams feature: the exam catalogue (ExamsService/Controller) and the
// attempt-taking flow (AttemptsService/Controller) into a single Nest module.
import { Module } from '@nestjs/common';
import { AttemptsController } from './attempts.controller';
import { AttemptsService } from './attempts.service';
import { ExamsController } from './exams.controller';
import { ExamsService } from './exams.service';
import { WrittenQuestionsController } from './written-questions.controller';
import { WrittenQuestionsService } from './written-questions.service';

@Module({
  controllers: [ExamsController, AttemptsController, WrittenQuestionsController],
  providers: [ExamsService, AttemptsService, WrittenQuestionsService],
})
export class ExamsModule {}
