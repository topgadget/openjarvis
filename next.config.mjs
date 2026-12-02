/** @type {import('next').NextConfig} */
const nextConfig = {
  pageExtensions: ['tsx', 'ts', 'mdx'],
  // standalone 只在自托管时用（STANDALONE=1 npm run build → npm run pack）。
  // Vercel 用自己的打包方式，不需要 standalone；开发机默认不设，所以这里的默认值是 undefined。
  // 口径：这条开关是"跑在哪"的选择，不是内容口径，任何情况下都不影响四道闸门的读数。
  output: process.env.STANDALONE === '1' ? 'standalone' : undefined,
};

export default nextConfig;
