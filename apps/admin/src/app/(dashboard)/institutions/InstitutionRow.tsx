'use client';
// Client row for the /institutions table: plain row, or swaps into an inline edit form.
// Mirrors SubjectRow.tsx's edit-toggle pattern.
import { useState } from 'react';
import Link from 'next/link';
import type { InstitutionDto } from '@prepstation/shared-types';
import { Td, Tr } from '@/components/ui/Table';
import { Button } from '@/components/ui/Button';
import { Input, Field } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { ConfirmButton } from '@/components/ui/ConfirmButton';
import { updateInstitution, deleteInstitution } from '@/actions/institutions.actions';

export function InstitutionRow({ institution }: { institution: InstitutionDto }) {
  const [editing, setEditing] = useState(false);
  const updateAction = updateInstitution.bind(null, institution.id);
  const deleteAction = deleteInstitution.bind(null, institution.id);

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
            <Field label="Name">
              <Input name="name" defaultValue={institution.name} required className="w-48" />
            </Field>
            <Field label="Logo URL" hint="Paste a link for now — upload support isn't wired up here yet.">
              <Input name="logoUrl" defaultValue={institution.logoUrl ?? ''} className="w-64" />
            </Field>
            <Field label="Order">
              <Input name="order" type="number" defaultValue={institution.order} className="w-20" />
            </Field>
            <label className="mb-4 flex items-center gap-2 text-sm text-ink">
              <input type="checkbox" name="isActive" defaultChecked={institution.isActive} className="h-4 w-4 rounded border-border" />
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
        <Link href={`/institutions/${institution.id}`} className="font-medium text-brand hover:underline">
          {institution.name}
        </Link>
      </Td>
      <Td>{institution._count.units}</Td>
      <Td>{institution.order}</Td>
      <Td>{institution.isActive ? <Badge tone="success">Active</Badge> : <Badge tone="danger">Inactive</Badge>}</Td>
      <Td className="text-right">
        <div className="flex justify-end gap-2">
          <Button type="button" variant="secondary" onClick={() => setEditing(true)}>
            Edit
          </Button>
          <ConfirmButton
            action={deleteAction}
            confirmMessage={`Delete "${institution.name}"? This also deletes its units and their exam papers.`}
          >
            Delete
          </ConfirmButton>
        </div>
      </Td>
    </Tr>
  );
}
