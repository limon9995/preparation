// Lazily configures and returns the Cloudinary SDK's v2 client using credentials read
// from the environment. This is intentionally NOT wired up as something Nest constructs
// or reads at module-init time: the project doesn't have real Cloudinary credentials set
// yet, so calling this only from inside an upload request handler (never from a
// constructor) lets the server boot cleanly with the vars unset — the clear error below
// only surfaces once someone actually tries to upload a file.

import { InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { v2 as cloudinary } from 'cloudinary';

// Reads CLOUDINARY_CLOUD_NAME/CLOUDINARY_API_KEY/CLOUDINARY_API_SECRET from config,
// configures the Cloudinary SDK with them, and returns the configured client. Throws a
// clear 500 if any are missing rather than letting the SDK fail later with an opaque
// "cloud_name is disabled" style error.
export function getConfiguredCloudinary(config: ConfigService) {
  const cloudName = config.get<string>('CLOUDINARY_CLOUD_NAME');
  const apiKey = config.get<string>('CLOUDINARY_API_KEY');
  const apiSecret = config.get<string>('CLOUDINARY_API_SECRET');

  if (!cloudName || !apiKey || !apiSecret) {
    throw new InternalServerErrorException(
      'Cloudinary is not configured — set CLOUDINARY_CLOUD_NAME/CLOUDINARY_API_KEY/CLOUDINARY_API_SECRET',
    );
  }

  cloudinary.config({ cloud_name: cloudName, api_key: apiKey, api_secret: apiSecret });
  return cloudinary;
}
