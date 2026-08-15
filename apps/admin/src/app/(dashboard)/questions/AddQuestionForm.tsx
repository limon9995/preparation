// Inline "add a question" form shown above the questions table. Keeps its own local
// state, calls the createQuestion Server Action on submit, and clears itself on success —
// the Server Action's revalidatePath already refreshes the list, we just also
// router.refresh() to be sure this Client Component's parent Server Component re-renders.
'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import type { QuestionOption } from '@prepstation/shared-types';
import { Field, Input, Textarea, Select } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { createQuestion } from '@/actions/questions.actions';
import { ApiError } from '@/lib/api-error';

const OPTION_LETTERS: QuestionOption[] = ['A', 'B', 'C', 'D'];

const EMPTY_FORM = {
  text: '',
  optionA: '',
  optionB: '',
  optionC: '',
  optionD: '',
  correctOption: 'A' as QuestionOption,
  explanation: '',
};

export function AddQuestionForm({ chapterId }: { chapterId: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      try {
        await createQuestion(chapterId, {
          text: form.text,
          optionA: form.optionA,
          optionB: form.optionB,
          optionC: form.optionC,
          optionD: form.optionD,
          correctOption: form.correctOption,
          // Blank explanation should be stored as null, not an empty string.
          explanation: form.explanation || null,
        });
        setForm(EMPTY_FORM);
        router.refresh();
      } catch (err) {
        setError(err instanceof ApiError ? err.message : 'Failed to add question.');
      }
    });
  }

  return (
    <form onSubmit={handleSubmit}>
      <Field label="Question text" htmlFor="add-text">
        <Textarea
          id="add-text"
          required
          rows={2}
          value={form.text}
          onChange={(e) => setForm((f) => ({ ...f, text: e.target.value }))}
        />
      </Field>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Option A" htmlFor="add-optionA">
          <Input
            id="add-optionA"
            required
            value={form.optionA}
            onChange={(e) => setForm((f) => ({ ...f, optionA: e.target.value }))}
          />
        </Field>
        <Field label="Option B" htmlFor="add-optionB">
          <Input
            id="add-optionB"
            required
            value={form.optionB}
            onChange={(e) => setForm((f) => ({ ...f, optionB: e.target.value }))}
          />
        </Field>
        <Field label="Option C" htmlFor="add-optionC">
          <Input
            id="add-optionC"
            required
            value={form.optionC}
            onChange={(e) => setForm((f) => ({ ...f, optionC: e.target.value }))}
          />
        </Field>
        <Field label="Option D" htmlFor="add-optionD">
          <Input
            id="add-optionD"
            required
            value={form.optionD}
            onChange={(e) => setForm((f) => ({ ...f, optionD: e.target.value }))}
          />
        </Field>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Correct option" htmlFor="add-correctOption">
          <Select
            id="add-correctOption"
            value={form.correctOption}
            onChange={(e) => setForm((f) => ({ ...f, correctOption: e.target.value as QuestionOption }))}
          >
            {OPTION_LETTERS.map((letter) => (
              <option key={letter} value={letter}>
                {letter}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Explanation (optional)" htmlFor="add-explanation">
          <Textarea
            id="add-explanation"
            rows={2}
            value={form.explanation}
            onChange={(e) => setForm((f) => ({ ...f, explanation: e.target.value }))}
          />
        </Field>
      </div>

      {error && (
        <p className="mb-4 rounded-lg bg-danger-light px-3 py-2 text-sm text-danger" role="alert">
          {error}
        </p>
      )}

      <Button type="submit" pending={pending}>
        Add question
      </Button>
    </form>
  );
}
