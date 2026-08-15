'use client';
// Client row for a subject's chapter list: plain row, or swaps into an inline edit form.
// Mirrors apps/admin/src/app/(dashboard)/subjects/SubjectRow.tsx's edit-toggle pattern.
import { useState } from 'react';
import Link from 'next/link';
import type { ChapterListItemDto } from '@prepstation/shared-types';
import { Td, Tr } from '@/components/ui/Table';
import { Button } from '@/components/ui/Button';
import { Input, Field } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { ConfirmButton } from '@/components/ui/ConfirmButton';
import { updateChapter, deleteChapter } from '@/actions/chapters.actions';

export function ChapterRow({ chapter, subjectId }: { chapter: ChapterListItemDto; subjectId: string }) {
  const [editing, setEditing] = useState(false);
  const updateAction = updateChapter.bind(null, chapter.id, subjectId);
  const deleteAction = deleteChapter.bind(null, chapter.id, subjectId);

  if (editing) {
    return (
      <Tr>
        <td colSpan={6} className="border-b border-border px-4 py-3">
          <form
            action={async (formData) => {
              await updateAction(formData);
              setEditing(false);
            }}
            className="flex flex-wrap items-end gap-3"
          >
            <Field label="Name">
              <Input name="name" defaultValue={chapter.name} required className="w-56" />
            </Field>
            <Field label="Order">
              <Input name="order" type="number" defaultValue={chapter.order} className="w-20" />
            </Field>
            <label className="mb-4 flex items-center gap-2 text-sm text-ink">
              <input type="checkbox" name="isActive" defaultChecked={chapter.isActive} className="h-4 w-4 rounded border-border" />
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
        <Link href={`/chapters/${chapter.id}`} className="font-medium text-brand hover:underline">
          {chapter.name}
        </Link>
      </Td>
      <Td>{chapter.order}</Td>
      <Td>
        {chapter._count.questions} / {chapter._count.cqQuestions}
      </Td>
      <Td>{chapter._count.studyMaterials + chapter._count.videoClasses}</Td>
      <Td>{chapter.isActive ? <Badge tone="success">Active</Badge> : <Badge tone="danger">Inactive</Badge>}</Td>
      <Td className="text-right">
        <div className="flex justify-end gap-2">
          <Button type="button" variant="secondary" onClick={() => setEditing(true)}>
            Edit
          </Button>
          <ConfirmButton
            action={deleteAction}
            confirmMessage={`Delete chapter "${chapter.name}"? This also deletes its questions and materials.`}
          >
            Delete
          </ConfirmButton>
        </div>
      </Td>
    </Tr>
  );
}
