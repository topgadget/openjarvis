import path from 'node:path';
import { readAsset } from '@/lib/content';
import { assetParams } from '@/lib/params';
import { cacheHeaders, NO_STORE } from '@/lib/cache';
const TYPES: Record<string, string> = {
  svg: 'image/svg+xml',
  png: 'image/png',
  jpg: 'image/jpeg',
  mp3: 'audio/mpeg',
  m4a: 'audio/mp4',
  glb: 'model/gltf-binary',
};

/**
 * 静态媒体由这个路由发（缓存头走 `src/lib/cache.ts` 的单源），文件走 content.ts 的同一份快照。
 * 自托管时 nginx/CDN 能缓存带缓存头的响应；这条路由本身不能被缓存层当成"每次都要算"的动态页。
 *
 * 预渲染清单从内容算（`src/lib/params.ts` 的 assetParams）：Vercel 的函数里只带 import 图里的文件，
 * 请求时读盘在线上没有文件可读（实测 404），所以 content/ 必须随产物走（next.config 的 tracing include）。
 * 读数按跑法分列：本地是构建期产物（`.next` 里 134 份 `.body`），Vercel 判为函数（实测 manifest：
 * assets 条目 `type=lambda`、`prerender` 为空），所以线上读的是函数里随产物走的文件；两条跑法读的是同一组文件。
 * 缓存头仍然是同一个单源：构建期写出的响应读的是 cacheHeaders()，跨环境的实际头是另一个读数（线上实测 s-maxage=3600），
 * 两个读数不能互相背书。
 */
export async function generateStaticParams() {
  return assetParams();
}
export async function GET(_req: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const { path: parts } = await params;
  const rel = `assets/${parts.join('/')}`;
  const file = readAsset(rel);
  if (!file) return new Response('not found', { status: 404, headers: { 'cache-control': NO_STORE } });
  const ext = path.extname(rel).slice(1);
  return new Response(new Uint8Array(file), {
    headers: { 'content-type': TYPES[ext] ?? 'application/octet-stream', ...cacheHeaders() },
  });
}
