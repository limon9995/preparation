// Courses admin page: manages the Home screen's "Recommended for you" slider and
// "Available courses" list. Subject-linking happens on each course's own detail page
// (/courses/[id]) via the SubjectSetBuilder, mirroring the exam question-set builder.
import type { CourseListItemDto } from '@prepstation/shared-types';
import { apiFetch } from '@/lib/api-client';
import { PageHeader, Card } from '@/components/ui/Card';
import { Table, Th } from '@/components/ui/Table';
import { Field, Input, Textarea } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { PandaEmptyState } from '@/components/PandaEmptyState';
import { createCourse } from '@/actions/courses.actions';
import { CourseRow } from './CourseRow';

export default async function CoursesPage() {
  const courses = await apiFetch<CourseListItemDto[]>('/courses/all');

  return (
    <div>
      <PageHeader
        title="Courses"
        description='Premium bundles over existing subjects — shown on Home as the "Recommended for you" slider (Featured) and the plain course list below it.'
      />

      <Card className="mb-8">
        <h2 className="mb-4 text-sm font-semibold text-ink">Add course</h2>
        <form action={createCourse} className="flex flex-wrap items-end gap-3">
          <Field label="Title">
            <Input name="title" required className="w-56" />
          </Field>
          <Field label="Description (optional)">
            <Textarea name="description" className="w-64" rows={2} />
          </Field>
          <Field label="Image URL (optional)">
            <Input name="imageUrl" className="w-48" placeholder="https://..." />
          </Field>
          <Field label="Price (BDT, optional)" hint="Leave blank for free or contact-for-price.">
            <Input name="price" type="number" className="w-24" />
          </Field>
          <Field label="Order (optional)">
            <Input name="order" type="number" className="w-24" />
          </Field>
          <label className="mb-4 flex items-center gap-2 text-sm text-ink">
            <input type="checkbox" name="isPremium" defaultChecked className="h-4 w-4 rounded border-border" />
            Premium
          </label>
          <label className="mb-4 flex items-center gap-2 text-sm text-ink">
            <input type="checkbox" name="isFeatured" className="h-4 w-4 rounded border-border" />
            Featured (Recommended slider)
          </label>
          <label className="mb-4 flex items-center gap-2 text-sm text-ink">
            <input type="checkbox" name="isActive" defaultChecked className="h-4 w-4 rounded border-border" />
            Active
          </label>
          <Button type="submit">Add course</Button>
        </form>
      </Card>

      {courses.length === 0 ? (
        <PandaEmptyState title="No courses yet" description="Add one using the form above, then link subjects from its detail page." />
      ) : (
        <Table>
          <thead>
            <tr>
              <Th>Title</Th>
              <Th>Premium</Th>
              <Th>Featured</Th>
              <Th>Price</Th>
              <Th>Subjects</Th>
              <Th>Status</Th>
              <Th></Th>
            </tr>
          </thead>
          <tbody>
            {courses.map((course) => (
              <CourseRow key={course.id} course={course} />
            ))}
          </tbody>
        </Table>
      )}
    </div>
  );
}
