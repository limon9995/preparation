// Request body for partially updating an existing practice question. All fields optional (PATCH semantics).
import { IsEnum, IsInt, IsOptional, IsString, Min, MinLength } from 'class-validator';
import { QuestionOption } from '@prisma/client';

export class UpdateQuestionDto {
  @IsOptional()
  @IsString()
  @MinLength(1)
  text?: string;

  @IsOptional()
  @IsString()
  @MinLength(1)
  optionA?: string;

  @IsOptional()
  @IsString()
  @MinLength(1)
  optionB?: string;

  @IsOptional()
  @IsString()
  @MinLength(1)
  optionC?: string;

  @IsOptional()
  @IsString()
  @MinLength(1)
  optionD?: string;

  @IsOptional()
  @IsEnum(QuestionOption)
  correctOption?: QuestionOption;

  @IsOptional()
  @IsString()
  explanation?: string | null;

  @IsOptional()
  @IsInt()
  @Min(0)
  order?: number;
}
