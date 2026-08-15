// Request body for creating a new chapter under a subject (subjectId comes from the route param).
import { IsBoolean, IsInt, IsOptional, IsString, Min, MinLength } from 'class-validator';

// A chapter just needs a display name; order defaults to 0 in the DB if omitted.
export class CreateChapterDto {
  @IsString()
  @MinLength(1)
  name!: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  order?: number;

  // Defaults to true. Admins flip this to hide a chapter (and its materials/videos/
  // questions) from students anytime without deleting it.
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
