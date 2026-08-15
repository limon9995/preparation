'use client';
// Client row for the Routines table — same edit-toggle pattern as FreeResourceRow.
import { useState } from 'react';
import type { RoutineDto, RoutineType } from '@prepstation/shared-types';
import { Td, Tr } from '@/components/ui/Table';
import { Button } from '@/components/ui/Button';
import { Field, Input, Select } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { ConfirmButton } from '@/components/ui/ConfirmButton';
import { updateRoutine, deleteRoutine } from '@/actions/routines.actions';

const TYPES: RoutineType[] = ['EXAM', 'CLASS'];

export function RoutineRow({ routine, leafCategories }: { routine: RoutineDto; leafCategories: { id: string; label: string }[] }) {
  const [editing, setEditing] = useState(false);
  const updateAction = updateRoutine.bind(null, routine.id);
  const deleteAction = deleteRoutine.bind(null, routine.id);
  const categoryLabel = leafCategories.find((c) => c.id === routine.categoryId)?.label ?? '—';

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
            <Field label="Type">
              <Select name="type" defaultValue={routine.type} className="w-28">
                {TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Category (optional)">
              <Select name="categoryId" defaultValue={routine.categoryId ?? ''} className="w-56">
                <option value="">— none —</option>
                {leafCategories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Title">
              <Input name="title" defaultValue={routine.title} required className="w-56" />
            </Field>
            <Field label="Board name (তথ্য, optional)">
              <Input name="boardName" defaultValue={routine.boardName ?? ''} className="w-40" />
            </Field>
            <Field label="File URL (optional)">
              <Input name="fileUrl" defaultValue={routine.fileUrl ?? ''} className="w-48" />
            </Field>
            <Field label="Order">
              <Input name="order" type="number" defaultValue={routine.order} className="w-20" />
            </Field>
            <label className="mb-4 flex items-center gap-2 text-sm text-ink">
              <input type="checkbox" name="isActive" defaultChecked={routine.isActive} className="h-4 w-4 rounded border-border" />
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
        <Badge tone={routine.type === 'EXAM' ? 'brand' : 'success'}>{routine.type}</Badge>
      </Td>
      <Td className="font-medium text-ink">{routine.title}</Td>
      <Td>{categoryLabel}</Td>
      <Td>{routine.boardName ?? <span className="text-ink-muted">—</span>}</Td>
      <Td>{routine.isActive ? <Badge tone="success">Active</Badge> : <Badge tone="danger">Inactive</Badge>}</Td>
      <Td className="text-right">
        <div className="flex justify-end gap-2">
          <Button type="button" variant="secondary" onClick={() => setEditing(true)}>
            Edit
          </Button>
          <ConfirmButton action={deleteAction} confirmMessage={`Delete "${routine.title}"?`}>
            Delete
          </ConfirmButton>
        </div>
      </Td>
    </Tr>
  );
}
