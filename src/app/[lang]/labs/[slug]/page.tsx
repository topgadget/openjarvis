import { notFound } from 'next/navigation';
import { PidSandbox } from '@/components/PidSandbox';
import { LABS } from '@/lib/content';
import { t, pick, type Lang } from '@/lib/i18n';
import { labParams } from '@/lib/params';

export default async function LabPage({ params }: { params: Promise<{ lang: string; slug: string }> }) {
  const { lang, slug } = await params;
  const L = lang as Lang;
  const lab = LABS.find((l) => l.slug === slug);
  if (!lab) notFound();

  return (
    <>
      <h1 className="text-2xl font-semibold mb-2">{pick(L, lab.title)}</h1>
      {slug === 'pid-sandbox' ? (
        <>
          <PidSandbox />
          <div className="prose mt-4">
            <p>被控对象是一个带阻尼的一阶系统，控制器输出是 <code>u = Kp·e + Ki·∫e dt + Kd·de/dt</code>。</p>
            <p>看三件事：目标线与实际曲线的差距（稳态误差）、曲线围绕目标的摆动幅度（振荡）、以及加噪声后 Kd 的反应（对噪声敏感）。</p>
            <p>把 Ki 拉高、看积分饱和；把 Kd 拉到 0、看超调；两者同时加大、看振荡与噪声放大。</p>
          </div>
        </>
      ) : (
        <p className="text-sm text-[var(--c-muted)]">该实验室排在 M3。</p>
      )}
    </>
  );
}

// 预渲染（迁移准备）：清单由 src/lib/params.ts 从内容算，不在页里写死路由
export const revalidate = false;
export function generateStaticParams() { return labParams(); }
