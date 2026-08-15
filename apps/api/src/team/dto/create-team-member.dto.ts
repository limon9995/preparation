// Request body for creating an "Our Team" card (mentor/founder profile). Admin only.

import { IsBoolean, IsInt, IsOptional, IsString, IsUrl, MinLength } from 'class-validator';

export class CreateTeamMemberDto {
  @IsString()
  @MinLength(1)
  name!: string;

  // e.g. "Biology Mentor", "Physics Mentor", "Founder / CTO".
  @IsString()
  @MinLength(1)
  roleTag!: string;

  @IsOptional()
  @IsString()
  bio?: string | null;

  @IsOptional()
  @IsUrl()
  photoUrl?: string | null;

  @IsOptional()
  @IsInt()
  order?: number;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
