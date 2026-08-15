// Left navigation for the dashboard shell. Groups mirror the route map in the approved
// admin-panel plan: Content / Exams / Live / Engagement / Students, each linking to
// routes that land in later build phases (5b–5f) — present now so the shell reads as
// the panel's real structure from day one, even before every page exists.
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const NAV_GROUPS: { label: string; items: { href: string; label: string }[] }[] = [
  { label: '', items: [{ href: '/', label: 'Dashboard' }] },
  {
    label: 'Content',
    items: [
      { href: '/subjects', label: 'Subjects' },
      { href: '/categories', label: 'Categories' },
      { href: '/questions', label: 'Questions' },
      { href: '/cq-questions', label: 'CQ Questions' },
      { href: '/routines', label: 'Routines' },
      { href: '/notices', label: 'Notices' },
    ],
  },
  { label: 'Exams', items: [{ href: '/exams', label: 'Exams' }, { href: '/institutions', label: 'Institutions' }] },
  { label: 'Live', items: [{ href: '/live-sessions', label: 'Live Sessions' }] },
  { label: 'Courses', items: [{ href: '/courses', label: 'Courses' }] },
  {
    label: 'Engagement',
    items: [
      { href: '/banners', label: 'Banners' },
      { href: '/free-resources', label: 'Free Resources' },
    ],
  },
  {
    label: 'About & Team',
    items: [
      { href: '/team', label: 'Team' },
      { href: '/mentor-brands', label: 'Mentor Brands' },
      { href: '/settings', label: 'Settings' },
    ],
  },
  { label: 'Students', items: [{ href: '/students', label: 'Students' }] },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex h-screen w-60 flex-col border-r border-border bg-surface">
      <div className="flex items-center gap-2 px-5 py-5">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand text-lg" aria-hidden>
          🐼
        </span>
        <span className="text-sm font-semibold text-ink">PrepStation</span>
      </div>

      <nav className="flex-1 space-y-5 overflow-y-auto px-3 pb-4">
        {NAV_GROUPS.map((group) => (
          <div key={group.label || 'root'}>
            {group.label && (
              <p className="mb-1 px-2 text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
                {group.label}
              </p>
            )}
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const active = pathname === item.href;
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className={`block rounded-lg px-3 py-2 text-sm transition ${
                        active ? 'bg-brand-light font-medium text-brand' : 'text-ink-secondary hover:bg-surface-muted'
                      }`}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
    </aside>
  );
}
