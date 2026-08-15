// One row in the CQ questions table. Toggles between a compact read-only display (truncated
// stimulus, a fixed "10 marks" badge) and a full-width inline edit form — mirrors
// QuestionRow.tsx's edit-toggle pattern, but expands across the row (like ChapterRow.tsx's
// edit mode) since a CQ question has too many fields (stimulus + 4 Q/A pairs) for per-column editing.
'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import type { CqQuestionDto } from '@prepstation/shared-types';
import { Td, Tr } from '@/components/ui/Table';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ConfirmButton } from '@/components/ui/ConfirmButton';
import { Field, Textarea } from '@/components/ui/Input';
import { updateCqQuestion, deleteCqQuestion } from '@/actions/cq-questions.actions';
import { ApiError } from '@/lib/api-error';

const PARTS = [
  { label: 'ক', marks: 1, questionKey: 'knowledgeQuestion', answerKey: 'knowledgeAnswer' },
  { label: 'খ', marks: 2, questionKey: 'comprehensionQuestion', answerKey: 'comprehensionAnswer' },
  { label: 'গ', marks: 3, questionKey: 'applicationQuestion', answerKey: 'applicationAnswer' },
  { label: 'ঘ', marks: 4, questionKey: 'higherOrderQuestion', answerKey: 'higherOrderAnswer' },
] as const;

export function CqQuestionRow({ question, chapterId }: { question: CqQuestionDto; chapterId: string }) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    stimulus: question.stimulus,
    knowledgeQuestion: question.knowledgeQuestion,
    knowledgeAnswer: question.knowledgeAnswer ?? '',
    comprehensionQuestion: question.comprehensionQuestion,
    comprehensionAnswer: question.comprehensionAnswer ?? '',
    applicationQuestion: question.applicationQuestion,
    applicationAnswer: question.applicationAnswer ?? '',
    higherOrderQuestion: question.higherOrderQuestion,
    higherOrderAnswer: question.higherOrderAnswer ?? '',
  });

  function handleSave() {
    setError(null);
    startTransition(async () => {
      try {
        await updateCqQuestion(chapterId, question.id, {
          stimulus: form.stimulus,
          knowledgeQuestion: form.knowledgeQuestion,
          knowledgeAnswer: form.knowledgeAnswer || null,
          comprehensionQuestion: form.comprehensionQuestion,
          comprehensionAnswer: form.comprehensionAnswer || null,
          applicationQuestion: form.applicationQuestion,
          applicationAnswer: form.applicationAnswer || null,
          higherOrderQuestion: form.higherOrderQuestion,
          higherOrderAnswer: form.higherOrderAnswer || null,
        });
        setEditing(false);
        router.refresh();
      } catch (err) {
        setError(err instanceof ApiError ? err.message : 'Failed to save changes.');
      }
    });
  }

  async function handleDelete() {
    await deleteCqQuestion(chapterId, question.id);
    router.refresh();
  }

  if (editing) {
    return (
      <Tr>
        <td colSpan={3} className="border-b border-border px-4 py-3">
          <div className="space-y-4">
            <Field label="Stimulus (উদ্দীপক)">
              <Textarea rows={3} value={form.stimulus} onChange={(e) => setForm((f) => ({ ...f, stimulus: e.target.value }))} />
            </Field>
            {PARTS.map(({ label, marks, questionKey, answerKey }) => (
              <div key={questionKey} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field label={`${label} — question (${marks} mark${marks === 1 ? '' : 's'})`}>
                  <Textarea
                    rows={2}
                    value={form[questionKey]}
                    onChange={(e) => setForm((f) => ({ ...f, [questionKey]: e.target.value }))}
                  />
                </Field>
                <Field label={`${label} — model answer (optional)`}>
                  <Textarea
                    rows={2}
                    value={form[answerKey]}
                    onChange={(e) => setForm((f) => ({ ...f, [answerKey]: e.target.value }))}
                  />
                </Field>
              </div>
            ))}
            {error && <p className="text-xs text-danger">{error}</p>}
            <div className="flex gap-2">
              <Button type="button" variant="primary" pending={pending} onClick={handleSave}>
                Save
              </Button>
              <Button type="button" variant="ghost" onClick={() => setEditing(false)}>
                Cancel
              </Button>
            </div>
          </div>
        </td>
      </Tr>
    );
  }

  return (
    <Tr>
      <Td className="max-w-md truncate">{question.stimulus}</Td>
      <Td>
        <Badge tone="success">10 marks</Badge>
      </Td>
      <Td>
        <div className="flex gap-2">
          <Button type="button" variant="secondary" onClick={() => setEditing(true)}>
            Edit
          </Button>
          <ConfirmButton action={handleDelete} confirmMessage="Delete this CQ question? This cannot be undone.">
            Delete
          </ConfirmButton>
        </div>
      </Td>
    </Tr>
  );
}
