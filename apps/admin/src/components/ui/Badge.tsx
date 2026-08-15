// Small status pill — used for things like ExamType, AttemptStatus, LiveSessionStatus,
// AccountStatus. `tone` picks the semantic color; callers just pass the label text.
type Tone = 'neutral' | 'success' | 'danger' | 'premium' | 'brand';

const TONE_CLASSES: Record<Tone, string> = {
  neutral: 'bg-surface-muted text-ink-secondary',
  success: 'bg-success-light text-success',
  danger: 'bg-danger-light text-danger',
  premium: 'bg-premium-light text-premium',
  brand: 'bg-brand-light text-brand',
};

export function Badge({ children, tone = 'neutral' }: { children: React.ReactNode; tone?: Tone }) {
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${TONE_CLASSES[tone]}`}>
      {children}
    </span>
  );
}
