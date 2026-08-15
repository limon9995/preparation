// Client-side CSV bulk-import form. Lets the admin confirm/enter a target chapter ID,
// pick a .csv file, submits it via the bulkImportQuestions Server Action (which forwards
// the FormData straight to apiUpload), and renders the resulting import summary plus any
// per-row validation errors the API reports.
'use client';

import { useState, useTransition } from 'react';
import type { BulkImportQuestionsResult } from '@prepstation/shared-types';
import { Card } from '@/components/ui/Card';
import { Field, Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Table, Th, Td, Tr } from '@/components/ui/Table';
import { bulkImportQuestions } from '@/actions/questions.actions';
import { ApiError } from '@/lib/api-error';

export function BulkImportForm({ initialChapterId }: { initialChapterId: string }) {
  // If a chapterId arrived via the query string (e.g. linked from the questions list),
  // lock the field read-only so the admin can't accidentally import into the wrong
  // chapter; otherwise let them paste one in directly.
  const chapterIdLocked = Boolean(initialChapterId);
  const [chapterId, setChapterId] = useState(initialChapterId);
  const [file, setFile] = useState<File | null>(null);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<BulkImportQuestionsResult | null>(null);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setResult(null);

    if (!chapterId) {
      setError('Chapter ID is required.');
      return;
    }
    if (!file) {
      setError('Choose a CSV file to upload.');
      return;
    }

    const formData = new FormData();
    formData.append('file', file);

    startTransition(async () => {
      try {
        const res = await bulkImportQuestions(chapterId, formData);
        setResult(res);
      } catch (err) {
        setError(err instanceof ApiError ? err.message : 'Import failed.');
      }
    });
  }

  return (
    <div className="space-y-6">
      <Card>
        <form onSubmit={handleSubmit}>
          <Field
            label="Chapter ID"
            htmlFor="chapterId"
            hint={chapterIdLocked ? undefined : "Paste the target chapter's ID."}
          >
            <Input
              id="chapterId"
              value={chapterId}
              disabled={chapterIdLocked}
              onChange={(e) => setChapterId(e.target.value)}
              required
            />
          </Field>

          <Field
            label="CSV file"
            htmlFor="file"
            hint="Columns: text, optionA, optionB, optionC, optionD, correctOption, explanation"
          >
            <input
              id="file"
              type="file"
              accept=".csv"
              required
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              className="block w-full text-sm text-ink-secondary file:mr-4 file:rounded-lg file:border-0 file:bg-brand-light file:px-4 file:py-2 file:text-sm file:font-medium file:text-brand hover:file:opacity-90"
            />
          </Field>

          <div className="flex items-center justify-between">
            <a href="/question-import-template.csv" download className="text-sm font-medium text-brand hover:underline">
              Download CSV template
            </a>
            <Button type="submit" pending={pending}>
              Upload &amp; Import
            </Button>
          </div>

          {error && (
            <p className="mt-4 rounded-lg bg-danger-light px-3 py-2 text-sm text-danger" role="alert">
              {error}
            </p>
          )}
        </form>
      </Card>

      {result && (
        <Card>
          <p className="text-sm font-medium text-ink">
            {result.importedCount} imported, {result.skippedCount} skipped out of {result.totalRows} total rows.
          </p>

          {result.errors.length > 0 && (
            <div className="mt-4">
              <Table>
                <thead>
                  <tr>
                    <Th>Row</Th>
                    <Th>Errors</Th>
                  </tr>
                </thead>
                <tbody>
                  {result.errors.map((rowError) => (
                    <Tr key={rowError.row}>
                      <Td>{rowError.row}</Td>
                      <Td className="text-danger">{rowError.errors.join(', ')}</Td>
                    </Tr>
                  ))}
                </tbody>
              </Table>
            </div>
          )}
        </Card>
      )}
    </div>
  );
}
