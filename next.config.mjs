/** @type {import('next').NextConfig} */
const nextConfig = {
  pageExtensions: ['tsx', 'ts', 'mdx'],
  // standalone 只在自托管时用（STANDALONE=1 npm run build → npm run pack）。
  // Vercel 用自己的打包方式，不需要 standalone；开发机默认不设，所以这里的默认值是 undefined。
  // 口径：这条开关是"跑在哪"的选择，不是内容口径，任何情况下都不影响四道闸门的读数。
  output: process.env.STANDALONE === '1' ? 'standalone' : undefined,
  // 口径·内容必须随产物走（与 scripts/pack.mjs 是同一条口径的两种实现）：
  // content/ 是单源，请求时读盘的那条路（搜索页、/assets/*、/healthz）读的是 CONTENT_DIR 里的文件；
  // 追踪清单由 glob 算出，不能手写第二份文件清单。Vercel 的函数默认只带 import 图里的文件，
  // 所以这里把 content/ 与引用登记表显式列进 trace（实测：不加时线上请求读不到文件）。
  // 键是路由 glob（'*' 配 contains 匹配所有路由）；被判定为纯静态的路由不加 include，
  // 因为它的响应在构建期已经落成产物，请求时不再读盘。
  outputFileTracingIncludes: {
    '*': ['./content/**/*', './docs/citations.csv'],
  },
};

export default nextConfig;
