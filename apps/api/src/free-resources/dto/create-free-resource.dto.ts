// Request body for creating a free (non-gated) study resource link-out (admin only).

import { IsBoolean, IsInt, IsOptional, IsString, IsUrl, MinLength } from 'class-validator';

export class CreateFreeResourceDto {
  @IsString()
  @MinLength(1)
  title!: string;

  // External link the resource points to (e.g. a shared Drive folder or PDF).
  @IsUrl()
  url!: string;

  // Display order in the home screen's free-resources list; lower shows first.
  @IsOptional()
  @IsInt()
  order?: number;

  // Whether the resource shows up in the public GET /free-resources listing.
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
