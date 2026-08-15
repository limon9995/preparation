// Shared button component. `variant` controls color (primary brand action vs a quiet
// secondary action vs a destructive delete), `pending` shows a busy state for use inside
// Server Actions/forms without needing a separate spinner component per page.
import type { ButtonHTMLAttributes } from 'react';

type Variant = 'primary' | 'secondary' | 'danger' | 'ghost';

const VARIANT_CLASSES: Record<Variant, string> = {
  primary: 'bg-brand text-white hover:bg-brand-dark',
  secondary: 'border border-border bg-surface text-ink hover:bg-surface-muted',
  danger: 'bg-danger text-white hover:opacity-90',
  ghost: 'text-ink-secondary hover:bg-surface-muted',
};

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  pending?: boolean;
}

export function Button({ variant = 'primary', pending, className = '', children, disabled, ...rest }: ButtonProps) {
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition disabled:opacity-60 ${VARIANT_CLASSES[variant]} ${className}`}
      disabled={disabled || pending}
      {...rest}
    >
      {pending ? 'Working…' : children}
    </button>
  );
}
