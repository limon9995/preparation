// Admin-only file upload endpoints, backed by Cloudinary. Used by the Next.js admin
// panel to upload banner images and free-resource documents — the response is a hosted
// URL + Cloudinary public ID that the admin then saves onto a Banner/FreeResource record
// via the respective CRUD endpoints. There are no public routes in this module.

import {
  BadRequestException,
  Controller,
  Post,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';
import { UploadsService } from './uploads.service';

// Cap sizes to keep uploads reasonable and avoid buffering huge files in memory
// (multer's memory storage holds the whole file in RAM before we stream it out).
const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB
const MAX_DOCUMENT_BYTES = 20 * 1024 * 1024; // 20 MB

// Every route here requires an authenticated ADMIN.
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN')
@Controller('uploads')
export class UploadsController {
  constructor(private readonly uploadsService: UploadsService) {}

  // Uploads an image (e.g. a banner graphic) to Cloudinary under prepstation/images.
  // Expects a multipart/form-data request with the file on the "file" field.
  @Post('image')
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: MAX_IMAGE_BYTES } }))
  async uploadImage(@UploadedFile() file: Express.Multer.File) {
    if (!file) throw new BadRequestException('No file was uploaded (expected field "file")');
    return this.uploadsService.uploadBuffer(file.buffer, 'image', 'prepstation/images');
  }

  // Uploads a document (e.g. a PDF study material) to Cloudinary under
  // prepstation/documents. Stored as Cloudinary resource_type 'raw' so it isn't run
  // through image transformations.
  @Post('document')
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: MAX_DOCUMENT_BYTES } }))
  async uploadDocument(@UploadedFile() file: Express.Multer.File) {
    if (!file) throw new BadRequestException('No file was uploaded (expected field "file")');
    return this.uploadsService.uploadBuffer(file.buffer, 'raw', 'prepstation/documents');
  }
}
