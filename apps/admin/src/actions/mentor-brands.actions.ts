'use server';
// Server Actions for the /mentor-brands admin page: create/update/delete a MentorBrand
// ("Join with us" section) via apps/api's admin-only endpoints, then revalidate
// /mentor-brands.
import { revalidatePath } from 'next/cache';
import { apiFetch } from '@/lib/api-client';
import type { CreateMentorBrandDto, MentorBrandDto, UpdateMentorBrandDto } from '@prepstation/shared-types';

function urlOrNull(formData: FormData, key: string): string | null {
  const raw = String(formData.get(key) ?? '').trim();
  return raw ? raw : null;
}

function parseMentorBrandForm(formData: FormData): CreateMentorBrandDto {
  const orderRaw = String(formData.get('order') ?? '');

  return {
    name: String(formData.get('name') ?? '').trim(),
    subjectTag: urlOrNull(formData, 'subjectTag'),
    logoUrl: urlOrNull(formData, 'logoUrl'),
    fbPageUrl: urlOrNull(formData, 'fbPageUrl'),
    fbGroupUrl: urlOrNull(formData, 'fbGroupUrl'),
    youtubeUrl: urlOrNull(formData, 'youtubeUrl'),
    telegramUrl: urlOrNull(formData, 'telegramUrl'),
    whatsappUrl: urlOrNull(formData, 'whatsappUrl'),
    order: orderRaw ? Number(orderRaw) : undefined,
    isActive: formData.get('isActive') === 'on',
  };
}

export async function createMentorBrand(formData: FormData) {
  const dto = parseMentorBrandForm(formData);
  await apiFetch<MentorBrandDto>('/mentor-brands', { method: 'POST', body: JSON.stringify(dto) });
  revalidatePath('/mentor-brands');
}

export async function updateMentorBrand(id: string, formData: FormData) {
  const dto: UpdateMentorBrandDto = parseMentorBrandForm(formData);
  await apiFetch<MentorBrandDto>(`/mentor-brands/${id}`, { method: 'PATCH', body: JSON.stringify(dto) });
  revalidatePath('/mentor-brands');
}

export async function deleteMentorBrand(id: string) {
  await apiFetch(`/mentor-brands/${id}`, { method: 'DELETE' });
  revalidatePath('/mentor-brands');
}
