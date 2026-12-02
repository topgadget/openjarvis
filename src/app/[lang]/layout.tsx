import { notFound } from 'next/navigation';
import { PageShell } from '@/components/PageShell';
import { LANGS, type Lang } from '@/lib/i18n';
import { langParams } from '@/lib/params';

export default async function LangLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!LANGS.includes(lang as Lang)) notFound();
  return <PageShell lang={lang as Lang}>{children}</PageShell>;
}

// 预渲染（迁移准备）：清单由 src/lib/params.ts 从内容算，不在页里写死路由
export const revalidate = false;
export function generateStaticParams() { return langParams(); }
