#!/usr/bin/env node
// T0.2 内容校验：schema、引用完整性、7 段结构、许可登记。
import fs from 'node:fs';
import path from 'node:path';
import matterPkg from 'gray-matter';

const CONTENT = path.join(process.cwd(), 'content');
const LEVELS = ['L0', 'L1', 'L2', 'L3', 'L4'];
const DISCIPLINES = [
  'foundation', 'electronics', 'mechanical-design', 'manufacturing',
  'electrical-automation', 'sensing', 'programming-control', 'ai', 'integration',
];
const MEDIA_TYPES = ['svg', 'video', 'audio', 'lab', 'model'];
const STATUS = ['draft', 'review', 'published'];
const SECTIONS = [
  '## 1. 一句话概念', '## 2. 为什么要学', '## 3. 核心概念',
  '## 4. 图示与交互', '## 5. 动手实验', '## 6. 自测',
  '## 7. 常见坑与排错', '## 8. 来源与许可',
];

const errors = [];
const warn = [];
const err = (file, msg) => errors.push(`${file}: ${msg}`);

function matter(raw) {
  return matterPkg(raw);
}

function csvFields(line) {
  const out = [];
  let cur = '';
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (quoted) {
      if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++; }
      else if (ch === '"') quoted = false;
      else cur += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ',') { out.push(cur); cur = ''; }
    else cur += ch;
  }
  out.push(cur);
  return out;
}

const citationKeys = [];

// 1) lessons
const lessonIds = new Set();
const lessonDir = path.join(CONTENT, 'lessons');
for (const discipline of fs.existsSync(lessonDir) ? fs.readdirSync(lessonDir) : []) {
  const d = path.join(lessonDir, discipline);
  if (!fs.statSync(d).isDirectory()) continue;
  for (const f of fs.readdirSync(d)) {
    if (!f.endsWith('.mdx')) continue;
    const file = path.join(d, f);
    const rel = path.relative(process.cwd(), file);
    const { data, content } = matter(fs.readFileSync(file, 'utf8'));

    for (const field of ['id', 'title', 'level', 'discipline', 'prereqs', 'media', 'quiz', 'hands_on', 'pitfalls', 'citations', 'status', 'updated']) {
      if (data[field] === undefined) err(rel, `缺少字段 ${field}`);
    }
    const id = f.replace(/\.mdx$/, '');
    lessonIds.add(id);
    if (data.id !== id) err(rel, `id (${data.id}) 与文件名 (${id}) 不一致`);
    if (!LEVELS.includes(data.level)) err(rel, `level 必须是 ${LEVELS.join('/')}`);
    if (!DISCIPLINES.includes(data.discipline)) err(rel, `discipline 非法：${data.discipline}`);
    if (!STATUS.includes(data.status)) err(rel, `status 非法：${data.status}`);
    const u = data.updated;
    const isDate = u instanceof Date || /^\d{4}-\d{2}-\d{2}$/.test(String(u));
    if (!isDate) err(rel, 'updated 必须是 YYYY-MM-DD');

    for (const section of SECTIONS) {
      if (!content.includes(section)) err(rel, `缺少 7 段结构：${section}`);
    }

    for (const m of data.media ?? []) {
      if (!MEDIA_TYPES.includes(m.type)) err(rel, `media.type 非法：${m.type}`);
      if (m.type === 'video' && !/^https?:\/\//.test(m.src)) err(rel, `video 必须是 URL：${m.src}`);
      if (m.type === 'video' && !m.license) err(rel, `外部视频必须登记许可`);
      if (['svg', 'audio', 'model'].includes(m.type)) {
        const p = path.join(CONTENT, m.src);
        if (!fs.existsSync(p)) err(rel, `媒体文件不存在：${m.src}`);
      }
    }

    if (data.quiz) {
      const q = path.join(CONTENT, data.quiz);
      if (!fs.existsSync(q)) err(rel, `题库不存在：${data.quiz}`);
      else {
        const parsed = JSON.parse(fs.readFileSync(q, 'utf8'));
        if (!Array.isArray(parsed.questions) || parsed.questions.length < 5) err(rel, '题库至少 5 题');
        for (const question of parsed.questions ?? []) {
          for (const field of ['id', 'question', 'options', 'answer', 'explain']) {
            if (question[field] === undefined) err(rel, `题目缺字段 ${field}`);
          }
          if (!Array.isArray(question.options) || question.options.length < 2) err(rel, `题目 ${question.id} 选项不足`);
          if (question.answer < 0 || question.answer >= (question.options?.length ?? 0)) err(rel, `题目 ${question.id} 答案索引越界`);
        }
      }
    }

    if (!data.hands_on || !data.hands_on.materials?.length || !data.hands_on.steps?.length || !data.hands_on.expected) {
      err(rel, 'hands_on 必须包含 materials / steps / expected');
    }
    if (!data.pitfalls?.length) err(rel, 'pitfalls 不能为空');
    if (!data.citations?.length) err(rel, 'citations 不能为空（含"自制 + 许可"）');

    for (const c of data.citations ?? []) {
      const url = /^https?:\/\//.test(c.url) ? c.url : `content/${String(c.url).replace(/^content\//, '')}`;
      citationKeys.push({ rel, url });
    }
    for (const m of data.media ?? []) {
      if (m.type === 'video' || m.type === 'lab') continue;
      citationKeys.push({ rel, url: `content/${m.src}` });
    }
  }
}

// 2) builds + 依赖解析
const buildDir = path.join(CONTENT, 'builds');
for (const f of fs.existsSync(buildDir) ? fs.readdirSync(buildDir) : []) {
  if (!f.endsWith('.md')) continue;
  const file = path.join(buildDir, f);
  const rel = path.relative(process.cwd(), file);
  const { data } = matter(fs.readFileSync(file, 'utf8'));
  for (const field of ['slug', 'title', 'target', 'level_range', 'stages']) {
    if (data[field] === undefined) err(rel, `缺少字段 ${field}`);
  }
  if (!Array.isArray(data.stages) || data.stages.length < 4) err(rel, 'stages 至少 4 个阶段');
  for (const s of data.stages ?? []) {
    if (!s.deliverable) err(rel, `阶段 ${s.slug} 缺少 deliverable`);
    if (!Array.isArray(s.learn) || !s.learn.length) err(rel, `阶段 ${s.slug} 缺少 learn`);
    for (const id of s.learn ?? []) {
      if (!lessonIds.has(id)) warn.push(`${rel}: 阶段 ${s.slug} 引用了尚未产出的章节 ${id}`);
    }
  }
}

// 3) 阶段文件（大纲层）：content/stages/<build>/<stage>.md
const stageDir = path.join(CONTENT, 'stages');
const plannedIds = new Set();
const buildSlugs = new Set();
for (const f of fs.existsSync(buildDir) ? fs.readdirSync(buildDir) : []) {
  if (f.endsWith('.md')) buildSlugs.add(f.replace(/\.md$/, ''));
}

if (fs.existsSync(stageDir)) {
  for (const build of fs.readdirSync(stageDir)) {
    const d = path.join(stageDir, build);
    if (!fs.statSync(d).isDirectory()) continue;
    if (!buildSlugs.has(build)) err(d, `阶段目录对应的建造线不存在：${build}`);
    for (const f of fs.readdirSync(d)) {
      if (!f.endsWith('.md')) continue;
      const file = path.join(d, f);
      const rel = path.relative(process.cwd(), file);
      const { data, content } = matter(fs.readFileSync(file, 'utf8'));

      for (const field of ['build', 'slug', 'title', 'deliverable', 'hours', 'lessons', 'figures']) {
        if (data[field] === undefined) err(rel, `缺少字段 ${field}`);
      }
      const slug = f.replace(/\.md$/, '');
      if (data.slug !== slug) err(rel, `slug (${data.slug}) 与文件名 (${slug}) 不一致`);
      if (!Array.isArray(data.lessons) || data.lessons.length < 2) err(rel, 'lessons 至少 2 章');
      if (!Number.isFinite(data.hours) || data.hours <= 0) err(rel, 'hours 必须是正数');
      if (!Number.isFinite(data.figures) || data.figures < 2) err(rel, 'figures 至少 2 张（插图计划）');

      // 与建造线定义对齐
      const buildData = fs.existsSync(path.join(buildDir, `${build}.md`))
        ? matter(fs.readFileSync(path.join(buildDir, `${build}.md`), 'utf8')).data
        : null;
      const stageInBuild = (buildData?.stages ?? []).find((s) => s.slug === slug);
      if (!stageInBuild) err(rel, `阶段 ${slug} 未出现在 content/builds/${build}.md`);
      else {
        if (String(stageInBuild.deliverable) !== String(data.deliverable)) {
          warn.push(`${rel}: deliverable 与建造线定义不一致`);
        }
        const a = [...(stageInBuild.learn ?? [])].sort().join(',');
        const b = [...(data.lessons ?? [])].sort().join(',');
        if (a !== b) err(rel, `阶段 ${slug} 的 learn 与阶段文件 lessons 不一致`);
      }

      const blocks = {};
      for (const part of content.split(/\r?\n### /).slice(1)) {
        const [heading] = part.split(/\r?\n/);
        blocks[heading.split('（')[0].trim()] = part;
      }

      for (const id of data.lessons ?? []) {
        if (!lessonIds.has(id)) plannedIds.add(id);
        // 大纲完整性：每个章节必须有 outline 块
        const block = blocks[id];
        if (!block) {
          err(rel, `缺少章节大纲块：### ${id}`);
          continue;
        }
        for (const marker of ['一句话概念', '自测焦点']) {
          if (!block.includes(marker)) err(rel, `章节 ${id} 大纲缺少 ${marker}`);
        }
        for (const marker of ['插图', '常见坑']) {
          if (!block.includes(marker)) warn.push(`${rel}: 章节 ${id} 大纲缺少 ${marker}`);
        }
      }
    }
  }
}

// 4) 项目页（T1.8）：BOM / 装配 / 验收 / 常见失败都是结构化数据，页面由数据渲染
const projectDir = path.join(CONTENT, 'projects');
let projectCount = 0;
for (const f of fs.existsSync(projectDir) ? fs.readdirSync(projectDir) : []) {
  if (!f.endsWith('.md')) continue;
  const file = path.join(projectDir, f);
  const rel = path.relative(process.cwd(), file);
  const { data, content } = matter(fs.readFileSync(file, 'utf8'));
  projectCount++;

  for (const field of ['slug', 'title', 'build', 'tier', 'budget', 'tiers', 'bom', 'bom_total', 'assembly', 'acceptance', 'common_failures', 'chapters', 'citations', 'status', 'updated']) {
    if (data[field] === undefined) err(rel, `缺少字段 ${field}`);
  }
  const slug = f.replace(/\.md$/, '');
  if (data.slug !== slug) err(rel, `slug (${data.slug}) 与文件名 (${slug}) 不一致`);
  if (!STATUS.includes(data.status)) err(rel, `status 非法：${data.status}`);

  // BOM·行计算优先于声明值（单源）
  const rows = data.bom ?? [];
  if (rows.length < 8) err(rel, 'BOM 至少 8 行');
  let total = 0;
  for (const row of rows) {
    for (const field of ['item', 'spec', 'qty', 'unit_price', 'alt', 'source']) {
      if (row[field] === undefined) err(rel, `BOM 行「${row.item ?? '?'}」缺字段 ${field}`);
    }
    if (!(row.qty > 0)) err(rel, `BOM 行「${row.item}」数量必须是正数`);
    if (!(row.unit_price > 0)) err(rel, `BOM 行「${row.item}」单价必须是正数`);
    total += row.qty * row.unit_price;
  }
  total = Math.round(total * 100) / 100;
  if (total !== data.bom_total) err(rel, `BOM 合计 ${total} 与声明值 ${data.bom_total} 不一致`);

  // 声明的档必须是 budget 里的一项，且合计落在该档区间内
  const range = String(data.budget?.[data.tier] ?? '');
  const bounds = range.match(/(\d+)\s*[-–]\s*(\d+)/);
  if (!data.budget?.[data.tier]) err(rel, `tier (${data.tier}) 不在 budget 里`);
  else if (!bounds) err(rel, `budget.${data.tier} 必须写成区间（例如 350-500 元）`);
  else if (total < Number(bounds[1]) || total > Number(bounds[2])) {
    err(rel, `BOM 合计 ${total} 元不在声明档 ${data.tier} 的区间 ${bounds[1]}–${bounds[2]} 内`);
  }
  for (const tier of data.tiers ?? []) {
    for (const field of ['key', 'range', 'includes', 'difference']) {
      if (tier[field] === undefined) err(rel, `档位 ${tier.key ?? '?'} 缺字段 ${field}`);
    }
    if (!data.budget?.[tier.key]) err(rel, `档位 ${tier.key} 与 budget 不一致`);
  }

  for (const step of data.assembly ?? []) {
    if (!step.step) err(rel, '装配步骤缺 step');
    if (!step.check) err(rel, `装配步骤「${step.step}」缺判据（check）`);
  }
  for (const a of data.acceptance ?? []) {
    for (const field of ['item', 'number', 'method', 'repeats']) {
      if (a[field] === undefined) err(rel, `验收项「${a.item ?? '?'}」缺字段 ${field}`);
    }
    if (!/\d/.test(String(a.number))) err(rel, `验收项「${a.item}」的数字必须是可测量的量`);
  }
  for (const fail of data.common_failures ?? []) {
    for (const field of ['layer', 'symptom', 'criterion', 'chapter']) {
      if (fail[field] === undefined) err(rel, `失败项「${fail.layer ?? '?'}」缺字段 ${field}`);
    }
    if (!lessonIds.has(fail.chapter) && !plannedIds.has(fail.chapter)) {
      err(rel, `失败项 ${fail.layer} 指向不存在的章节 ${fail.chapter}`);
    }
    if (!/\d/.test(String(fail.criterion))) err(rel, `失败项 ${fail.layer} 的判据必须是读数`);
  }
  for (const id of data.chapters ?? []) {
    if (!lessonIds.has(id)) err(rel, `项目页章节 ${id} 未产出`);
  }
  if (!data.citations?.length) err(rel, 'citations 不能为空');
  for (const c of data.citations ?? []) {
    const url = /^https?:\/\//.test(c.url) ? c.url : `content/${String(c.url).replace(/^content\//, '')}`;
    citationKeys.push({ rel, url });
  }
  // 项目页正文里的数字必须与阶段文件的固定数字一致（由冒烟测试逐条比对）
  if (!content.includes('判据')) err(rel, '项目页正文必须给出判据');
}

// 5) 术语表（术语桥）
const glossaryFile = path.join(CONTENT, 'glossary', 'terms.json');
if (fs.existsSync(glossaryFile)) {
  const terms = JSON.parse(fs.readFileSync(glossaryFile, 'utf8'));
  for (const term of terms) {
    for (const field of ['id', 'zh', 'en', 'short', 'lessons']) {
      if (term[field] === undefined) err(glossaryFile, `术语 ${term.id} 缺字段 ${field}`);
    }
    for (const id of term.lessons ?? []) {
      if (!lessonIds.has(id) && !plannedIds.has(id)) err(glossaryFile, `术语 ${term.id} 链接到不存在的章节 ${id}`);
    }
  }
  if (terms.length < 60) warn.push(`术语表 ${terms.length} 条（M1 目标 60 条）`);
}

// 6) 引用与许可登记表（由 scripts/sync-citations.mjs 生成）
const regFile = path.join(process.cwd(), 'docs', 'citations.csv');
if (!fs.existsSync(regFile)) {
  err('docs/citations.csv', '登记表不存在（运行 npm run citations）');
} else {
  const registered = new Set(
    fs.readFileSync(regFile, 'utf8').split(/\r?\n/).slice(1).filter(Boolean).map((line) => csvFields(line)[2])
  );
  for (const { rel, url } of citationKeys) {
    if (!registered.has(url)) warn.push(`${rel}: 未登记到 docs/citations.csv（${url}）`);
  }
}

console.log(`校验 ${lessonIds.size} 章 · ${projectCount} 项目页 · 警告 ${warn.length} · 错误 ${errors.length}`);
for (const e of errors) console.log(`  ✗ ${e}`);
for (const w of warn) console.log(`  ! ${w}`);
process.exit(errors.length ? 1 : 0);
