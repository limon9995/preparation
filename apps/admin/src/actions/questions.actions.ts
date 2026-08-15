// Server Actions for the chapter-scoped question bank: create/update/delete a single
// question, plus the CSV bulk-import path. All mutations revalidate the /questions page
// (scoped by the same chapterId query param the page reads) so the list stays fresh
// without a client-side refetch.
'use server';

import { revalidatePath } from 'next/cache';
import type {
  QuestionDto,
  CreateQuestionDto,
  UpdateQuestionDto,
  BulkImportQuestionsResult,
} from '@prepstation/shared-types';
import { apiFetch, apiUpload } from '@/lib/api-client';

/** Creates a single question under a chapter, then revalidates that chapter's question list. */
export async function createQuestion(chapterId: string, dto: CreateQuestionDto): Promise<QuestionDto> {
  const question = await apiFetch<QuestionDto>(`/chapters/${chapterId}/questions`, {
    method: 'POST',
    body: JSON.stringify(dto),
  });
  revalidatePath(`/questions?chapterId=${chapterId}`);
  return question;
}

/** Updates a question in place, then revalidates that chapter's question list. */
export async function updateQuestion(chapterId: string, id: string, dto: UpdateQuestionDto): Promise<QuestionDto> {
  const question = await apiFetch<QuestionDto>(`/questions/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(dto),
  });
  revalidatePath(`/questions?chapterId=${chapterId}`);
  return question;
}

/** Deletes a question, then revalidates that chapter's question list. */
export async function deleteQuestion(chapterId: string, id: string): Promise<void> {
  await apiFetch<void>(`/questions/${id}`, { method: 'DELETE' });
  revalidatePath(`/questions?chapterId=${chapterId}`);
}

/**
 * Uploads a CSV file (already packaged as FormData by the client form) to the bulk-import
 * endpoint for the given chapter. Revalidates the chapter's question list on success so
 * navigating back to it shows the newly imported rows.
 */
export async function bulkImportQuestions(chapterId: string, formData: FormData): Promise<BulkImportQuestionsResult> {
  const result = await apiUpload<BulkImportQuestionsResult>(`/chapters/${chapterId}/questions/bulk-import`, formData);
  revalidatePath(`/questions?chapterId=${chapterId}`);
  return result;
}
