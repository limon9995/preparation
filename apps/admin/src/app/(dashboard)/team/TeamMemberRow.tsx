'use client';
// Client row for the /team table — same edit-toggle pattern as FreeResourceRow.
import { useState } from 'react';
import type { TeamMemberDto } from '@prepstation/shared-types';
import { Td, Tr } from '@/components/ui/Table';
import { Button } from '@/components/ui/Button';
import { Field, Input, Textarea } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { ConfirmButton } from '@/components/ui/ConfirmButton';
import { updateTeamMember, deleteTeamMember } from '@/actions/team.actions';

export function TeamMemberRow({ member }: { member: TeamMemberDto }) {
  const [editing, setEditing] = useState(false);
  const updateAction = updateTeamMember.bind(null, member.id);
  const deleteAction = deleteTeamMember.bind(null, member.id);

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
              <Input name="name" defaultValue={member.name} required className="w-48" />
            </Field>
            <Field label="Role tag" hint='e.g. "Biology Mentor", "Founder / CTO"'>
              <Input name="roleTag" defaultValue={member.roleTag} required className="w-48" />
            </Field>
            <Field label="Bio (optional)">
              <Textarea name="bio" defaultValue={member.bio ?? ''} className="w-64" rows={2} />
            </Field>
            <Field label="Photo URL (optional)">
              <Input name="photoUrl" defaultValue={member.photoUrl ?? ''} className="w-48" />
            </Field>
            <Field label="Order">
              <Input name="order" type="number" defaultValue={member.order} className="w-20" />
            </Field>
            <label className="mb-4 flex items-center gap-2 text-sm text-ink">
              <input type="checkbox" name="isActive" defaultChecked={member.isActive} className="h-4 w-4 rounded border-border" />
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
      <Td className="font-medium text-ink">{member.name}</Td>
      <Td>
        <Badge tone="brand">{member.roleTag}</Badge>
      </Td>
      <Td className="max-w-xs truncate">{member.bio ?? <span className="text-ink-muted">—</span>}</Td>
      <Td>{member.isActive ? <Badge tone="success">Active</Badge> : <Badge tone="danger">Inactive</Badge>}</Td>
      <Td className="text-right">
        <div className="flex justify-end gap-2">
          <Button type="button" variant="secondary" onClick={() => setEditing(true)}>
            Edit
          </Button>
          <ConfirmButton action={deleteAction} confirmMessage={`Delete "${member.name}"?`}>
            Delete
          </ConfirmButton>
        </div>
      </Td>
    </Tr>
  );
}
