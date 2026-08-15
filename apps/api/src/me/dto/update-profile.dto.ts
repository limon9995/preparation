// Request payload for PATCH /me/profile — updates the current user's student profile.

import { IsEnum, IsInt, IsOptional, IsString, Max, Min } from 'class-validator';
import { ClassTier, Medium, StudentGroup } from '@prisma/client';

// Validated shape of a profile update. classTier and classYear are required;
// group, medium, and avatarUrl are optional. classYear is bounded to a sane
// range (1990-2100) to reject obviously bogus input.
export class UpdateProfileDto {
  @IsEnum(ClassTier)
  classTier!: ClassTier;

  @IsOptional()
  @IsEnum(StudentGroup)
  group?: StudentGroup;

  @IsInt()
  @Min(1990)
  @Max(2100)
  classYear!: number;

  @IsOptional()
  @IsEnum(Medium)
  medium?: Medium;

  @IsOptional()
  @IsString()
  avatarUrl?: string;
}
