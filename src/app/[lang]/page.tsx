import Link from 'next/link';
import { listBuilds, contentStats, PLANNED_BUILDS } from '@/lib/content';
import { Card, Pill } from '@/components/Card';
import { t, pick, type Lang } from '@/lib/i18n';
import { langParams } from '@/lib/params';

export default async function HomePage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  const L = lang as Lang;
  const builds = listBuilds();
  const stats = contentStats();

  return (
    <>
      <h1 className="text-2xl font-semibold mb-1">{t(L, 'site')}</h1>
      <p className="text-[var(--c-muted)] mb-4">{t(L, 'tagline')}</p>

      <div className="flex flex-wrap gap-2 mb-6 text-sm">
        {Object.entries(stats).map(([k, v]) => (
          <span key={k} className="px-2 py-1 border rounded-[8px]">
            {t(L, k)}·<strong>{v}</strong>
          </span>
        ))}
      </div>

      <h2 className="text-xl font-semibold mb-3">{t(L, 'builds')}</h2>
      <div className="grid gap-3">
        {builds.map((b) => (
          <Card key={b.slug} href={`/${L}/builds/${b.slug}`}>
            <div className="flex items-center gap-2">
              <strong>{pick(L, b.title)}</strong>
              <Pill>{b.level_range}</Pill>
            </div>
            <p className="text-sm text-[var(--c-muted)] mt-1">{b.target}</p>
          </Card>
        ))}
        {PLANNED_BUILDS.filter((p) => !builds.some((b) => b.slug === p.slug)).map((p) => (
          <div key={p.slug} className="px-4 py-3 border border-dashed rounded-[10px] text-sm text-[var(--c-muted)]">
            {p.slug} · {p.title.zh}（M2 计划，尚未产出内容）
          </div>
        ))}
      </div>

      <div className="mt-6 flex flex-wrap gap-3 text-sm">
        <Link href={`/${L}/graph`}>{t(L, 'graph')}</Link>
        <Link href={`/${L}/projects`}>{t(L, 'projects')}</Link>
        <Link href={`/${L}/search`}>{t(L, 'search')}</Link>
        <Link href={`/${L}/labs`}>{t(L, 'labs')}</Link>
        <Link href={`/${L}/glossary`}>{t(L, 'glossary')}</Link>
        <Link href={`/${L}/disciplines`}>{t(L, 'disciplines')}</Link>
      </div>
    </>
  );
}

// 预渲染（迁移准备）：清单由 src/lib/params.ts 从内容算，不在页里写死路由
export const revalidate = false;
export function generateStaticParams() { return langParams(); }
