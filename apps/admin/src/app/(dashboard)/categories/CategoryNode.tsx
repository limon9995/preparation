'use client';
// Renders one category as a row plus its children indented underneath, recursively.
// Used instead of a table since the SSC/HSC/Admission tree has variable nesting depth
// (Admission has sub-categories, SSC/HSC currently don't).
import { useState } from 'react';
import type { CategoryDto } from '@prepstation/shared-types';
import { Button } from '@/components/ui/Button';
import { Input, Select, Field } from '@/components/ui/Input';
import { ConfirmButton } from '@/components/ui/ConfirmButton';
import { Badge } from '@/components/ui/Badge';
import { updateCategory, deleteCategory } from '@/actions/categories.actions';

export function CategoryNode({ category, depth = 0 }: { category: CategoryDto; depth?: number }) {
  const [editing, setEditing] = useState(false);
  const updateAction = updateCategory.bind(null, category.id);
  const deleteAction = deleteCategory.bind(null, category.id);

  return (
    <div style={{ marginLeft: depth * 20 }}>
      {editing ? (
        <form
          action={async (formData) => {
            await updateAction(formData);
            setEditing(false);
          }}
          className="mb-2 flex flex-wrap items-end gap-3 rounded-lg border border-border bg-surface-muted p-3"
        >
          <Field label="Name">
            <Input name="name" defaultValue={category.name} required className="w-44" />
          </Field>
          <Field label="Kind">
            <Select name="kind" defaultValue={category.kind} className="w-36">
              <option value="CLASS_6_TO_8">CLASS_6_TO_8</option>
              <option value="SSC">SSC</option>
              <option value="HSC">HSC</option>
              <option value="ADMISSION">ADMISSION</option>
            </Select>
          </Field>
          <Field label="Code">
            <Input name="code" defaultValue={category.code ?? ''} className="w-40" />
          </Field>
          <input type="hidden" name="parentId" value={category.parentId ?? ''} />
          <Field label="Order">
            <Input name="order" type="number" defaultValue={category.order} className="w-20" />
          </Field>
          <Button type="submit">Save</Button>
          <Button type="button" variant="secondary" onClick={() => setEditing(false)}>
            Cancel
          </Button>
        </form>
      ) : (
        <div className="mb-2 flex items-center justify-between rounded-lg border border-border bg-surface px-3 py-2">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-ink">{category.name}</span>
            <Badge tone="neutral">{category.kind}</Badge>
            {category.code && <Badge tone="neutral">{category.code}</Badge>}
          </div>
          <div className="flex gap-2">
            <Button type="button" variant="secondary" onClick={() => setEditing(true)}>
              Edit
            </Button>
            <ConfirmButton
              action={deleteAction}
              confirmMessage={`Delete category "${category.name}"? This also deletes its sub-categories.`}
            >
              Delete
            </ConfirmButton>
          </div>
        </div>
      )}
      {category.children?.map((child) => <CategoryNode key={child.id} category={child} depth={depth + 1} />)}
    </div>
  );
}
