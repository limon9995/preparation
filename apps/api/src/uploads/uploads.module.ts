// Wires up the admin file-upload feature (Cloudinary-backed image/document uploads
// consumed by the Next.js admin panel).

import { Module } from '@nestjs/common';
import { UploadsController } from './uploads.controller';
import { UploadsService } from './uploads.service';

@Module({
  controllers: [UploadsController],
  providers: [UploadsService],
})
export class UploadsModule {}
