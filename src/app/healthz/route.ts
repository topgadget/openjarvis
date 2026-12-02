import fs from 'node:fs';
import { CONTENT_DIR } from '@/lib/paths';
import { NO_STORE } from '@/lib/cache';

/**
 * 健康检查：只回答"进程活着、内容目录读得到"，不写任何计数。
 * 口径·章数、引用数、路由数都由各自的仪器算，健康检查不重复实现同一件仪器，
 * 否则同一个数会有两个读数。自托管的监控必须 no-store（监控要读当下，不能读缓存）。
 */
export function GET() {
  const ok = fs.existsSync(CONTENT_DIR);
  return new Response(ok ? 'ok' : 'content dir missing', {
    status: ok ? 200 : 503,
    headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': NO_STORE },
  });
}
