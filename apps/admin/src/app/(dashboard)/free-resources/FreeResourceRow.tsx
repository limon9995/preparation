'use client';
// Client row for the /free-resources table — same edit-toggle pattern as SubjectRow.
import { useState } from 'react';
import type { FreeResourceDto } from '@prepstation/shared-types';
import { Td, Tr } from '@/components/ui/Table';
import { Button } from '@/components/ui/Button';
import { Input, Field } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { ConfirmButton } from '@/components/ui/ConfirmButton';
import { updateFreeResource, deleteFreeResource } from '@/actions/free-resources.actions';

export function FreeResourceRow({ resource }: { resource: FreeResourceDto }) {
  const [editing, setEditing] = useState(false);
  const updateAction = updateFreeResource.bind(null, resource.id);
  const deleteAction = deleteFreeResource.bind(null, resource.id);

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
              <Input name="title" defaultValue={resource.title} required className="w-48" />
            </Field>
            <Field label="URL">
              <Input name="url" defaultValue={resource.url} required className="w-64" />
            </Field>
            <Field label="Order">
              <Input name="order" type="number" defaultValue={resource.order} className="w-20" />
            </Field>
            <label className="mb-4 flex items-center gap-2 text-sm text-ink">
              <input type="checkbox" name="isActive" defaultChecked={resource.isActive} className="h-4 w-4 rounded border-border" />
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
      <Td className="font-medium text-ink">{resource.title}</Td>
      <Td>
        <a href={resource.url} target="_blank" rel="noreferrer" className="text-brand hover:underline">
          {resource.url}
        </a>
      </Td>
      <Td>{resource.isActive ? <Badge tone="success">Active</Badge> : <Badge tone="danger">Inactive</Badge>}</Td>
      <Td className="text-right">
        <div className="flex justify-end gap-2">
          <Button type="button" variant="secondary" onClick={() => setEditing(true)}>
            Edit
          </Button>
          <ConfirmButton action={deleteAction} confirmMessage={`Delete "${resource.title}"?`}>
            Delete
          </ConfirmButton>
        </div>
      </Td>
    </Tr>
  );
}
