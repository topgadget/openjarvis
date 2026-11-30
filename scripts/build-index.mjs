#!/usr/bin/env node
// T0.8 / T1.2 构建期索引：内容索引、依赖图（由数据生成，不手工维护页面）、内部链接解析。
import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';

const CONTENT = path.join(process.cwd(), 'content');
const lessonsDir = path.join(CONTENT, 'lessons');
const buildsDir = path.join(CONTENT, 'builds');
const stagesDir = path.join(CONTENT, 'stages');
const graphDir = path.join(CONTENT, 'graph');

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

// 依赖图：graph/*.json 是"计划 + 依赖"的唯一来源（大纲与正文共用同一份数据）
const graph = {};
for (const f of fs.existsSync(graphDir) ? fs.readdirSync(graphDir) : []) {
  if (!f.endsWith('.json')) continue;
  const data = JSON.parse(fs.readFileSync(path.join(graphDir, f), 'utf8'));
  const stageLessons = new Set();
  let stageCount = 0;
  let figureCount = 0;
  const sd = path.join(stagesDir, data.build);
  if (fs.existsSync(sd)) {
    for (const sf of fs.readdirSync(sd)) {
      if (!sf.endsWith('.md')) continue;
      const { data: stage } = matter(fs.readFileSync(path.join(sd, sf), 'utf8'));
      stageCount += 1;
      figureCount += Number(stage.figures ?? 0);
      for (const id of stage.lessons ?? []) stageLessons.add(id);
    }
  }

  const nodeIds = new Set(data.nodes.map((n) => n.id));
  for (const n of data.nodes) {
    if (!stageLessons.has(n.id)) brokenLinks.push(`graph:${data.build} 节点 ${n.id} 不在任何阶段大纲中`);
    for (const p of n.prereqs) {
      if (!nodeIds.has(p)) brokenLinks.push(`graph:${data.build} 依赖 ${n.id} → ${p} 不在图中`);
    }
    const produced = lessons.find((l) => l.id === n.id);
    if (produced) {
      if (produced.discipline !== n.discipline) brokenLinks.push(`graph:${data.build} ${n.id} discipline 与正文不一致`);
      if (produced.level !== n.level) brokenLinks.push(`graph:${data.build} ${n.id} level 与正文不一致`);
    }
  }

  graph[data.build] = {
    stages: stageCount,
    figures: figureCount,
    nodes: data.nodes.map((n) => ({
      id: n.id,
      stage: n.stage,
      level: n.level,
      discipline: n.discipline,
      prereqs: n.prereqs,
      status: ids.has(n.id) ? 'produced' : 'planned',
    })),
  };
}

// 术语表的章节引用必须指向已产出章节或图中标记为大纲的章节
const graphIds = new Set(Object.values(graph).flatMap((g) => g.nodes.map((n) => n.id)));
const glossaryFile = path.join(CONTENT, 'glossary', 'terms.json');
if (fs.existsSync(glossaryFile)) {
  const terms = JSON.parse(fs.readFileSync(glossaryFile, 'utf8'));
  for (const term of terms) {
    for (const id of term.lessons ?? []) {
      if (!ids.has(id) && !graphIds.has(id)) brokenLinks.push(`术语 ${term.id} → ${id}（既未产出也不在图中）`);
    }
  }
}

// 项目页（T1.8）：chapters 与失败项的 chapter 都必须指向已产出章节
const projectsDir = path.join(CONTENT, 'projects');
const projects = [];
for (const f of fs.existsSync(projectsDir) ? fs.readdirSync(projectsDir) : []) {
  if (!f.endsWith('.md')) continue;
  const { data } = matter(fs.readFileSync(path.join(projectsDir, f), 'utf8'));
  projects.push(data);
  for (const id of data.chapters ?? []) {
    if (!ids.has(id)) brokenLinks.push(`项目 ${data.slug} 章节 ${id} 未产出`);
  }
  for (const fail of data.common_failures ?? []) {
    if (!ids.has(fail.chapter) && !graphIds.has(fail.chapter)) {
      brokenLinks.push(`项目 ${data.slug} 失败项 ${fail.layer} → ${fail.chapter}（未产出）`);
    }
  }
}

const regFile = path.join(process.cwd(), 'docs', 'citations.csv');

const produced = lessons.length;
const planned = Object.values(graph).reduce((n, g) => n + g.nodes.filter((x) => x.status === 'planned').length, 0);
const stagesTotal = Object.values(graph).reduce((n, g) => n + g.stages, 0);
const figuresPlanned = Object.values(graph).reduce((n, g) => n + g.figures, 0);

const index = {
  generated: new Date().toISOString(),
  counts: {
    lessons: produced,
    planned,
    builds: fs.existsSync(buildsDir) ? fs.readdirSync(buildsDir).filter((f) => f.endsWith('.md')).length : 0,
    stages: stagesTotal,
    figures: figuresPlanned,
    media: lessons.reduce((n, l) => n + (l.media?.length ?? 0), 0),
    bilingual: lessons.filter((l) => l.title?.en).length,
    terms: fs.existsSync(glossaryFile) ? JSON.parse(fs.readFileSync(glossaryFile, 'utf8')).length : 0,
    projects: projects.length,
    bomRows: projects.reduce((n, p) => n + (p.bom?.length ?? 0), 0),
    citations: fs.existsSync(regFile) ? fs.readFileSync(regFile, 'utf8').split(/\r?\n/).filter(Boolean).length - 1 : 0,
  },
  graph,
  brokenLinks,
};

fs.writeFileSync(path.join(CONTENT, 'index.json'), JSON.stringify(index, null, 2));
console.log(`索引 ${index.counts.lessons} 章（已产出）+ ${index.counts.planned} 章（大纲）· ${index.counts.stages} 阶段 · ${index.counts.projects} 项目页（BOM ${index.counts.bomRows} 行）· ${index.counts.terms} 术语 · ${index.counts.citations} 引用 · 死链 ${brokenLinks.length}`);
if (brokenLinks.length) {
  for (const b of brokenLinks) console.log(`  ✗ ${b}`);
  process.exit(1);
}
