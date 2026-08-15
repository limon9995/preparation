// Top bar shown on every dashboard page: current admin's name/email and a logout button.
// A client component since logout needs to call the BFF route handler and navigate away.
'use client';

import { useRouter } from 'next/navigation';

export function Topbar({ name, email }: { name: string; email: string }) {
  const router = useRouter();

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
    router.refresh();
  }

  return (
    <header className="flex h-16 items-center justify-between border-b border-border bg-surface px-6">
      <div />
      <div className="flex items-center gap-4">
        <div className="text-right">
          <p className="text-sm font-medium text-ink">{name}</p>
          <p className="text-xs text-ink-muted">{email}</p>
        </div>
        <button
          onClick={handleLogout}
          className="rounded-lg border border-border px-3 py-1.5 text-sm text-ink-secondary transition hover:bg-surface-muted"
        >
          Log out
        </button>
      </div>
    </header>
  );
}
