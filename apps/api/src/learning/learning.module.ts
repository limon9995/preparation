// Wires up the learning content feature: chapters and their practice questions.
import { Module } from '@nestjs/common';
import { ChaptersController } from './chapters.controller';
import { ChaptersService } from './chapters.service';
import { QuestionsController } from './questions.controller';
import { QuestionsService } from './questions.service';
import { CqQuestionsController } from './cq-questions.controller';
import { CqQuestionsService } from './cq-questions.service';

@Module({
  controllers: [ChaptersController, QuestionsController, CqQuestionsController],
  providers: [ChaptersService, QuestionsService, CqQuestionsService],
})
export class LearningModule {}
