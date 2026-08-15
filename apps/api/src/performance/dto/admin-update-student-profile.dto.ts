// Request payload for PATCH /admin/students/:id/profile — an admin correcting a
// student's self-reported profile fields (e.g. they picked the wrong classTier/group
// during onboarding and can't fix it themselves).
import { IsEnum, IsInt, IsOptional, Max, Min } from 'class-validator';
import { ClassTier, Medium, StudentGroup } from '@prisma/client';

// Every field is optional — the admin only sends the ones they want to correct, and the
// service applies a partial update to the existing StudentProfile row.
export class AdminUpdateStudentProfileDto {
  @IsOptional()
  @IsEnum(ClassTier)
  classTier?: ClassTier;

  @IsOptional()
  @IsEnum(StudentGroup)
  group?: StudentGroup;

  @IsOptional()
  @IsInt()
  @Min(1990)
  @Max(2100)
  classYear?: number;

  @IsOptional()
  @IsEnum(Medium)
  medium?: Medium;
}
