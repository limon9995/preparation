// Request body for updating an existing mentor brand. Admin only. All fields optional.

import { IsBoolean, IsInt, IsOptional, IsString, IsUrl, MinLength } from 'class-validator';

export class UpdateMentorBrandDto {
  @IsOptional()
  @IsString()
  @MinLength(1)
  name?: string;

  @IsOptional()
  @IsString()
  subjectTag?: string | null;

  @IsOptional()
  @IsUrl()
  logoUrl?: string | null;

  @IsOptional()
  @IsUrl()
  fbPageUrl?: string | null;

  @IsOptional()
  @IsUrl()
  fbGroupUrl?: string | null;

  @IsOptional()
  @IsUrl()
  youtubeUrl?: string | null;

  @IsOptional()
  @IsUrl()
  telegramUrl?: string | null;

  @IsOptional()
  @IsUrl()
  whatsappUrl?: string | null;

  @IsOptional()
  @IsInt()
  order?: number;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
