'use client';
// Client row for the /mentor-brands table — same edit-toggle pattern as FreeResourceRow,
// with all 5 social-link fields in the edit form.
import { useState } from 'react';
import type { MentorBrandDto } from '@prepstation/shared-types';
import { Td, Tr } from '@/components/ui/Table';
import { Button } from '@/components/ui/Button';
import { Field, Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { ConfirmButton } from '@/components/ui/ConfirmButton';
import { updateMentorBrand, deleteMentorBrand } from '@/actions/mentor-brands.actions';

export function MentorBrandRow({ brand }: { brand: MentorBrandDto }) {
  const [editing, setEditing] = useState(false);
  const updateAction = updateMentorBrand.bind(null, brand.id);
  const deleteAction = deleteMentorBrand.bind(null, brand.id);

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
              <Input name="name" defaultValue={brand.name} required className="w-40" />
            </Field>
            <Field label="Subject tag (optional)">
              <Input name="subjectTag" defaultValue={brand.subjectTag ?? ''} className="w-32" />
            </Field>
            <Field label="FB Page">
              <Input name="fbPageUrl" defaultValue={brand.fbPageUrl ?? ''} className="w-56" />
            </Field>
            <Field label="FB Group">
              <Input name="fbGroupUrl" defaultValue={brand.fbGroupUrl ?? ''} className="w-56" />
            </Field>
            <Field label="YouTube">
              <Input name="youtubeUrl" defaultValue={brand.youtubeUrl ?? ''} className="w-56" />
            </Field>
            <Field label="Telegram">
              <Input name="telegramUrl" defaultValue={brand.telegramUrl ?? ''} className="w-56" />
            </Field>
            <Field label="WhatsApp">
              <Input name="whatsappUrl" defaultValue={brand.whatsappUrl ?? ''} className="w-56" />
            </Field>
            <Field label="Order">
              <Input name="order" type="number" defaultValue={brand.order} className="w-20" />
            </Field>
            <label className="mb-4 flex items-center gap-2 text-sm text-ink">
              <input type="checkbox" name="isActive" defaultChecked={brand.isActive} className="h-4 w-4 rounded border-border" />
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

  const linkCount = [brand.fbPageUrl, brand.fbGroupUrl, brand.youtubeUrl, brand.telegramUrl, brand.whatsappUrl].filter(Boolean).length;

  return (
    <Tr>
      <Td className="font-medium text-ink">{brand.name}</Td>
      <Td>{brand.subjectTag ?? <span className="text-ink-muted">—</span>}</Td>
      <Td>{linkCount} of 5 links set</Td>
      <Td>{brand.isActive ? <Badge tone="success">Active</Badge> : <Badge tone="danger">Inactive</Badge>}</Td>
      <Td className="text-right">
        <div className="flex justify-end gap-2">
          <Button type="button" variant="secondary" onClick={() => setEditing(true)}>
            Edit
          </Button>
          <ConfirmButton action={deleteAction} confirmMessage={`Delete "${brand.name}"?`}>
            Delete
          </ConfirmButton>
        </div>
      </Td>
    </Tr>
  );
}
