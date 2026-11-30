#!/usr/bin/env node
// 冒烟测试：确认关键页面可渲染（M0 验收用）。
const BASE = process.env.BASE ?? 'http://localhost:3000';
const PAGES = [
  ['/', [302, 307]],
  ['/zh', [200]],
  ['/zh/builds', [200]],
  ['/zh/builds/b3-vehicle', [200]],
  ['/zh/builds/b3-vehicle/s1-power-and-signals', [200]],
  ['/en/builds/b3-vehicle/s1-power-and-signals', [200]],
  ['/zh/builds/b3-vehicle/s2-sensing', [200]],
  ['/zh/lesson/b3-01-limiting-current', [200]],
  ['/zh/lesson/b3-02-voltage-and-ground', [200]],
  ['/zh/lesson/b3-03-pwm-and-adc', [200]],
  ['/zh/lesson/b3-04-ir-line-sensor', [200]],
  ['/zh/lesson/b3-05-reading-noisy-sensors', [200]],
  ['/zh/lesson/b3-06-power-and-wiring', [200]],
  ['/zh/glossary', [200]],
  ['/zh/labs', [200]],
  ['/zh/labs/pid-sandbox', [200]],
  ['/zh/disciplines', [200]],
  ['/assets/svg/electronics/current-loop.svg', [200]],
  ['/assets/svg/sensing/noise-sources.svg', [200]],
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

// 阶段大纲页：TOC 锚点与 h3 id 一致，且已产出章节可跳转到正文
const stagePage = await (await fetch(BASE + '/zh/builds/b3-vehicle/s1-power-and-signals')).text();
const stageAnchors = [...stagePage.matchAll(/href="#([^"]+)"/g)].map((m) => m[1]);
const stageIds = [...stagePage.matchAll(/<h3 id="([^"]+)"/g)].map((m) => m[1]);
const stageMissing = stageAnchors.filter((a) => !stageIds.includes(a));
if (stageAnchors.length && !stageMissing.length) {
  console.log(`✓ 阶段大纲锚点 (${stageAnchors.length}) 全部对应 h3 id`);
} else {
  fail++;
  console.log(`✗ 阶段大纲锚点不匹配：${stageMissing.join(', ') || '无锚点'}`);
}
const outlineLinksOk = stageIds.length >= 2 && stagePage.includes('/zh/lesson/b3-01-limiting-current');
if (outlineLinksOk) console.log(`✓ 大纲页含 ${stageIds.length} 章、已产出章节可跳转正文`);
else { fail++; console.log(`✗ 大纲页缺少章节链接（h3=${stageIds.length}）`); }

// en 路由：导航与"中文母版"提示
const enStage = await (await fetch(BASE + '/en/builds/b3-vehicle/s1-power-and-signals')).text();
const enOk = enStage.includes('Chinese master text') && enStage.includes('Build tracks');
if (enOk) console.log('✓ en 阶段页（英文导航 + 母版提示）');
else { fail++; console.log('✗ en 阶段页缺少英文导航或母版提示'); }

// 术语表：已产出章节指向正文，未产出的章节指向阶段大纲（不产生 404）
const glossary = await (await fetch(BASE + '/zh/glossary')).text();
const glossaryProduced = glossary.includes('/zh/lesson/b3-05-reading-noisy-sensors');
const glossaryPlanned = glossary.includes('/zh/builds/b3-vehicle/s4-closed-loop#b3-12-encoders-and-odometry');
if (glossaryProduced && glossaryPlanned) console.log('✓ 术语表链接（已产出指向正文、未产出指向阶段大纲）');
else { fail++; console.log(`✗ 术语表链接不正确（已产出 ${glossaryProduced} · 未产出 ${glossaryPlanned}）`); }

// Shiki（raw HTML 通过 MDX）与 KaTeX
const l3 = await (await fetch(BASE + '/zh/lesson/b3-03-pwm-and-adc')).text();
const shikiOk = /class="[^"]*shiki/.test(l3);
if (shikiOk) console.log('✓ Shiki 代码块（raw HTML 通过 MDX）');
else { fail++; console.log('✗ 代码块未高亮（Shiki 输出未通过 MDX）'); }
if (l3.includes('class="katex"')) console.log('✓ KaTeX 公式（remark-math + rehype-katex）');
else { fail++; console.log('✗ 公式未渲染（KaTeX 未生效）'); }
if (l3.includes('aria-label="PWM 经 RC 滤波后变成可测量的模拟量，残留纹波"')) console.log('✓ 新图示内联渲染（RC 滤波）');
else { fail++; console.log('✗ 新图示未渲染'); }
const l2 = await (await fetch(BASE + '/zh/lesson/b3-02-voltage-and-ground')).text();
if (l2.includes('地回路') && l2.includes('参考点不成立')) console.log('✓ b3-02 正文与图示渲染（含地回路图）');
else { fail++; console.log('✗ b3-02 正文或图示缺失'); }
if (l3.includes('0.806 mV')) console.log('✓ b3-03 自测题库渲染（量化台阶）');
else { fail++; console.log('✗ b3-03 自测题库未渲染'); }

// s2 三章：公式、代码高亮、图示、自测、数字一致性、外链视频
const l4 = await (await fetch(BASE + '/zh/lesson/b3-04-ir-line-sensor')).text();
const l5 = await (await fetch(BASE + '/zh/lesson/b3-05-reading-noisy-sensors')).text();
const l6 = await (await fetch(BASE + '/zh/lesson/b3-06-power-and-wiring')).text();
const s2Checks = [
  ['b3-04 公式（反射率随距离衰减）', l4.includes('class="katex"')],
  ['b3-04 图示（对管电路 + 迟滞窗口 + 安装高度）', l4.includes('aria-label="红外对管：发射管与接收管的电路与几何关系，反射率决定输出电压"')],
  ['b3-05 代码高亮（三种滤波）', /class="[^"]*shiki/.test(l5)],
  ['b3-05 正文与图示数字一致（有效位数与延迟）', l5.includes('450 级') && l5.includes('4.5 ms')],
  ['b3-06 自测题库渲染（接触电阻）', l6.includes('大头是接触电阻而不是线径')],
  ['b3-06 正文与图示数字一致（引线电感与压降）', l6.includes('6.3 Ω') && l6.includes('104 台阶')],
  ['外部视频只做跳转（引用而非转载）', l4.includes('5jh-5HGvC-I')],
];
for (const [name, ok] of s2Checks) {
  if (!ok) fail++;
  console.log(`${ok ? '✓' : '✗'} ${name}`);
}

process.exit(fail ? 1 : 0);
