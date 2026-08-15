// Client-side "link subjects to this course" widget. Unlike the exam question-set
// builder (which loads candidates per-chapter and always starts empty), every subject is
// already loaded up front here — there are only ~100-150 of them — and the course's
// currently-linked subjects come pre-checked (GET /courses/:id already returns them,
// unlike GET /exams/:id). Submitting PUTs the *entire* ordered list (full-replace
// semantics, see CoursesService.setSubjects on the backend).
'use client';

import { useMemo, useState, useTransition } from 'react';
import type { SubjectDto } from '@prepstation/shared-types';
import { setCourseSubjects } from '@/actions/courses.actions';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';

interface SelectedSubject {
  name: string;
}

export function SubjectSetBuilder({
  courseId,
  allSubjects,
  initialSubjects,
}: {
  courseId: string;
  allSubjects: SubjectDto[];
  initialSubjects: { subjectId: string; subjectName: string; order: number }[];
}) {
  const [search, setSearch] = useState('');
  // Selected subjects, keyed by subjectId. Insertion order of the Map drives the `order`
  // field sent on submit (array index at submit time — no drag-and-drop reordering).
  const [selected, setSelected] = useState<Map<string, SelectedSubject>>(
    () => new Map(initialSubjects.sort((a, b) => a.order - b.order).map((s) => [s.subjectId, { name: s.subjectName }])),
  );
  const [isSaving, startSaving] = useTransition();
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return allSubjects.slice(0, 50);
    return allSubjects.filter((s) => s.name.toLowerCase().includes(q)).slice(0, 50);
  }, [search, allSubjects]);

  function toggleSubject(subject: SubjectDto, checked: boolean) {
    setSelected((prev) => {
      const next = new Map(prev);
      if (checked) {
        next.set(subject.id, { name: subject.name });
      } else {
        next.delete(subject.id);
      }
      return next;
    });
  }

  function removeSelected(subjectId: string) {
    setSelected((prev) => {
      const next = new Map(prev);
      next.delete(subjectId);
      return next;
    });
  }

  // Swaps a selected subject with its neighbor, since the submitted `order` is just the
  // array index at submit time — this is the only reordering control this MVP needs.
  function moveSelected(subjectId: string, direction: -1 | 1) {
    setSelected((prev) => {
      const entries = Array.from(prev.entries());
      const index = entries.findIndex(([id]) => id === subjectId);
      const swapWith = index + direction;
      if (index === -1 || swapWith < 0 || swapWith >= entries.length) return prev;
      [entries[index], entries[swapWith]] = [entries[swapWith], entries[index]];
      return new Map(entries);
    });
  }

  function handleSubmit() {
    setSaveMessage(null);
    setSaveError(null);
    const subjects = Array.from(selected.keys()).map((subjectId, order) => ({ subjectId, order }));
    startSaving(async () => {
      try {
        await setCourseSubjects(courseId, { subjects });
        setSaveMessage(`Saved ${subjects.length} subject${subjects.length === 1 ? '' : 's'} to this course.`);
      } catch {
        setSaveError('Failed to save the subject set. Please try again.');
      }
    });
  }

  const selectedIds = new Set(selected.keys());

  return (
    <Card>
      <h2 className="mb-1 text-sm font-semibold text-ink">Linked subjects</h2>
      <p className="mb-4 text-sm text-ink-secondary">
        Search and check subjects to bundle into this course. The course reuses each subject's chapters/materials/
        questions/exams — no separate content to author. Submitting replaces the full linked-subject list.
      </p>

      <div className="mb-4">
        <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search subjects by name…" />
      </div>

      <div className="mb-6">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-muted">
          Subjects {search ? `matching "${search}"` : ''} ({filtered.length}
          {filtered.length === 50 ? '+' : ''})
        </p>
        <ul className="max-h-64 space-y-1 overflow-y-auto rounded-lg border border-border p-2">
          {filtered.map((s) => (
            <li key={s.id} className="flex items-start gap-2 rounded-md px-2 py-1.5 text-sm hover:bg-surface-muted">
              <input
                type="checkbox"
                className="mt-0.5 h-4 w-4 rounded border-border"
                checked={selectedIds.has(s.id)}
                onChange={(e) => toggleSubject(s, e.target.checked)}
              />
              <span className="text-ink">
                {s.name} <span className="text-ink-muted">({s.classTier}{s.group ? ` · ${s.group}` : ''})</span>
              </span>
            </li>
          ))}
        </ul>
      </div>

      <div className="mb-4">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-muted">
          Selected for this course ({selected.size})
        </p>
        {selected.size === 0 ? (
          <p className="text-sm text-ink-muted">No subjects selected yet.</p>
        ) : (
          <ol className="space-y-1">
            {Array.from(selected.entries()).map(([subjectId, info], index) => (
              <li key={subjectId} className="flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm">
                <span className="w-5 shrink-0 text-ink-muted">{index + 1}.</span>
                <span className="flex-1 text-ink">{info.name}</span>
                <button
                  type="button"
                  onClick={() => moveSelected(subjectId, -1)}
                  disabled={index === 0}
                  className="text-ink-muted hover:text-ink disabled:opacity-30"
                  aria-label="Move up"
                >
                  ↑
                </button>
                <button
                  type="button"
                  onClick={() => moveSelected(subjectId, 1)}
                  disabled={index === selected.size - 1}
                  className="text-ink-muted hover:text-ink disabled:opacity-30"
                  aria-label="Move down"
                >
                  ↓
                </button>
                <button type="button" onClick={() => removeSelected(subjectId)} className="text-danger hover:underline">
                  Remove
                </button>
              </li>
            ))}
          </ol>
        )}
      </div>

      {saveMessage && <p className="mb-3 text-sm text-success">{saveMessage}</p>}
      {saveError && <p className="mb-3 text-sm text-danger">{saveError}</p>}

      <Button type="button" onClick={handleSubmit} pending={isSaving}>
        Save linked subjects
      </Button>
    </Card>
  );
}
