/**
 * 缓存策略单源（迁移准备）：Vercel 的 CDN 与自托管的 nginx 读的是同一个头。
 * 口径·预渲染的页在构建时读一次内容，请求时不再读文件，所以缓存失效只能靠重新构建，
 * 不能靠在线重验证（重验证要求请求时读文件，那是另一条口径，两条不能混用）。
 * 与 s-maxage 相等的数在 nginx 里是 `proxy_cache_valid`：两处必须相等，不能各写一份。
 * 健康检查不能走缓存，所以它单独用 no-store。
 */
export const S_MAXAGE = 3600;
export const CACHE_CONTROL = process.env.CACHE_CONTROL ?? `public, max-age=0, s-maxage=${S_MAXAGE}, stale-while-revalidate=86400`;
export const NO_STORE = 'no-store';

export function cacheHeaders(): Record<string, string> {
  return { 'cache-control': CACHE_CONTROL };
}
