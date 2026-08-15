// Request body for creating a new exam (MCQ Practice / Model Test / Full Exam). Admin-only.
import { ExamType } from '@prisma/client';
import { IsBoolean, IsDateString, IsEnum, IsInt, IsOptional, IsString, Min, MinLength } from 'class-validator';

// title/type/durationMinutes are required; subjectId/chapterId are optional since some
// exams (e.g. broad admission-style mocks) aren't tied to a single subject or chapter.
export class CreateExamDto {
  @IsString()
  @MinLength(2)
  title!: string;

  @IsEnum(ExamType)
  type!: ExamType;

  @IsOptional()
  @IsString()
  subjectId?: string | null;

  @IsOptional()
  @IsString()
  chapterId?: string | null;

  @IsOptional()
  @IsString()
  institutionUnitId?: string | null;

  // ISO date string — the admission cycle's published exam date. Only meaningful for
  // ADMISSION_MCQ/ADMISSION_WRITTEN.
  @IsOptional()
  @IsDateString()
  examDate?: string | null;

  @IsInt()
  @Min(1)
  durationMinutes!: number;

  @IsOptional()
  @IsBoolean()
  isPremium?: boolean;
}
