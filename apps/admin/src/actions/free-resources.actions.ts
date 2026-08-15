'use server';
// Server Actions for the /free-resources admin page: create/update/delete a FreeResource
// via apps/api's admin-only endpoints, then revalidate /free-resources.
import { revalidatePath } from 'next/cache';
import { apiFetch } from '@/lib/api-client';
import type { FreeResourceDto, CreateFreeResourceDto, UpdateFreeResourceDto } from '@prepstation/shared-types';

/** Reads the shared free-resource form fields (add + inline edit forms use the same field names). */
function parseFreeResourceForm(formData: FormData): CreateFreeResourceDto {
  const orderRaw = String(formData.get('order') ?? '');
  return {
    title: String(formData.get('title') ?? '').trim(),
    url: String(formData.get('url') ?? '').trim(),
    order: orderRaw ? Number(orderRaw) : undefined,
    isActive: formData.get('isActive') === 'on',
  };
}

/** Creates a new free resource from the "Add resource" form on /free-resources. */
export async function createFreeResource(formData: FormData) {
  const dto = parseFreeResourceForm(formData);
  await apiFetch<FreeResourceDto>('/free-resources', { method: 'POST', body: JSON.stringify(dto) });
  revalidatePath('/free-resources');
}

/** Updates a free resource. Called as `updateFreeResource.bind(null, id)`. */
export async function updateFreeResource(id: string, formData: FormData) {
  const dto: UpdateFreeResourceDto = parseFreeResourceForm(formData);
  await apiFetch<FreeResourceDto>(`/free-resources/${id}`, { method: 'PATCH', body: JSON.stringify(dto) });
  revalidatePath('/free-resources');
}

/** Deletes a free resource. Called as `deleteFreeResource.bind(null, id)`. */
export async function deleteFreeResource(id: string) {
  await apiFetch(`/free-resources/${id}`, { method: 'DELETE' });
  revalidatePath('/free-resources');
}
