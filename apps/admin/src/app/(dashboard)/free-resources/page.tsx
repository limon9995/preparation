// Free Resources admin page: manages the Home screen's "খাতা"-style external link list.
// Uses GET /free-resources/all (admin-only) so inactive resources stay visible here.
import type { FreeResourceDto } from '@prepstation/shared-types';
import { apiFetch } from '@/lib/api-client';
import { PageHeader, Card } from '@/components/ui/Card';
import { Table, Th } from '@/components/ui/Table';
import { Field, Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { PandaEmptyState } from '@/components/PandaEmptyState';
import { createFreeResource } from '@/actions/free-resources.actions';
import { FreeResourceRow } from './FreeResourceRow';

export default async function FreeResourcesPage() {
  const resources = await apiFetch<FreeResourceDto[]>('/free-resources/all');

  return (
    <div>
      <PageHeader title="Free Resources" description="External study-resource links shown on the Home screen." />

      <Card className="mb-8">
        <h2 className="mb-4 text-sm font-semibold text-ink">Add resource</h2>
        <form action={createFreeResource} className="flex flex-wrap items-end gap-3">
          <Field label="Title">
            <Input name="title" required className="w-48" />
          </Field>
          <Field label="URL">
            <Input name="url" required className="w-64" placeholder="https://..." />
          </Field>
          <Field label="Order (optional)">
            <Input name="order" type="number" className="w-24" />
          </Field>
          <label className="mb-4 flex items-center gap-2 text-sm text-ink">
            <input type="checkbox" name="isActive" defaultChecked className="h-4 w-4 rounded border-border" />
            Active
          </label>
          <Button type="submit">Add resource</Button>
        </form>
      </Card>

      {resources.length === 0 ? (
        <PandaEmptyState title="No resources yet" description="Add one using the form above." />
      ) : (
        <Table>
          <thead>
            <tr>
              <Th>Title</Th>
              <Th>URL</Th>
              <Th>Status</Th>
              <Th></Th>
            </tr>
          </thead>
          <tbody>
            {resources.map((resource) => (
              <FreeResourceRow key={resource.id} resource={resource} />
            ))}
          </tbody>
        </Table>
      )}
    </div>
  );
}
