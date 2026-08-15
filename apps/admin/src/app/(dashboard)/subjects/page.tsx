// Subjects admin page: lists every subject grouped by class tier (the read endpoint
// requires a classTier filter, so we fetch all three tiers in parallel) with an inline
// "Add subject" form and per-row edit/delete. Each subject name links to its chapter list.
import type { CategoryDto, ClassTier, SubjectDto } from '@prepstation/shared-types';
import { apiFetch } from '@/lib/api-client';
import { PageHeader, Card } from '@/components/ui/Card';
import { Table, Th } from '@/components/ui/Table';
import { Field, Input, Select } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { PandaEmptyState } from '@/components/PandaEmptyState';
import { createSubject } from '@/actions/subjects.actions';
import { SubjectRow } from './SubjectRow';

const TIERS: { tier: ClassTier; label: string }[] = [
  { tier: 'SSC', label: 'SSC' },
  { tier: 'HSC', label: 'HSC' },
  { tier: 'CLASS_6_TO_8', label: 'Class 6–8' },
];

/** Fetches subjects for all three class tiers in parallel, keyed by tier. Uses the
 * admin-only /subjects/all endpoint (rather than the student-facing /subjects) so
 * disabled subjects still show up here to be re-enabled. */
async function getSubjectsByTier(): Promise<Record<ClassTier, SubjectDto[]>> {
  const results = await Promise.all(TIERS.map(({ tier }) => apiFetch<SubjectDto[]>(`/subjects/all?classTier=${tier}`)));
  return {
    SSC: results[0],
    HSC: results[1],
    CLASS_6_TO_8: results[2],
  };
}

/** Flattens the category tree to just its leaves (no children — where subjects actually
 * attach), each labeled with its full path (e.g. "Admission > Nursing > BSc Nursing") so
 * the picker reads unambiguously without needing to render a nested tree control. */
function flattenLeafCategories(categories: CategoryDto[], pathPrefix = ''): { id: string; label: string }[] {
  return categories.flatMap((category) => {
    const label = pathPrefix ? `${pathPrefix} > ${category.name}` : category.name;
    if (!category.children || category.children.length === 0) {
      return [{ id: category.id, label }];
    }
    return flattenLeafCategories(category.children, label);
  });
}

export default async function SubjectsPage() {
  const [subjectsByTier, categoryTree] = await Promise.all([getSubjectsByTier(), apiFetch<CategoryDto[]>('/categories')]);
  const leafCategories = flattenLeafCategories(categoryTree);

  return (
    <div>
      <PageHeader title="Subjects" description="Manage the subject catalog shown to students, grouped by class tier." />

      <Card className="mb-8">
        <h2 className="mb-4 text-sm font-semibold text-ink">Add subject</h2>
        <form action={createSubject} className="flex flex-wrap items-end gap-3">
          <Field label="Name">
            <Input name="name" required className="w-48" />
          </Field>
          <Field label="Class tier">
            <Select name="classTier" defaultValue="SSC" required className="w-36">
              <option value="CLASS_6_TO_8">CLASS_6_TO_8</option>
              <option value="SSC">SSC</option>
              <option value="HSC">HSC</option>
            </Select>
          </Field>
          <Field label="Group (optional)">
            <Select name="group" defaultValue="" className="w-32">
              <option value="">—</option>
              <option value="SCIENCE">SCIENCE</option>
              <option value="ARTS">ARTS</option>
              <option value="COMMERCE">COMMERCE</option>
            </Select>
          </Field>
          <Field label="Category (browse tree)" hint="Where this subject shows up in the Home screen drill-down, e.g. SSC > Science.">
            <Select name="categoryId" defaultValue="" className="w-64">
              <option value="">— none yet —</option>
              {leafCategories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Order (optional)">
            <Input name="order" type="number" className="w-24" />
          </Field>
          <label className="mb-4 flex items-center gap-2 text-sm text-ink">
            <input type="checkbox" name="isActive" defaultChecked className="h-4 w-4 rounded border-border" />
            Active
          </label>
          <Button type="submit">Add subject</Button>
        </form>
      </Card>

      <div className="space-y-8">
        {TIERS.map(({ tier, label }) => {
          const subjects = subjectsByTier[tier];
          return (
            <section key={tier}>
              <h2 className="mb-3 text-sm font-semibold text-ink">{label}</h2>
              {subjects.length === 0 ? (
                <PandaEmptyState title={`No ${label} subjects yet`} description="Add one using the form above." />
              ) : (
                <Table>
                  <thead>
                    <tr>
                      <Th>Name</Th>
                      <Th>Class tier</Th>
                      <Th>Group</Th>
                      <Th>Category</Th>
                      <Th>Order</Th>
                      <Th>Status</Th>
                      <Th></Th>
                    </tr>
                  </thead>
                  <tbody>
                    {subjects.map((subject) => (
                      <SubjectRow key={subject.id} subject={subject} leafCategories={leafCategories} />
                    ))}
                  </tbody>
                </Table>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
