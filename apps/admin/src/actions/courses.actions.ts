'use server';
// Server Actions for the /courses admin pages: create/update/delete a Course, plus the
// subject-linking builder on its detail page (mirrors exams.actions' question-set
// builder pattern — PUT replaces the full linked-subject set in one call).
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { apiFetch } from '@/lib/api-client';
import type { CourseDetailDto, CourseListItemDto, CreateCourseDto, SetCourseSubjectsDto, SubjectDto, UpdateCourseDto } from '@prepstation/shared-types';

function parseCourseForm(formData: FormData): CreateCourseDto {
  const orderRaw = String(formData.get('order') ?? '');
  const priceRaw = String(formData.get('price') ?? '').trim();
  const descriptionRaw = String(formData.get('description') ?? '').trim();
  const imageUrlRaw = String(formData.get('imageUrl') ?? '').trim();

  return {
    title: String(formData.get('title') ?? '').trim(),
    description: descriptionRaw ? descriptionRaw : null,
    imageUrl: imageUrlRaw ? imageUrlRaw : null,
    isPremium: formData.get('isPremium') === 'on',
    isFeatured: formData.get('isFeatured') === 'on',
    price: priceRaw ? Number(priceRaw) : null,
    order: orderRaw ? Number(orderRaw) : undefined,
    isActive: formData.get('isActive') === 'on',
  };
}

export async function createCourse(formData: FormData) {
  const dto = parseCourseForm(formData);
  await apiFetch<CourseListItemDto>('/courses', { method: 'POST', body: JSON.stringify(dto) });
  revalidatePath('/courses');
}

export async function updateCourse(id: string, formData: FormData) {
  const dto: UpdateCourseDto = parseCourseForm(formData);
  await apiFetch<CourseListItemDto>(`/courses/${id}`, { method: 'PATCH', body: JSON.stringify(dto) });
  revalidatePath('/courses');
  revalidatePath(`/courses/${id}`);
}

export async function deleteCourse(id: string) {
  await apiFetch(`/courses/${id}`, { method: 'DELETE' });
  revalidatePath('/courses');
  redirect('/courses');
}

/** Fetches every subject so the course builder can offer it as a candidate to link.
 * Exposed as a Server Action since apiFetch can only run server-side. */
export async function getAllSubjectsForCourseBuilder(): Promise<SubjectDto[]> {
  return apiFetch<SubjectDto[]>('/subjects');
}

/** Replaces a course's full linked-subject set (order) in one call. */
export async function setCourseSubjects(courseId: string, dto: SetCourseSubjectsDto): Promise<void> {
  await apiFetch<{ ok: true }>(`/courses/${courseId}/subjects`, { method: 'PUT', body: JSON.stringify(dto) });
  revalidatePath(`/courses/${courseId}`);
}

export async function getCourse(id: string): Promise<CourseDetailDto> {
  return apiFetch<CourseDetailDto>(`/courses/${id}`);
}
