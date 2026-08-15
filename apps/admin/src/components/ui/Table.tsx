// Minimal styled table shell. Pages compose their own <thead>/<tbody> content inside —
// this just standardizes the border/spacing/hover treatment so every list page looks
// like the same product.
import type { ReactNode } from 'react';

export function Table({ children }: { children: ReactNode }) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-border bg-surface">
      <table className="w-full text-left text-sm">{children}</table>
    </div>
  );
}

export function Th({ children }: { children?: ReactNode }) {
  return <th className="border-b border-border px-4 py-3 font-medium text-ink-secondary">{children}</th>;
}

export function Td({ children, className = '' }: { children?: ReactNode; className?: string }) {
  return <td className={`border-b border-border px-4 py-3 text-ink last:border-b-0 ${className}`}>{children}</td>;
}

export function Tr({ children }: { children: ReactNode }) {
  return <tr className="transition hover:bg-surface-muted [&:last-child_td]:border-b-0">{children}</tr>;
}
