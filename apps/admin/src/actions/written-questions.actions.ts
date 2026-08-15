// Server Actions for an ADMISSION_WRITTEN exam paper's written questions: create/update/
// delete a single question. Mirrors actions/cq-questions.actions.ts, scoped by examId
// instead of chapterId.
'use server';

import { revalidatePath } from 'next/cache';
import type { WrittenQuestionDto, CreateWrittenQuestionDto, UpdateWrittenQuestionDto } from '@prepstation/shared-types';
import { apiFetch } from '@/lib/api-client';

/** Fetches an exam paper's written questions — exposed as a Server Action since apiFetch
 * can only run server-side and WrittenQuestionBuilder is a 'use client' component. */
export async function getWrittenQuestions(examId: string): Promise<WrittenQuestionDto[]> {
  return apiFetch<WrittenQuestionDto[]>(`/exams/${examId}/written-questions`);
}

/** Creates a single written question under an exam paper, then revalidates that exam's detail page. */
export async function createWrittenQuestion(examId: string, dto: CreateWrittenQuestionDto): Promise<WrittenQuestionDto> {
  const question = await apiFetch<WrittenQuestionDto>(`/exams/${examId}/written-questions`, {
    method: 'POST',
    body: JSON.stringify(dto),
  });
  revalidatePath(`/exams/${examId}`);
  return question;
}

/** Updates a written question in place, then revalidates the exam's detail page. */
export async function updateWrittenQuestion(
  examId: string,
  id: string,
  dto: UpdateWrittenQuestionDto,
): Promise<WrittenQuestionDto> {
  const question = await apiFetch<WrittenQuestionDto>(`/written-questions/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(dto),
  });
  revalidatePath(`/exams/${examId}`);
  return question;
}

/** Deletes a written question, then revalidates the exam's detail page. */
export async function deleteWrittenQuestion(examId: string, id: string): Promise<void> {
  await apiFetch<void>(`/written-questions/${id}`, { method: 'DELETE' });
  revalidatePath(`/exams/${examId}`);
}
