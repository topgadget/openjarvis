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
