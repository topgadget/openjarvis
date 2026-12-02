import Link from 'next/link';
import { LABS } from '@/lib/content';
import { Card, Pill } from '@/components/Card';
import { t, pick, type Lang } from '@/lib/i18n';
import { langParams } from '@/lib/params';

export default async function LabsPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  const L = lang as Lang;

  return (
    <>
      <h1 className="text-2xl font-semibold mb-3">{t(L, 'labs')}</h1>
      <p className="text-sm text-[var(--c-muted)] mb-4">
        M3 计划 12 个演示，每个有独立 URL、可嵌入章节页、移动端降级为静态图。当前已上线：1（PID 沙盘）。
      </p>
      <div className="grid gap-3">
        {LABS.map((lab) => (
          <Card key={lab.slug} href={`/${L}/labs/${lab.slug}`}>
            <div className="flex items-center gap-2">
              <strong>{pick(L, lab.title)}</strong>
              <Pill tone="signal">{lab.priority}</Pill>
            </div>
          </Card>
        ))}
        {[
          '正/逆运动学机械臂（DH 可视化）',
          '齿轮传动比与扭矩计算器',
          '电路交互仿真（分压/限流/PWM/H 桥）',
          '控制回路方块图（开环 vs 闭环）',
          '传感器噪声与滤波',
          '点云可视化与栅格地图',
          '路径规划动画（A*/RRT）',
          'URDF 查看器',
          '电池与续航估算器',
          '电机与减速器选型计算器',
          '坐标系与齐次变换可视化',
        ].map((name) => (
          <div key={name} className="px-4 py-3 border border-dashed rounded-[10px] text-sm text-[var(--c-muted)]">
            {name}（M3）
          </div>
        ))}
      </div>
    </>
  );
}

// 预渲染（迁移准备）：清单由 src/lib/params.ts 从内容算，不在页里写死路由
export const revalidate = false;
export function generateStaticParams() { return langParams(); }
