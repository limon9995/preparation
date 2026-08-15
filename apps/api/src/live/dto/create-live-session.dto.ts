// Request body for creating a new live MCQ competition session.
import { IsInt, IsOptional, IsString, Min, MinLength } from 'class-validator';

// Which exam's questions to run live, a display title, and optionally how long each
// question stays open (defaults are applied in LiveSessionsService, not here).
export class CreateLiveSessionDto {
  @IsString()
  examId!: string;

  @IsString()
  @MinLength(2)
  title!: string;

  @IsOptional()
  @IsInt()
  @Min(5)
  questionDurationSeconds?: number;
}
