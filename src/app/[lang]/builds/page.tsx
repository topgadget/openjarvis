import Link from 'next/link';
import { listBuilds } from '@/lib/content';
import { Card } from '@/components/Card';
import { t, pick, type Lang } from '@/lib/i18n';
import { langParams } from '@/lib/params';

export default async function BuildsPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  const L = lang as Lang;
  const builds = listBuilds();

  return (
    <>
      <h1 className="text-2xl font-semibold mb-3">{t(L, 'builds')}</h1>
      <p className="text-sm text-[var(--c-muted)] mb-4">
        主导航：先决定"要造什么"，再倒推每个阶段必须掌握的知识单元。
      </p>
      <div className="grid gap-3">
        {builds.map((b) => (
          <Card key={b.slug} href={`/${L}/builds/${b.slug}`}>
            <strong>{pick(L, b.title)}</strong>
            <p className="text-sm text-[var(--c-muted)] mt-1">{b.target}</p>
            <p className="text-sm mt-1">
              {t(L, 'stages')}: {b.stages.length}
            </p>
          </Card>
        ))}
      </div>
      <p className="mt-4 text-sm">
        <Link href={`/${L}/disciplines`}>{t(L, 'disciplines')}</Link>
      </p>
    </>
  );
}

// 预渲染（迁移准备）：清单由 src/lib/params.ts 从内容算，不在页里写死路由
export const revalidate = false;
export function generateStaticParams() { return langParams(); }
