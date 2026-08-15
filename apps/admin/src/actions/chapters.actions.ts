'use server';
// Server Actions for chapters and the two content types nested under them (study materials,
// video classes). Powers /subjects/[id]/chapters (chapter list) and /chapters/[id] (chapter
// detail with materials/videos). Grouped in one file since all three entities are managed
// from the same two pages and share the "chapter" revalidation targets.
import { revalidatePath } from 'next/cache';
import { apiFetch } from '@/lib/api-client';
import type {
  CreateChapterDto,
  UpdateChapterDto,
  ChapterListItemDto,
  CreateStudyMaterialDto,
  UpdateStudyMaterialDto,
  StudyMaterialDto,
  MaterialType,
  CreateVideoClassDto,
  UpdateVideoClassDto,
  VideoClassDto,
} from '@prepstation/shared-types';

// ---------------------------------------------------------------------------
// Chapters
// ---------------------------------------------------------------------------

/** Reads the shared chapter form fields (add + inline edit forms use the same field names). */
function parseChapterForm(formData: FormData): CreateChapterDto {
  const name = String(formData.get('name') ?? '').trim();
  const orderRaw = String(formData.get('order') ?? '');
  return { name, order: orderRaw ? Number(orderRaw) : undefined, isActive: formData.get('isActive') === 'on' };
}

/** Creates a new chapter under a subject. Called as `createChapter.bind(null, subjectId)`. */
export async function createChapter(subjectId: string, formData: FormData) {
  const dto = parseChapterForm(formData);
  await apiFetch<ChapterListItemDto>(`/subjects/${subjectId}/chapters`, {
    method: 'POST',
    body: JSON.stringify(dto),
  });
  revalidatePath(`/subjects/${subjectId}/chapters`);
}

/** Updates a chapter's name/order. Called as `updateChapter.bind(null, id, subjectId)`. */
export async function updateChapter(id: string, subjectId: string, formData: FormData) {
  const dto: UpdateChapterDto = parseChapterForm(formData);
  await apiFetch<ChapterListItemDto>(`/chapters/${id}`, { method: 'PATCH', body: JSON.stringify(dto) });
  revalidatePath(`/subjects/${subjectId}/chapters`);
  revalidatePath(`/chapters/${id}`);
}

/** Deletes a chapter (cascades to its materials/videos/questions). Called as `deleteChapter.bind(null, id, subjectId)`. */
export async function deleteChapter(id: string, subjectId: string) {
  await apiFetch(`/chapters/${id}`, { method: 'DELETE' });
  revalidatePath(`/subjects/${subjectId}/chapters`);
}

// ---------------------------------------------------------------------------
// Study materials
// ---------------------------------------------------------------------------

/** Reads the shared study-material form fields (add + inline edit forms use the same field names). */
function parseStudyMaterialForm(formData: FormData): CreateStudyMaterialDto {
  const title = String(formData.get('title') ?? '').trim();
  const type = String(formData.get('type') ?? '') as MaterialType;
  const fileUrl = String(formData.get('fileUrl') ?? '').trim();
  const orderRaw = String(formData.get('order') ?? '');
  return { title, type, fileUrl, order: orderRaw ? Number(orderRaw) : undefined };
}

/** Creates a study material under a chapter. Called as `createStudyMaterial.bind(null, chapterId)`. */
export async function createStudyMaterial(chapterId: string, formData: FormData) {
  const dto = parseStudyMaterialForm(formData);
  await apiFetch<StudyMaterialDto>(`/chapters/${chapterId}/study-materials`, {
    method: 'POST',
    body: JSON.stringify(dto),
  });
  revalidatePath(`/chapters/${chapterId}`);
}

/** Updates a study material. Called as `updateStudyMaterial.bind(null, id, chapterId)`. */
export async function updateStudyMaterial(id: string, chapterId: string, formData: FormData) {
  const dto: UpdateStudyMaterialDto = parseStudyMaterialForm(formData);
  await apiFetch<StudyMaterialDto>(`/study-materials/${id}`, { method: 'PATCH', body: JSON.stringify(dto) });
  revalidatePath(`/chapters/${chapterId}`);
}

/** Deletes a study material. Called as `deleteStudyMaterial.bind(null, id, chapterId)`. */
export async function deleteStudyMaterial(id: string, chapterId: string) {
  await apiFetch(`/study-materials/${id}`, { method: 'DELETE' });
  revalidatePath(`/chapters/${chapterId}`);
}

// ---------------------------------------------------------------------------
// Video classes
// ---------------------------------------------------------------------------

/** Reads the shared video-class form fields (add + inline edit forms use the same field names). */
function parseVideoClassForm(formData: FormData): CreateVideoClassDto {
  const title = String(formData.get('title') ?? '').trim();
  const videoUrl = String(formData.get('videoUrl') ?? '').trim();
  const durationRaw = String(formData.get('durationMinutes') ?? '');
  const thumbnailUrl = String(formData.get('thumbnailUrl') ?? '').trim();
  const orderRaw = String(formData.get('order') ?? '');

  return {
    title,
    videoUrl,
    durationMinutes: durationRaw ? Number(durationRaw) : null,
    thumbnailUrl: thumbnailUrl ? thumbnailUrl : null,
    order: orderRaw ? Number(orderRaw) : undefined,
  };
}

/** Creates a video class under a chapter. Called as `createVideoClass.bind(null, chapterId)`. */
export async function createVideoClass(chapterId: string, formData: FormData) {
  const dto = parseVideoClassForm(formData);
  await apiFetch<VideoClassDto>(`/chapters/${chapterId}/video-classes`, {
    method: 'POST',
    body: JSON.stringify(dto),
  });
  revalidatePath(`/chapters/${chapterId}`);
}

/** Updates a video class. Called as `updateVideoClass.bind(null, id, chapterId)`. */
export async function updateVideoClass(id: string, chapterId: string, formData: FormData) {
  const dto: UpdateVideoClassDto = parseVideoClassForm(formData);
  await apiFetch<VideoClassDto>(`/video-classes/${id}`, { method: 'PATCH', body: JSON.stringify(dto) });
  revalidatePath(`/chapters/${chapterId}`);
}

/** Deletes a video class. Called as `deleteVideoClass.bind(null, id, chapterId)`. */
export async function deleteVideoClass(id: string, chapterId: string) {
  await apiFetch(`/video-classes/${id}`, { method: 'DELETE' });
  revalidatePath(`/chapters/${chapterId}`);
}
