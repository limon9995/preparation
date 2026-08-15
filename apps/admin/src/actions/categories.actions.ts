'use server';
// Server Actions for the /categories admin page: create/update/delete a Category (the
// SSC/HSC/Admission tree) by calling apps/api's admin-only Category endpoints, then
// revalidating /categories so the tree reflects the change on next render.
import { revalidatePath } from 'next/cache';
import { apiFetch } from '@/lib/api-client';
import type { CategoryKind, CreateCategoryDto, UpdateCategoryDto, CategoryDto } from '@prepstation/shared-types';

/** Reads the shared category form fields (add + inline edit forms use the same field names). */
function parseCategoryForm(formData: FormData): CreateCategoryDto {
  const name = String(formData.get('name') ?? '').trim();
  const kind = String(formData.get('kind') ?? '') as CategoryKind;
  const codeRaw = String(formData.get('code') ?? '').trim();
  const parentIdRaw = String(formData.get('parentId') ?? '');
  const orderRaw = String(formData.get('order') ?? '');

  return {
    name,
    kind,
    code: codeRaw ? codeRaw : null,
    parentId: parentIdRaw ? parentIdRaw : null,
    order: orderRaw ? Number(orderRaw) : undefined,
  };
}

/** Creates a new category from the "Add category" form on /categories. */
export async function createCategory(formData: FormData) {
  const dto = parseCategoryForm(formData);
  await apiFetch<CategoryDto>('/categories', { method: 'POST', body: JSON.stringify(dto) });
  revalidatePath('/categories');
}

/** Updates a category. Called as `updateCategory.bind(null, id)` so the row form only needs to pass FormData. */
export async function updateCategory(id: string, formData: FormData) {
  const dto: UpdateCategoryDto = parseCategoryForm(formData);
  await apiFetch<CategoryDto>(`/categories/${id}`, { method: 'PATCH', body: JSON.stringify(dto) });
  revalidatePath('/categories');
}

/** Deletes a category (and, via DB cascade, its children). Called as `deleteCategory.bind(null, id)`. */
export async function deleteCategory(id: string) {
  await apiFetch(`/categories/${id}`, { method: 'DELETE' });
  revalidatePath('/categories');
}
