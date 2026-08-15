// Institution detail page: edit the institution itself, and manage its admission units
// (each unit is where Exam papers — ADMISSION_MCQ/ADMISSION_WRITTEN — actually attach).
// Mirrors (dashboard)/chapters/[id]/page.tsx's edit-plus-nested-list shape.
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { InstitutionDto, InstitutionUnitDto } from '@prepstation/shared-types';
import { apiFetch, ApiError } from '@/lib/api-client';
import { PageHeader, Card } from '@/components/ui/Card';
import { Table, Th } from '@/components/ui/Table';
import { Field, Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { ConfirmButton } from '@/components/ui/ConfirmButton';
import { PandaEmptyState } from '@/components/PandaEmptyState';
import { updateInstitution, deleteInstitution, createInstitutionUnit } from '@/actions/institutions.actions';
import { UnitRow } from './UnitRow';

async function getInstitution(id: string): Promise<InstitutionDto> {
  try {
    return await apiFetch<InstitutionDto>(`/institutions/${id}`);
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) notFound();
    throw err;
  }
}

export default async function InstitutionDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [institution, units] = await Promise.all([
    getInstitution(id),
    apiFetch<InstitutionUnitDto[]>(`/institutions/${id}/units/all`),
  ]);
  const updateAction = updateInstitution.bind(null, institution.id);
  const deleteAction = deleteInstitution.bind(null, institution.id);
  const addUnitAction = createInstitutionUnit.bind(null, institution.id);

  return (
    <div>
      <PageHeader
        title={institution.name}
        description={`${units.length} unit${units.length === 1 ? '' : 's'}.`}
        action={
          <Link href="/institutions" className="text-sm text-brand hover:underline">
            ← Back to institutions
          </Link>
        }
      />

      <Card className="mb-8">
        <h2 className="mb-4 text-sm font-semibold text-ink">Institution details</h2>
        <form action={updateAction} className="flex flex-wrap items-end gap-3">
          <Field label="Name">
            <Input name="name" defaultValue={institution.name} required className="w-56" />
          </Field>
          <Field label="Logo URL">
            <Input name="logoUrl" defaultValue={institution.logoUrl ?? ''} className="w-64" />
          </Field>
          <Field label="Order">
            <Input name="order" type="number" defaultValue={institution.order} className="w-24" />
          </Field>
          <Button type="submit">Save</Button>
          <ConfirmButton
            action={deleteAction}
            confirmMessage={`Delete "${institution.name}"? This also deletes its units and their exam papers.`}
          >
            Delete institution
          </ConfirmButton>
        </form>
      </Card>

      <section>
        <h2 className="mb-3 text-sm font-semibold text-ink">Units</h2>
        <Card className="mb-4">
          <form action={addUnitAction} className="flex flex-wrap items-end gap-3">
            <Field label="Name">
              <Input name="name" required placeholder="e.g. Unit A" className="w-48" />
            </Field>
            <Field label="Order (optional)">
              <Input name="order" type="number" className="w-24" />
            </Field>
            <label className="mb-4 flex items-center gap-2 text-sm text-ink">
              <input type="checkbox" name="isActive" defaultChecked className="h-4 w-4 rounded border-border" />
              Active
            </label>
            <Button type="submit">Add unit</Button>
          </form>
        </Card>
        {units.length === 0 ? (
          <PandaEmptyState title="No units yet" description="Add one above." />
        ) : (
          <Table>
            <thead>
              <tr>
                <Th>Name</Th>
                <Th>Exam papers</Th>
                <Th>Order</Th>
                <Th>Status</Th>
                <Th></Th>
              </tr>
            </thead>
            <tbody>
              {units.map((unit) => (
                <UnitRow key={unit.id} unit={unit} institutionId={institution.id} />
              ))}
            </tbody>
          </Table>
        )}
      </section>
    </div>
  );
}
