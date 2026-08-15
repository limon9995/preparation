// Request body for partially updating an existing CQ question. All fields optional (PATCH semantics).
import { IsInt, IsOptional, IsString, Min, MinLength } from 'class-validator';

export class UpdateCqQuestionDto {
  @IsOptional()
  @IsString()
  @MinLength(1)
  stimulus?: string;

  @IsOptional()
  @IsString()
  @MinLength(1)
  knowledgeQuestion?: string;

  @IsOptional()
  @IsString()
  knowledgeAnswer?: string | null;

  @IsOptional()
  @IsString()
  @MinLength(1)
  comprehensionQuestion?: string;

  @IsOptional()
  @IsString()
  comprehensionAnswer?: string | null;

  @IsOptional()
  @IsString()
  @MinLength(1)
  applicationQuestion?: string;

  @IsOptional()
  @IsString()
  applicationAnswer?: string | null;

  @IsOptional()
  @IsString()
  @MinLength(1)
  higherOrderQuestion?: string;

  @IsOptional()
  @IsString()
  higherOrderAnswer?: string | null;

  @IsOptional()
  @IsInt()
  @Min(0)
  order?: number;
}
