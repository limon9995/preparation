// Dashboard home: a quick at-a-glance count of core content so an admin lands somewhere
// useful instead of a blank page. Pulls from the existing read endpoints — no new backend
// work needed for this page; later phases (5b–5f) add the pages these counts link to.
import Link from 'next/link';
import type { SubjectDto, ExamListItemDto, LiveSessionListItemDto } from '@prepstation/shared-types';
import { apiFetch } from '@/lib/api-client';

async function getCounts() {
  const [subjects, exams, liveSessions] = await Promise.all([
    apiFetch<SubjectDto[]>('/subjects?classTier=SSC').catch(() => []),
    apiFetch<ExamListItemDto[]>('/exams?classTier=SSC').catch(() => []),
    apiFetch<LiveSessionListItemDto[]>('/live-sessions').catch(() => []),
  ]);
  return { subjects: subjects.length, exams: exams.length, liveSessions: liveSessions.length };
}

const CARDS = [
  { key: 'subjects', label: 'Subjects (SSC)', href: '/subjects' },
  { key: 'exams', label: 'Exams (SSC)', href: '/exams' },
  { key: 'liveSessions', label: 'Live sessions', href: '/live-sessions' },
] as const;

export default async function DashboardPage() {
  const counts = await getCounts();

  return (
    <div>
      <h1 className="text-lg font-semibold text-ink">Dashboard</h1>
      <p className="mt-1 text-sm text-ink-secondary">A quick look at what's in PrepStation right now.</p>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        {CARDS.map((card) => (
          <Link
            key={card.key}
            href={card.href}
            className="rounded-2xl border border-border bg-surface p-5 transition hover:border-brand"
          >
            <p className="text-3xl font-semibold text-ink">{counts[card.key]}</p>
            <p className="mt-1 text-sm text-ink-secondary">{card.label}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
