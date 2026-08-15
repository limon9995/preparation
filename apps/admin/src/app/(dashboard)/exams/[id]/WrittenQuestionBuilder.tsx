'use client';
// Manages an ADMISSION_WRITTEN exam paper's written questions directly (unlike MCQ exams,
// which pick existing chapter-bank questions via QuestionSetBuilder, written questions are
// authored straight onto the paper — there's no separate written-question bank to pick from).
import { useEffect, useState, useTransition } from 'react';
import type { WrittenQuestionDto } from '@prepstation/shared-types';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Field, Textarea } from '@/components/ui/Input';
import { ConfirmButton } from '@/components/ui/ConfirmButton';
import { getWrittenQuestions, createWrittenQuestion, updateWrittenQuestion, deleteWrittenQuestion } from '@/actions/written-questions.actions';
import { ApiError } from '@/lib/api-error';

const EMPTY_FORM = { text: '', answer: '' };

export function WrittenQuestionBuilder({ examId }: { examId: string }) {
  const [questions, setQuestions] = useState<WrittenQuestionDto[] | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState(EMPTY_FORM);

  const reload = () => getWrittenQuestions(examId).then(setQuestions);
  useEffect(() => {
    reload();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [examId]);

  function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      try {
        await createWrittenQuestion(examId, { text: form.text, answer: form.answer || null });
        setForm(EMPTY_FORM);
        reload();
      } catch (err) {
        setError(err instanceof ApiError ? err.message : 'Failed to add question.');
      }
    });
  }

  function handleSaveEdit(id: string) {
    startTransition(async () => {
      try {
        await updateWrittenQuestion(examId, id, { text: editForm.text, answer: editForm.answer || null });
        setEditingId(null);
        reload();
      } catch (err) {
        setError(err instanceof ApiError ? err.message : 'Failed to save changes.');
      }
    });
  }

  async function handleDelete(id: string) {
    await deleteWrittenQuestion(examId, id);
    reload();
  }

  return (
    <Card>
      <h2 className="mb-4 text-sm font-semibold text-ink">Written questions ({questions?.length ?? '…'})</h2>

      <form onSubmit={handleAdd} className="mb-6 space-y-3 border-b border-border pb-6">
        <Field label="Question">
          <Textarea rows={2} value={form.text} onChange={(e) => setForm((f) => ({ ...f, text: e.target.value }))} required />
        </Field>
        <Field label="Model answer (optional)">
          <Textarea rows={2} value={form.answer} onChange={(e) => setForm((f) => ({ ...f, answer: e.target.value }))} />
        </Field>
        {error && <p className="text-xs text-danger">{error}</p>}
        <Button type="submit" pending={pending}>
          Add question
        </Button>
      </form>

      {!questions ? (
        <p className="text-sm text-ink-secondary">Loading…</p>
      ) : questions.length === 0 ? (
        <p className="text-sm text-ink-secondary">No written questions yet — add one above.</p>
      ) : (
        <ul className="space-y-3">
          {questions.map((q, i) => (
            <li key={q.id} className="rounded-lg border border-border p-3">
              {editingId === q.id ? (
                <div className="space-y-2">
                  <Textarea rows={2} value={editForm.text} onChange={(e) => setEditForm((f) => ({ ...f, text: e.target.value }))} />
                  <Textarea
                    rows={2}
                    placeholder="Model answer"
                    value={editForm.answer}
                    onChange={(e) => setEditForm((f) => ({ ...f, answer: e.target.value }))}
                  />
                  <div className="flex gap-2">
                    <Button type="button" pending={pending} onClick={() => handleSaveEdit(q.id)}>
                      Save
                    </Button>
                    <Button type="button" variant="ghost" onClick={() => setEditingId(null)}>
                      Cancel
                    </Button>
                  </div>
                </div>
              ) : (
                <>
                  <p className="text-sm text-ink">
                    {i + 1}. {q.text}
                  </p>
                  {q.answer && <p className="mt-1 text-xs text-ink-secondary">Answer: {q.answer}</p>}
                  <div className="mt-2 flex gap-2">
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={() => {
                        setEditingId(q.id);
                        setEditForm({ text: q.text, answer: q.answer ?? '' });
                      }}
                    >
                      Edit
                    </Button>
                    <ConfirmButton action={() => handleDelete(q.id)} confirmMessage="Delete this question? This cannot be undone.">
                      Delete
                    </ConfirmButton>
                  </div>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
