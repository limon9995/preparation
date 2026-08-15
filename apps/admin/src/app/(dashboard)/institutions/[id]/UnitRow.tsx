'use client';
// Client row for an institution's unit table: plain row, or swaps into an inline edit form.
import { useState } from 'react';
import Link from 'next/link';
import type { InstitutionUnitDto } from '@prepstation/shared-types';
import { Td, Tr } from '@/components/ui/Table';
import { Button } from '@/components/ui/Button';
import { Input, Field } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { ConfirmButton } from '@/components/ui/ConfirmButton';
import { updateInstitutionUnit, deleteInstitutionUnit } from '@/actions/institutions.actions';

export function UnitRow({ unit, institutionId }: { unit: InstitutionUnitDto; institutionId: string }) {
  const [editing, setEditing] = useState(false);
  const updateAction = updateInstitutionUnit.bind(null, institutionId, unit.id);
  const deleteAction = deleteInstitutionUnit.bind(null, institutionId, unit.id);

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
              <Input name="name" defaultValue={unit.name} required className="w-48" />
            </Field>
            <Field label="Order">
              <Input name="order" type="number" defaultValue={unit.order} className="w-20" />
            </Field>
            <label className="mb-4 flex items-center gap-2 text-sm text-ink">
              <input type="checkbox" name="isActive" defaultChecked={unit.isActive} className="h-4 w-4 rounded border-border" />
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
      <Td>{unit.name}</Td>
      <Td>{unit._count.exams}</Td>
      <Td>{unit.order}</Td>
      <Td>{unit.isActive ? <Badge tone="success">Active</Badge> : <Badge tone="danger">Inactive</Badge>}</Td>
      <Td className="text-right">
        <div className="flex justify-end gap-2">
          <Link href={`/exams?institutionUnitId=${unit.id}`} className="text-sm text-brand hover:underline">
            Manage papers
          </Link>
          <Button type="button" variant="secondary" onClick={() => setEditing(true)}>
            Edit
          </Button>
          <ConfirmButton action={deleteAction} confirmMessage={`Delete unit "${unit.name}"? This also deletes its exam papers.`}>
            Delete
          </ConfirmButton>
        </div>
      </Td>
    </Tr>
  );
}
