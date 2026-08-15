'use client';
// Client row for the /courses table — same edit-toggle pattern as FreeResourceRow. The
// subject-linking builder lives on the course's own detail page (/courses/[id]), not here.
import Link from 'next/link';
import { useState } from 'react';
import type { CourseListItemDto } from '@prepstation/shared-types';
import { Td, Tr } from '@/components/ui/Table';
import { Button } from '@/components/ui/Button';
import { Field, Input, Textarea } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { ConfirmButton } from '@/components/ui/ConfirmButton';
import { updateCourse, deleteCourse } from '@/actions/courses.actions';

export function CourseRow({ course }: { course: CourseListItemDto }) {
  const [editing, setEditing] = useState(false);
  const updateAction = updateCourse.bind(null, course.id);
  const deleteAction = deleteCourse.bind(null, course.id);

  if (editing) {
    return (
      <Tr>
        <td colSpan={7} className="border-b border-border px-4 py-3">
          <form
            action={async (formData) => {
              await updateAction(formData);
              setEditing(false);
            }}
            className="flex flex-wrap items-end gap-3"
          >
            <Field label="Title">
              <Input name="title" defaultValue={course.title} required className="w-56" />
            </Field>
            <Field label="Description (optional)">
              <Textarea name="description" defaultValue={course.description ?? ''} className="w-64" rows={2} />
            </Field>
            <Field label="Image URL (optional)">
              <Input name="imageUrl" defaultValue={course.imageUrl ?? ''} className="w-48" />
            </Field>
            <Field label="Price (BDT, optional)">
              <Input name="price" type="number" defaultValue={course.price ?? ''} className="w-24" />
            </Field>
            <Field label="Order">
              <Input name="order" type="number" defaultValue={course.order} className="w-20" />
            </Field>
            <label className="mb-4 flex items-center gap-2 text-sm text-ink">
              <input type="checkbox" name="isPremium" defaultChecked={course.isPremium} className="h-4 w-4 rounded border-border" />
              Premium
            </label>
            <label className="mb-4 flex items-center gap-2 text-sm text-ink">
              <input type="checkbox" name="isFeatured" defaultChecked={course.isFeatured} className="h-4 w-4 rounded border-border" />
              Featured (Recommended slider)
            </label>
            <label className="mb-4 flex items-center gap-2 text-sm text-ink">
              <input type="checkbox" name="isActive" defaultChecked={course.isActive ?? true} className="h-4 w-4 rounded border-border" />
              Active
            </label>
            <Button type="submit">Save</Button>
            <Button type="button" variant="secondary" onClick={() => setEditing(false)}>
              Cancel
            </Button>
          </form>
        </td>
      </Tr>
    );
  }

  return (
    <Tr>
      <Td>
        <Link href={`/courses/${course.id}`} className="font-medium text-brand hover:underline">
          {course.title}
        </Link>
      </Td>
      <Td>{course.isPremium ? <Badge tone="premium">Premium</Badge> : <span className="text-ink-muted">Free</span>}</Td>
      <Td>{course.isFeatured ? <Badge tone="brand">Featured</Badge> : <span className="text-ink-muted">—</span>}</Td>
      <Td>{course.price != null ? `৳${course.price}` : <span className="text-ink-muted">—</span>}</Td>
      <Td>{course.subjectCount} subjects</Td>
      <Td>{course.isActive ? <Badge tone="success">Active</Badge> : <Badge tone="danger">Inactive</Badge>}</Td>
      <Td className="text-right">
        <div className="flex justify-end gap-2">
          <Link href={`/courses/${course.id}`} className="text-sm text-brand hover:underline">
            Manage subjects
          </Link>
          <Button type="button" variant="secondary" onClick={() => setEditing(true)}>
            Edit
          </Button>
          <ConfirmButton action={deleteAction} confirmMessage={`Delete "${course.title}"?`}>
            Delete
          </ConfirmButton>
        </div>
      </Td>
    </Tr>
  );
}
