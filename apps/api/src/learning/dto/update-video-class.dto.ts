// Request body for partially updating an existing video class. All fields optional (PATCH semantics).
import { IsInt, IsOptional, IsString, Min, MinLength } from 'class-validator';

export class UpdateVideoClassDto {
  @IsOptional()
  @IsString()
  @MinLength(1)
  title?: string;

  @IsOptional()
  @IsString()
  @MinLength(1)
  videoUrl?: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  durationMinutes?: number | null;

  @IsOptional()
  @IsString()
  thumbnailUrl?: string | null;

  @IsOptional()
  @IsInt()
  @Min(0)
  order?: number;
}
