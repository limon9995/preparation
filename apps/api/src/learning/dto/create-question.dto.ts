// Request body for creating a single practice question under a chapter (chapterId from route param).
import { IsEnum, IsInt, IsOptional, IsString, Min, MinLength } from 'class-validator';
import { QuestionOption } from '@prisma/client';

export class CreateQuestionDto {
  @IsString()
  @MinLength(1)
  text!: string;

  @IsString()
  @MinLength(1)
  optionA!: string;

  @IsString()
  @MinLength(1)
  optionB!: string;

  @IsString()
  @MinLength(1)
  optionC!: string;

  @IsString()
  @MinLength(1)
  optionD!: string;

  // Which of A/B/C/D is correct — see QuestionOption enum in schema.prisma.
  @IsEnum(QuestionOption)
  correctOption!: QuestionOption;

  // Shown to the student after answering; optional/nullable.
  @IsOptional()
  @IsString()
  explanation?: string | null;

  @IsOptional()
  @IsInt()
  @Min(0)
  order?: number;
}
