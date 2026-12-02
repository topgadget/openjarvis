import Link from 'next/link';
import { listProjects, bomTotal } from '@/lib/content';
import { Card, Pill } from '@/components/Card';
import { t, pick, type Lang } from '@/lib/i18n';
import { langParams } from '@/lib/params';

export default async function ProjectsPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  const L = lang as Lang;
  const projects = listProjects();

  return (
    <>
      <h1 className="text-2xl font-semibold mb-1">{t(L, 'projects')}</h1>
      <p className="text-sm text-[var(--c-muted)] mb-4">
        项目页 = 一台具体机器的可复现文档·BOM、装配步骤、验收标准、常见失败四件事，每一条都要能被第二个人验证。
      </p>

      <div className="grid gap-3">
        {projects.map((p) => (
          <Card key={p.slug} href={`/${L}/projects/${p.slug}`}>
            <div className="flex items-center gap-2">
              <strong>{pick(L, p.title)}</strong>
              <Pill>{p.tier}</Pill>
              <span className="ml-auto text-sm text-[var(--c-muted)]">
                {t(L, 'total')} {bomTotal(p.bom)} 元
              </span>
            </div>
            <p className="text-sm text-[var(--c-muted)] mt-1">
              <Link href={`/${L}/builds/${p.build}`}>{p.build}</Link> · {t(L, 'bom')} {p.bom.length} · {t(L, 'acceptance')} {p.acceptance.length} · {t(L, 'failures')} {p.common_failures.length}
            </p>
          </Card>
        ))}
      </div>
    </>
  );
}

// 预渲染（迁移准备）：清单由 src/lib/params.ts 从内容算，不在页里写死路由
export const revalidate = false;
export function generateStaticParams() { return langParams(); }
