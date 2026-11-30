import Link from 'next/link';
import { t } from '@/lib/i18n';
import type { Lang } from '@/lib/i18n';

const NAV = [
  ['builds', 'builds'],
  ['disciplines', 'disciplines'],
  ['graph', 'graph'],
  ['labs', 'labs'],
  ['glossary', 'glossary'],
  ['projects', 'projects'],
  ['search', 'search'],
] as const;

export function PageShell({ lang, children }: { lang: Lang; children: React.ReactNode }) {
  return (
    <div className="min-h-screen">
      <header className="border-b border-black/10 dark:border-white/10">
        <div className="mx-auto max-w-5xl px-5 py-4 flex flex-wrap items-center gap-4">
          <Link href={`/${lang}`} className="font-semibold">
            {t(lang, 'site')}
          </Link>
          <nav className="flex flex-wrap gap-3 text-sm text-[var(--c-muted)]">
            {NAV.map(([href, key]) => (
              <Link key={href} href={`/${lang}/${href}`}>
                {t(lang, key)}
              </Link>
            ))}
          </nav>
          <span className="ml-auto flex gap-2 text-sm">
            <Link href={`/${lang}`} className={lang === 'zh' ? 'font-semibold' : ''}>中文</Link>
            <span className="text-[var(--c-muted)]">/</span>
            <Link href={`/en`} className={lang === 'en' ? 'font-semibold' : ''}>EN</Link>
          </span>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-5 py-6">{children}</main>
      <footer className="mx-auto max-w-5xl px-5 py-6 text-sm text-[var(--c-muted)]">
        内容全部免费 · 图示与代码为自制（CC BY 4.0）· 外部资源仅链接与摘要
      </footer>
    </div>
  );
}
