// Request body for updating a home-screen promotional banner (admin only). Every field
// is optional — PATCH only touches the properties the admin actually sent, leaving the
// rest of the row unchanged (see BannersService.update).

import { IsBoolean, IsEnum, IsInt, IsOptional, IsString } from 'class-validator';
import { BannerLinkType } from '@prisma/client';

export class UpdateBannerDto {
  @IsOptional()
  @IsString()
  imageUrl?: string;

  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsString()
  subtitle?: string;

  @IsOptional()
  @IsInt()
  order?: number;

  @IsOptional()
  @IsEnum(BannerLinkType)
  linkType?: BannerLinkType;

  @IsOptional()
  @IsString()
  linkTarget?: string;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
