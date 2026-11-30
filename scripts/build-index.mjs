#!/usr/bin/env node
// T0.8 构建期索引：章节索引、依赖图（由数据生成，不手工维护页面）、内部链接解析。
import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';

const CONTENT = path.join(process.cwd(), 'content');
const lessonsDir = path.join(CONTENT, 'lessons');
const buildsDir = path.join(CONTENT, 'builds');

const lessons = [];
for (const discipline of fs.existsSync(lessonsDir) ? fs.readdirSync(lessonsDir) : []) {
  const d = path.join(lessonsDir, discipline);
  if (!fs.statSync(d).isDirectory()) continue;
  for (const f of fs.readdirSync(d)) {
    if (!f.endsWith('.mdx')) continue;
    const { data } = matter(fs.readFileSync(path.join(d, f), 'utf8'));
    lessons.push(data);
  }
}

const ids = new Set(lessons.map((l) => l.id));
const brokenLinks = [];
for (const l of lessons) {
  const body = fs.readFileSync(path.join(lessonsDir, l.discipline, `${l.id}.mdx`), 'utf8');
  for (const m of body.matchAll(/\/lesson\/([a-z0-9-]+)/g)) {
    if (!ids.has(m[1])) brokenLinks.push(`${l.id} → ${m[1]}`);
  }
  for (const p of l.prereqs ?? []) {
    if (!ids.has(p)) brokenLinks.push(`${l.id} prereq → ${p}`);
  }
}

const graph = lessons.map((l) => ({ id: l.id, discipline: l.discipline, level: l.level, build: l.build, stage: l.stage, prereqs: l.prereqs ?? [] }));

const index = {
  generated: new Date().toISOString(),
  counts: {
    lessons: lessons.length,
    builds: fs.existsSync(buildsDir) ? fs.readdirSync(buildsDir).filter((f) => f.endsWith('.md')).length : 0,
    media: lessons.reduce((n, l) => n + (l.media?.length ?? 0), 0),
    bilingual: lessons.filter((l) => l.title?.en).length,
  },
  graph,
  brokenLinks,
};

fs.writeFileSync(path.join(CONTENT, 'index.json'), JSON.stringify(index, null, 2));
console.log(`索引 ${index.counts.lessons} 章 · 死链 ${brokenLinks.length}`);
if (brokenLinks.length) {
  for (const b of brokenLinks) console.log(`  ✗ ${b}`);
  process.exit(1);
}
