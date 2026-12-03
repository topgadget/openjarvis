#!/usr/bin/env node
// 工作日志：每条记录 = 一个 commit。数据全部来自 git（提交时间戳、name-status、commit message），不写入估计值。
// 口径·日志是 git 的视图，不是新的单源：口径的单源是 EXECUTION.md，固定数字与闸门读数的单源是 commit message。
// 日志只复述它从 git 读到的东西，因此不能手写、也不能回填（更早的提交没写某段，日志如实写"未写"）。
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import fs from 'node:fs';

const OUT = path.join(process.cwd(), 'docs', 'log.md');

function git(args) {
  return execFileSync('git', args, { encoding: 'utf8' });
}

// 1) 提交（时间升序）：hash / 日期 / 主题 / 正文，用 \x1f 分字段、\x1e 分记录
const raw = git([
  'log', '--reverse',
  '--pretty=format:%H%x1f%ad%x1f%s%x1f%B%x1e',
  '--date=format:%Y-%m-%d %H:%M',
]);
const commits = raw.split('\x1e').map((rec) => rec.replace(/^\n+/, '')).filter(Boolean).map((rec) => {
  const [hash, date, subject, body] = rec.split('\x1f');
  return { hash: hash.trim().slice(0, 7), date, subject, body };
});

// 2) 每个提交的产出文件（name-status）
for (const c of commits) {
  const status = git(['show', '--name-status', '--pretty=format:', c.hash]).split(/\r?\n/).filter(Boolean);
  c.files = status.length;
  c.contentFiles = status.filter((l) => (l.split('\t')[1] ?? '').startsWith('content/')).length;
  c.added = status.filter((l) => l.startsWith('A\t')).length;
  c.modified = status.filter((l) => l.startsWith('M\t')).length;
  c.deleted = status.filter((l) => l.startsWith('D\t')).length;
  c.gateReading = (c.body.match(/四?道?闸门读数（提交前全绿[^）]*）：[^\r\n]*/) ?? [null])[0];
  c.batch = (c.subject.match(/^批 (\d+)/) ?? c.subject.match(/^T2\.2 批次 (\d+)/) ?? [null, null])[1];
  c.phase = c.batch ? `批 ${c.batch}` : c.subject.split(/[\s·:]/)[0];}

// 3) 当前状态快照（按工作区文件计，不是按累计 diff 计）
const walk = (d) => fs.existsSync(d)
  ? fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]))
  : [];
const C = path.join(process.cwd(), 'content');
const count = (dir, ext) => walk(path.join(C, dir)).filter((f) => String(f).endsWith(ext)).length;
const snapshot = {
  zhChapters: count('lessons', '.mdx'),
  enChapters: count('en/lessons', '.mdx'),
  zhQuizzes: count('quizzes', '.json'),
  enQuizzes: count('en/quizzes', '.json'),
  svg: count('assets/svg', '.svg'),
  stages: count('stages', '.md'),
  projects: count('projects', '.md'),
  terms: JSON.parse(fs.readFileSync(path.join(C, 'glossary', 'terms.json'), 'utf8')).length,
  citations: fs.readFileSync(path.join(process.cwd(), 'docs', 'citations.csv'), 'utf8').split(/\r?\n/).filter(Boolean).length - 1,   // 减表头行
  buildLines: count('builds', '.md'),
};

// 4) 进度表（EXECUTION.md 是进度的单源，日志只引用它的最后一行，不另立进度）
// 行号是批号：内容批是数字，非内容批（平台批 P1 这类）是 P+数字。两者都是进度行，
// 只收数字会让"最后一行"读成上一批，把已经写进单源的进度丢掉。
const ex = fs.readFileSync(path.join(process.cwd(), 'EXECUTION.md'), 'utf8').split(/\r?\n/);
const rows = ex.filter((l) => /^\| (?:\d+|P\d+) \| /.test(l));
const lastRow = rows[rows.length - 1] ?? '（EXECUTION.md 的进度表里没有行）';
const clean = git(['status', '--porcelain']).trim() === '';
const lastCommit = commits[commits.length - 1];

// 5) 日志
const L = [];
L.push('# 工作日志');
L.push('');
L.push(`由 \`scripts/log.mjs\` 生成（数据：git 提交时间戳、\`git show --name-status\`、commit message）。生成于 ${lastCommit.date} 之后 · 提交数 ${commits.length}。这个文件不能手写，也不能回填。`);
L.push('');
L.push('## 1. 日志口径');
L.push('');
L.push('- **一条记录 = 一个 commit**。日志回答的是"做了哪一步、哪个提交、闸门当时读到什么"，不是"花了多久"（耗时是 `docs/velocity-report.md` 的口径）。');
L.push('- **单源分工**：口径与进度的单源是 `EXECUTION.md`；固定数字与闸门读数的单源是 commit message。日志只逐字节转述它从 git 读到的段落，不产生新的数——所以日志里的数字与 `EXECUTION.md` 冲突时，以 `EXECUTION.md` 为准，日志是读错了（改脚本，不改日志）。');
L.push('- **不能回填**：从批 9 起 commit message 必须写「闸门读数（提交前全绿）」段，脚本才能读到它。更早的提交没写，日志如实写"该提交未写闸门读数段"，这一列的空值是历史事实，不能事后补写。');
L.push('- **标记的接受形式**：`四?道?闸门读数（提交前全绿…）：`——括号里可以有补充说明（如"与批 P1 一致，因为本条不改内容"），`四道` 前缀可省。之前只收不带补充说明的形式，于是用了变体的两条消息（`200e936`、`842d6bc`）读不到读数；读不到不是没写，所以改的是读它的工具，历史消息不改写。');
L.push('- **与耗时报告的口径不混用**：`scripts/velocity.mjs` 的 `PREFIXES` 只收 `M0`/`M1`/`M2` 开头的提交，所以「批 N」不进它的墙钟表；本日志收全部提交。第 2 节那张表的「文件数」是 name-status 的行数（含改名与删除），与耗时报告的"新增内容文件"不是同一个数。');
L.push('- **刷新时机**：每批四道闸门全绿后、commit 之前跑 `npm run log`，日志随该批一起提交。所以日志里最新的一条记录总是上一批，当前这一批要等下一次刷新才出现——这是口径，不是漏记。');
L.push('- **进度行的行号**：批号是数字，非内容批（平台批这类）是 `P` + 数字。两者都是进度行，只收数字会把"最后一行"读成上一批、把已经写进单源的进度丢掉；按此改脚本（日志不能手写，所以改的是读它的工具）。');
L.push('- **生成日志的那次提交本身会出现在下一次日志里**（这一条不排除，因为它只增加一条记录，不改变任何数字）。');
L.push('- 快照列按**当前工作区文件**计，不是按累计 diff 计。');
L.push('');
L.push('## 2. 当前状态（生成时的工作区）');
L.push('');
L.push(`- 最新提交：\`${lastCommit.hash}\`（${lastCommit.date}）· 工作区${clean ? '干净' : '有未提交改动（日志不能代表它）'}。`);
L.push(`- 进度表最后一行（单源是 \`EXECUTION.md\`，此处只引用）：${lastRow}`);
L.push(`- 内容文件：${snapshot.buildLines} 条建造线 · ${snapshot.stages} 个阶段页 · ${snapshot.zhChapters} 章正文（英文对照 ${snapshot.enChapters}）· ${snapshot.svg} 张图示 · 题库 ${snapshot.zhQuizzes} + ${snapshot.enQuizzes} 份 · 术语 ${snapshot.terms} 条 · ${snapshot.projects} 个项目页 · 引用 ${snapshot.citations} 条（读 docs/citations.csv）。`);
L.push('- 死链数不在这里写：它由 `scripts/build-index.mjs` 算，日志不重复实现同一件仪器。');
L.push('');
L.push('## 3. 提交索引');
L.push('');
L.push('| 段 | 提交 | 日期 | 主题 | 文件 | 内容文件 | 闸门读数 |');
L.push('|---|---|---|---|---|---|---|');
for (const c of commits) {
  L.push(`| ${c.phase} | \`${c.hash}\` | ${c.date} | ${c.subject.slice(0, 60)} | ${c.files} | ${c.contentFiles} | ${c.gateReading ? '有' : '—'} |`);
}
L.push('');
L.push(`**读到了闸门读数的提交 ${commits.filter((c) => c.gateReading).length} / ${commits.length}**（从批 9 起要求）。`);
L.push('');
L.push('## 4. 逐批流水（闸门读数原文）');
L.push('');
for (const c of commits.filter((x) => x.gateReading)) {
  L.push(`### ${c.phase} · \`${c.hash}\` · ${c.date} · ${c.files} 文件（内容 ${c.contentFiles}）`);
  L.push('');
  L.push(c.subject);
  L.push('');
  L.push(c.gateReading);
  L.push('');
}
L.push('## 5. 没有闸门读数的提交（历史事实，不能补写）');
L.push('');
for (const c of commits.filter((x) => !x.gateReading)) {
  L.push(`- \`${c.hash}\` · ${c.date} · ${c.subject}`);
}
L.push('');

fs.writeFileSync(OUT, L.join('\n') + '\n');
console.log(`日志 ${OUT} · 提交 ${commits.length} · 有闸门读数 ${commits.filter((c) => c.gateReading).length} · 快照 ${snapshot.zhChapters} 章 / ${snapshot.svg} 图示 / ${snapshot.citations} 引用`);
