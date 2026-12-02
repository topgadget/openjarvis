import Link from 'next/link';
import { notFound } from 'next/navigation';
import { compileMDX } from 'next-mdx-remote/rsc';
import { readBuild, readLesson, readStage } from '@/lib/content';
import { makeOutlineComponents } from '@/lib/mdx';
import { MDX_OPTIONS, prepareContent } from '@/lib/render';
import { Pill } from '@/components/Card';
import { TOC } from '@/components/TOC';
import { Callout } from '@/components/Callout';
import { t, pick, type Lang } from '@/lib/i18n';
import { stageParams } from '@/lib/params';

export default async function StagePage({ params }: { params: Promise<{ lang: string; slug: string; stage: string }> }) {
  const { lang, slug, stage } = await params;
  const L = lang as Lang;
  const build = readBuild(slug);
  const s = readStage(slug, stage);
  if (!build || !s) notFound();

  const options = { parseFrontmatter: false, mdxOptions: MDX_OPTIONS };
  const { content: intro } = await compileMDX({
    source: s.body.split(/^### /m)[0],
    options,
    components: makeOutlineComponents(),
  });

  const index = build.stages.findIndex((x) => x.slug === s.slug);
  const produced = s.lessons.filter((id) => readLesson(id)).length;

  const blocks = [];
  for (const id of s.lessons) {
    const block = s.blocks[id];
    if (!block) continue;
    const { source, codeHtml } = await prepareContent(block.replace(/^- 状态：.*$/m, ''));
    const { content } = await compileMDX({
      source,
      options,
      components: makeOutlineComponents(codeHtml),
    });
    blocks.push({ id, content, lesson: readLesson(id) });
  }

  return (
    <>
      <p className="text-sm text-[var(--c-muted)]">
        <Link href={`/${L}/builds`}>{t(L, 'builds')}</Link> /{' '}
        <Link href={`/${L}/builds/${build.slug}`}>{pick(L, build.title)}</Link> /{' '}
        {String(index + 1).padStart(2, '0')} {pick(L, s.title)}
      </p>

      <h1 className="text-2xl font-semibold mt-2 mb-1">{pick(L, s.title)}</h1>
      <p className="mb-2">
        <Pill>{s.discipline}</Pill>
        <Pill>{t(L, 'hours')} {s.hours}</Pill>
        <Pill>{s.figures} SVG</Pill>
        <span className="ml-2 text-sm text-[var(--c-muted)]">
          {produced}/{s.lessons.length} {t(L, 'produced')}
        </span>
      </p>
      <p className="mb-4">
        <span className="font-medium">{t(L, 'deliverable')}</span>：{s.deliverable}
      </p>

      <TOC items={s.lessons.map((id) => ({ href: `#${id}`, label: id }))} />

      <article className="prose">
        {intro}
        {blocks.map(({ id, content, lesson }) => (
          <section key={id}>
            <h3 id={id}>{id}</h3>
            <p className="text-sm">
              <Pill>{lesson ? t(L, 'produced') : t(L, 'planned')}</Pill>
              {lesson ? (
                <Link className="ml-2" href={`/${L}/lesson/${id}`}>{pick(L, lesson.title)}</Link>
              ) : (
                <span className="ml-2 text-[var(--c-muted)]">{t(L, 'outline')}</span>
              )}
            </p>
            {content}
          </section>
        ))}
      </article>

      <p className="text-sm mt-4 text-[var(--c-muted)]">
        <span className="font-medium">{t(L, 'materials')}</span>：{build.stages[index].materials.join(' · ')}
      </p>

      {L === 'en' && (
        <Callout type="warn">
          <p className="text-sm">{t(L, 'pending_en')}</p>
        </Callout>
      )}
    </>
  );
}

// 预渲染（迁移准备）：清单由 src/lib/params.ts 从内容算，不在页里写死路由
export const revalidate = false;
export function generateStaticParams() { return stageParams(); }
