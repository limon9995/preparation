// Notices admin page: manages the Home screen's "Notice" Quick Resources tile feed.
// Uses GET /notices/all (admin-only) so inactive notices stay visible here.
import type { NoticeCategory, NoticeDto } from '@prepstation/shared-types';
import { apiFetch } from '@/lib/api-client';
import { PageHeader, Card } from '@/components/ui/Card';
import { Table, Th } from '@/components/ui/Table';
import { Field, Input, Select, Textarea } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { PandaEmptyState } from '@/components/PandaEmptyState';
import { createNotice } from '@/actions/notices.actions';
import { NoticeRow } from './NoticeRow';

const CATEGORIES: NoticeCategory[] = ['GENERAL', 'SSC', 'HSC', 'ADMISSION'];

export default async function NoticesPage() {
  const notices = await apiFetch<NoticeDto[]>('/notices/all');

  return (
    <div>
      <PageHeader title="Notices" description="Announcements shown on the Home screen's Notice Quick Resources tile." />

      <Card className="mb-8">
        <h2 className="mb-4 text-sm font-semibold text-ink">Add notice</h2>
        <form action={createNotice} className="flex flex-wrap items-end gap-3">
          <Field label="Title">
            <Input name="title" required className="w-56" />
          </Field>
          <Field label="Category">
            <Select name="category" defaultValue="GENERAL" className="w-32">
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Body (optional)">
            <Textarea name="body" className="w-64" rows={2} />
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
          <Button type="submit">Add notice</Button>
        </form>
      </Card>

      {notices.length === 0 ? (
        <PandaEmptyState title="No notices yet" description="Add one using the form above." />
      ) : (
        <Table>
          <thead>
            <tr>
              <Th>Title</Th>
              <Th>Category</Th>
              <Th>Body</Th>
              <Th>Status</Th>
              <Th></Th>
            </tr>
          </thead>
          <tbody>
            {notices.map((notice) => (
              <NoticeRow key={notice.id} notice={notice} />
            ))}
          </tbody>
        </Table>
      )}
    </div>
  );
}
