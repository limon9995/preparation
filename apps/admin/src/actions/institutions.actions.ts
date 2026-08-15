// Server Actions for institutions (e.g. DU, BUP) and their admission units.
'use server';

import { revalidatePath } from 'next/cache';
import type {
  InstitutionDto,
  InstitutionUnitDto,
  CreateInstitutionDto,
  UpdateInstitutionDto,
  CreateInstitutionUnitDto,
  UpdateInstitutionUnitDto,
} from '@prepstation/shared-types';
import { apiFetch } from '@/lib/api-client';

function parseInstitutionForm(formData: FormData): CreateInstitutionDto {
  const logoUrl = String(formData.get('logoUrl') ?? '').trim();
  const order = String(formData.get('order') ?? '').trim();
  return {
    name: String(formData.get('name') ?? '').trim(),
    logoUrl: logoUrl || undefined,
    order: order ? Number(order) : undefined,
    isActive: formData.get('isActive') === 'on',
  };
}

export async function createInstitution(formData: FormData): Promise<void> {
  await apiFetch<InstitutionDto>('/institutions', { method: 'POST', body: JSON.stringify(parseInstitutionForm(formData)) });
  revalidatePath('/institutions');
}

export async function updateInstitution(id: string, formData: FormData): Promise<void> {
  const dto: UpdateInstitutionDto = parseInstitutionForm(formData);
  await apiFetch<InstitutionDto>(`/institutions/${id}`, { method: 'PATCH', body: JSON.stringify(dto) });
  revalidatePath('/institutions');
}

export async function deleteInstitution(id: string): Promise<void> {
  await apiFetch<void>(`/institutions/${id}`, { method: 'DELETE' });
  revalidatePath('/institutions');
}

function parseUnitForm(formData: FormData): CreateInstitutionUnitDto {
  const order = String(formData.get('order') ?? '').trim();
  return {
    name: String(formData.get('name') ?? '').trim(),
    order: order ? Number(order) : undefined,
    isActive: formData.get('isActive') === 'on',
  };
}

export async function createInstitutionUnit(institutionId: string, formData: FormData): Promise<void> {
  await apiFetch<InstitutionUnitDto>(`/institutions/${institutionId}/units`, {
    method: 'POST',
    body: JSON.stringify(parseUnitForm(formData)),
  });
  revalidatePath(`/institutions/${institutionId}`);
}

export async function updateInstitutionUnit(institutionId: string, id: string, formData: FormData): Promise<void> {
  const dto: UpdateInstitutionUnitDto = parseUnitForm(formData);
  await apiFetch<InstitutionUnitDto>(`/institution-units/${id}`, { method: 'PATCH', body: JSON.stringify(dto) });
  revalidatePath(`/institutions/${institutionId}`);
}

export async function deleteInstitutionUnit(institutionId: string, id: string): Promise<void> {
  await apiFetch<void>(`/institution-units/${id}`, { method: 'DELETE' });
  revalidatePath(`/institutions/${institutionId}`);
}
