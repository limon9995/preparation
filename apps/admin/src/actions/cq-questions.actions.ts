// Server Actions for the chapter-scoped CQ (Creative Question) bank: create/update/delete a
// single CQ question. Mirrors actions/questions.actions.ts (the MCQ equivalent) — all
// mutations revalidate the /cq-questions page (scoped by the same chapterId query param the
// page reads) so the list stays fresh without a client-side refetch.
'use server';

import { revalidatePath } from 'next/cache';
import type { CqQuestionDto, CreateCqQuestionDto, UpdateCqQuestionDto } from '@prepstation/shared-types';
import { apiFetch } from '@/lib/api-client';

/** Creates a single CQ question under a chapter, then revalidates that chapter's CQ list. */
export async function createCqQuestion(chapterId: string, dto: CreateCqQuestionDto): Promise<CqQuestionDto> {
  const question = await apiFetch<CqQuestionDto>(`/chapters/${chapterId}/cq-questions`, {
    method: 'POST',
    body: JSON.stringify(dto),
  });
  revalidatePath(`/cq-questions?chapterId=${chapterId}`);
  return question;
}

/** Updates a CQ question in place, then revalidates that chapter's CQ list. */
export async function updateCqQuestion(chapterId: string, id: string, dto: UpdateCqQuestionDto): Promise<CqQuestionDto> {
  const question = await apiFetch<CqQuestionDto>(`/cq-questions/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(dto),
  });
  revalidatePath(`/cq-questions?chapterId=${chapterId}`);
  return question;
}

/** Deletes a CQ question, then revalidates that chapter's CQ list. */
export async function deleteCqQuestion(chapterId: string, id: string): Promise<void> {
  await apiFetch<void>(`/cq-questions/${id}`, { method: 'DELETE' });
  revalidatePath(`/cq-questions?chapterId=${chapterId}`);
}
