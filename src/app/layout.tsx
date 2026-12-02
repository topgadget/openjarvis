import './globals.css';
import { BASE_URL } from '@/lib/site';

// canonical 与 OG 的绝对链接读 src/lib/site.ts 的单源，域名不在这里写死
export const metadata = {
  metadataBase: new URL(BASE_URL),
  title: 'RoboCamp',
  description: '面向初学者的机器人设计与制造学习站 · 建造主线 + 学科板块',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh">
      <body>{children}</body>
    </html>
  );
}
