'use server';
// Server Actions for the /routines admin page: create/update/delete both a Routine
// (exam/class schedule + board info) and a RoutineAdvice entry, via apps/api's
// admin-only endpoints, then revalidate /routines.
import { revalidatePath } from 'next/cache';
import { apiFetch } from '@/lib/api-client';
import type {
  CreateRoutineAdviceDto,
  CreateRoutineDto,
  RoutineAdviceDto,
  RoutineDto,
  RoutineType,
  UpdateRoutineAdviceDto,
  UpdateRoutineDto,
} from '@prepstation/shared-types';

function parseRoutineForm(formData: FormData): CreateRoutineDto {
  const orderRaw = String(formData.get('order') ?? '');
  const categoryIdRaw = String(formData.get('categoryId') ?? '');
  const boardNameRaw = String(formData.get('boardName') ?? '').trim();
  const fileUrlRaw = String(formData.get('fileUrl') ?? '').trim();

  return {
    type: String(formData.get('type') ?? 'EXAM') as RoutineType,
    categoryId: categoryIdRaw ? categoryIdRaw : null,
    title: String(formData.get('title') ?? '').trim(),
    boardName: boardNameRaw ? boardNameRaw : null,
    fileUrl: fileUrlRaw ? fileUrlRaw : null,
    order: orderRaw ? Number(orderRaw) : undefined,
    isActive: formData.get('isActive') === 'on',
  };
}

export async function createRoutine(formData: FormData) {
  const dto = parseRoutineForm(formData);
  await apiFetch<RoutineDto>('/routines', { method: 'POST', body: JSON.stringify(dto) });
  revalidatePath('/routines');
}

export async function updateRoutine(id: string, formData: FormData) {
  const dto: UpdateRoutineDto = parseRoutineForm(formData);
  await apiFetch<RoutineDto>(`/routines/${id}`, { method: 'PATCH', body: JSON.stringify(dto) });
  revalidatePath('/routines');
}

export async function deleteRoutine(id: string) {
  await apiFetch(`/routines/${id}`, { method: 'DELETE' });
  revalidatePath('/routines');
}

function parseRoutineAdviceForm(formData: FormData): CreateRoutineAdviceDto {
  const orderRaw = String(formData.get('order') ?? '');
  const bodyRaw = String(formData.get('body') ?? '').trim();
  const fileUrlRaw = String(formData.get('fileUrl') ?? '').trim();
  const mentorBrandIdRaw = String(formData.get('mentorBrandId') ?? '');

  return {
    title: String(formData.get('title') ?? '').trim(),
    body: bodyRaw ? bodyRaw : null,
    fileUrl: fileUrlRaw ? fileUrlRaw : null,
    mentorBrandId: mentorBrandIdRaw ? mentorBrandIdRaw : null,
    order: orderRaw ? Number(orderRaw) : undefined,
    isActive: formData.get('isActive') === 'on',
  };
}

export async function createRoutineAdvice(formData: FormData) {
  const dto = parseRoutineAdviceForm(formData);
  await apiFetch<RoutineAdviceDto>('/routine-advice', { method: 'POST', body: JSON.stringify(dto) });
  revalidatePath('/routines');
}

export async function updateRoutineAdvice(id: string, formData: FormData) {
  const dto: UpdateRoutineAdviceDto = parseRoutineAdviceForm(formData);
  await apiFetch<RoutineAdviceDto>(`/routine-advice/${id}`, { method: 'PATCH', body: JSON.stringify(dto) });
  revalidatePath('/routines');
}

export async function deleteRoutineAdvice(id: string) {
  await apiFetch(`/routine-advice/${id}`, { method: 'DELETE' });
  revalidatePath('/routines');
}
