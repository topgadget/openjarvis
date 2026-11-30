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

// 3) 术语表（术语桥）
const glossaryFile = path.join(CONTENT, 'glossary', 'terms.json');
if (fs.existsSync(glossaryFile)) {
  const terms = JSON.parse(fs.readFileSync(glossaryFile, 'utf8'));
  for (const term of terms) {
    for (const field of ['id', 'zh', 'en', 'short', 'lessons']) {
      if (term[field] === undefined) err(glossaryFile, `术语 ${term.id} 缺字段 ${field}`);
    }
    for (const id of term.lessons ?? []) {
      if (!lessonIds.has(id)) err(glossaryFile, `术语 ${term.id} 链接到不存在的章节 ${id}`);
    }
  }
  if (terms.length < 60) warn.push(`术语表 ${terms.length} 条（M1 目标 60 条）`);
}

console.log(`校验 ${lessonIds.size} 章 · 警告 ${warn.length} · 错误 ${errors.length}`);
for (const e of errors) console.log(`  ✗ ${e}`);
for (const w of warn) console.log(`  ! ${w}`);
process.exit(errors.length ? 1 : 0);
