'use client';
// Client row for the /subjects table: renders a subject as a plain row, or swaps into an
// inline edit form when "Edit" is clicked. Needs client-side state for the edit toggle
// (and the delete confirmation), so it can't be a plain server-rendered <tr> like the page
// that hosts it.
import { useState } from 'react';
import Link from 'next/link';
import type { SubjectDto, StudentGroup } from '@prepstation/shared-types';
import { Td, Tr } from '@/components/ui/Table';
import { Button } from '@/components/ui/Button';
import { Input, Select, Field } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { ConfirmButton } from '@/components/ui/ConfirmButton';
import { updateSubject, deleteSubject } from '@/actions/subjects.actions';

const GROUPS: StudentGroup[] = ['SCIENCE', 'ARTS', 'COMMERCE'];

export function SubjectRow({ subject, leafCategories }: { subject: SubjectDto; leafCategories: { id: string; label: string }[] }) {
  const [editing, setEditing] = useState(false);
  // Bind the subject's id so the row's form/button only need to supply the changed data.
  const updateAction = updateSubject.bind(null, subject.id);
  const deleteAction = deleteSubject.bind(null, subject.id);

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
            <Field label="Name">
              <Input name="name" defaultValue={subject.name} required className="w-48" />
            </Field>
            <Field label="Class tier">
              <Select name="classTier" defaultValue={subject.classTier} required className="w-36">
                <option value="CLASS_6_TO_8">CLASS_6_TO_8</option>
                <option value="SSC">SSC</option>
                <option value="HSC">HSC</option>
              </Select>
            </Field>
            <Field label="Group">
              <Select name="group" defaultValue={subject.group ?? ''} className="w-32">
                <option value="">—</option>
                {GROUPS.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Category (browse tree)">
              <Select name="categoryId" defaultValue={subject.categoryId ?? ''} className="w-64">
                <option value="">— none —</option>
                {leafCategories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Order">
              <Input name="order" type="number" defaultValue={subject.order} className="w-20" />
            </Field>
            <label className="mb-4 flex items-center gap-2 text-sm text-ink">
              <input type="checkbox" name="isActive" defaultChecked={subject.isActive} className="h-4 w-4 rounded border-border" />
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

  const currentCategoryLabel = leafCategories.find((c) => c.id === subject.categoryId)?.label ?? '—';

  return (
    <Tr>
      <Td>
        <Link href={`/subjects/${subject.id}/chapters`} className="font-medium text-brand hover:underline">
          {subject.name}
        </Link>
      </Td>
      <Td>{subject.classTier}</Td>
      <Td>{subject.group ?? '—'}</Td>
      <Td>{currentCategoryLabel}</Td>
      <Td>{subject.order}</Td>
      <Td>{subject.isActive ? <Badge tone="success">Active</Badge> : <Badge tone="danger">Inactive</Badge>}</Td>
      <Td className="text-right">
        <div className="flex justify-end gap-2">
          <Button type="button" variant="secondary" onClick={() => setEditing(true)}>
            Edit
          </Button>
          <ConfirmButton
            action={deleteAction}
            confirmMessage={`Delete subject "${subject.name}"? This also deletes its chapters.`}
          >
            Delete
          </ConfirmButton>
        </div>
      </Td>
    </Tr>
  );
}
