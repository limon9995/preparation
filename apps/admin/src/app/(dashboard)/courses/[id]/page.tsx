// Course detail/edit page: shows one course's metadata in an edit form, hosts the
// subject-linking builder, and offers delete. Unlike the exam question-set builder,
// GET /courses/:id already returns the linked subjects, so the builder starts pre-checked.
import { notFound } from 'next/navigation';
import type { SubjectDto } from '@prepstation/shared-types';
import { ApiError } from '@/lib/api-client';
import { getAllSubjectsForCourseBuilder, getCourse, updateCourse, deleteCourse } from '@/actions/courses.actions';
import { Card, PageHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Field, Input, Textarea } from '@/components/ui/Input';
import { ConfirmButton } from '@/components/ui/ConfirmButton';
import { SubjectSetBuilder } from './SubjectSetBuilder';

export default async function CourseDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  let course: Awaited<ReturnType<typeof getCourse>>;
  let allSubjects: SubjectDto[];
  try {
    [course, allSubjects] = await Promise.all([getCourse(id), getAllSubjectsForCourseBuilder()]);
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) notFound();
    throw err;
  }

  return (
    <div>
      <PageHeader
        title={course.title}
        description={`${course.subjects.length} subject${course.subjects.length === 1 ? '' : 's'} linked`}
        action={
          <ConfirmButton action={deleteCourse.bind(null, course.id)} confirmMessage={`Delete "${course.title}"? This also unlinks its subjects.`}>
            Delete course
          </ConfirmButton>
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <h2 className="mb-4 text-sm font-semibold text-ink">Course details</h2>
          <form action={updateCourse.bind(null, course.id)}>
            <Field label="Title" htmlFor="title">
              <Input id="title" name="title" required defaultValue={course.title} />
            </Field>
            <Field label="Description" htmlFor="description">
              <Textarea id="description" name="description" defaultValue={course.description ?? ''} rows={3} />
            </Field>
            <Field label="Image URL" htmlFor="imageUrl">
              <Input id="imageUrl" name="imageUrl" defaultValue={course.imageUrl ?? ''} placeholder="https://..." />
            </Field>
            <Field label="Price (BDT)" htmlFor="price" hint="Leave blank for free or contact-for-price.">
              <Input id="price" name="price" type="number" defaultValue={course.price ?? ''} />
            </Field>
            <Field label="Order" htmlFor="order">
              <Input id="order" name="order" type="number" defaultValue={course.order} />
            </Field>
            <label className="mb-4 flex items-center gap-2 text-sm text-ink">
              <input id="isPremium" name="isPremium" type="checkbox" defaultChecked={course.isPremium} className="h-4 w-4 rounded border-border" />
              Premium
            </label>
            <label className="mb-4 flex items-center gap-2 text-sm text-ink">
              <input id="isFeatured" name="isFeatured" type="checkbox" defaultChecked={course.isFeatured} className="h-4 w-4 rounded border-border" />
              Featured (Recommended slider)
            </label>
            <label className="mb-4 flex items-center gap-2 text-sm text-ink">
              <input id="isActive" name="isActive" type="checkbox" defaultChecked={course.isActive} className="h-4 w-4 rounded border-border" />
              Active
            </label>
            <Button type="submit">Save changes</Button>
          </form>
        </Card>

        <SubjectSetBuilder courseId={course.id} allSubjects={allSubjects} initialSubjects={course.subjects} />
      </div>
    </div>
  );
}
