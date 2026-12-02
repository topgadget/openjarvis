import { notFound } from 'next/navigation';
import Link from 'next/link';
import { compileMDX } from 'next-mdx-remote/rsc';
import { readLesson, readQuiz } from '@/lib/content';
import { prepareContent, MDX_OPTIONS } from '@/lib/render';
import { makeMdxComponents } from '@/lib/mdx';
import { bodyHeadings } from '@/lib/slug';
import { Callout } from '@/components/Callout';
import { Pill } from '@/components/Card';
import { TOC } from '@/components/TOC';
import { t, pick, type Lang } from '@/lib/i18n';
import { lessonParams } from '@/lib/params';

export default async function LessonPage({ params }: { params: Promise<{ lang: string; slug: string }> }) {
  const { lang, slug } = await params;
  const L = lang as Lang;
  const lesson = readLesson(slug, L);
  if (!lesson) notFound();

  const quiz = readQuiz(lesson.quiz);
  const { source, codeHtml } = await prepareContent(lesson.body);
  const components = makeMdxComponents(lesson, quiz, L, codeHtml);
  const { content } = await compileMDX({
    source,
    options: { parseFrontmatter: false, mdxOptions: MDX_OPTIONS },
    components,
  });

  const headings = bodyHeadings(lesson.body);

  return (
    <>
      <p className="text-sm text-[var(--c-muted)]">
        <Link href={`/${L}/builds/${lesson.build ?? ''}`}>{lesson.build ?? t(L, 'disciplines')}</Link>
        {lesson.stage ? ` / ${lesson.stage}` : ''}
      </p>
      <h1 className="text-2xl font-semibold mt-2 mb-1">{pick(L, lesson.title)}</h1>
      <p className="text-sm text-[var(--c-muted)] mb-3">
        <Pill>{lesson.level}</Pill>
        <span className="ml-2">{lesson.discipline}</span>
        <span className="ml-2">· {t(L, 'status')}: {lesson.status}</span>
      </p>

      {lesson.prereqs.length > 0 && (
        <p className="text-sm mb-3">
          <span className="font-medium">{t(L, 'prereqs')}</span>
          {lesson.prereqs.map((p) => (
            <span key={p}>
              {' '}
              <Link href={`/${L}/lesson/${p}`}>{p}</Link>
            </span>
          ))}
        </p>
      )}

      <TOC items={headings.map((h) => ({ href: `#${h.href}`, label: h.text }))} />

      {L === 'en' && (
        lesson.paired ? (
          <p className="text-sm text-[var(--c-muted)] mb-3">{t(L, 'pair_note')}</p>
        ) : (
          <Callout type="warn">
            <p className="text-sm">{t(L, 'pending_en')}</p>
          </Callout>
        )
      )}

      <article className="prose">{content}</article>

      {lesson.citations.length > 0 && (
        <div className="mt-6 border-t pt-3 text-sm">
          <p className="font-medium mb-1">{t(L, 'citations')}</p>
          <ul>
            {lesson.citations.map((c, i) => (
              <li key={i}>
                <a href={c.url} rel="noopener noreferrer" target="_blank">
                  {c.title}
                </a>{' '}
                <span className="text-[var(--c-muted)]">({c.license})</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  );
}

// 预渲染（迁移准备）：清单由 src/lib/params.ts 从内容算，不在页里写死路由
export const revalidate = false;
export function generateStaticParams() { return lessonParams(); }
