// Institutions admin page: lists every institution (e.g. DU, BUP) whose admission papers
// are archived, with an inline "Add institution" form. Each name links to its unit list.
import type { InstitutionDto } from '@prepstation/shared-types';
import { apiFetch } from '@/lib/api-client';
import { PageHeader, Card } from '@/components/ui/Card';
import { Table, Th } from '@/components/ui/Table';
import { Field, Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { PandaEmptyState } from '@/components/PandaEmptyState';
import { createInstitution } from '@/actions/institutions.actions';
import { InstitutionRow } from './InstitutionRow';

export default async function InstitutionsPage() {
  const institutions = await apiFetch<InstitutionDto[]>('/institutions/all');

  return (
    <div>
      <PageHeader
        title="Institutions"
        description="Manage universities (DU, BUP, …) whose past admission papers are archived — see each one's units for its exam papers."
      />

      <Card className="mb-8">
        <h2 className="mb-4 text-sm font-semibold text-ink">Add institution</h2>
        <form action={createInstitution} className="flex flex-wrap items-end gap-3">
          <Field label="Name">
            <Input name="name" required placeholder="e.g. Dhaka University" className="w-56" />
          </Field>
          <Field label="Logo URL (optional)" hint="Paste a link for now — upload support isn't wired up here yet.">
            <Input name="logoUrl" className="w-64" />
          </Field>
          <Field label="Order (optional)">
            <Input name="order" type="number" className="w-24" />
          </Field>
          <label className="mb-4 flex items-center gap-2 text-sm text-ink">
            <input type="checkbox" name="isActive" defaultChecked className="h-4 w-4 rounded border-border" />
            Active
          </label>
          <Button type="submit">Add institution</Button>
        </form>
      </Card>

      {institutions.length === 0 ? (
        <PandaEmptyState title="No institutions yet" description="Add one using the form above." />
      ) : (
        <Table>
          <thead>
            <tr>
              <Th>Name</Th>
              <Th>Units</Th>
              <Th>Order</Th>
              <Th>Status</Th>
              <Th></Th>
            </tr>
          </thead>
          <tbody>
            {institutions.map((institution) => (
              <InstitutionRow key={institution.id} institution={institution} />
            ))}
          </tbody>
        </Table>
      )}
    </div>
  );
}
