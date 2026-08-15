'use server';
// Server Action wrapping the Cloudinary upload endpoint. Returns a result object instead
// of throwing, so client forms can show the failure inline (expected right now, since
// Cloudinary credentials aren't configured yet — see apps/api/src/uploads/uploads.service.ts)
// without needing a full error boundary.
import type { UploadResultDto } from '@prepstation/shared-types';
import { apiUpload, ApiError } from '@/lib/api-client';

export async function uploadImage(formData: FormData): Promise<{ url: string } | { error: string }> {
  try {
    const result = await apiUpload<UploadResultDto>('/uploads/image', formData);
    return { url: result.url };
  } catch (err) {
    const message = err instanceof ApiError ? err.message : 'Upload failed unexpectedly.';
    return { error: message };
  }
}
