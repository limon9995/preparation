'use server';
// Server Action for the /settings admin page: PATCHes the singleton AppSettings row
// (About Us stats overrides + Contact Us info) via apps/api's admin-only endpoint, then
// revalidates /settings.
import { revalidatePath } from 'next/cache';
import { apiFetch } from '@/lib/api-client';
import type { AppSettingsDto, UpdateAppSettingsDto } from '@prepstation/shared-types';

function intOrNull(formData: FormData, key: string): number | null | undefined {
  const raw = String(formData.get(key) ?? '').trim();
  return raw ? Number(raw) : null;
}

function textOrNull(formData: FormData, key: string): string | null {
  const raw = String(formData.get(key) ?? '').trim();
  return raw ? raw : null;
}

/** Updates the singleton settings row from the /settings form. */
export async function updateSettings(formData: FormData) {
  const dto: UpdateAppSettingsDto = {
    aboutDescription: textOrNull(formData, 'aboutDescription'),
    mcqCountOverride: intOrNull(formData, 'mcqCountOverride'),
    studentCountOverride: intOrNull(formData, 'studentCountOverride'),
    cqCountOverride: intOrNull(formData, 'cqCountOverride'),
    courseCountOverride: intOrNull(formData, 'courseCountOverride'),
    contactAddress: textOrNull(formData, 'contactAddress'),
    contactPhone: textOrNull(formData, 'contactPhone'),
    contactEmail: textOrNull(formData, 'contactEmail'),
    contactNote: textOrNull(formData, 'contactNote'),
  };
  await apiFetch<AppSettingsDto>('/settings', { method: 'PATCH', body: JSON.stringify(dto) });
  revalidatePath('/settings');
}
