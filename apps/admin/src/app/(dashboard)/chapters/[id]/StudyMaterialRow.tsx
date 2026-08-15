'use client';
// Client row for a chapter's study-material list — same edit-toggle pattern as SubjectRow.
import { useState } from 'react';
import type { StudyMaterialDto, MaterialType } from '@prepstation/shared-types';
import { Td, Tr } from '@/components/ui/Table';
import { Button } from '@/components/ui/Button';
import { Input, Select, Field } from '@/components/ui/Input';
import { ConfirmButton } from '@/components/ui/ConfirmButton';
import { updateStudyMaterial, deleteStudyMaterial } from '@/actions/chapters.actions';

const TYPES: MaterialType[] = ['PDF', 'NOTE', 'LINK'];

export function StudyMaterialRow({ material, chapterId }: { material: StudyMaterialDto; chapterId: string }) {
  const [editing, setEditing] = useState(false);
  const updateAction = updateStudyMaterial.bind(null, material.id, chapterId);
  const deleteAction = deleteStudyMaterial.bind(null, material.id, chapterId);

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
              <Input name="title" defaultValue={material.title} required className="w-48" />
            </Field>
            <Field label="Type">
              <Select name="type" defaultValue={material.type} className="w-28">
                {TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="File URL">
              <Input name="fileUrl" defaultValue={material.fileUrl} required className="w-64" />
            </Field>
            <Field label="Order">
              <Input name="order" type="number" defaultValue={material.order} className="w-20" />
            </Field>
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
      <Td className="font-medium text-ink">{material.title}</Td>
      <Td>{material.type}</Td>
      <Td>
        <a href={material.fileUrl} target="_blank" rel="noreferrer" className="text-brand hover:underline">
          Open
        </a>
      </Td>
      <Td className="text-right">
        <div className="flex justify-end gap-2">
          <Button type="button" variant="secondary" onClick={() => setEditing(true)}>
            Edit
          </Button>
          <ConfirmButton action={deleteAction} confirmMessage={`Delete "${material.title}"?`}>
            Delete
          </ConfirmButton>
        </div>
      </Td>
    </Tr>
  );
}
