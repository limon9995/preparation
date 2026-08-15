// Request body for creating a mentor brand ("Himel" / Biology, a Physics-focused brand,
// …) with its full social-link set, shown on the "Join with us" section. Admin only.

import { IsBoolean, IsInt, IsOptional, IsString, IsUrl, MinLength } from 'class-validator';

export class CreateMentorBrandDto {
  @IsString()
  @MinLength(1)
  name!: string;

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
