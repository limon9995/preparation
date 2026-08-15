'use server';
// Server Actions for the /subjects admin page: create/update/delete a Subject by calling
// apps/api's admin-only Subject endpoints, then revalidating /subjects so the list reflects
// the change on next render (the underlying fetches are already no-store, so this just
// invalidates Next's cached RSC payload for the route).
import { revalidatePath } from 'next/cache';
import { apiFetch } from '@/lib/api-client';
import type {
  ClassTier,
  StudentGroup,
  CreateSubjectDto,
  UpdateSubjectDto,
  SubjectDto,
} from '@prepstation/shared-types';

/** Reads the shared subject form fields (add + inline edit forms use the same field names). */
function parseSubjectForm(formData: FormData): CreateSubjectDto {
  const name = String(formData.get('name') ?? '').trim();
  const classTier = String(formData.get('classTier') ?? '') as ClassTier;
  const groupRaw = String(formData.get('group') ?? '');
  const categoryIdRaw = String(formData.get('categoryId') ?? '');
  const orderRaw = String(formData.get('order') ?? '');

  return {
    name,
    classTier,
    group: groupRaw ? (groupRaw as StudentGroup) : null,
    // The leaf Category (e.g. "SSC > Science") this subject shows under in the browse tree.
    categoryId: categoryIdRaw ? categoryIdRaw : null,
    order: orderRaw ? Number(orderRaw) : undefined,
    isActive: formData.get('isActive') === 'on',
  };
}

/** Creates a new subject from the "Add subject" form on /subjects. */
export async function createSubject(formData: FormData) {
  const dto = parseSubjectForm(formData);
  await apiFetch<SubjectDto>('/subjects', { method: 'POST', body: JSON.stringify(dto) });
  revalidatePath('/subjects');
}

/** Updates a subject. Called as `updateSubject.bind(null, id)` so the row form only needs to pass FormData. */
export async function updateSubject(id: string, formData: FormData) {
  const dto: UpdateSubjectDto = parseSubjectForm(formData);
  await apiFetch<SubjectDto>(`/subjects/${id}`, { method: 'PATCH', body: JSON.stringify(dto) });
  revalidatePath('/subjects');
}

/** Deletes a subject. Called as `deleteSubject.bind(null, id)` to match ConfirmButton's no-arg action prop. */
export async function deleteSubject(id: string) {
  await apiFetch(`/subjects/${id}`, { method: 'DELETE' });
  revalidatePath('/subjects');
}
