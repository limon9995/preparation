// Student detail page: account info + ban control, profile (with an admin-correction
// form for when a student picked the wrong class/group at onboarding), a performance
// stat summary, and their full exam-attempt history.
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { AdminStudentDetailDto, ClassTier, StudentGroup, Medium } from '@prepstation/shared-types';
import { apiFetch, ApiError } from '@/lib/api-client';
import { PageHeader, Card } from '@/components/ui/Card';
import { Table, Th, Td, Tr } from '@/components/ui/Table';
import { Field, Input, Select } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { PandaEmptyState } from '@/components/PandaEmptyState';
import { updateStudentProfile } from '@/actions/students.actions';
import { StudentBanControl } from './StudentBanControl';

const CLASS_TIERS: ClassTier[] = ['CLASS_6_TO_8', 'SSC', 'HSC'];
const GROUPS: StudentGroup[] = ['SCIENCE', 'ARTS', 'COMMERCE'];
const MEDIUMS: Medium[] = ['BANGLA', 'ENGLISH'];

async function getStudent(id: string): Promise<AdminStudentDetailDto> {
  try {
    return await apiFetch<AdminStudentDetailDto>(`/admin/students/${id}`);
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) notFound();
    throw err;
  }
}

export default async function StudentDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const student = await getStudent(id);
  const updateProfileAction = updateStudentProfile.bind(null, student.userId);

  return (
    <div>
      <PageHeader
        title={student.name}
        description={student.email}
        action={
          <Link href="/students" className="text-sm text-brand hover:underline">
            ← Back to students
          </Link>
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <h2 className="mb-4 text-sm font-semibold text-ink">Account</h2>
          <dl className="mb-4 space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-ink-muted">Status</dt>
              <dd>
                {student.accountStatus === 'ACTIVE' ? (
                  <Badge tone="success">Active</Badge>
                ) : (
                  <Badge tone="danger">Banned</Badge>
                )}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-ink-muted">Joined</dt>
              <dd className="text-ink">{new Date(student.createdAt).toLocaleDateString()}</dd>
            </div>
          </dl>
          <StudentBanControl userId={student.userId} accountStatus={student.accountStatus} />
        </Card>

        <Card>
          <h2 className="mb-4 text-sm font-semibold text-ink">Profile</h2>
          {student.profile ? (
            <form action={updateProfileAction} className="space-y-4">
              <Field label="Class tier" htmlFor="classTier">
                <Select id="classTier" name="classTier" defaultValue={student.profile.classTier} required>
                  {CLASS_TIERS.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Group">
                <Select name="group" defaultValue={student.profile.group ?? ''}>
                  <option value="">—</option>
                  {GROUPS.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Class year" htmlFor="classYear">
                <Input id="classYear" name="classYear" type="number" defaultValue={student.profile.classYear} required />
              </Field>
              <Field label="Medium">
                <Select name="medium" defaultValue={student.profile.medium}>
                  {MEDIUMS.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </Select>
              </Field>
              <Button type="submit">Save profile</Button>
            </form>
          ) : (
            <p className="text-sm text-ink-secondary">This student hasn't completed onboarding yet — no profile to edit.</p>
          )}
        </Card>
      </div>

      <Card className="mt-6">
        <h2 className="mb-4 text-sm font-semibold text-ink">Performance</h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div>
            <p className="text-2xl font-semibold text-ink">{student.performance.totalAttempts}</p>
            <p className="text-xs text-ink-muted">Total attempts</p>
          </div>
          <div>
            <p className="text-2xl font-semibold text-ink">{student.performance.averageScorePercent}%</p>
            <p className="text-xs text-ink-muted">Average score</p>
          </div>
          <div>
            <p className="text-2xl font-semibold text-ink">{student.performance.streakDays}</p>
            <p className="text-xs text-ink-muted">Streak (days)</p>
          </div>
          <div>
            <p className="text-2xl font-semibold text-ink">
              {student.performance.rank ? `#${student.performance.rank}` : '—'}
              {student.performance.cohortSize ? (
                <span className="text-sm text-ink-muted"> / {student.performance.cohortSize}</span>
              ) : null}
            </p>
            <p className="text-xs text-ink-muted">Cohort rank</p>
          </div>
        </div>
      </Card>

      <div className="mt-6">
        <h2 className="mb-3 text-sm font-semibold text-ink">Exam attempts</h2>
        {student.attempts.length === 0 ? (
          <PandaEmptyState title="No exam attempts yet" />
        ) : (
          <Table>
            <thead>
              <tr>
                <Th>Exam</Th>
                <Th>Status</Th>
                <Th>Score</Th>
                <Th>Submitted</Th>
              </tr>
            </thead>
            <tbody>
              {student.attempts.map((attempt) => (
                <Tr key={attempt.attemptId}>
                  <Td>{attempt.examTitle}</Td>
                  <Td>
                    <Badge tone={attempt.status === 'SUBMITTED' ? 'success' : 'neutral'}>{attempt.status}</Badge>
                  </Td>
                  <Td>
                    {attempt.score !== null && attempt.totalMarks !== null
                      ? `${attempt.score} / ${attempt.totalMarks}`
                      : <span className="text-ink-muted">—</span>}
                  </Td>
                  <Td>{attempt.submittedAt ? new Date(attempt.submittedAt).toLocaleString() : '—'}</Td>
                </Tr>
              ))}
            </tbody>
          </Table>
        )}
      </div>
    </div>
  );
}
