// Request body for updating an existing team member. Admin only. All fields optional.

import { IsBoolean, IsInt, IsOptional, IsString, IsUrl, MinLength } from 'class-validator';

export class UpdateTeamMemberDto {
  @IsOptional()
  @IsString()
  @MinLength(1)
  name?: string;

  @IsOptional()
  @IsString()
  @MinLength(1)
  roleTag?: string;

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
