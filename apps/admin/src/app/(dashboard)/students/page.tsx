// Students roster: read-only list of every registered student, linking through to each
// one's full profile/performance/ban controls. No create form — students self-register
// via the mobile app.
import Link from 'next/link';
import type { AdminStudentListItemDto } from '@prepstation/shared-types';
import { apiFetch } from '@/lib/api-client';
import { PageHeader } from '@/components/ui/Card';
import { Table, Th, Td, Tr } from '@/components/ui/Table';
import { Badge } from '@/components/ui/Badge';
import { PandaEmptyState } from '@/components/PandaEmptyState';

export default async function StudentsPage() {
  const students = await apiFetch<AdminStudentListItemDto[]>('/admin/students');

  return (
    <div>
      <PageHeader title="Students" description={`${students.length} registered student${students.length === 1 ? '' : 's'}.`} />

      {students.length === 0 ? (
        <PandaEmptyState title="No students yet" description="Students appear here once they register in the mobile app." />
      ) : (
        <Table>
          <thead>
            <tr>
              <Th>Name</Th>
              <Th>Email</Th>
              <Th>Class</Th>
              <Th>Attempts</Th>
              <Th>Status</Th>
              <Th>Joined</Th>
            </tr>
          </thead>
          <tbody>
            {students.map((student) => (
              <Tr key={student.userId}>
                <Td>
                  <Link href={`/students/${student.userId}`} className="font-medium text-brand hover:underline">
                    {student.name}
                  </Link>
                </Td>
                <Td>{student.email}</Td>
                <Td>
                  {student.classTier ? (
                    <>
                      {student.classTier}
                      {student.group ? ` · ${student.group}` : ''}
                    </>
                  ) : (
                    <span className="text-ink-muted">Incomplete</span>
                  )}
                </Td>
                <Td>{student.attemptCount}</Td>
                <Td>
                  {student.accountStatus === 'ACTIVE' ? (
                    <Badge tone="success">Active</Badge>
                  ) : (
                    <Badge tone="danger">Banned</Badge>
                  )}
                </Td>
                <Td>{new Date(student.createdAt).toLocaleDateString()}</Td>
              </Tr>
            ))}
          </tbody>
        </Table>
      )}
    </div>
  );
}
