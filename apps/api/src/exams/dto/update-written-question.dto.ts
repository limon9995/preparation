// Request body for partially updating a written question. All fields optional (PATCH semantics).
import { IsInt, IsOptional, IsString, Min, MinLength } from 'class-validator';

export class UpdateWrittenQuestionDto {
  @IsOptional()
  @IsString()
  @MinLength(1)
  text?: string;

  @IsOptional()
  @IsString()
  answer?: string | null;

  @IsOptional()
  @IsInt()
  @Min(0)
  order?: number;
}
