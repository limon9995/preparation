'use server';
// Server Actions for the /notices admin page: create/update/delete a Notice via apps/api's
// admin-only endpoints, then revalidate /notices.
import { revalidatePath } from 'next/cache';
import { apiFetch } from '@/lib/api-client';
import type { CreateNoticeDto, NoticeCategory, NoticeDto, UpdateNoticeDto } from '@prepstation/shared-types';

/** Reads the shared notice form fields (add + inline edit forms use the same field names). */
function parseNoticeForm(formData: FormData): CreateNoticeDto {
  const orderRaw = String(formData.get('order') ?? '');
  const bodyRaw = String(formData.get('body') ?? '').trim();
  const fileUrlRaw = String(formData.get('fileUrl') ?? '').trim();

  return {
    title: String(formData.get('title') ?? '').trim(),
    body: bodyRaw ? bodyRaw : null,
    fileUrl: fileUrlRaw ? fileUrlRaw : null,
    category: (String(formData.get('category') ?? 'GENERAL') as NoticeCategory) || undefined,
    order: orderRaw ? Number(orderRaw) : undefined,
    isActive: formData.get('isActive') === 'on',
  };
}

/** Creates a new notice from the "Add notice" form on /notices. */
export async function createNotice(formData: FormData) {
  const dto = parseNoticeForm(formData);
  await apiFetch<NoticeDto>('/notices', { method: 'POST', body: JSON.stringify(dto) });
  revalidatePath('/notices');
}

/** Updates a notice. Called as `updateNotice.bind(null, id)`. */
export async function updateNotice(id: string, formData: FormData) {
  const dto: UpdateNoticeDto = parseNoticeForm(formData);
  await apiFetch<NoticeDto>(`/notices/${id}`, { method: 'PATCH', body: JSON.stringify(dto) });
  revalidatePath('/notices');
}

/** Deletes a notice. Called as `deleteNotice.bind(null, id)`. */
export async function deleteNotice(id: string) {
  await apiFetch(`/notices/${id}`, { method: 'DELETE' });
  revalidatePath('/notices');
}
