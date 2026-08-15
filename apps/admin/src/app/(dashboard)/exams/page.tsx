// Exams list page: shows every exam in the catalogue (GET /exams with no filters
// returns all tiers/subjects — the classTier/group/subjectId/type query params are all
// optional narrowing filters, not a required scope) plus an inline "create exam" form.
// Each row links through to the exam's detail/builder page.
import Link from 'next/link';
import type { ExamListItemDto, ExamType } from '@prepstation/shared-types';
import { apiFetch } from '@/lib/api-client';
import { createExamAction, deleteExam } from '@/actions/exams.actions';
import { Card, PageHeader } from '@/components/ui/Card';
import { Table, Th, Td, Tr } from '@/components/ui/Table';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Field, Input, Select } from '@/components/ui/Input';
import { ConfirmButton } from '@/components/ui/ConfirmButton';
import { PandaEmptyState } from '@/components/PandaEmptyState';

/** Exam type options for the create form's select — kept as a const so the admin can't submit a bad enum value. */
const EXAM_TYPES: ExamType[] = ['MCQ_PRACTICE', 'MODEL_TEST', 'FULL_EXAM', 'ADMISSION_MCQ', 'ADMISSION_WRITTEN'];

/** Badge color per exam type, purely cosmetic so the list is easier to scan at a glance. */
const TYPE_TONE: Record<ExamType, 'brand' | 'premium' | 'success'> = {
  MCQ_PRACTICE: 'brand',
  MODEL_TEST: 'premium',
  FULL_EXAM: 'success',
  ADMISSION_MCQ: 'brand',
  ADMISSION_WRITTEN: 'premium',
};

export default async function ExamsPage({
  searchParams,
}: {
  // Set when arriving from an institution unit's "Manage papers →" link — scopes the list
  // (and pre-fills the create form) to that unit instead of showing the whole catalogue.
  searchParams: Promise<{ institutionUnitId?: string }>;
}) {
  const { institutionUnitId } = await searchParams;
  const exams = await apiFetch<ExamListItemDto[]>(
    institutionUnitId ? `/exams?institutionUnitId=${institutionUnitId}` : '/exams',
  );

  return (
    <div>
      <PageHeader
        title="Exams"
        description={
          institutionUnitId
            ? `Admission papers for this unit — ${exams.length} paper${exams.length === 1 ? '' : 's'}.`
            : 'Manage the exam catalogue: MCQ practice sets, model tests, full exams, and institution admission papers.'
        }
        action={
          institutionUnitId ? (
            <Link href="/institutions" className="text-sm text-brand hover:underline">
              ← Back to institutions
            </Link>
          ) : undefined
        }
      />

      {/* Inline create form — plain <form action={...}> so it works without client-side JS. */}
      <Card className="mb-6">
        <h2 className="mb-4 text-sm font-semibold text-ink">Create exam</h2>
        <form action={createExamAction} className="grid grid-cols-1 gap-x-4 sm:grid-cols-2 lg:grid-cols-3">
          <Field label="Title" htmlFor="title">
            <Input id="title" name="title" required placeholder="e.g. Physics Chapter 3 Practice" />
          </Field>

          <Field label="Type" htmlFor="type">
            <Select id="type" name="type" required defaultValue={institutionUnitId ? 'ADMISSION_MCQ' : 'MCQ_PRACTICE'}>
              {EXAM_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </Select>
          </Field>

          <Field label="Duration (minutes)" htmlFor="durationMinutes">
            <Input id="durationMinutes" name="durationMinutes" type="number" min={1} required defaultValue={30} />
          </Field>

          <Field label="Subject ID (optional)" htmlFor="subjectId" hint="Leave blank for exams not tied to one subject.">
            <Input id="subjectId" name="subjectId" placeholder="subject cuid" />
          </Field>

          <Field label="Chapter ID (optional)" htmlFor="chapterId" hint="Leave blank for exams not tied to one chapter.">
            <Input id="chapterId" name="chapterId" placeholder="chapter cuid" />
          </Field>

          <Field label="Institution unit (for admission papers)" htmlFor="institutionUnitId" hint="Set only for ADMISSION_MCQ/ADMISSION_WRITTEN.">
            <Input id="institutionUnitId" name="institutionUnitId" defaultValue={institutionUnitId ?? ''} placeholder="unit cuid" />
          </Field>

          <Field label="Exam date (optional)" htmlFor="examDate">
            <Input id="examDate" name="examDate" type="date" />
          </Field>

          <div className="mb-4 flex items-end gap-2">
            <label className="flex items-center gap-2 text-sm text-ink">
              <input id="isPremium" name="isPremium" type="checkbox" className="h-4 w-4 rounded border-border" />
              Premium (locked for free students)
            </label>
          </div>

          <div className="col-span-full">
            <Button type="submit">Create exam</Button>
          </div>
        </form>
      </Card>

      {exams.length === 0 ? (
        <PandaEmptyState title="No exams yet" description="Create your first exam using the form above." />
      ) : (
        <Table>
          <thead>
            <tr>
              <Th>Title</Th>
              <Th>Type</Th>
              <Th>Subject / Chapter</Th>
              <Th>Duration</Th>
              <Th>Premium</Th>
              <Th>Questions</Th>
              <Th>Actions</Th>
            </tr>
          </thead>
          <tbody>
            {exams.map((exam) => (
              <Tr key={exam.id}>
                <Td>
                  <Link href={`/exams/${exam.id}`} className="font-medium text-brand hover:underline">
                    {exam.title}
                  </Link>
                </Td>
                <Td>
                  <Badge tone={TYPE_TONE[exam.type]}>{exam.type}</Badge>
                </Td>
                <Td>
                  {exam.subjectName ?? exam.chapterName ?? (exam.institutionName ? `${exam.institutionName} — ${exam.unitName}` : null) ?? (
                    <span className="text-ink-muted">—</span>
                  )}
                </Td>
                <Td>{exam.durationMinutes} min</Td>
                <Td>
                  {exam.isPremium ? <Badge tone="premium">Premium</Badge> : <span className="text-ink-muted">Free</span>}
                </Td>
                <Td>{exam.questionCount}</Td>
                <Td>
                  <div className="flex items-center gap-3">
                    <Link href={`/exams/${exam.id}`} className="text-sm text-brand hover:underline">
                      Edit
                    </Link>
                    <Link href={`/exams/${exam.id}/attempts`} className="text-sm text-brand hover:underline">
                      Attempts
                    </Link>
                    <ConfirmButton
                      action={deleteExam.bind(null, exam.id)}
                      confirmMessage={`Delete "${exam.title}"? This also removes its questions and attempts.`}
                    >
                      Delete
                    </ConfirmButton>
                  </div>
                </Td>
              </Tr>
            ))}
          </tbody>
        </Table>
      )}
    </div>
  );
}
