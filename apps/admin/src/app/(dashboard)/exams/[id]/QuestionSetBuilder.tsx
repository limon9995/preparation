// Client-side "build this exam's question set" widget. Admins type a chapter id, load
// that chapter's question bank, check the ones to include, set marks per question, and
// submit — which PUTs the *entire* ordered list to the API (full-replace semantics, see
// ExamsService.setExamQuestions on the backend). Because it's a full replace, the admin
// can repeat "load a chapter, check some questions" for several chapters before hitting
// submit once, pooling questions from multiple chapters into one exam.
//
// Note: GET /exams/:id intentionally does not return the exam's existing question list
// (only its metadata), so this picker always starts empty rather than pre-checking
// whatever was saved last time — there's no endpoint to read that back from. Submitting
// replaces the exam's question set with whatever is selected here.
'use client';

import { useState, useTransition } from 'react';
import type { QuestionDto } from '@prepstation/shared-types';
import { getChapterQuestions, setExamQuestions } from '@/actions/exams.actions';
import { Button } from '@/components/ui/Button';
import { Field, Input } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';

/** One selected question's local (unsaved) state: its display text and marks value. */
interface SelectedQuestion {
  text: string;
  marks: number;
}

export function QuestionSetBuilder({ examId, initialChapterId }: { examId: string; initialChapterId: string | null }) {
  // Chapter id currently typed into the "load chapter" input, and the question bank last
  // fetched for it (the "candidates" list rendered as checkboxes).
  const [chapterId, setChapterId] = useState(initialChapterId ?? '');
  const [candidates, setCandidates] = useState<QuestionDto[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Selected questions, keyed by questionId. Insertion order of the Map drives the
  // `order` field sent on submit (array index at submit time — no drag-and-drop reordering).
  const [selected, setSelected] = useState<Map<string, SelectedQuestion>>(new Map());

  const [isSaving, startSaving] = useTransition();
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  // Fetches the typed chapter's question bank via the getChapterQuestions Server Action
  // (client components can't call apiFetch directly — it needs the httpOnly session cookie).
  async function handleLoadChapter() {
    const id = chapterId.trim();
    if (!id) return;
    setLoading(true);
    setLoadError(null);
    try {
      const questions = await getChapterQuestions(id);
      setCandidates(questions);
    } catch {
      setCandidates([]);
      setLoadError('Could not load that chapter — check the chapter ID.');
    } finally {
      setLoading(false);
    }
  }

  // Checking a candidate adds it to the selection (default 1 mark); unchecking removes it.
  function toggleQuestion(question: QuestionDto, checked: boolean) {
    setSelected((prev) => {
      const next = new Map(prev);
      if (checked) {
        next.set(question.id, { text: question.text, marks: next.get(question.id)?.marks ?? 1 });
      } else {
        next.delete(question.id);
      }
      return next;
    });
  }

  function updateMarks(questionId: string, marks: number) {
    setSelected((prev) => {
      const next = new Map(prev);
      const existing = next.get(questionId);
      if (existing) next.set(questionId, { ...existing, marks });
      return next;
    });
  }

  function removeSelected(questionId: string) {
    setSelected((prev) => {
      const next = new Map(prev);
      next.delete(questionId);
      return next;
    });
  }

  // Swaps a selected question with its neighbor, since the submitted `order` is just the
  // array index at submit time — this is the only reordering control this MVP needs.
  function moveSelected(questionId: string, direction: -1 | 1) {
    setSelected((prev) => {
      const entries = Array.from(prev.entries());
      const index = entries.findIndex(([id]) => id === questionId);
      const swapWith = index + direction;
      if (index === -1 || swapWith < 0 || swapWith >= entries.length) return prev;
      [entries[index], entries[swapWith]] = [entries[swapWith], entries[index]];
      return new Map(entries);
    });
  }

  // Submits the full ordered selection to PUT /exams/:id/questions via the Server Action.
  function handleSubmit() {
    setSaveMessage(null);
    setSaveError(null);
    const questions = Array.from(selected.entries()).map(([questionId, info], order) => ({
      questionId,
      order,
      marks: info.marks,
    }));
    startSaving(async () => {
      try {
        await setExamQuestions(examId, { questions });
        setSaveMessage(`Saved ${questions.length} question${questions.length === 1 ? '' : 's'} to this exam.`);
      } catch {
        setSaveError('Failed to save the question set. Please try again.');
      }
    });
  }

  const selectedIds = new Set(selected.keys());

  return (
    <Card>
      <h2 className="mb-1 text-sm font-semibold text-ink">Build question set</h2>
      <p className="mb-4 text-sm text-ink-secondary">
        Load a chapter's questions, check the ones to include, and set marks for each. Submitting replaces this exam's
        entire question set.
      </p>

      {/* Chapter loader */}
      <div className="mb-4 flex items-end gap-2">
        <div className="flex-1">
          <Field label="Chapter ID" htmlFor="builder-chapter-id" hint="Paste a chapter's id to pull its question bank.">
            <Input
              id="builder-chapter-id"
              value={chapterId}
              onChange={(e) => setChapterId(e.target.value)}
              placeholder="chapter cuid"
            />
          </Field>
        </div>
        <Button type="button" variant="secondary" onClick={handleLoadChapter} pending={loading}>
          Load chapter
        </Button>
      </div>
      {loadError && <p className="mb-4 text-sm text-danger">{loadError}</p>}

      {/* Candidate questions from the last-loaded chapter */}
      {candidates.length > 0 && (
        <div className="mb-6">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-muted">
            Chapter questions ({candidates.length})
          </p>
          <ul className="max-h-64 space-y-1 overflow-y-auto rounded-lg border border-border p-2">
            {candidates.map((q) => (
              <li key={q.id} className="flex items-start gap-2 rounded-md px-2 py-1.5 text-sm hover:bg-surface-muted">
                <input
                  type="checkbox"
                  className="mt-0.5 h-4 w-4 rounded border-border"
                  checked={selectedIds.has(q.id)}
                  onChange={(e) => toggleQuestion(q, e.target.checked)}
                />
                <span className="text-ink">{q.text}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Currently selected questions, in submit order, with per-question marks */}
      <div className="mb-4">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-muted">
          Selected for this exam ({selected.size})
        </p>
        {selected.size === 0 ? (
          <p className="text-sm text-ink-muted">No questions selected yet.</p>
        ) : (
          <ol className="space-y-1">
            {Array.from(selected.entries()).map(([questionId, info], index) => (
              <li
                key={questionId}
                className="flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm"
              >
                <span className="w-5 shrink-0 text-ink-muted">{index + 1}.</span>
                <span className="flex-1 text-ink">{info.text}</span>
                <input
                  type="number"
                  min={1}
                  value={info.marks}
                  onChange={(e) => updateMarks(questionId, Number(e.target.value))}
                  className="w-16 rounded-lg border border-border px-2 py-1 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand-light"
                  aria-label="Marks"
                />
                <button
                  type="button"
                  onClick={() => moveSelected(questionId, -1)}
                  disabled={index === 0}
                  className="text-ink-muted hover:text-ink disabled:opacity-30"
                  aria-label="Move up"
                >
                  ↑
                </button>
                <button
                  type="button"
                  onClick={() => moveSelected(questionId, 1)}
                  disabled={index === selected.size - 1}
                  className="text-ink-muted hover:text-ink disabled:opacity-30"
                  aria-label="Move down"
                >
                  ↓
                </button>
                <button
                  type="button"
                  onClick={() => removeSelected(questionId)}
                  className="text-danger hover:underline"
                >
                  Remove
                </button>
              </li>
            ))}
          </ol>
        )}
      </div>

      {saveMessage && <p className="mb-3 text-sm text-success">{saveMessage}</p>}
      {saveError && <p className="mb-3 text-sm text-danger">{saveError}</p>}

      <Button type="button" onClick={handleSubmit} pending={isSaving} disabled={selected.size === 0}>
        Save question set
      </Button>
    </Card>
  );
}
