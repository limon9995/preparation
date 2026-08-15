'use server';
// Server Actions for the /team admin page: create/update/delete a TeamMember ("Our Team"
// card) via apps/api's admin-only endpoints, then revalidate /team.
import { revalidatePath } from 'next/cache';
import { apiFetch } from '@/lib/api-client';
import type { CreateTeamMemberDto, TeamMemberDto, UpdateTeamMemberDto } from '@prepstation/shared-types';

function parseTeamMemberForm(formData: FormData): CreateTeamMemberDto {
  const orderRaw = String(formData.get('order') ?? '');
  const bioRaw = String(formData.get('bio') ?? '').trim();
  const photoUrlRaw = String(formData.get('photoUrl') ?? '').trim();

  return {
    name: String(formData.get('name') ?? '').trim(),
    roleTag: String(formData.get('roleTag') ?? '').trim(),
    bio: bioRaw ? bioRaw : null,
    photoUrl: photoUrlRaw ? photoUrlRaw : null,
    order: orderRaw ? Number(orderRaw) : undefined,
    isActive: formData.get('isActive') === 'on',
  };
}

export async function createTeamMember(formData: FormData) {
  const dto = parseTeamMemberForm(formData);
  await apiFetch<TeamMemberDto>('/team', { method: 'POST', body: JSON.stringify(dto) });
  revalidatePath('/team');
}

export async function updateTeamMember(id: string, formData: FormData) {
  const dto: UpdateTeamMemberDto = parseTeamMemberForm(formData);
  await apiFetch<TeamMemberDto>(`/team/${id}`, { method: 'PATCH', body: JSON.stringify(dto) });
  revalidatePath('/team');
}

export async function deleteTeamMember(id: string) {
  await apiFetch(`/team/${id}`, { method: 'DELETE' });
  revalidatePath('/team');
}
