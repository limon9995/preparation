// Admin question bank page: manages a single chapter's practice questions. Requires a
// `chapterId` search param (chapters are reached via a subject's chapter list, which is
// out of scope for this page — see the empty-state branch below). Given a chapterId, it
// lists the chapter's questions, offers an inline "add question" form, and links out to
// the CSV bulk-import flow.
import Link from 'next/link';
import type { QuestionDto, SubjectDto } from '@prepstation/shared-types';
import { apiFetch } from '@/lib/api-client';
import { PageHeader, Card } from '@/components/ui/Card';
import { Table, Th, Td, Tr } from '@/components/ui/Table';
import { PandaEmptyState } from '@/components/PandaEmptyState';
import { AddQuestionForm } from './AddQuestionForm';
import { QuestionRow } from './QuestionRow';

// Shared button-like link classes matching Button's variant styling (Button itself
// renders a real <button>, which can't be nested inside the <a> that next/link renders,
// so navigation actions styled as buttons use these classes directly on <Link>).
const LINK_BUTTON_PRIMARY = 'inline-flex items-center justify-center gap-2 rounded-lg bg-brand px-4 py-2 text-sm font-medium text-white transition hover:bg-brand-dark';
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

export default async function QuestionsPage({
  searchParams,
}: {
  // Next.js 15: searchParams is now a Promise and must be awaited.
  searchParams: Promise<{ chapterId?: string }>;
}) {
  const { chapterId } = await searchParams;

  // No chapter selected yet: point the admin to /subjects to drill into a chapter.
  // A full chapter-search UI is out of scope for this page's MVP.
  if (!chapterId) {
    const subjectCount = await getSubjectCount();
    return (
      <div>
        <PageHeader title="Questions" description="Manage a chapter's practice question bank." />
        <PandaEmptyState
          title={subjectCount === 0 ? 'No subjects yet' : 'Pick a chapter to manage its questions'}
          description={
            subjectCount === 0
              ? 'Create a subject and chapter first, then come back here to add questions.'
              : "Pick a chapter from a subject's chapter list to manage its questions."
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

  const questions = await apiFetch<QuestionDto[]>(`/chapters/${chapterId}/questions`);

  return (
    <div>
      <PageHeader
        title="Questions"
        description={`${questions.length} question${questions.length === 1 ? '' : 's'} in this chapter.`}
        action={
          <Link href={`/questions/import?chapterId=${chapterId}`} className={LINK_BUTTON_PRIMARY}>
            Bulk Import
          </Link>
        }
      />

      <Card className="mb-6">
        <h2 className="mb-4 text-sm font-semibold text-ink">Add question</h2>
        <AddQuestionForm chapterId={chapterId} />
      </Card>

      {questions.length === 0 ? (
        <PandaEmptyState title="No questions yet" description="Add one above, or bulk import from a CSV." />
      ) : (
        <Table>
          <thead>
            <tr>
              <Th>Question</Th>
              <Th>Correct</Th>
              <Th>Explanation</Th>
              <Th>Actions</Th>
            </tr>
          </thead>
          <tbody>
            {questions.map((question) => (
              <QuestionRow key={question.id} question={question} chapterId={chapterId} />
            ))}
          </tbody>
        </Table>
      )}
    </div>
  );
}
