const TONES: Record<string, string> = {
  tip: 'accent',
  why: 'signal',
  pitfall: 'danger',
  warn: 'warn',
};

export function Callout({ type = 'tip', children }: { type?: string; children: React.ReactNode }) {
  const tone = TONES[type] ?? 'accent';
  return (
    <div
      className="rounded-[10px] px-4 py-3 my-3"
      style={{
        border: `1px solid color-mix(in srgb, var(--c-${tone}) 35%, transparent)`,
        background: `color-mix(in srgb, var(--c-${tone}) 8%, transparent)`,
      }}
    >
      {children}
    </div>
  );
}
