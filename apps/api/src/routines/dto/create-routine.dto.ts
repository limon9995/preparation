// Request body for creating a routine entry — an exam schedule, class schedule, or an exam
// board's own routine/announcement (when boardName is set). Admin only.

import { RoutineType } from '@prisma/client';
import { IsBoolean, IsEnum, IsInt, IsOptional, IsString, IsUrl, MinLength } from 'class-validator';

export class CreateRoutineDto {
  @IsEnum(RoutineType)
  type!: RoutineType;

  // Which browse-tree category (e.g. SSC, HSC) this routine is for — optional since some
  // routines (e.g. a general board announcement) aren't tied to one category.
  @IsOptional()
  @IsString()
  categoryId?: string | null;

  @IsString()
  @MinLength(1)
  title!: string;

  // Set when this row represents an exam board's own routine/announcement ("তথ্য") rather
  // than PrepStation's own class/exam schedule.
  @IsOptional()
  @IsString()
  boardName?: string | null;

  @IsOptional()
  @IsUrl()
  fileUrl?: string | null;

  // Optional structured {date, subject, time}[] when the routine isn't just a PDF/image.
  @IsOptional()
  entries?: { date: string; subject: string; time: string }[] | null;

  @IsOptional()
  @IsInt()
  order?: number;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
