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

    // YAML 口径：含冒号的列表项必须加引号。不加引号时 gray-matter 把这一条读成映射
    // （键是判据的句子本身），页面渲染报 "Objects are not valid as a React child"，
    // 判据文本从页面上消失，所以这条算错误不算警告。
    const mustBeString = (label, v) => { if (typeof v !== 'string') err(rel, `${label} 必须是字符串（含冒号的列表项要加引号）`); };
    for (const [i, m] of (data.hands_on?.materials ?? []).entries()) mustBeString(`hands_on.materials[${i}]`, m);
    for (const [i, s] of (data.hands_on?.steps ?? []).entries()) mustBeString(`hands_on.steps[${i}]`, s);
    for (const [i, p] of (data.pitfalls ?? []).entries()) mustBeString(`pitfalls[${i}]`, p);
    for (const [i, c] of (data.citations ?? []).entries()) {
      for (const k of ['title', 'url', 'license']) mustBeString(`citations[${i}].${k}`, c[k]);
    }
    for (const [i, m] of (data.media ?? []).entries()) {
      for (const k of ['name', 'type', 'src', 'caption', 'source', 'license']) {
        if (m[k] !== undefined) mustBeString(`media[${i}].${k}`, m[k]);
      }
    }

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

// 6) 英文对照页（T2.6）：中文母版是单源，成对文件必须与母版同字段、同数字
// 口径·未补齐的对照页 = warning（与"引用未产出的章节"同一口径）；已补齐但字段或数字
// 对不上 = error。数字是这套内容的主线索（图示、正文、题库必须复述同一组数），
// 翻译最容易走样的就是数字，所以数字按多重集逐条比对，而不是"意思差不多"。
function numberTokens(value, skip = ['updated']) {
  const out = [];
  const push = (s) => out.push(...(String(s).match(/\d+(?:\.\d+)?/g) ?? []));
  if (typeof value === 'string') push(value);
  else if (Array.isArray(value)) for (const v of value) numberTokens(v, skip);
  else if (value && typeof value === 'object') {
    for (const [k, v] of Object.entries(value)) {
      if (skip.includes(k)) continue;
      numberTokens(v, skip);
    }
  }
  return out.sort();
}

const enLessonDir = path.join(CONTENT, 'en', 'lessons');
const pairs = { produced: 0, missing: 0 };
for (const discipline of fs.existsSync(lessonDir) ? fs.readdirSync(lessonDir) : []) {
  const d = path.join(lessonDir, discipline);
  if (!fs.statSync(d).isDirectory()) continue;
  for (const f of fs.readdirSync(d)) {
    if (!f.endsWith('.mdx')) continue;
    const masterRaw = fs.readFileSync(path.join(d, f), 'utf8');
    const master = matter(masterRaw);
    const masterRel = `content/lessons/${discipline}/${f}`;
    const enFile = path.join(enLessonDir, discipline, f);
    if (!fs.existsSync(enFile)) { pairs.missing++; warn.push(`${masterRel}: 英文对照未补齐（T2.6）`); continue; }
    pairs.produced++;
    const en = matter(fs.readFileSync(enFile, 'utf8'));
    const rel = `content/en/lessons/${discipline}/${f}`;

    // 结构字段逐字一致：这些是路由与单源的依据（id、依赖、阶段、状态）
    for (const field of ['id', 'level', 'discipline', 'build', 'stage', 'prereqs', 'status', 'title']) {
      if (JSON.stringify(en.data[field]) !== JSON.stringify(master.data[field])) err(rel, `字段 ${field} 与母版不一致`);
    }

    // 可翻译字段（pitfalls / hands_on / media.caption）：措辞可以不同，但条数必须一一对应，
    // 每条的数字必须相同。判据里的数字是这套内容的骨架，翻译时不允许走样。
    const mp = master.data.pitfalls ?? [];
    const ep = en.data.pitfalls ?? [];
    if (ep.length !== mp.length) err(rel, `pitfalls 条数与母版不一致（${ep.length} 对 ${mp.length}）`);
    for (let i = 0; i < Math.min(ep.length, mp.length); i++) {
      if (JSON.stringify(numberTokens(ep[i])) !== JSON.stringify(numberTokens(mp[i]))) {
        err(rel, `pitfalls[${i}] 的数字与母版不一致（${numberTokens(mp[i]).join(' ')} 对 ${numberTokens(ep[i]).join(' ')}）`);
      }
    }
    const mh = master.data.hands_on ?? {};
    const eh = en.data.hands_on ?? {};
    if ((eh.materials ?? []).length !== (mh.materials ?? []).length) err(rel, 'hands_on.materials 条数与母版不一致');
    if ((eh.steps ?? []).length !== (mh.steps ?? []).length) err(rel, 'hands_on.steps 条数与母版不一致');
    if (JSON.stringify(numberTokens(eh.expected ?? '')) !== JSON.stringify(numberTokens(mh.expected ?? ''))) {
      err(rel, `hands_on.expected 的数字与母版不一致（${numberTokens(mh.expected ?? '').join(' ')} 对 ${numberTokens(eh.expected ?? '').join(' ')}）`);
    }

    // updated：对照页不能比母版更早（否则译文可能来自母版改动之前的版本）
    const norm = (v) => (v instanceof Date ? v.toISOString().slice(0, 10) : String(v));
    if (norm(en.data.updated) < norm(master.data.updated)) {
      err(rel, `updated（${norm(en.data.updated)}）不能早于母版（${norm(master.data.updated)}）`);
    }

    // media：图是同一张（src 必须相同），图注可以翻译
    const mm = master.data.media ?? [];
    const em = en.data.media ?? [];
    if (em.length !== mm.length) err(rel, `media 数量与母版不一致（${em.length} 对 ${mm.length}）`);
    for (let i = 0; i < Math.min(em.length, mm.length); i++) {
      if (em[i].name !== mm[i].name) err(rel, `media[${i}].name 与母版不一致（图示按 name 查找，翻译时不能改名）`);
      if (em[i].src !== mm[i].src) err(rel, `media[${i}].src 必须与母版相同（同一张图）`);
      if (em[i].license !== mm[i].license) err(rel, `media[${i}].license 与母版不一致`);
    }

    // citations：同一批来源，标题与许可逐字一致（登记表按 URL 去重，对照页不另开一行）
    const mc = (master.data.citations ?? []).map((c) => `${c.url}|${c.title}|${c.license}`).sort();
    const ec = (en.data.citations ?? []).map((c) => `${c.url}|${c.title}|${c.license}`).sort();
    if (JSON.stringify(mc) !== JSON.stringify(ec)) err(rel, 'citations 必须与母版逐条一致（同一 URL / 标题 / 许可）');

    // quiz 必须指向英文镜像题库
    const quizName = f.replace(/\.mdx$/, '.json');
    if (en.data.quiz !== `en/quizzes/${discipline}/${quizName}`) err(rel, `quiz 必须指向英文镜像题库 en/quizzes/${discipline}/${quizName}`);

    // 8 段结构：英文措辞不同，但编号与顺序必须一致
    const heads = (en.content.match(/^## .+$/gm) ?? []);
    if (heads.length !== 8) err(rel, `必须有 8 段标题（当前 ${heads.length}）`);
    heads.forEach((h, i) => { if (!h.startsWith(`## ${i + 1}.`)) err(rel, `第 ${i + 1} 段标题编号不对：${h}`); });

    // 图示引用（Figure name）必须与母版同一组
    const fig = (s) => [...s.matchAll(/<Figure name="([^"]+)"/g)].map((m) => m[1]).sort();
    if (JSON.stringify(fig(masterRaw)) !== JSON.stringify(fig(en.content))) err(rel, 'Figure 引用与母版不一致');

    // 数字逐条比对（母版正文 + 字段 ↔ 对照页正文 + 字段）
    const mNums = numberTokens(master.data).concat(numberTokens(master.content));
    const eNums = numberTokens(en.data).concat(numberTokens(en.content));
    const miss = mNums.filter((n) => !eNums.includes(n));
    const extra = eNums.filter((n) => !mNums.includes(n));
    if (miss.length || extra.length) err(rel, `数字与母版不一致（缺 ${miss.join(' ')} · 多 ${extra.join(' ')}）`);

    // 题库：同题数、同 id、同答案下标、同一组数字
    const enQuizFile = path.join(CONTENT, 'en', 'quizzes', discipline, quizName);
    if (!fs.existsSync(enQuizFile)) { err(rel, `英文题库不存在：content/en/quizzes/${discipline}/${quizName}`); continue; }
    const enQuiz = JSON.parse(fs.readFileSync(enQuizFile, 'utf8'));
    const zhQuiz = JSON.parse(fs.readFileSync(path.join(CONTENT, master.data.quiz), 'utf8'));
    if (enQuiz.lesson !== master.data.id) err(rel, '英文题库的 lesson 字段必须等于章节 id');
    if (enQuiz.questions.length !== zhQuiz.questions.length) err(rel, `题数与母版不一致（${enQuiz.questions.length} 对 ${zhQuiz.questions.length}）`);
    enQuiz.questions.forEach((q, i) => {
      const z = zhQuiz.questions[i];
      if (q.id !== z.id) err(rel, `题目 ${i + 1} 的 id 与母版不一致（${q.id} 对 ${z.id}）`);
      if (q.answer !== z.answer) err(rel, `题目 ${q.id} 的答案下标与母版不一致（${q.answer} 对 ${z.answer}）`);
      if (q.options.length !== z.options.length) err(rel, `题目 ${q.id} 的选项数与母版不一致`);
      const qn = numberTokens([q.question, q.options, q.explain]).sort();
      const zn = numberTokens([z.question, z.options, z.explain]).sort();
      if (JSON.stringify(qn) !== JSON.stringify(zn)) err(rel, `题目 ${q.id} 的数字与母版不一致（${zn.join(' ')} 对 ${qn.join(' ')}）`);
    });
  }
}

// 7) 引用与许可登记表（由 scripts/sync-citations.mjs 生成）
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

// 8) 引号口径（闸门口径补条·迁移准备批）：flow mapping（`title: { zh: …, en: … }`）的值含逗号时
// 必须加引号。判据是 gray-matter 读出来的是字符串还是对象，不是形容词：不加引号时逗号是 flow mapping
// 的分隔符，解析结果里多出键（键就是被拆走的那半句话），标题从字符串变成对象，页面渲染报
// "Objects are not valid as a React child"，标题从页面上消失。所以这条算错误不算警告。
// 与"含冒号的列表项必须加引号"是同一条口径的两种写法：逗号在 flow 上下文、冒号在块上下文。
// 双引号标量内不能含双引号（用「」）：那种写法直接解析失败，这里把失败也记成错误而不是抛异常，
// 否则同一个文件在两个仪器（校验与渲染）下给出两种读数。
const quoteReadings = { files: 0, splitKeys: 0, parseFail: 0 };
(function collectQuoteFiles(dir) {
  const files = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) files.push(...collectQuoteFiles(p));
    else if (e.name.endsWith('.md') || e.name.endsWith('.mdx')) files.push(p);
  }
  return files;
})(CONTENT).forEach((file) => {
  const rel = path.relative(process.cwd(), file);
  quoteReadings.files++;
  let parsed;
  try {
    parsed = matter(fs.readFileSync(file, 'utf8'));
  } catch (e) {
    quoteReadings.parseFail++;
    err(rel, `frontmatter 解析失败（双引号标量内不能含双引号，用「」）：${String(e.message).split('\n')[0]}`);
    return;
  }
  const scanKeys = (v) => {
    if (Array.isArray(v)) { for (const x of v) scanKeys(x); return; }
    if (v && typeof v === 'object') {
      for (const [k, x] of Object.entries(v)) {
        if (/[\s,]/.test(k)) {
          quoteReadings.splitKeys++;
          err(rel, `引号缺失：flow mapping 的值含逗号时被拆成键（${JSON.stringify(v)}）`);
        }
        scanKeys(x);
      }
    }
  };
  scanKeys(parsed.data);
});

console.log(`引号口径 ${quoteReadings.files} 文件 · 拆键 ${quoteReadings.splitKeys} · 解析失败 ${quoteReadings.parseFail}`);
console.log(`校验 ${lessonIds.size} 章（英文对照 ${pairs.produced}/${lessonIds.size}）· ${projectCount} 项目页 · 警告 ${warn.length} · 错误 ${errors.length}`);
for (const e of errors) console.log(`  ✗ ${e}`);
for (const w of warn) console.log(`  ! ${w}`);
process.exit(errors.length ? 1 : 0);
