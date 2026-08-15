// Request body for creating a new content category. Admin-only.
import { CategoryKind } from '@prisma/client';
import { IsEnum, IsInt, IsOptional, IsString, MinLength } from 'class-validator';

// Name and kind (SSC/HSC/ADMISSION) are required. parentId is optional and supports the
// self-referential Admission sub-category tree (e.g. "Engineering Admission" under
// "Admission"); omitting it (or passing null) makes the category top-level.
export class CreateCategoryDto {
  @IsString()
  @MinLength(1)
  name!: string;

  @IsEnum(CategoryKind)
  kind!: CategoryKind;

  // Stable slug (e.g. "admission-nursing-bsc") so banners/seed/mobile can reference this
  // category across environments without depending on its cuid.
  @IsOptional()
  @IsString()
  code?: string | null;

  @IsOptional()
  @IsString()
  parentId?: string | null;

  @IsOptional()
  @IsInt()
  order?: number;
}
