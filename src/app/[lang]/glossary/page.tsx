import Link from 'next/link';
import { locateLesson, readGlossary } from '@/lib/content';
import { t, type Lang } from '@/lib/i18n';
import { langParams } from '@/lib/params';

export default async function GlossaryPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  const L = lang as Lang;
  const terms = readGlossary();

  return (
    <>
      <h1 className="text-2xl font-semibold mb-3">{t(L, 'glossary')}</h1>
      <p className="text-sm text-[var(--c-muted)] mb-4">术语桥：中英对照，同一术语在所有章节里保持一致。</p>
      <div className="grid gap-2">
        {terms.map((term) => (
          <div key={term.id} className="border rounded-[10px] px-4 py-3">
            <p className="font-medium">
              {term.zh} <span className="text-[var(--c-muted)] font-normal">/ {term.en}</span>
            </p>
            <p className="text-sm mt-1">{term.short}</p>
            {term.lessons.length > 0 && (
              <p className="text-sm text-[var(--c-muted)] mt-1">
                {term.lessons.map((id) => {
                  const node = locateLesson(id);
                  if (!node) {
                    return <span key={id}>{id} </span>;
                  }
                  const href = node.status === 'produced'
                    ? `/${L}/lesson/${id}`
                    : `/${L}/builds/${node.build}/${node.stage}#${id}`;
                  return (
                    <span key={id}>
                      <Link href={href}>{id}</Link>{' '}
                    </span>
                  );
                })}
              </p>
            )}
          </div>
        ))}
      </div>
    </>
  );
}

// 预渲染（迁移准备）：清单由 src/lib/params.ts 从内容算，不在页里写死路由
export const revalidate = false;
export function generateStaticParams() { return langParams(); }
