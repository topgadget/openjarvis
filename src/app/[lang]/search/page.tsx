import Link from 'next/link';
import { runSearch, searchCounts, searchPath } from '@/lib/search';
import { Pill } from '@/components/Card';
import { t, type Lang } from '@/lib/i18n';

export default async function SearchPage({
  params,
  searchParams,
}: {
  params: Promise<{ lang: string }>;
  searchParams: Promise<{ q?: string }>;
}) {
  const { lang } = await params;
  const { q = '' } = await searchParams;
  const L = lang as Lang;
  const query = String(q).trim();
  const hits = runSearch(query, L);
  const counts = searchCounts(L);

  return (
    <>
      <h1 className="text-2xl font-semibold mb-1">{t(L, 'search')}</h1>
      <p className="text-sm text-[var(--c-muted)] mb-3">{t(L, 'search_hint')}</p>

      <form method="get" className="flex gap-2 mb-4">
        <input
          name="q"
          defaultValue={query}
          placeholder={t(L, 'search_hint')}
          className="flex-1 px-3 py-2 border rounded-[8px] bg-[var(--c-panel)]"
        />
        <button type="submit" className="px-3 py-2 border rounded-[8px]">
          {t(L, 'search')}
        </button>
      </form>

      <p className="text-sm text-[var(--c-muted)] mb-3">
        {t(L, 'stats')}·{counts.lesson} {t(L, 'produced')} · {counts.project} {t(L, 'projects')} · {counts.term} · {counts.stage} {t(L, 'stages')}
      </p>

      {query && (
        <p className="text-sm mb-3">
          {t(L, 'results')}·<strong>{hits.length}</strong>
        </p>
      )}

      {query && hits.length === 0 && <p className="text-sm">{t(L, 'no_results')}</p>}

      <div className="grid gap-2">
        {hits.map((hit) => (
          <div key={`${hit.doc.type}:${hit.doc.id}`} className="border rounded-[10px] px-4 py-3">
            <p className="font-medium">
              <Link href={searchPath(L, hit.doc)}>{hit.doc.title}</Link>{' '}
              <Pill tone="signal">{hit.doc.type}</Pill>
              <span className="text-sm font-normal text-[var(--c-muted)]">· {hit.score}</span>
            </p>
            <p className="text-sm text-[var(--c-muted)] mt-1">{hit.snippet}</p>
          </div>
        ))}
      </div>
    </>
  );
}
