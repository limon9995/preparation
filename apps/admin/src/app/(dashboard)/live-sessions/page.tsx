// Live Sessions list page: schedule/browse Live MCQ sessions. Create is straightforward;
// edit/delete are only meaningful while a session is SCHEDULED (the backend 400s
// otherwise), so those links only render in that state.
import Link from 'next/link';
import type { LiveSessionListItemDto } from '@prepstation/shared-types';
import { apiFetch } from '@/lib/api-client';
import { PageHeader, Card } from '@/components/ui/Card';
import { Table, Th, Td, Tr } from '@/components/ui/Table';
import { Badge } from '@/components/ui/Badge';
import { Field, Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { PandaEmptyState } from '@/components/PandaEmptyState';
import { createLiveSession } from '@/actions/live-sessions.actions';

const STATUS_TONE = { SCHEDULED: 'brand', LIVE: 'success', ENDED: 'neutral' } as const;

export default async function LiveSessionsPage() {
  const sessions = await apiFetch<LiveSessionListItemDto[]>('/live-sessions');

  return (
    <div>
      <PageHeader title="Live Sessions" description="Schedule and run real-time Live MCQ competitions." />

      <Card className="mb-8">
        <h2 className="mb-4 text-sm font-semibold text-ink">Schedule a session</h2>
        <form action={createLiveSession} className="flex flex-wrap items-end gap-3">
          <Field label="Title">
            <Input name="title" required className="w-56" />
          </Field>
          <Field label="Exam ID" hint="Paste the exam this session runs.">
            <Input name="examId" required className="w-56" placeholder="exam cuid" />
          </Field>
          <Field label="Question duration (sec)">
            <Input name="questionDurationSeconds" type="number" min={5} defaultValue={20} className="w-32" />
          </Field>
          <Button type="submit">Schedule</Button>
        </form>
      </Card>

      {sessions.length === 0 ? (
        <PandaEmptyState title="No live sessions yet" description="Schedule one using the form above." />
      ) : (
        <Table>
          <thead>
            <tr>
              <Th>Title</Th>
              <Th>Status</Th>
              <Th>Subject</Th>
              <Th>Participants</Th>
              <Th>Scheduled</Th>
              <Th></Th>
            </tr>
          </thead>
          <tbody>
            {sessions.map((session) => (
              <Tr key={session.id}>
                <Td>
                  <Link href={`/live-sessions/${session.id}`} className="font-medium text-brand hover:underline">
                    {session.title}
                  </Link>
                </Td>
                <Td>
                  <Badge tone={STATUS_TONE[session.status]}>{session.status}</Badge>
                </Td>
                <Td>{session.subjectName ?? <span className="text-ink-muted">—</span>}</Td>
                <Td>{session.participantCount}</Td>
                <Td>{new Date(session.scheduledAt).toLocaleString()}</Td>
                <Td>
                  <Link href={`/live-sessions/${session.id}`} className="text-sm text-brand hover:underline">
                    Manage
                  </Link>
                </Td>
              </Tr>
            ))}
          </tbody>
        </Table>
      )}
    </div>
  );
}
