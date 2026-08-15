// Request body for creating a course — a thin, premium bundle over existing Subjects
// (linked separately via PUT /courses/:id/subjects), not a parallel content tree. Admin only.

import { IsBoolean, IsInt, IsOptional, IsString, IsUrl, MinLength } from 'class-validator';

export class CreateCourseDto {
  @IsString()
  @MinLength(1)
  title!: string;

  @IsOptional()
  @IsString()
  description?: string | null;

  @IsOptional()
  @IsUrl()
  imageUrl?: string | null;

  @IsOptional()
  @IsBoolean()
  isPremium?: boolean;

  // Drives the Home "Recommended for you" slider (featured) vs. the plain course list below it.
  @IsOptional()
  @IsBoolean()
  isFeatured?: boolean;

  // BDT; omit for free or "contact for price".
  @IsOptional()
  @IsInt()
  price?: number | null;

  @IsOptional()
  @IsInt()
  order?: number;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
