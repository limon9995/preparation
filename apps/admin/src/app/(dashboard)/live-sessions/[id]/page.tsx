// Live session detail: edit (only while SCHEDULED — the backend rejects edits once a
// session has started), start, and delete. Once LIVE/ENDED, the form fields render
// read-only with a note instead of an editable form, matching the backend's own restriction
// so the UI never offers an action that would just come back as a 400.
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { LiveSessionListItemDto } from '@prepstation/shared-types';
import { apiFetch, ApiError } from '@/lib/api-client';
import { updateLiveSession, deleteLiveSession, startLiveSession } from '@/actions/live-sessions.actions';
import { PageHeader, Card } from '@/components/ui/Card';
import { Field, Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { ConfirmButton } from '@/components/ui/ConfirmButton';

const STATUS_TONE = { SCHEDULED: 'brand', LIVE: 'success', ENDED: 'neutral' } as const;

async function getSession(id: string): Promise<LiveSessionListItemDto> {
  try {
    return await apiFetch<LiveSessionListItemDto>(`/live-sessions/${id}`);
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) notFound();
    throw err;
  }
}

export default async function LiveSessionDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await getSession(id);
  const editable = session.status === 'SCHEDULED';
  const updateAction = updateLiveSession.bind(null, session.id);
  const deleteAction = deleteLiveSession.bind(null, session.id);
  const startAction = startLiveSession.bind(null, session.id);

  return (
    <div>
      <PageHeader
        title={session.title}
        description={
          <span className="inline-flex items-center gap-2">
            <Badge tone={STATUS_TONE[session.status]}>{session.status}</Badge>
            {session.participantCount} participant{session.participantCount === 1 ? '' : 's'}
          </span>
        }
        action={
          <Link href="/live-sessions" className="text-sm text-brand hover:underline">
            ← Back to sessions
          </Link>
        }
      />

      <Card className="max-w-xl">
        {editable ? (
          <form action={updateAction}>
            <Field label="Title" htmlFor="title">
              <Input id="title" name="title" required defaultValue={session.title} />
            </Field>
            <Field label="Question duration (seconds)" htmlFor="questionDurationSeconds">
              <Input
                id="questionDurationSeconds"
                name="questionDurationSeconds"
                type="number"
                min={5}
                defaultValue={session.questionDurationSeconds}
              />
            </Field>
            <Field label="Scheduled at" htmlFor="scheduledAt">
              <Input
                id="scheduledAt"
                name="scheduledAt"
                type="datetime-local"
                defaultValue={new Date(session.scheduledAt).toISOString().slice(0, 16)}
              />
            </Field>
            <div className="flex flex-wrap gap-2">
              <Button type="submit">Save changes</Button>
              <ConfirmButton action={startAction} confirmMessage="Start this session now? Participants will be able to join immediately.">
                Start session
              </ConfirmButton>
              <ConfirmButton action={deleteAction} confirmMessage={`Delete "${session.title}"?`}>
                Delete
              </ConfirmButton>
            </div>
          </form>
        ) : (
          <div>
            <p className="mb-4 text-sm text-ink-secondary">
              This session has already {session.status === 'LIVE' ? 'started' : 'ended'} and can no longer be edited
              or deleted.
            </p>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-ink-muted">Question duration</dt>
                <dd className="text-ink">{session.questionDurationSeconds}s</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-ink-muted">Scheduled</dt>
                <dd className="text-ink">{new Date(session.scheduledAt).toLocaleString()}</dd>
              </div>
              {session.startedAt && (
                <div className="flex justify-between">
                  <dt className="text-ink-muted">Started</dt>
                  <dd className="text-ink">{new Date(session.startedAt).toLocaleString()}</dd>
                </div>
              )}
            </dl>
          </div>
        )}
      </Card>
    </div>
  );
}
