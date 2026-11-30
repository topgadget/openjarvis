export function Card({ children, href }: { children: React.ReactNode; href?: string }) {
  const cls = 'block border border-black/10 dark:border-white/10 rounded-[10px] px-4 py-3 bg-[var(--c-panel)]';
  if (href) {
    return (
      <a href={href} className={cls + ' hover:border-[var(--c-accent)]'}>
        {children}
      </a>
    );
  }
  return <div className={cls}>{children}</div>;
}

export function Pill({ children, tone = 'accent' }: { children: React.ReactNode; tone?: string }) {
  return (
    <span
      className="inline-block px-2 py-0.5 rounded-full text-xs font-mono"
      style={{ background: `color-mix(in srgb, var(--c-${tone}) 14%, transparent)`, color: `var(--c-${tone})` }}
    >
      {children}
    </span>
  );
}
