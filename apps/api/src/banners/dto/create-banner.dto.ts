// Request body for creating a home-screen promotional banner (admin only). Every field
// is optional since a banner can be created as a bare placeholder and filled in later
// via PATCH — Prisma's schema defaults (isActive: true, linkType: NONE, order: 0) apply
// server-side for whatever is omitted here.

import { IsBoolean, IsEnum, IsInt, IsOptional, IsString } from 'class-validator';
import { BannerLinkType } from '@prisma/client';

export class CreateBannerDto {
  // Cloudinary-hosted image URL, normally set via POST /uploads/image beforehand.
  @IsOptional()
  @IsString()
  imageUrl?: string;

  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsString()
  subtitle?: string;

  // Display order in the carousel; lower shows first.
  @IsOptional()
  @IsInt()
  order?: number;

  // What tapping the banner does: navigate to a subject, a category, an external URL,
  // or nothing at all.
  @IsOptional()
  @IsEnum(BannerLinkType)
  linkType?: BannerLinkType;

  // The subject/category id or external URL the banner links to, depending on linkType.
  @IsOptional()
  @IsString()
  linkTarget?: string;

  // Whether the banner shows up in the public GET /banners listing.
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
