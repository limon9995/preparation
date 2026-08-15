// Routines admin page: manages both Routine (exam/class schedules + board info, "তথ্য")
// and RoutineAdvice ("পরামর্শ") — the two halves of the Quick Resources > Routine screen.
import type { CategoryDto, MentorBrandDto, RoutineAdviceDto, RoutineDto, RoutineType } from '@prepstation/shared-types';
import { apiFetch } from '@/lib/api-client';
import { PageHeader, Card } from '@/components/ui/Card';
import { Table, Th } from '@/components/ui/Table';
import { Field, Input, Select } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { PandaEmptyState } from '@/components/PandaEmptyState';
import { createRoutine, createRoutineAdvice } from '@/actions/routines.actions';
import { RoutineRow } from './RoutineRow';
import { RoutineAdviceRow } from './RoutineAdviceRow';

const TYPES: RoutineType[] = ['EXAM', 'CLASS'];

/** Flattens the category tree to just its leaves, path-labeled — same helper as the
 * Subjects page, since routines are also scoped to a leaf category (e.g. "SSC > Science"). */
function flattenLeafCategories(categories: CategoryDto[], pathPrefix = ''): { id: string; label: string }[] {
  return categories.flatMap((category) => {
    const label = pathPrefix ? `${pathPrefix} > ${category.name}` : category.name;
    if (!category.children || category.children.length === 0) {
      return [{ id: category.id, label }];
    }
    return flattenLeafCategories(category.children, label);
  });
}

export default async function RoutinesPage() {
  const [routines, advice, categoryTree, mentorBrands] = await Promise.all([
    apiFetch<RoutineDto[]>('/routines/all'),
    apiFetch<RoutineAdviceDto[]>('/routine-advice/all'),
    apiFetch<CategoryDto[]>('/categories'),
    apiFetch<MentorBrandDto[]>('/mentor-brands/all'),
  ]);
  const leafCategories = flattenLeafCategories(categoryTree);

  return (
    <div>
      <PageHeader
        title="Routines"
        description="Exam/class schedules and board info (তথ্য) shown on the Routine screen, plus mentor advice (পরামর্শ)."
      />

      <Card className="mb-8">
        <h2 className="mb-4 text-sm font-semibold text-ink">Add routine</h2>
        <form action={createRoutine} className="flex flex-wrap items-end gap-3">
          <Field label="Type">
            <Select name="type" defaultValue="EXAM" className="w-28">
              {TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Category (optional)">
            <Select name="categoryId" defaultValue="" className="w-56">
              <option value="">— none —</option>
              {leafCategories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Title">
            <Input name="title" required className="w-56" />
          </Field>
          <Field label="Board name (তথ্য, optional)" hint="Set this to file the row as board info instead of PrepStation's own schedule.">
            <Input name="boardName" className="w-40" />
          </Field>
          <Field label="File URL (optional)">
            <Input name="fileUrl" className="w-48" placeholder="https://..." />
          </Field>
          <Field label="Order (optional)">
            <Input name="order" type="number" className="w-24" />
          </Field>
          <label className="mb-4 flex items-center gap-2 text-sm text-ink">
            <input type="checkbox" name="isActive" defaultChecked className="h-4 w-4 rounded border-border" />
            Active
          </label>
          <Button type="submit">Add routine</Button>
        </form>
      </Card>

      {routines.length === 0 ? (
        <PandaEmptyState title="No routines yet" description="Add one using the form above." />
      ) : (
        <Table>
          <thead>
            <tr>
              <Th>Type</Th>
              <Th>Title</Th>
              <Th>Category</Th>
              <Th>Board</Th>
              <Th>Status</Th>
              <Th></Th>
            </tr>
          </thead>
          <tbody>
            {routines.map((routine) => (
              <RoutineRow key={routine.id} routine={routine} leafCategories={leafCategories} />
            ))}
          </tbody>
        </Table>
      )}

      <div className="mt-10">
        <PageHeader title="Mentor advice (পরামর্শ)" description="Advice content shown alongside routines, attributed to a mentor brand." />

        <Card className="mb-8">
          <h2 className="mb-4 text-sm font-semibold text-ink">Add advice</h2>
          <form action={createRoutineAdvice} className="flex flex-wrap items-end gap-3">
            <Field label="Title">
              <Input name="title" required className="w-56" />
            </Field>
            <Field label="Mentor brand (optional)">
              <Select name="mentorBrandId" defaultValue="" className="w-40">
                <option value="">— none —</option>
                {mentorBrands.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="File URL (optional)">
              <Input name="fileUrl" className="w-48" placeholder="https://..." />
            </Field>
            <Field label="Order (optional)">
              <Input name="order" type="number" className="w-24" />
            </Field>
            <label className="mb-4 flex items-center gap-2 text-sm text-ink">
              <input type="checkbox" name="isActive" defaultChecked className="h-4 w-4 rounded border-border" />
              Active
            </label>
            <Button type="submit">Add advice</Button>
          </form>
        </Card>

        {advice.length === 0 ? (
          <PandaEmptyState title="No advice yet" description="Add one using the form above." />
        ) : (
          <Table>
            <thead>
              <tr>
                <Th>Title</Th>
                <Th>Mentor brand</Th>
                <Th>Body</Th>
                <Th></Th>
              </tr>
            </thead>
            <tbody>
              {advice.map((a) => (
                <RoutineAdviceRow key={a.id} advice={a} mentorBrands={mentorBrands} />
              ))}
            </tbody>
          </Table>
        )}
      </div>
    </div>
  );
}
