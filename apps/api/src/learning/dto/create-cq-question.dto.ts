// Request body for creating a single CQ (সৃজনশীল/Creative Question) under a chapter
// (chapterId from route param). Four sub-questions of rising difficulty share one stimulus;
// each has an optional model answer since there's no single "correct option" to auto-grade.
import { IsInt, IsOptional, IsString, Min, MinLength } from 'class-validator';

export class CreateCqQuestionDto {
  @IsString()
  @MinLength(1)
  stimulus!: string;

  @IsString()
  @MinLength(1)
  knowledgeQuestion!: string;

  @IsOptional()
  @IsString()
  knowledgeAnswer?: string | null;

  @IsString()
  @MinLength(1)
  comprehensionQuestion!: string;

  @IsOptional()
  @IsString()
  comprehensionAnswer?: string | null;

  @IsString()
  @MinLength(1)
  applicationQuestion!: string;

  @IsOptional()
  @IsString()
  applicationAnswer?: string | null;

  @IsString()
  @MinLength(1)
  higherOrderQuestion!: string;

  @IsOptional()
  @IsString()
  higherOrderAnswer?: string | null;

  @IsOptional()
  @IsInt()
  @Min(0)
  order?: number;
}
