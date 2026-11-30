#!/usr/bin/env node
// 冒烟测试：确认关键页面可渲染（M0 验收用）。
const BASE = process.env.BASE ?? 'http://localhost:3000';
const PAGES = [
  ['/', [302, 307]],
  ['/zh', [200]],
  ['/zh/builds', [200]],
  ['/zh/builds/b3-vehicle', [200]],
  ['/zh/lesson/b3-01-limiting-current', [200]],
  ['/zh/glossary', [200]],
  ['/zh/labs', [200]],
  ['/zh/labs/pid-sandbox', [200]],
  ['/zh/disciplines', [200]],
  ['/assets/svg/electronics/current-loop.svg', [200]],
];

async function wait() {
  for (let i = 0; i < 30; i++) {
    try {
      const r = await fetch(BASE + '/zh');
      if (r.ok) return true;
    } catch {}
    await new Promise((r) => setTimeout(r, 2000));
  }
  return false;
}

if (!(await wait())) {
  console.log('dev server 未响应');
  process.exit(1);
}

let fail = 0;
for (const [path, ok] of PAGES) {
  const r = await fetch(BASE + path, { redirect: 'manual' });
  const good = ok.includes(r.status);
  if (!good) fail++;
  console.log(`${good ? '✓' : '✗'} ${path} → ${r.status}`);
}

const lesson = await (await fetch(BASE + '/zh/lesson/b3-01-limiting-current')).text();
const checks = [
  ['7 段结构标题', '一句话概念'],
  ['SVG 内联渲染', 'aria-label="电源、电阻与 LED 的串联回路"'],
  ['自测组件（服务端渲染）', '150 Ω'],
  ['动手实验', '面包板'],
  ['许可登记', 'CC BY 4.0'],
];
for (const [name, needle] of checks) {
  const hit = lesson.includes(needle);
  if (!hit) fail++;
  console.log(`${hit ? '✓' : '✗'} ${name}`);
}

// TOC 锚点必须与 MDX 标题 id 一致
const anchors = [...lesson.matchAll(/href="#([^"]+)"/g)].map((m) => m[1]);
const headingIds = [...lesson.matchAll(/<h2 id="([^"]+)"/g)].map((m) => m[1]);
const missing = anchors.filter((a) => !headingIds.includes(a));
if (anchors.length && !missing.length) {
  console.log(`✓ TOC 锚点 (${anchors.length}) 全部对应 h2 id`);
} else {
  fail++;
  console.log(`✗ TOC 锚点不匹配：${missing.join(', ') || '无锚点'}`);
}

process.exit(fail ? 1 : 0);
