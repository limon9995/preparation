// Request body for creating a single written question under an admission exam paper
// (examId from route param).
import { IsInt, IsOptional, IsString, Min, MinLength } from 'class-validator';

export class CreateWrittenQuestionDto {
  @IsString()
  @MinLength(1)
  text!: string;

  @IsOptional()
  @IsString()
  answer?: string | null;

  @IsOptional()
  @IsInt()
  @Min(0)
  order?: number;
}
