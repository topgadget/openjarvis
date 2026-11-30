import { notFound } from 'next/navigation';
import { PageShell } from '@/components/PageShell';
import { LANGS, type Lang } from '@/lib/i18n';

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
