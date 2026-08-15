// Admin CQ (Creative Question) bank page: manages a single chapter's CQ questions. Mirrors
// (dashboard)/questions/page.tsx (the MCQ equivalent) — requires a `chapterId` search param,
// reached via the chapter detail page's "Manage CQ questions →" link.
import Link from 'next/link';
import type { CqQuestionDto, SubjectDto } from '@prepstation/shared-types';
import { apiFetch } from '@/lib/api-client';
import { PageHeader, Card } from '@/components/ui/Card';
import { Table, Th } from '@/components/ui/Table';
import { PandaEmptyState } from '@/components/PandaEmptyState';
import { AddCqQuestionForm } from './AddCqQuestionForm';
import { CqQuestionRow } from './CqQuestionRow';

const LINK_BUTTON_SECONDARY = 'inline-flex items-center justify-center gap-2 rounded-lg border border-border bg-surface px-4 py-2 text-sm font-medium text-ink transition hover:bg-surface-muted';

// Counts subjects across all three class tiers, since GET /subjects requires a
// classTier param. Used only to distinguish "no subjects exist yet" from "subjects
// exist, just pick a chapter" in the no-chapterId empty state below.
async function getSubjectCount(): Promise<number> {
  const [ssc, hsc, classSix] = await Promise.all([
    apiFetch<SubjectDto[]>('/subjects?classTier=SSC').catch(() => []),
    apiFetch<SubjectDto[]>('/subjects?classTier=HSC').catch(() => []),
    apiFetch<SubjectDto[]>('/subjects?classTier=CLASS_6_TO_8').catch(() => []),
  ]);
  return ssc.length + hsc.length + classSix.length;
}

export default async function CqQuestionsPage({
  searchParams,
}: {
  // Next.js 15: searchParams is now a Promise and must be awaited.
  searchParams: Promise<{ chapterId?: string }>;
}) {
  const { chapterId } = await searchParams;

  if (!chapterId) {
    const subjectCount = await getSubjectCount();
    return (
      <div>
        <PageHeader title="CQ Questions" description="Manage a chapter's creative-question (সৃজনশীল) bank." />
        <PandaEmptyState
          title={subjectCount === 0 ? 'No subjects yet' : 'Pick a chapter to manage its CQ questions'}
          description={
            subjectCount === 0
              ? 'Create a subject and chapter first, then come back here to add CQ questions.'
              : "Pick a chapter from a subject's chapter list to manage its CQ questions."
          }
        />
        <div className="mt-4">
          <Link href="/subjects" className={LINK_BUTTON_SECONDARY}>
            Go to Subjects
          </Link>
        </div>
      </div>
    );
  }

  const questions = await apiFetch<CqQuestionDto[]>(`/chapters/${chapterId}/cq-questions`);

  return (
    <div>
      <PageHeader
        title="CQ Questions"
        description={`${questions.length} CQ question${questions.length === 1 ? '' : 's'} in this chapter.`}
      />

      <Card className="mb-6">
        <h2 className="mb-4 text-sm font-semibold text-ink">Add CQ question</h2>
        <AddCqQuestionForm chapterId={chapterId} />
      </Card>

      {questions.length === 0 ? (
        <PandaEmptyState title="No CQ questions yet" description="Add one above." />
      ) : (
        <Table>
          <thead>
            <tr>
              <Th>Stimulus</Th>
              <Th>Marks</Th>
              <Th>Actions</Th>
            </tr>
          </thead>
          <tbody>
            {questions.map((question) => (
              <CqQuestionRow key={question.id} question={question} chapterId={chapterId} />
            ))}
          </tbody>
        </Table>
      )}
    </div>
  );
}
