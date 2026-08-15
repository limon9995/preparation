// One row in the questions table. Toggles between a compact read-only display (truncated
// question text, a badge for the correct option) and an inline edit form — avoids needing
// a separate edit page or modal dialog for what is just a 7-field record.
'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import type { QuestionDto, QuestionOption } from '@prepstation/shared-types';
import { Td, Tr } from '@/components/ui/Table';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ConfirmButton } from '@/components/ui/ConfirmButton';
import { Input, Textarea, Select } from '@/components/ui/Input';
import { updateQuestion, deleteQuestion } from '@/actions/questions.actions';
import { ApiError } from '@/lib/api-error';

const OPTION_LETTERS: QuestionOption[] = ['A', 'B', 'C', 'D'];

export function QuestionRow({ question, chapterId }: { question: QuestionDto; chapterId: string }) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    text: question.text,
    optionA: question.optionA,
    optionB: question.optionB,
    optionC: question.optionC,
    optionD: question.optionD,
    correctOption: question.correctOption,
    explanation: question.explanation ?? '',
  });

  // Saves the edited fields via the updateQuestion Server Action, then drops back to
  // read-only display on success.
  function handleSave() {
    setError(null);
    startTransition(async () => {
      try {
        await updateQuestion(chapterId, question.id, {
          text: form.text,
          optionA: form.optionA,
          optionB: form.optionB,
          optionC: form.optionC,
          optionD: form.optionD,
          correctOption: form.correctOption,
          explanation: form.explanation || null,
        });
        setEditing(false);
        router.refresh();
      } catch (err) {
        setError(err instanceof ApiError ? err.message : 'Failed to save changes.');
      }
    });
  }

  // ConfirmButton already gets a browser confirm() prompt from the shared component;
  // this just performs the delete and refreshes the list on success.
  async function handleDelete() {
    await deleteQuestion(chapterId, question.id);
    router.refresh();
  }

  if (editing) {
    return (
      <Tr>
        <Td className="align-top">
          <Textarea rows={2} value={form.text} onChange={(e) => setForm((f) => ({ ...f, text: e.target.value }))} />
          <div className="mt-2 grid grid-cols-2 gap-2">
            <Input
              value={form.optionA}
              placeholder="Option A"
              onChange={(e) => setForm((f) => ({ ...f, optionA: e.target.value }))}
            />
            <Input
              value={form.optionB}
              placeholder="Option B"
              onChange={(e) => setForm((f) => ({ ...f, optionB: e.target.value }))}
            />
            <Input
              value={form.optionC}
              placeholder="Option C"
              onChange={(e) => setForm((f) => ({ ...f, optionC: e.target.value }))}
            />
            <Input
              value={form.optionD}
              placeholder="Option D"
              onChange={(e) => setForm((f) => ({ ...f, optionD: e.target.value }))}
            />
          </div>
          {error && <p className="mt-2 text-xs text-danger">{error}</p>}
        </Td>
        <Td className="align-top">
          <Select
            value={form.correctOption}
            onChange={(e) => setForm((f) => ({ ...f, correctOption: e.target.value as QuestionOption }))}
          >
            {OPTION_LETTERS.map((letter) => (
              <option key={letter} value={letter}>
                {letter}
              </option>
            ))}
          </Select>
        </Td>
        <Td className="align-top">
          <Textarea
            rows={2}
            value={form.explanation}
            placeholder="Explanation"
            onChange={(e) => setForm((f) => ({ ...f, explanation: e.target.value }))}
          />
        </Td>
        <Td className="align-top">
          <div className="flex flex-col gap-2">
            <Button type="button" variant="primary" pending={pending} onClick={handleSave}>
              Save
            </Button>
            <Button type="button" variant="ghost" onClick={() => setEditing(false)}>
              Cancel
            </Button>
          </div>
        </Td>
      </Tr>
    );
  }

  return (
    <Tr>
      <Td className="max-w-md truncate">{question.text}</Td>
      <Td>
        <Badge tone="success">{question.correctOption}</Badge>
      </Td>
      <Td className="max-w-xs truncate text-ink-secondary">{question.explanation || '—'}</Td>
      <Td>
        <div className="flex gap-2">
          <Button type="button" variant="secondary" onClick={() => setEditing(true)}>
            Edit
          </Button>
          <ConfirmButton action={handleDelete} confirmMessage="Delete this question? This cannot be undone.">
            Delete
          </ConfirmButton>
        </div>
      </Td>
    </Tr>
  );
}
