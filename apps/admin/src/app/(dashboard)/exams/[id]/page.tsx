// Exam detail/edit page: shows one exam's metadata in an edit form, hosts the
// question-set builder widget, and links out to the per-exam attempts view. GET
// /exams/:id only returns metadata (title/type/duration/etc, not the question list —
// see ExamsService.findOne on the backend), so the question-set builder below always
// starts from an empty selection rather than pre-checking previously saved questions.
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { ExamListItemDto, ExamType } from '@prepstation/shared-types';
import { apiFetch, ApiError } from '@/lib/api-client';
import { updateExamAction, deleteExam } from '@/actions/exams.actions';
import { Card, PageHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Field, Input, Select } from '@/components/ui/Input';
import { ConfirmButton } from '@/components/ui/ConfirmButton';
import { QuestionSetBuilder } from './QuestionSetBuilder';
import { WrittenQuestionBuilder } from './WrittenQuestionBuilder';

const EXAM_TYPES: ExamType[] = ['MCQ_PRACTICE', 'MODEL_TEST', 'FULL_EXAM', 'ADMISSION_MCQ', 'ADMISSION_WRITTEN'];

/** Fetches the exam's metadata, treating a 404 from the API as Next's not-found page. */
async function getExam(id: string): Promise<ExamListItemDto> {
  try {
    return await apiFetch<ExamListItemDto>(`/exams/${id}`);
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) notFound();
    throw err;
  }
}

export default async function ExamDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const exam = await getExam(id);

  return (
    <div>
      <PageHeader
        title={exam.title}
        description={`${exam.subjectName ?? exam.chapterName ?? (exam.institutionName ? `${exam.institutionName} — ${exam.unitName}` : 'Not tied to a subject/chapter')} · ${exam.questionCount} question${exam.questionCount === 1 ? '' : 's'}`}
        action={
          <div className="flex gap-2">
            <Link href={`/exams/${exam.id}/attempts`}>
              <Button variant="secondary">View attempts</Button>
            </Link>
            <ConfirmButton
              action={deleteExam.bind(null, exam.id)}
              confirmMessage={`Delete "${exam.title}"? This also removes its questions and attempts.`}
            >
              Delete exam
            </ConfirmButton>
          </div>
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Metadata edit form — plain <form action={...}> bound to this exam's id. */}
        <Card>
          <h2 className="mb-4 text-sm font-semibold text-ink">Exam details</h2>
          <form action={updateExamAction.bind(null, exam.id)}>
            <Field label="Title" htmlFor="title">
              <Input id="title" name="title" required defaultValue={exam.title} />
            </Field>

            <Field label="Type" htmlFor="type">
              <Select id="type" name="type" required defaultValue={exam.type}>
                {EXAM_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </Select>
            </Field>

            <Field label="Duration (minutes)" htmlFor="durationMinutes">
              <Input
                id="durationMinutes"
                name="durationMinutes"
                type="number"
                min={1}
                required
                defaultValue={exam.durationMinutes}
              />
            </Field>

            {exam.institutionUnitId && (
              <Field label="Exam date" htmlFor="examDate">
                <Input id="examDate" name="examDate" type="date" defaultValue={exam.examDate?.slice(0, 10) ?? ''} />
              </Field>
            )}

            <label className="mb-4 flex items-center gap-2 text-sm text-ink">
              <input
                id="isPremium"
                name="isPremium"
                type="checkbox"
                defaultChecked={exam.isPremium}
                className="h-4 w-4 rounded border-border"
              />
              Premium (locked for free students)
            </label>

            <Button type="submit">Save changes</Button>
          </form>
        </Card>

        {exam.type === 'ADMISSION_WRITTEN' ? (
          <WrittenQuestionBuilder examId={exam.id} />
        ) : (
          <QuestionSetBuilder examId={exam.id} initialChapterId={exam.chapterId} />
        )}
      </div>
    </div>
  );
}
