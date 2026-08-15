// Request body for creating a mentor-advice entry ("পরামর্শ") shown alongside routines on
// the Quick Resources screen. Admin only.

import { IsBoolean, IsInt, IsOptional, IsString, IsUrl, MinLength } from 'class-validator';

export class CreateRoutineAdviceDto {
  @IsString()
  @MinLength(1)
  title!: string;

  @IsOptional()
  @IsString()
  body?: string | null;

  @IsOptional()
  @IsUrl()
  fileUrl?: string | null;

  // Which mentor brand (e.g. "Himel" / Biology) authored this advice.
  @IsOptional()
  @IsString()
  mentorBrandId?: string | null;

  @IsOptional()
  @IsInt()
  order?: number;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
