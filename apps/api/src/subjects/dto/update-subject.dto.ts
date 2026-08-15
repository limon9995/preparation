// Request body for updating an existing subject. Admin-only. All fields optional since
// callers typically patch a single field (e.g. just renaming or reordering).
import { ClassTier, StudentGroup } from '@prisma/client';
import { IsBoolean, IsEnum, IsInt, IsOptional, IsString, MinLength } from 'class-validator';

export class UpdateSubjectDto {
  @IsOptional()
  @IsString()
  @MinLength(1)
  name?: string;

  @IsOptional()
  @IsEnum(ClassTier)
  classTier?: ClassTier;

  @IsOptional()
  @IsEnum(StudentGroup)
  group?: StudentGroup | null;

  @IsOptional()
  @IsString()
  categoryId?: string | null;

  @IsOptional()
  @IsInt()
  order?: number;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
