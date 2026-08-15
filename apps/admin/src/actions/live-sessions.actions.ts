'use server';
// Server Actions for the Live Sessions admin surface: create, update/delete (both
// restricted server-side to SCHEDULED sessions — see LiveSessionsService), and start.
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import type { LiveSessionListItemDto, UpdateLiveSessionDto } from '@prepstation/shared-types';
import { apiFetch } from '@/lib/api-client';

/** Creates a new live session from the list page's inline form. */
export async function createLiveSession(formData: FormData) {
  const questionDurationRaw = String(formData.get('questionDurationSeconds') ?? '');
  await apiFetch<LiveSessionListItemDto>('/live-sessions', {
    method: 'POST',
    body: JSON.stringify({
      examId: String(formData.get('examId') ?? '').trim(),
      title: String(formData.get('title') ?? '').trim(),
      questionDurationSeconds: questionDurationRaw ? Number(questionDurationRaw) : undefined,
    }),
  });
  revalidatePath('/live-sessions');
}

/** Updates a scheduled session's title/duration/scheduledAt. Called as `updateLiveSession.bind(null, id)`. */
export async function updateLiveSession(id: string, formData: FormData) {
  const questionDurationRaw = String(formData.get('questionDurationSeconds') ?? '');
  const scheduledAtRaw = String(formData.get('scheduledAt') ?? '');
  const dto: UpdateLiveSessionDto = {
    title: String(formData.get('title') ?? '').trim(),
    questionDurationSeconds: questionDurationRaw ? Number(questionDurationRaw) : undefined,
    scheduledAt: scheduledAtRaw ? new Date(scheduledAtRaw).toISOString() : undefined,
  };
  await apiFetch(`/live-sessions/${id}`, { method: 'PATCH', body: JSON.stringify(dto) });
  revalidatePath(`/live-sessions/${id}`);
  revalidatePath('/live-sessions');
}

/** Deletes a scheduled session and returns to the list. Called as `deleteLiveSession.bind(null, id)`. */
export async function deleteLiveSession(id: string) {
  await apiFetch(`/live-sessions/${id}`, { method: 'DELETE' });
  revalidatePath('/live-sessions');
  redirect('/live-sessions');
}

/** Starts a session's live gameplay. Called as `startLiveSession.bind(null, id)`. */
export async function startLiveSession(id: string) {
  await apiFetch(`/live-sessions/${id}/start`, { method: 'POST' });
  revalidatePath(`/live-sessions/${id}`);
  revalidatePath('/live-sessions');
}
