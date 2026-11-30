import type { Lesson, QuizQuestion } from '@/lib/content';
import { Callout } from '@/components/Callout';
import { MediaBlock } from '@/components/MediaBlock';
import { Quiz } from '@/components/Quiz';
import { HandsOn } from '@/components/HandsOn';
import Link from 'next/link';
import { slugify, textOf } from '@/lib/slug';
import { codeKey } from '@/lib/render';
import { t, type Lang } from '@/lib/i18n';

/** 大纲页（阶段页）组件映射：标题带 id，锚点即章节 id */
export function makeOutlineComponents(codeHtml: Map<string, string> = new Map()) {
  return {
    h2: ({ children }: any) => <h2 id={slugify(textOf(children))}>{children}</h2>,
    h3: ({ children }: any) => <h3 id={slugify(textOf(children))}>{children}</h3>,
    pre: ({ children }: any) => {
      const html = codeHtml.get(codeKey(textOf(children)));
      if (!html) return <pre className="code-block">{children}</pre>;
      return <div className="code-block" dangerouslySetInnerHTML={{ __html: html }} />;
    },
    a: ({ href, children }: any) => <Link href={href}>{children}</Link>,
  };
}

/**
 * MDX 组件映射（章节页用）。MDX 里可用的自定义标签：
 * <Callout type="tip|why|pitfall|warn"> … </Callout>
 * <Figure name="media-name" />      —— 对应 frontmatter.media
 * <HandsOn />                        —— 对应 frontmatter.hands_on
 * <Quiz />                           —— 对应 frontmatter.quiz
 * <Lab name="lab-slug" />            —— 交互实验室入口
 *
 * Shiki 高亮不能直接写进 MDX 正文（raw HTML 里的 { 会被当表达式解析），
 * 所以 prepareContent 先按代码文本建表，pre 组件查表注入。
 */
export function makeMdxComponents(
  lesson: Lesson,
  quiz: QuizQuestion[],
  lang: Lang,
  codeHtml: Map<string, string> = new Map()
) {
  const media = new Map((lesson.media ?? []).map((m) => [m.name, m]));

  return {
    h2: ({ children }: any) => <h2 id={slugify(textOf(children))}>{children}</h2>,
    pre: ({ children }: any) => {
      const html = codeHtml.get(codeKey(textOf(children)));
      if (!html) return <pre className="code-block">{children}</pre>;
      return <div className="code-block" dangerouslySetInnerHTML={{ __html: html }} />;
    },
    Callout: ({ type, children }: any) => <Callout type={type}>{children}</Callout>,
    Figure: ({ name }: any) => {
      const m = media.get(name);
      if (!m) return <div className="text-sm text-[var(--c-muted)]">媒体未找到：{name}</div>;
      return <MediaBlock media={m} lang={lang} />;
    },
    HandsOn: () => <HandsOn data={lesson.hands_on} lang={lang} />,
    Quiz: () => <Quiz questions={quiz} lang={lang} />,
    Lab: ({ name }: any) => (
      <a className="block my-3 px-4 py-3 border rounded-[10px]" href={`/${lang}/labs/${name}`}>
        <strong>{t(lang, 'labs')}</strong> · {name}
      </a>
    ),
    a: ({ href, children }: any) => <Link href={href}>{children}</Link>,
  };
}
