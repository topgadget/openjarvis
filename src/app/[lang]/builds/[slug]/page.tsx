import Link from 'next/link';
import { notFound } from 'next/navigation';
import { readBuild, readLesson } from '@/lib/content';
import { Pill } from '@/components/Card';
import { t, pick, type Lang } from '@/lib/i18n';
import { buildParams } from '@/lib/params';

export default async function BuildPage({ params }: { params: Promise<{ lang: string; slug: string }> }) {
  const { lang, slug } = await params;
  const L = lang as Lang;
  const build = readBuild(slug);
  if (!build) notFound();

  return (
    <>
      <p className="text-sm text-[var(--c-muted)]">
        <Link href={`/${L}/builds`}>{t(L, 'builds')}</Link> / {pick(L, build.title)}
      </p>
      <h1 className="text-2xl font-semibold mt-2 mb-1">{pick(L, build.title)}</h1>
      <p className="mb-2">
        <Pill>{build.level_range}</Pill>
        <span className="ml-2 text-sm text-[var(--c-muted)]">目标产物：{build.target}</span>
      </p>
      {build.why && <p className="text-sm mb-4">{build.why}</p>}

      <ol className="mt-4">
        {build.stages.map((s, i) => (
          <li key={s.slug} className="border rounded-[10px] px-4 py-3 mb-3">
            <div className="flex items-center gap-2">
              <span className="font-mono text-[var(--c-muted)]">
                {String(i + 1).padStart(2, '0')}
              </span>
              <strong>
                <Link href={`/${L}/builds/${build.slug}/${s.slug}`}>{pick(L, s.title)}</Link>
              </strong>
            </div>
            <p className="text-sm mt-1">
              <span className="font-medium">{t(L, 'deliverable')}</span>：{s.deliverable}
            </p>
            <p className="text-sm mt-1">
              <span className="font-medium">{t(L, 'learn')}</span>
            </p>
            <ul className="text-sm">
              {s.learn.map((id) => {
                const lesson = readLesson(id);
                return (
                  <li key={id}>
                    {lesson ? (
                      <Link href={`/${L}/lesson/${id}`}>{pick(L, lesson.title)}</Link>
                    ) : (
                      <Link className="text-[var(--c-muted)]" href={`/${L}/builds/${build.slug}/${s.slug}#${id}`}>
                        {id}（{t(L, 'planned')}）
                      </Link>
                    )}
                  </li>
                );
              })}
            </ul>
            <p className="text-sm mt-1 text-[var(--c-muted)]">
              <span className="font-medium">{t(L, 'materials')}</span>：{s.materials.join(' · ')}
            </p>
          </li>
        ))}
      </ol>

      <div className="prose">{build.body}</div>
    </>
  );
}

// 预渲染（迁移准备）：清单由 src/lib/params.ts 从内容算，不在页里写死路由
export const revalidate = false;
export function generateStaticParams() { return buildParams(); }
