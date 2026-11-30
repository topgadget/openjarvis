import { t, type Lang } from '@/lib/i18n';

export function TOC({ items }: { items: { href: string; label: string }[] }) {
  return (
    <ol className="text-sm mb-4">
      {items.map((it, i) => (
        <li key={it.href}>
          <span className="font-mono text-[var(--c-muted)]">{i + 1}.</span> <a href={it.href}>{it.label}</a>
        </li>
      ))}
    </ol>
  );
}
