// Request body for updating an existing routine entry. Admin only. All fields optional.

import { RoutineType } from '@prisma/client';
import { IsBoolean, IsEnum, IsInt, IsOptional, IsString, IsUrl, MinLength } from 'class-validator';

export class UpdateRoutineDto {
  @IsOptional()
  @IsEnum(RoutineType)
  type?: RoutineType;

  @IsOptional()
  @IsString()
  categoryId?: string | null;

  @IsOptional()
  @IsString()
  @MinLength(1)
  title?: string;

  @IsOptional()
  @IsString()
  boardName?: string | null;

  @IsOptional()
  @IsUrl()
  fileUrl?: string | null;

  @IsOptional()
  entries?: { date: string; subject: string; time: string }[] | null;

  @IsOptional()
  @IsInt()
  order?: number;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
