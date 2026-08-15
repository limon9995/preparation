// Inline "add a CQ question" form shown above the CQ questions table. Mirrors
// AddQuestionForm.tsx (the MCQ equivalent), but with the CQ shape: one shared stimulus plus
// four sub-questions of rising difficulty (ক/খ/গ/ঘ), each with an optional model answer.
'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Field, Input, Textarea } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { createCqQuestion } from '@/actions/cq-questions.actions';
import { ApiError } from '@/lib/api-error';

const EMPTY_FORM = {
  stimulus: '',
  knowledgeQuestion: '',
  knowledgeAnswer: '',
  comprehensionQuestion: '',
  comprehensionAnswer: '',
  applicationQuestion: '',
  applicationAnswer: '',
  higherOrderQuestion: '',
  higherOrderAnswer: '',
  order: '',
};

// One ক/খ/গ/ঘ sub-question's pair of fields, driven by which two keys of EMPTY_FORM it reads/writes.
function PartFields({
  label,
  marks,
  questionKey,
  answerKey,
  form,
  setForm,
}: {
  label: string;
  marks: number;
  questionKey: keyof typeof EMPTY_FORM;
  answerKey: keyof typeof EMPTY_FORM;
  form: typeof EMPTY_FORM;
  setForm: React.Dispatch<React.SetStateAction<typeof EMPTY_FORM>>;
}) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <Field label={`${label} — question (${marks} mark${marks === 1 ? '' : 's'})`} htmlFor={`add-${questionKey}`}>
        <Textarea
          id={`add-${questionKey}`}
          required
          rows={2}
          value={form[questionKey]}
          onChange={(e) => setForm((f) => ({ ...f, [questionKey]: e.target.value }))}
        />
      </Field>
      <Field label={`${label} — model answer (optional)`} htmlFor={`add-${answerKey}`}>
        <Textarea
          id={`add-${answerKey}`}
          rows={2}
          value={form[answerKey]}
          onChange={(e) => setForm((f) => ({ ...f, [answerKey]: e.target.value }))}
        />
      </Field>
    </div>
  );
}

export function AddCqQuestionForm({ chapterId }: { chapterId: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      try {
        await createCqQuestion(chapterId, {
          stimulus: form.stimulus,
          knowledgeQuestion: form.knowledgeQuestion,
          knowledgeAnswer: form.knowledgeAnswer || null,
          comprehensionQuestion: form.comprehensionQuestion,
          comprehensionAnswer: form.comprehensionAnswer || null,
          applicationQuestion: form.applicationQuestion,
          applicationAnswer: form.applicationAnswer || null,
          higherOrderQuestion: form.higherOrderQuestion,
          higherOrderAnswer: form.higherOrderAnswer || null,
          order: form.order ? Number(form.order) : undefined,
        });
        setForm(EMPTY_FORM);
        router.refresh();
      } catch (err) {
        setError(err instanceof ApiError ? err.message : 'Failed to add CQ question.');
      }
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Field label="Stimulus (উদ্দীপক)" htmlFor="add-stimulus">
        <Textarea
          id="add-stimulus"
          required
          rows={3}
          value={form.stimulus}
          onChange={(e) => setForm((f) => ({ ...f, stimulus: e.target.value }))}
        />
      </Field>

      <PartFields label="ক" marks={1} questionKey="knowledgeQuestion" answerKey="knowledgeAnswer" form={form} setForm={setForm} />
      <PartFields label="খ" marks={2} questionKey="comprehensionQuestion" answerKey="comprehensionAnswer" form={form} setForm={setForm} />
      <PartFields label="গ" marks={3} questionKey="applicationQuestion" answerKey="applicationAnswer" form={form} setForm={setForm} />
      <PartFields label="ঘ" marks={4} questionKey="higherOrderQuestion" answerKey="higherOrderAnswer" form={form} setForm={setForm} />

      <Field label="Order (optional)" htmlFor="add-order">
        <Input
          id="add-order"
          type="number"
          className="w-24"
          value={form.order}
          onChange={(e) => setForm((f) => ({ ...f, order: e.target.value }))}
        />
      </Field>

      {error && (
        <p className="rounded-lg bg-danger-light px-3 py-2 text-sm text-danger" role="alert">
          {error}
        </p>
      )}

      <Button type="submit" pending={pending}>
        Add CQ question
      </Button>
    </form>
  );
}
