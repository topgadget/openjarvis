import Link from 'next/link';
import { graphNodes, graphDepth, listBuilds, listStages, readLesson } from '@/lib/content';
import { Pill } from '@/components/Card';
import { t, pick, type Lang } from '@/lib/i18n';
import { langParams } from '@/lib/params';

export default async function GraphPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  const L = lang as Lang;
  const nodes = graphNodes();
  const depths = graphDepth(nodes);
  const edges = nodes.reduce((n, x) => n + x.prereqs.length, 0);
  const produced = nodes.filter((n) => n.status === 'produced').length;
  const builds = listBuilds();

  const titleOf = (id: string) => {
    const lesson = readLesson(id);
    return lesson ? pick(L, lesson.title) : id;
  };

  const hrefOf = (id: string, node?: { build: string; stage: string }) => {
    const n = node ?? nodes.find((x) => x.id === id);
    if (!n) return null;
    return readLesson(id) ? `/${L}/lesson/${id}` : `/${L}/builds/${n.build}/${n.stage}#${id}`;
  };

  return (
    <>
      <h1 className="text-2xl font-semibold mb-1">{t(L, 'graph')}</h1>
      <p className="text-sm text-[var(--c-muted)] mb-3">
        知识图谱由 `content/graph/*.json` 生成（不手工维护页面）·{nodes.length} 节点 · {edges} {t(L, 'edges')} · {produced} {t(L, 'produced')} / {nodes.length - produced} {t(L, 'planned')}。
      </p>

      <div className="prose mb-4">
        <h2 id={t(L, 'learning_order')}>{t(L, 'learning_order')}</h2>
        <table>
          <thead>
            <tr>
              <th>{t(L, 'depth')}</th>
              <th>{t(L, 'chapter')}</th>
              <th>{t(L, 'stage')}</th>
            </tr>
          </thead>
          <tbody>
            {[...depths]
              .sort((a, b) => a.depth - b.depth || a.node.id.localeCompare(b.node.id))
              .map(({ node, depth }) => (
                <tr key={node.id}>
                  <td>{depth}</td>
                  <td>
                    <Link href={hrefOf(node.id) ?? `/${L}/graph`}>{node.id}</Link>
                  </td>
                  <td>{node.stage}</td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      {builds.map((build) => {
        const stages = listStages(build.slug);
        const buildNodes = nodes.filter((n) => n.build === build.slug);
        if (!buildNodes.length) return null;

        return (
          <div key={build.slug} className="mb-6">
            <h2 className="text-xl font-semibold mb-2">
              <Link href={`/${L}/builds/${build.slug}`}>{pick(L, build.title)}</Link>
            </h2>

            {stages.map((stage) => {
              const stageNodes = buildNodes.filter((n) => n.stage === stage.slug);
              if (!stageNodes.length) return null;

              return (
                <div key={stage.slug} className="border rounded-[10px] px-4 py-3 mb-3">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <strong>
                      <Link href={`/${L}/builds/${build.slug}/${stage.slug}`}>{pick(L, stage.title)}</Link>
                    </strong>
                    <Pill tone="signal">{t(L, 'hours')} {stage.hours}</Pill>
                    <span className="text-sm text-[var(--c-muted)]">
                      {stageNodes.filter((n) => n.status === 'produced').length} / {stageNodes.length} {t(L, 'produced')}
                    </span>
                  </div>
                  <p className="text-sm text-[var(--c-muted)]">{stage.deliverable}</p>

                  <ul className="text-sm mt-2">
                    {stageNodes.sort((a, b) => a.id.localeCompare(b.id)).map((node) => (
                      <li key={node.id}>
                        <span className="font-mono text-[var(--c-muted)]">{depths.find((d) => d.node.id === node.id)?.depth}.</span>{' '}
                        <Link href={hrefOf(node.id, node) ?? `/${L}/graph`}>
                          {readLesson(node.id) ? titleOf(node.id) : `${node.id}（${t(L, 'planned')}）`}
                        </Link>{' '}
                        <Pill tone={node.status === 'produced' ? 'accent' : 'warn'}>{node.level}</Pill>
                        <span className="text-[var(--c-muted)]"> · {node.discipline}</span>
                        {node.prereqs.length > 0 && (
                          <span className="text-[var(--c-muted)]">
                            {' '}· {t(L, 'prereqs')}
                            {node.prereqs.map((p) => (
                              <span key={p}>
                                {' '}
                                <Link href={hrefOf(p) ?? `/${L}/graph`}>{p}</Link>
                              </span>
                            ))}
                          </span>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        );
      })}
    </>
  );
}

// 预渲染（迁移准备）：清单由 src/lib/params.ts 从内容算，不在页里写死路由
export const revalidate = false;
export function generateStaticParams() { return langParams(); }
