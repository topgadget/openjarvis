import { codeToHtml } from 'shiki';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';

/** MDX 解析选项（章节页与阶段页共用） */
export const MDX_OPTIONS = {
  remarkPlugins: [remarkMath],
  rehypePlugins: [[rehypeKatex, { throwOnError: false, output: 'html' }]],
};

/**
 * 代码块预处理：围栏代码 → Shiki（双主题），按代码文本建表。
 *
 * 高亮结果不能直接写进 MDX 正文：MDX 把 raw HTML 当 JSX 解析，
 * `style="..."` 会被当成 JSX 属性（React 报 "style prop expects a mapping"），
 * `{` 也会被当表达式（"Could not parse expression with acorn"）。
 * 所以围栏保留在 MDX 里，由 src/lib/mdx.tsx 的 pre 组件查表注入。
 *
 * 公式不在这里处理：MDX 里 `$…$` 由 remark-math + rehype-katex 渲染
 * （rehype 插件在解析之后运行，style 属性不会被当 JSX；但必须用 output: 'html'，
 * 因为 MathML 的 <annotation> 里带原始 TeX 的 { }）。
 */
export type PreparedContent = { source: string; codeHtml: Map<string, string> };

const FENCE = /```([A-Za-z0-9+-]+)?\n([\s\S]*?)```/g;

export async function prepareContent(source: string): Promise<PreparedContent> {
  const codeHtml = new Map<string, string>();

  for (const m of source.matchAll(FENCE)) {
    const key = codeKey(m[2]);
    if (codeHtml.has(key)) continue;
    const html = await codeToHtml(m[2], {
      lang: m[1] || 'text',
      theme: { light: 'light-plus', dark: 'dark-plus' },
      defaultColor: false,
    });
    // Shiki 的内联主题样式在 MDX 里会被当 JSX 属性，这里只留 class，颜色由 CSS 变量决定
    codeHtml.set(key, html.replace(/^<pre class="[^"]*"[^>]*>/, '<pre class="shiki">'));
  }

  return { source, codeHtml };
}

/** Shiki 查表的键：与 MDX 里围栏文本一致（统一换行、去掉尾部空行） */
export function codeKey(code: string): string {
  return code.replace(/\r\n/g, '\n').replace(/\n+$/, '');
}
