export function Progress({ value, label }: { value: number; label?: string }) {
  const pct = Math.max(0, Math.min(100, value));
  return (
    <div className="my-2">
      {label && <div className="text-sm text-[var(--c-muted)] mb-1">{label}</div>}
      <div className="h-2 rounded-full overflow-hidden" style={{ background: 'color-mix(in srgb, var(--c-ink) 12%, transparent)' }}>
        <div style={{ width: `${pct}%`, height: '100%', background: 'var(--c-accent)' }} />
      </div>
    </div>
  );
}
