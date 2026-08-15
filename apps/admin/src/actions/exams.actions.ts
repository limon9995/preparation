// Server Actions for the Exams admin surface: exam CRUD, the question-set builder
// (full-replace via PUT /exams/:id/questions), and a small helper the client-side
// question picker uses to pull a chapter's question bank (Server Actions are the only
// way a 'use client' component in this app can reach apiFetch, since apiFetch reads the
// httpOnly session cookie via next/headers and only runs on the server).
'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import type {
  ExamListItemDto,
  CreateExamDto,
  UpdateExamDto,
  SetExamQuestionsDto,
  ExamType,
  QuestionDto,
} from '@prepstation/shared-types';
import { apiFetch } from '@/lib/api-client';

/**
 * Reads the inline "create exam" form fields off a FormData and builds a CreateExamDto.
 * subjectId/chapterId are plain text inputs for MVP (no picker UI) — blank values are
 * sent as `undefined` so the API stores them as null rather than an empty string.
 */
function parseCreateExamForm(formData: FormData): CreateExamDto {
  const subjectId = String(formData.get('subjectId') ?? '').trim();
  const chapterId = String(formData.get('chapterId') ?? '').trim();
  const institutionUnitId = String(formData.get('institutionUnitId') ?? '').trim();
  const examDate = String(formData.get('examDate') ?? '').trim();

  return {
    title: String(formData.get('title') ?? '').trim(),
    type: String(formData.get('type')) as ExamType,
    subjectId: subjectId || undefined,
    chapterId: chapterId || undefined,
    institutionUnitId: institutionUnitId || undefined,
    examDate: examDate || undefined,
    durationMinutes: Number(formData.get('durationMinutes')),
    // Checkbox inputs only appear in FormData when checked, so presence == true.
    isPremium: formData.get('isPremium') === 'on',
  };
}

/** Creates a new exam from the list page's inline form, then refreshes the exam list. */
export async function createExamAction(formData: FormData): Promise<void> {
  await apiFetch<ExamListItemDto>('/exams', {
    method: 'POST',
    body: JSON.stringify(parseCreateExamForm(formData)),
  });
  revalidatePath('/exams');
}

/**
 * Reads the exam detail page's edit form fields into an UpdateExamDto. Only
 * title/type/durationMinutes/isPremium are editable here (subjectId/chapterId are
 * set once at creation, per the MVP scope for this screen).
 */
function parseUpdateExamForm(formData: FormData): UpdateExamDto {
  const examDate = String(formData.get('examDate') ?? '').trim();
  return {
    title: String(formData.get('title') ?? '').trim(),
    type: String(formData.get('type')) as ExamType,
    examDate: examDate || null,
    durationMinutes: Number(formData.get('durationMinutes')),
    isPremium: formData.get('isPremium') === 'on',
  };
}

/** Updates an exam's metadata from the detail page's edit form, then refreshes that page. */
export async function updateExamAction(examId: string, formData: FormData): Promise<void> {
  await apiFetch<ExamListItemDto>(`/exams/${examId}`, {
    method: 'PATCH',
    body: JSON.stringify(parseUpdateExamForm(formData)),
  });
  revalidatePath(`/exams/${examId}`);
  revalidatePath('/exams');
}

/**
 * Deletes an exam and sends the admin back to the exam list. Called directly from a
 * client component (ConfirmButton), not a <form>, but redirect() still works when a
 * Server Action is invoked as a plain function reference — Next.js intercepts the
 * NEXT_REDIRECT it throws either way.
 */
export async function deleteExam(examId: string): Promise<void> {
  await apiFetch<void>(`/exams/${examId}`, { method: 'DELETE' });
  revalidatePath('/exams');
  redirect('/exams');
}

/**
 * Replaces an exam's full question set (which questions, order, marks) in one call.
 * Used by the client-side question-set builder on the exam detail page.
 */
export async function setExamQuestions(examId: string, dto: SetExamQuestionsDto): Promise<void> {
  await apiFetch<{ ok: true }>(`/exams/${examId}/questions`, {
    method: 'PUT',
    body: JSON.stringify(dto),
  });
  revalidatePath(`/exams/${examId}`);
}

/**
 * Fetches a chapter's full question bank so the question-set builder can offer it as
 * candidates to add to an exam. Exposed as a Server Action (rather than the picker
 * fetching directly) because apiFetch can only run server-side.
 */
export async function getChapterQuestions(chapterId: string): Promise<QuestionDto[]> {
  return apiFetch<QuestionDto[]>(`/chapters/${chapterId}/questions`);
}
