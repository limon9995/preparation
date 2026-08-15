'use client';
// Client row for the /notices table — same edit-toggle pattern as FreeResourceRow.
import { useState } from 'react';
import type { NoticeCategory, NoticeDto } from '@prepstation/shared-types';
import { Td, Tr } from '@/components/ui/Table';
import { Button } from '@/components/ui/Button';
import { Field, Input, Select, Textarea } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { ConfirmButton } from '@/components/ui/ConfirmButton';
import { updateNotice, deleteNotice } from '@/actions/notices.actions';

const CATEGORIES: NoticeCategory[] = ['GENERAL', 'SSC', 'HSC', 'ADMISSION'];

export function NoticeRow({ notice }: { notice: NoticeDto }) {
  const [editing, setEditing] = useState(false);
  const updateAction = updateNotice.bind(null, notice.id);
  const deleteAction = deleteNotice.bind(null, notice.id);

  if (editing) {
    return (
      <Tr>
        <td colSpan={5} className="border-b border-border px-4 py-3">
          <form
            action={async (formData) => {
              await updateAction(formData);
              setEditing(false);
            }}
            className="flex flex-wrap items-end gap-3"
          >
            <Field label="Title">
              <Input name="title" defaultValue={notice.title} required className="w-56" />
            </Field>
            <Field label="Category">
              <Select name="category" defaultValue={notice.category} className="w-32">
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Body (optional)">
              <Textarea name="body" defaultValue={notice.body ?? ''} className="w-64" rows={2} />
            </Field>
            <Field label="File URL (optional)">
              <Input name="fileUrl" defaultValue={notice.fileUrl ?? ''} className="w-48" />
            </Field>
            <Field label="Order">
              <Input name="order" type="number" defaultValue={notice.order} className="w-20" />
            </Field>
            <label className="mb-4 flex items-center gap-2 text-sm text-ink">
              <input type="checkbox" name="isActive" defaultChecked={notice.isActive} className="h-4 w-4 rounded border-border" />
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
      <Td className="font-medium text-ink">{notice.title}</Td>
      <Td>
        <Badge tone="neutral">{notice.category}</Badge>
      </Td>
      <Td className="max-w-xs truncate">{notice.body ?? <span className="text-ink-muted">—</span>}</Td>
      <Td>{notice.isActive ? <Badge tone="success">Active</Badge> : <Badge tone="danger">Inactive</Badge>}</Td>
      <Td className="text-right">
        <div className="flex justify-end gap-2">
          <Button type="button" variant="secondary" onClick={() => setEditing(true)}>
            Edit
          </Button>
          <ConfirmButton action={deleteAction} confirmMessage={`Delete "${notice.title}"?`}>
            Delete
          </ConfirmButton>
        </div>
      </Td>
    </Tr>
  );
}
