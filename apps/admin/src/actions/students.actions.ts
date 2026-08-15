'use server';
// Server Actions for the Students admin surface: profile correction and ban/unban.
// No create action — students self-register via the mobile app, admins only manage
// existing accounts.
import { revalidatePath } from 'next/cache';
import type { AdminUpdateStudentProfileDto, ClassTier, StudentGroup, Medium } from '@prepstation/shared-types';
import { apiFetch } from '@/lib/api-client';

/** Applies an admin correction to a student's classTier/group/classYear/medium. */
export async function updateStudentProfile(userId: string, formData: FormData) {
  const groupRaw = String(formData.get('group') ?? '');
  const dto: AdminUpdateStudentProfileDto = {
    classTier: String(formData.get('classTier') ?? '') as ClassTier,
    group: groupRaw ? (groupRaw as StudentGroup) : null,
    classYear: Number(formData.get('classYear')),
    medium: String(formData.get('medium') ?? '') as Medium,
  };
  await apiFetch(`/admin/students/${userId}/profile`, { method: 'PATCH', body: JSON.stringify(dto) });
  revalidatePath(`/students/${userId}`);
}

/** Suspends a student's account — they're signed out on their next request. Called as `banStudent.bind(null, userId)`. */
export async function banStudent(userId: string) {
  await apiFetch(`/admin/students/${userId}/ban`, { method: 'POST' });
  revalidatePath(`/students/${userId}`);
  revalidatePath('/students');
}

/** Restores a suspended student's access. Called as `unbanStudent.bind(null, userId)`. */
export async function unbanStudent(userId: string) {
  await apiFetch(`/admin/students/${userId}/unban`, { method: 'POST' });
  revalidatePath(`/students/${userId}`);
  revalidatePath('/students');
}
