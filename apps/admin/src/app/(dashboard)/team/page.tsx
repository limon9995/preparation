// Team admin page: manages "Our Team" cards (mentor/founder profiles).
import type { TeamMemberDto } from '@prepstation/shared-types';
import { apiFetch } from '@/lib/api-client';
import { PageHeader, Card } from '@/components/ui/Card';
import { Table, Th } from '@/components/ui/Table';
import { Field, Input, Textarea } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { PandaEmptyState } from '@/components/PandaEmptyState';
import { createTeamMember } from '@/actions/team.actions';
import { TeamMemberRow } from './TeamMemberRow';

export default async function TeamPage() {
  const members = await apiFetch<TeamMemberDto[]>('/team/all');

  return (
    <div>
      <PageHeader title="Our Team" description="Mentor/founder cards shown on the About Us screen." />

      <Card className="mb-8">
        <h2 className="mb-4 text-sm font-semibold text-ink">Add team member</h2>
        <form action={createTeamMember} className="flex flex-wrap items-end gap-3">
          <Field label="Name">
            <Input name="name" required className="w-48" />
          </Field>
          <Field label="Role tag" hint='e.g. "Biology Mentor", "Founder / CTO"'>
            <Input name="roleTag" required className="w-48" />
          </Field>
          <Field label="Bio (optional)">
            <Textarea name="bio" className="w-64" rows={2} />
          </Field>
          <Field label="Photo URL (optional)">
            <Input name="photoUrl" className="w-48" placeholder="https://..." />
          </Field>
          <Field label="Order (optional)">
            <Input name="order" type="number" className="w-24" />
          </Field>
          <label className="mb-4 flex items-center gap-2 text-sm text-ink">
            <input type="checkbox" name="isActive" defaultChecked className="h-4 w-4 rounded border-border" />
            Active
          </label>
          <Button type="submit">Add team member</Button>
        </form>
      </Card>

      {members.length === 0 ? (
        <PandaEmptyState title="No team members yet" description="Add one using the form above." />
      ) : (
        <Table>
          <thead>
            <tr>
              <Th>Name</Th>
              <Th>Role</Th>
              <Th>Bio</Th>
              <Th>Status</Th>
              <Th></Th>
            </tr>
          </thead>
          <tbody>
            {members.map((member) => (
              <TeamMemberRow key={member.id} member={member} />
            ))}
          </tbody>
        </Table>
      )}
    </div>
  );
}
