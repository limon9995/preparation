// Admin PATCH body for the singleton About/Contact settings row.

import { IsInt, IsOptional, IsString } from 'class-validator';

export class UpdateAppSettingsDto {
  @IsOptional()
  @IsString()
  aboutDescription?: string | null;

  @IsOptional()
  @IsInt()
  mcqCountOverride?: number | null;

  @IsOptional()
  @IsInt()
  studentCountOverride?: number | null;

  @IsOptional()
  @IsInt()
  cqCountOverride?: number | null;

  @IsOptional()
  @IsInt()
  courseCountOverride?: number | null;

  @IsOptional()
  @IsString()
  contactAddress?: string | null;

  @IsOptional()
  @IsString()
  contactPhone?: string | null;

  @IsOptional()
  @IsString()
  contactEmail?: string | null;

  @IsOptional()
  @IsString()
  contactNote?: string | null;
}
