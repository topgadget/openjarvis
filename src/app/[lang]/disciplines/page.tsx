import Link from 'next/link';
import { listLessons } from '@/lib/content';
import { t, pick, type Lang } from '@/lib/i18n';
import { langParams } from '@/lib/params';

const NAMES: Record<string, { zh: string; en: string }> = {
  foundation: { zh: '数学与工具基础', en: 'Math & Tooling' },
  electronics: { zh: '电工与电子', en: 'Electronics' },
  'mechanical-design': { zh: '机械设计', en: 'Mechanical Design' },
  manufacturing: { zh: '机械制造', en: 'Manufacturing' },
  'electrical-automation': { zh: '电气设计与自动化', en: 'Electrical & Automation' },
  sensing: { zh: '感知与传感器', en: 'Sensors' },
  'programming-control': { zh: '程序控制', en: 'Programming & Control' },
  ai: { zh: 'AI 与智能控制', en: 'AI' },
  integration: { zh: '系统集成与项目实战', en: 'Integration' },
};

export default async function DisciplinesPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  const L = lang as Lang;
  const lessons = listLessons();

  const byDiscipline = new Map<string, typeof lessons>();
  for (const l of lessons) {
    const arr = byDiscipline.get(l.discipline) ?? [];
    arr.push(l);
    byDiscipline.set(l.discipline, arr);
  }

  return (
    <>
      <h1 className="text-2xl font-semibold mb-3">{t(L, 'disciplines')}</h1>
      <p className="text-sm text-[var(--c-muted)] mb-4">
        次导航：按学科系统学习。同一章节既属于建造阶段，也属于学科板块（frontmatter 双字段）。
      </p>
      <div className="grid gap-2">
        {Object.keys(NAMES).map((key) => {
          const list = byDiscipline.get(key) ?? [];
          return (
            <div key={key} className="border rounded-[10px] px-4 py-3">
              <p className="font-medium">
                {NAMES[key].zh} <span className="text-[var(--c-muted)] font-normal">/ {NAMES[key].en}</span>
                <span className="text-sm"> · {list.length}</span>
              </p>
              <ul className="text-sm mt-1">
                {list.map((l) => (
                  <li key={l.id}>
                    <Link href={`/${L}/lesson/${l.id}`}>{pick(L, l.title)}</Link>
                    <span className="text-[var(--c-muted)]">（{l.level}）</span>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </>
  );
}

// 预渲染（迁移准备）：清单由 src/lib/params.ts 从内容算，不在页里写死路由
export const revalidate = false;
export function generateStaticParams() { return langParams(); }
