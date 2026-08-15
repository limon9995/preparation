'use server';
// Server Actions for the /banners admin page: create/update/delete a Banner via apps/api's
// admin-only endpoints, then revalidate /banners. GET /banners/all (not the public
// /banners) is used by the page itself so inactive banners stay visible/manageable here.
import { revalidatePath } from 'next/cache';
import { apiFetch } from '@/lib/api-client';
import type { BannerDto, BannerLinkType, CreateBannerDto, UpdateBannerDto } from '@prepstation/shared-types';

/** Reads the shared banner form fields (add + inline edit forms use the same field names). */
function parseBannerForm(formData: FormData): CreateBannerDto {
  const imageUrl = String(formData.get('imageUrl') ?? '').trim();
  const title = String(formData.get('title') ?? '').trim();
  const subtitle = String(formData.get('subtitle') ?? '').trim();
  const linkTarget = String(formData.get('linkTarget') ?? '').trim();
  const orderRaw = String(formData.get('order') ?? '');

  return {
    imageUrl: imageUrl || null,
    title: title || null,
    subtitle: subtitle || null,
    linkType: String(formData.get('linkType') ?? 'NONE') as BannerLinkType,
    linkTarget: linkTarget || null,
    order: orderRaw ? Number(orderRaw) : undefined,
    // Checkbox inputs only appear in FormData when checked, so presence == true.
    isActive: formData.get('isActive') === 'on',
  };
}

/** Creates a new banner from the "Add banner" form on /banners. */
export async function createBanner(formData: FormData) {
  const dto = parseBannerForm(formData);
  await apiFetch<BannerDto>('/banners', { method: 'POST', body: JSON.stringify(dto) });
  revalidatePath('/banners');
}

/** Updates a banner. Called as `updateBanner.bind(null, id)` so the row form only needs to pass FormData. */
export async function updateBanner(id: string, formData: FormData) {
  const dto: UpdateBannerDto = parseBannerForm(formData);
  await apiFetch<BannerDto>(`/banners/${id}`, { method: 'PATCH', body: JSON.stringify(dto) });
  revalidatePath('/banners');
}

/** Deletes a banner. Called as `deleteBanner.bind(null, id)`. */
export async function deleteBanner(id: string) {
  await apiFetch(`/banners/${id}`, { method: 'DELETE' });
  revalidatePath('/banners');
}
