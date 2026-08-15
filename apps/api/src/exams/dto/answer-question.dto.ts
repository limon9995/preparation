// Request body for PUT /attempts/:id/answers/:questionId.
import { IsEnum, IsOptional } from 'class-validator';
import { QuestionOption } from '@prisma/client';

// The chosen MCQ option (A/B/C/D) for a single question; omitted or null clears the answer.
export class AnswerQuestionDto {
  @IsOptional()
  @IsEnum(QuestionOption)
  selectedOption?: QuestionOption | null;
}
