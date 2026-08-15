// Admin view of every student's attempt on one exam. Read-only — this page exists so an
// admin can see who has taken an exam and how they scored, without touching the student
// self-service attempt flow (that lives entirely in the mobile app).
import Link from 'next/link';
import type { AdminAttemptListItemDto, ExamListItemDto } from '@prepstation/shared-types';
import { apiFetch } from '@/lib/api-client';
import { PageHeader } from '@/components/ui/Card';
import { Table, Th, Td, Tr } from '@/components/ui/Table';
import { Badge } from '@/components/ui/Badge';
import { PandaEmptyState } from '@/components/PandaEmptyState';

function formatDate(iso: string | null): string {
  if (!iso) return '—';
  return new Date(iso).toLocaleString();
}

export default async function ExamAttemptsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [exam, attempts] = await Promise.all([
    apiFetch<ExamListItemDto>(`/exams/${id}`),
    apiFetch<AdminAttemptListItemDto[]>(`/exams/${id}/attempts`),
  ]);

  return (
    <div>
      <PageHeader
        title={`Attempts — ${exam.title}`}
        description={`${attempts.length} attempt${attempts.length === 1 ? '' : 's'} across all students.`}
        action={
          <Link href={`/exams/${id}`} className="text-sm text-brand hover:underline">
            ← Back to exam
          </Link>
        }
      />

      {attempts.length === 0 ? (
        <PandaEmptyState title="No attempts yet" description="Nobody has taken this exam yet." />
      ) : (
        <Table>
          <thead>
            <tr>
              <Th>Student</Th>
              <Th>Status</Th>
              <Th>Score</Th>
              <Th>Started</Th>
              <Th>Submitted</Th>
            </tr>
          </thead>
          <tbody>
            {attempts.map((attempt) => (
              <Tr key={attempt.attemptId}>
                <Td>
                  <p className="font-medium text-ink">{attempt.userName}</p>
                  <p className="text-xs text-ink-muted">{attempt.userEmail}</p>
                </Td>
                <Td>
                  <Badge tone={attempt.status === 'SUBMITTED' ? 'success' : 'neutral'}>{attempt.status}</Badge>
                </Td>
                <Td>
                  {attempt.score !== null && attempt.totalMarks !== null
                    ? `${attempt.score} / ${attempt.totalMarks}`
                    : <span className="text-ink-muted">—</span>}
                </Td>
                <Td>{formatDate(attempt.startedAt)}</Td>
                <Td>{formatDate(attempt.submittedAt)}</Td>
              </Tr>
            ))}
          </tbody>
        </Table>
      )}
    </div>
  );
}
