// Request body for partially updating an existing study material. All fields optional (PATCH semantics).
import { IsEnum, IsInt, IsOptional, IsString, Min, MinLength } from 'class-validator';
import { MaterialType } from '@prisma/client';

export class UpdateStudyMaterialDto {
  @IsOptional()
  @IsString()
  @MinLength(1)
  title?: string;

  @IsOptional()
  @IsEnum(MaterialType)
  type?: MaterialType;

  @IsOptional()
  @IsString()
  @MinLength(1)
  fileUrl?: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  order?: number;
}
