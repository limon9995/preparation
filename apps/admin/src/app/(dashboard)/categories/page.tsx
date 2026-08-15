// Categories admin page: the SSC/HSC/Admission browse tree, rendered recursively via
// CategoryNode. GET /categories already returns the full tree via `children`, so this
// page just fetches once and renders it — no per-level fetching needed.
import type { CategoryDto } from '@prepstation/shared-types';
import { apiFetch } from '@/lib/api-client';
import { PageHeader, Card } from '@/components/ui/Card';
import { Field, Input, Select } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { PandaEmptyState } from '@/components/PandaEmptyState';
import { createCategory } from '@/actions/categories.actions';
import { CategoryNode } from './CategoryNode';

/** Flattens the full tree (every node, not just leaves) into a path-labeled flat list so
 * the "Parent" picker can nest a new category under any existing one, at any depth. */
function flattenForParentPicker(categories: CategoryDto[], pathPrefix = ''): { id: string; label: string }[] {
  return categories.flatMap((category) => {
    const label = pathPrefix ? `${pathPrefix} > ${category.name}` : category.name;
    return [{ id: category.id, label }, ...flattenForParentPicker(category.children ?? [], label)];
  });
}

export default async function CategoriesPage() {
  const categories = await apiFetch<CategoryDto[]>('/categories');

  return (
    <div>
      <PageHeader
        title="Categories"
        description="The SSC / HSC / Admission browse tree shown on the app's Home screen. Admission can hold sub-categories (Medical, Engineering, etc.)."
      />

      <Card className="mb-8">
        <h2 className="mb-4 text-sm font-semibold text-ink">Add category</h2>
        <form action={createCategory} className="flex flex-wrap items-end gap-3">
          <Field label="Name">
            <Input name="name" required className="w-48" />
          </Field>
          <Field label="Kind">
            <Select name="kind" defaultValue="SSC" required className="w-36">
              <option value="CLASS_6_TO_8">CLASS_6_TO_8</option>
              <option value="SSC">SSC</option>
              <option value="HSC">HSC</option>
              <option value="ADMISSION">ADMISSION</option>
            </Select>
          </Field>
          <Field label="Code (optional)" hint="Stable slug, e.g. ssc-science. Leave blank for sub-categories you don't need to reference elsewhere.">
            <Input name="code" className="w-40" />
          </Field>
          <Field label="Parent (optional)" hint="Pick a category to nest under it, e.g. Science under SSC, or BSc Nursing under Nursing.">
            <Select name="parentId" defaultValue="" className="w-56">
              <option value="">— top level —</option>
              {flattenForParentPicker(categories).map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Order (optional)">
            <Input name="order" type="number" className="w-24" />
          </Field>
          <Button type="submit">Add category</Button>
        </form>
      </Card>

      {categories.length === 0 ? (
        <PandaEmptyState title="No categories yet" description="Add SSC, HSC, or Admission using the form above." />
      ) : (
        <div>
          {categories.map((category) => (
            <CategoryNode key={category.id} category={category} />
          ))}
        </div>
      )}
    </div>
  );
}
