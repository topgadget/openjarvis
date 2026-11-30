#!/usr/bin/env node
// T1.9 引用与许可登记表：从章节与项目页 frontmatter（citations + media）生成 docs/citations.csv。
// 单源原则：登记表由内容生成，不手工维护；已有行按 URL 复用 id 与登记日期。
import fs from 'node:fs';
import path from 'node:path';
import matterPkg from 'gray-matter';

const CONTENT = path.join(process.cwd(), 'content');
const OUT = path.join(CONTENT, '..', 'docs', 'citations.csv');
const HEAD = ['id', 'title', 'url', 'license', 'used_in', 'type', 'registered_on', 'status'];
const SELF_LICENSE = 'CC BY 4.0';
const TODAY = new Date().toISOString().slice(0, 10);

// 1) 读现有登记表，按 URL 保留 id / registered_on
const existing = new Map();
if (fs.existsSync(OUT)) {
  for (const line of fs.readFileSync(OUT, 'utf8').split(/\r?\n/).slice(1)) {
    if (!line.trim()) continue;
    const cols = splitCsv(line);
    if (cols.length >= HEAD.length) existing.set(cols[2], { id: cols[0], registered_on: cols[6] });
  }
}

const rows = [];
const seen = new Set();

function add(key, title, url, license, usedIn, type) {
  if (seen.has(key)) return;
  seen.add(key);
  const prev = existing.get(url);
  rows.push({
    id: prev?.id ?? null,
    title,
    url,
    license,
    used_in: usedIn,
    type,
    registered_on: prev?.registered_on ?? TODAY,
    status: 'active',
  });
}

const lessonDir = path.join(CONTENT, 'lessons');
for (const discipline of fs.existsSync(lessonDir) ? fs.readdirSync(lessonDir) : []) {
  const d = path.join(lessonDir, discipline);
  if (!fs.statSync(d).isDirectory()) continue;
  for (const f of fs.readdirSync(d)) {
    if (!f.endsWith('.mdx')) continue;
    const { data } = matterPkg(fs.readFileSync(path.join(d, f), 'utf8'));
    const lesson = data.id ?? f.replace(/\.mdx$/, '');

    for (const m of data.media ?? []) {
      if (m.type === 'video' || m.type === 'lab') continue;   // 外链在 citations 里登记
      const url = `content/${m.src}`;
      add(url, `自制${m.type === 'svg' ? '图示' : m.type === 'audio' ? '音频' : '模型'}：${m.caption ?? m.name}`, url, m.license ?? SELF_LICENSE, lesson, `自制 ${m.type}`);
    }

    for (const c of data.citations ?? []) {
      const url = /^https?:\/\//.test(c.url) ? c.url : `content/${c.url.replace(/^content\//, '')}`;
      const isExternal = /^https?:\/\//.test(url);
      add(url, c.title, url, c.license, lesson, isExternal ? '外链+摘要' : `自制 ${path.extname(url).slice(1) || '内容'}`);
    }
  }
}

// 项目页（T1.8）的引用同样进入登记表——单源原则适用于项目页
const projectDir = path.join(CONTENT, 'projects');
for (const f of fs.existsSync(projectDir) ? fs.readdirSync(projectDir) : []) {
  if (!f.endsWith('.md')) continue;
  const { data } = matterPkg(fs.readFileSync(path.join(projectDir, f), 'utf8'));
  const project = data.slug ?? f.replace(/\.md$/, '');
  for (const c of data.citations ?? []) {
    const url = /^https?:\/\//.test(c.url) ? c.url : `content/${c.url.replace(/^content\//, '')}`;
    const isExternal = /^https?:\/\//.test(url);
    add(url, c.title, url, c.license, project, isExternal ? '外链+摘要' : `自制 ${path.extname(url).slice(1) || '内容'}`);
  }
}

rows.sort((a, b) => (a.used_in + a.url).localeCompare(b.used_in + b.url));

// 稳定 id：已存在的复用，新的按序号补齐
const usedIds = new Set(rows.map((r) => r.id).filter(Boolean));
let next = 1;
for (const r of rows) {
  if (r.id) continue;
  while (usedIds.has(`c${String(next).padStart(3, '0')}`)) next++;
  r.id = `c${String(next).padStart(3, '0')}`;
  usedIds.add(r.id);
}

const csv = [HEAD.join(',')];
for (const r of rows) csv.push(HEAD.map((k) => esc(r[k])).join(','));
fs.writeFileSync(OUT, csv.join('\n') + '\n');

const external = rows.filter((r) => /^https?:\/\//.test(r.url)).length;
const self = rows.length - external;
console.log(`引用登记 ${rows.length} 条（外链 ${external} · 自制 ${self}）→ docs/citations.csv`);

function esc(v) {
  const s = String(v ?? '');
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

function splitCsv(line) {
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
