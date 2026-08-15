// Request body for attaching a study material (PDF/note/link) to a chapter.
// chapterId comes from the route param, not the body.
import { IsEnum, IsInt, IsOptional, IsString, Min, MinLength } from 'class-validator';
import { MaterialType } from '@prisma/client';

export class CreateStudyMaterialDto {
  @IsString()
  @MinLength(1)
  title!: string;

  // PDF | NOTE | LINK — see MaterialType enum in schema.prisma.
  @IsEnum(MaterialType)
  type!: MaterialType;

  // Plain URL string; produced by a separate upload endpoint before this call is made.
  @IsString()
  @MinLength(1)
  fileUrl!: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  order?: number;
}
