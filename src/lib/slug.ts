/** 7 段结构的固定标题（TOC 与 MDX 标题共用同一 slug，保证锚点可跳转） */
export const LESSON_SECTIONS = [
  '1. 一句话概念',
  '2. 为什么要学',
  '3. 核心概念',
  '4. 图示与交互',
  '5. 动手实验',
  '6. 自测',
  '7. 常见坑与排错',
  '8. 来源与许可',
];

export function textOf(node: any): string {
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(textOf).join('');
  // MDX 组件的 children 可能是元素（如 pre 里的 code）
  if (node && typeof node === 'object' && node.props?.children !== undefined) return textOf(node.props.children);
  return '';
}

export function slugify(text: string): string {
  return text
    .trim()
    .toLowerCase()
    .replace(/[.。，,:：;；()（）]/g, '')
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9\u4e00-\u9fff-]/g, '');
}

/**
 * TOC 的条目来自正文自己的 ## 标题，不来自固定清单：
 * 中文母版与英文对照页的标题不同（8 段的顺序相同、措辞不同），
 * 固定清单只能保证一种语言的锚点，标题取自正文才能保证两边都能跳。
 */
export function bodyHeadings(body: string): { text: string; href: string }[] {
  return body
    .split(/\r?\n/)
    .filter((l) => l.startsWith('## '))
    .map((l) => {
      const text = l.slice(3).trim();
      return { text, href: slugify(text) };
    });
}
