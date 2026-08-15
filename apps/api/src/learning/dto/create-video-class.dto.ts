// Request body for attaching a video class to a chapter. chapterId comes from the route param.
import { IsInt, IsOptional, IsString, Min, MinLength } from 'class-validator';

export class CreateVideoClassDto {
  @IsString()
  @MinLength(1)
  title!: string;

  // Plain URL string (e.g. a YouTube/Vimeo/CDN link) — not validated for format here.
  @IsString()
  @MinLength(1)
  videoUrl!: string;

  // Nullable: explicitly allow `null` to clear a previously-set duration, distinct from omitted.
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
