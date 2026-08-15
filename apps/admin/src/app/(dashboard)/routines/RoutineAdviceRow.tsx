'use client';
// Client row for the RoutineAdvice table ("পরামর্শ") — same edit-toggle pattern.
import { useState } from 'react';
import type { MentorBrandDto, RoutineAdviceDto } from '@prepstation/shared-types';
import { Td, Tr } from '@/components/ui/Table';
import { Button } from '@/components/ui/Button';
import { Field, Input, Select, Textarea } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { ConfirmButton } from '@/components/ui/ConfirmButton';
import { updateRoutineAdvice, deleteRoutineAdvice } from '@/actions/routines.actions';

export function RoutineAdviceRow({ advice, mentorBrands }: { advice: RoutineAdviceDto; mentorBrands: MentorBrandDto[] }) {
  const [editing, setEditing] = useState(false);
  const updateAction = updateRoutineAdvice.bind(null, advice.id);
  const deleteAction = deleteRoutineAdvice.bind(null, advice.id);
  const brandName = mentorBrands.find((b) => b.id === advice.mentorBrandId)?.name ?? '—';

  if (editing) {
    return (
      <Tr>
        <td colSpan={4} className="border-b border-border px-4 py-3">
          <form
            action={async (formData) => {
              await updateAction(formData);
              setEditing(false);
            }}
            className="flex flex-wrap items-end gap-3"
          >
            <Field label="Title">
              <Input name="title" defaultValue={advice.title} required className="w-56" />
            </Field>
            <Field label="Mentor brand (optional)">
              <Select name="mentorBrandId" defaultValue={advice.mentorBrandId ?? ''} className="w-40">
                <option value="">— none —</option>
                {mentorBrands.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Body (optional)">
              <Textarea name="body" defaultValue={advice.body ?? ''} className="w-64" rows={2} />
            </Field>
            <Field label="File URL (optional)">
              <Input name="fileUrl" defaultValue={advice.fileUrl ?? ''} className="w-48" />
            </Field>
            <Field label="Order">
              <Input name="order" type="number" defaultValue={advice.order} className="w-20" />
            </Field>
            <label className="mb-4 flex items-center gap-2 text-sm text-ink">
              <input type="checkbox" name="isActive" defaultChecked={advice.isActive} className="h-4 w-4 rounded border-border" />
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
      <Td className="font-medium text-ink">{advice.title}</Td>
      <Td>{brandName}</Td>
      <Td className="max-w-xs truncate">{advice.body ?? <span className="text-ink-muted">—</span>}</Td>
      <Td className="text-right">
        <div className="flex justify-end gap-2">
          <Button type="button" variant="secondary" onClick={() => setEditing(true)}>
            Edit
          </Button>
          <ConfirmButton action={deleteAction} confirmMessage={`Delete "${advice.title}"?`}>
            Delete
          </ConfirmButton>
        </div>
      </Td>
    </Tr>
  );
}
