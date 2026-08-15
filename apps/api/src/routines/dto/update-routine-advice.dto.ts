// Request body for updating an existing mentor-advice entry. Admin only. All fields optional.

import { IsBoolean, IsInt, IsOptional, IsString, IsUrl, MinLength } from 'class-validator';

export class UpdateRoutineAdviceDto {
  @IsOptional()
  @IsString()
  @MinLength(1)
  title?: string;

  @IsOptional()
  @IsString()
  body?: string | null;

  @IsOptional()
  @IsUrl()
  fileUrl?: string | null;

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
