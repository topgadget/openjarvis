import Link from 'next/link';
import { notFound } from 'next/navigation';
import { compileMDX } from 'next-mdx-remote/rsc';
import { readProject, bomTotal, readLesson } from '@/lib/content';
import { prepareContent, MDX_OPTIONS } from '@/lib/render';
import { makeOutlineComponents } from '@/lib/mdx';
import { Pill } from '@/components/Card';
import { TOC } from '@/components/TOC';
import { slugify } from '@/lib/slug';
import { t, pick, type Lang } from '@/lib/i18n';
import { projectParams } from '@/lib/params';

export default async function ProjectPage({ params }: { params: Promise<{ lang: string; slug: string }> }) {
  const { lang, slug } = await params;
  const L = lang as Lang;
  const project = readProject(slug);
  if (!project) notFound();

  const { source, codeHtml } = await prepareContent(project.body);
  const { content } = await compileMDX({
    source,
    options: { parseFrontmatter: false, mdxOptions: MDX_OPTIONS },
    components: makeOutlineComponents(codeHtml),
  });

  const total = bomTotal(project.bom);
  const bodySections = [...project.body.matchAll(/^## (.+)$/gm)].map((m) => m[1]);
  const items = [
    ...bodySections.map((s) => ({ href: `#${slugify(s)}`, label: s })),
    { href: '#bom', label: t(L, 'bom') },
    { href: '#assembly', label: t(L, 'assembly') },
    { href: '#acceptance', label: t(L, 'acceptance') },
    { href: '#failures', label: t(L, 'failures') },
  ];

  return (
    <>
      <p className="text-sm text-[var(--c-muted)]">
        <Link href={`/${L}/projects`}>{t(L, 'projects')}</Link> / {pick(L, project.title)}
      </p>
      <h1 className="text-2xl font-semibold mt-2 mb-1">{pick(L, project.title)}</h1>
      <p className="text-sm text-[var(--c-muted)] mb-3">
        <Link href={`/${L}/builds/${project.build}`}>{project.build}</Link>
        <span className="ml-2">
          <Pill>{project.tier}</Pill>
        </span>
        <span className="ml-2">· {t(L, 'status')}: {project.status}</span>
        <span className="ml-2">· {String(project.updated)}</span>
      </p>

      <TOC items={items} />

      <article className="prose">{content}</article>

      <h2 id="bom" className="text-xl font-semibold mt-6 mb-2">{t(L, 'bom')}</h2>
      <div className="prose">
        <table>
          <thead>
            <tr>
              <th>{t(L, 'item')}</th>
              <th>{t(L, 'spec')}</th>
              <th>{t(L, 'quantity')}</th>
              <th>{t(L, 'unit_price')}</th>
              <th>{t(L, 'substitute')}</th>
              <th>{t(L, 'source_batch')}</th>
            </tr>
          </thead>
          <tbody>
            {project.bom.map((row, i) => (
              <tr key={i}>
                <td>{row.item}</td>
                <td>{row.spec}</td>
                <td>{row.qty}</td>
                <td>{row.unit_price}</td>
                <td>{row.alt}</td>
                <td>{row.source}</td>
              </tr>
            ))}
            <tr>
              <td className="font-medium">{t(L, 'total')}</td>
              <td className="font-medium">{project.tier}</td>
              <td>—</td>
              <td className="font-medium">{total}</td>
              <td>{project.tiers.find((x) => x.key === project.tier)?.range}</td>
              <td>元（不含运费）·声明值 {project.bom_total} 与行计算一致</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="prose">
        <table>
          <thead>
            <tr>
              <th>{t(L, 'item')}</th>
              <th>{t(L, 'range')}</th>
              <th>{t(L, 'note')}</th>
            </tr>
          </thead>
          <tbody>
            {project.tiers.map((tier) => (
              <tr key={tier.key}>
                <td>{tier.key}</td>
                <td>{tier.range}</td>
                <td>{tier.includes} · {tier.difference}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2 id="assembly" className="text-xl font-semibold mt-6 mb-2">{t(L, 'assembly')}</h2>
      <div className="prose">
        <ol>
          {project.assembly.map((a, i) => (
            <li key={i}>
              {a.step}
              <br />
              <span className="text-sm text-[var(--c-muted)]">{t(L, 'criterion')}·{a.check}</span>
            </li>
          ))}
        </ol>
      </div>

      <h2 id="acceptance" className="text-xl font-semibold mt-6 mb-2">{t(L, 'acceptance')}</h2>
      <div className="prose">
        <table>
          <thead>
            <tr>
              <th>{t(L, 'item')}</th>
              <th>{t(L, 'criterion')}</th>
              <th>{t(L, 'method')}</th>
              <th>{t(L, 'repeats')}</th>
            </tr>
          </thead>
          <tbody>
            {project.acceptance.map((a, i) => (
              <tr key={i}>
                <td>{a.item}</td>
                <td>{a.number}</td>
                <td>{a.method}</td>
                <td>{a.repeats}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2 id="failures" className="text-xl font-semibold mt-6 mb-2">{t(L, 'failures')}</h2>
      <div className="prose">
        <table>
          <thead>
            <tr>
              <th>{t(L, 'layer')}</th>
              <th>{t(L, 'symptom')}</th>
              <th>{t(L, 'criterion')}</th>
              <th>{t(L, 'chapter')}</th>
            </tr>
          </thead>
          <tbody>
            {project.common_failures.map((f, i) => (
              <tr key={i}>
                <td>{f.layer}</td>
                <td>{f.symptom}</td>
                <td>{f.criterion}</td>
                <td>
                  <Link href={`/${L}/lesson/${f.chapter}`}>{f.chapter}</Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-6 border-t pt-3 text-sm">
        <p className="font-medium mb-1">{t(L, 'prereqs')}</p>
        <ul>
          {project.chapters.map((id) => {
            const lesson = readLesson(id);
            return (
              <li key={id}>
                {lesson ? <Link href={`/${L}/lesson/${id}`}>{pick(L, lesson.title)}</Link> : id}
              </li>
            );
          })}
        </ul>
      </div>

      {project.citations.length > 0 && (
        <div className="mt-4 border-t pt-3 text-sm">
          <p className="font-medium mb-1">{t(L, 'citations')}</p>
          <ul>
            {project.citations.map((c, i) => (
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
export function generateStaticParams() { return projectParams(); }
