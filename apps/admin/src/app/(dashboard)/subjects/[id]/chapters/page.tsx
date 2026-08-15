// Chapter list for one subject. There's no single-subject read endpoint (subjects are only
// listed by classTier), so this page doesn't show the subject's name — just its chapters,
// with a back link to the full subject list.
import Link from 'next/link';
import type { ChapterListItemDto } from '@prepstation/shared-types';
import { apiFetch } from '@/lib/api-client';
import { PageHeader, Card } from '@/components/ui/Card';
import { Table, Th } from '@/components/ui/Table';
import { Field, Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { PandaEmptyState } from '@/components/PandaEmptyState';
import { createChapter } from '@/actions/chapters.actions';
import { ChapterRow } from './ChapterRow';

export default async function SubjectChaptersPage({ params }: { params: Promise<{ id: string }> }) {
  const { id: subjectId } = await params;
  // /all so disabled chapters still show up here to be re-enabled (the plain
  // /subjects/:id/chapters route is the student-facing, active-only listing).
  const chapters = await apiFetch<ChapterListItemDto[]>(`/subjects/${subjectId}/chapters/all`);
  const createChapterAction = createChapter.bind(null, subjectId);

  return (
    <div>
      <PageHeader
        title="Chapters"
        description="Manage this subject's chapters — each one holds study materials, video classes, and questions."
        action={
          <Link href="/subjects" className="text-sm text-brand hover:underline">
            ← Back to subjects
          </Link>
        }
      />

      <Card className="mb-8">
        <h2 className="mb-4 text-sm font-semibold text-ink">Add chapter</h2>
        <form action={createChapterAction} className="flex flex-wrap items-end gap-3">
          <Field label="Name">
            <Input name="name" required className="w-56" />
          </Field>
          <Field label="Order (optional)">
            <Input name="order" type="number" className="w-24" />
          </Field>
          <label className="mb-4 flex items-center gap-2 text-sm text-ink">
            <input type="checkbox" name="isActive" defaultChecked className="h-4 w-4 rounded border-border" />
            Active
          </label>
          <Button type="submit">Add chapter</Button>
        </form>
      </Card>

      {chapters.length === 0 ? (
        <PandaEmptyState title="No chapters yet" description="Add one using the form above." />
      ) : (
        <Table>
          <thead>
            <tr>
              <Th>Name</Th>
              <Th>Order</Th>
              <Th>MCQ / CQ</Th>
              <Th>Materials + videos</Th>
              <Th>Status</Th>
              <Th></Th>
            </tr>
          </thead>
          <tbody>
            {chapters.map((chapter) => (
              <ChapterRow key={chapter.id} chapter={chapter} subjectId={subjectId} />
            ))}
          </tbody>
        </Table>
      )}
    </div>
  );
}
