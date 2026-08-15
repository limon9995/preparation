// Request body for creating a new subject (e.g. Physics, Bangla) in the catalog. Admin-only.
import { ClassTier, StudentGroup } from '@prisma/client';
import { IsBoolean, IsEnum, IsInt, IsOptional, IsString, MinLength } from 'class-validator';

// Name and class tier are required; group is optional (null means the subject applies to
// all groups, e.g. Bangla) and order controls display position within its class tier.
export class CreateSubjectDto {
  @IsString()
  @MinLength(1)
  name!: string;

  @IsEnum(ClassTier)
  classTier!: ClassTier;

  @IsOptional()
  @IsEnum(StudentGroup)
  group?: StudentGroup | null;

  // The leaf Category (e.g. "SSC > Science") this subject belongs to in the browse tree.
  @IsOptional()
  @IsString()
  categoryId?: string | null;

  @IsOptional()
  @IsInt()
  order?: number;

  // Defaults to true (visible to students). Admins flip this to hide a subject from the
  // catalog anytime without deleting it (and its chapters/content) outright.
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
