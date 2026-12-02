import path from 'node:path';
import { readAsset } from '@/lib/content';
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
 */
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
