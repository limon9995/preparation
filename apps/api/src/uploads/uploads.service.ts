// Handles uploading in-memory file buffers (received from multer) to Cloudinary.
// Cloudinary credentials are only read/validated when an upload is actually attempted
// (see cloudinary.provider.ts) — never at module init or service construction — so the
// server boots fine even before the project owner has set up a real Cloudinary account.

import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Readable } from 'stream';
import type { UploadApiErrorResponse, UploadApiResponse } from 'cloudinary';
import { getConfiguredCloudinary } from './cloudinary.provider';

@Injectable()
export class UploadsService {
  constructor(private readonly config: ConfigService) {}

  // Streams an in-memory file buffer to Cloudinary using its upload_stream API (which is
  // callback-based), wrapping it in a Promise so callers can simply `await` the result.
  // resourceType 'image' is used for pictures (banner graphics etc.); 'raw' is used for
  // arbitrary documents (PDFs etc.) so Cloudinary doesn't try to run image transforms on
  // non-image files.
  async uploadBuffer(
    buffer: Buffer,
    resourceType: 'image' | 'raw',
    folder: string,
  ): Promise<{ url: string; publicId: string }> {
    // Configuring here (not in the constructor) is what keeps this lazy — the app can
    // start with no Cloudinary env vars set; this only throws once someone uploads.
    const cloudinary = getConfiguredCloudinary(this.config);

    const result = await new Promise<UploadApiResponse>((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        { resource_type: resourceType, folder },
        (error?: UploadApiErrorResponse, result?: UploadApiResponse) => {
          if (error || !result) {
            reject(error ?? new Error('Cloudinary upload failed with no result'));
            return;
          }
          resolve(result);
        },
      );
      // Multer gives us the whole file as a Buffer; turn it into a readable stream so
      // it can be piped into Cloudinary's upload_stream.
      Readable.from(buffer).pipe(uploadStream);
    });

    return { url: result.secure_url, publicId: result.public_id };
  }
}
