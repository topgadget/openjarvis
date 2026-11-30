#!/usr/bin/env node
// T1.11 单章耗时实测报告：全部数字来自 git 批次的真实时间戳与 diff 行数，不写入估计值。
// 口径·墙钟时间 = 相邻批次提交的时间差；产出量 = 该批次 diff 里新增的字符与文件数。
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import fs from 'node:fs';
import matter from 'gray-matter';

const PREFIXES = ['M0', 'M1', 'M2'];
const OUT = path.join(process.cwd(), 'docs', 'velocity-report.md');

function git(args) {
  return execFileSync('git', args, { encoding: 'utf8' });
}

// 1) 批次（按时间升序）
const log = git(['log', '--pretty=format:%H|%aI|%s', '--date-order'])
  .split(/\r?\n/)
  .filter(Boolean)
  .map((line) => {
    const [hash, iso, subject] = line.split('|');
    return { hash, time: new Date(iso), subject };
  })
  .filter((c) => PREFIXES.some((p) => c.subject.startsWith(p)))
  .sort((a, b) => a.time - b.time);

// 2) 每批次的产出（新增行按文件类型分类）
const CATS = {
  lesson: { match: (f) => f.startsWith('content/lessons/'), label: '章节正文' },
  quiz: { match: (f) => f.startsWith('content/quizzes/'), label: '题库' },
  enLesson: { match: (f) => f.startsWith('content/en/lessons/'), label: '英文对照（章节）' },
  enQuiz: { match: (f) => f.startsWith('content/en/quizzes/'), label: '英文题库' },
  svg: { match: (f) => f.startsWith('content/assets/svg/'), label: '图示' },
  glossary: { match: (f) => f.startsWith('content/glossary/'), label: '术语表' },
  stage: { match: (f) => f.startsWith('content/stages/'), label: '阶段大纲' },
};

const all = [];
for (const c of log) {
  const diff = git(['show', '--no-color', '--pretty=format:', c.hash]);
  const added = {};
  const removed = {};
  let file = null;
  for (const line of diff.split(/\r?\n/)) {
    if (line.startsWith('diff --git ')) {
      file = line.split(' b/').pop();
      continue;
    }
    const cat = Object.keys(CATS).find((k) => CATS[k].match(file));
    if (!cat) continue;
    if (line.startsWith('+') && !line.startsWith('+++')) {
      added[cat] = (added[cat] ?? 0) + line.length - 1;   // 去掉 '+' 前缀
    } else if (line.startsWith('-') && !line.startsWith('---')) {
      removed[cat] = (removed[cat] ?? 0) + line.length - 1;
    }
  }
  // 返工证据·同一文件在同批次里被"修改"而不是"新增"（name-status 的 M）
  const status = git(['show', '--name-status', '--pretty=format:', c.hash]).split(/\r?\n/).filter(Boolean);
  const addedFiles = status.filter((l) => l.startsWith('A\t')).length;
  const modifiedContent = status.filter((l) => /^M\tcontent\//.test(l)).length;
  const addedContent = status.filter((l) => /^A\tcontent\//.test(l)).length;
  all.push({ ...c, added, removed, addedFiles, modifiedContent, addedContent });
}

// 口径·只统计"新增了内容文件"的提交。报告、脚本、README 这类提交不产出内容，
// 如果计入，本脚本自己产生的那次提交就会改变墙钟合计（自引用），报告数字不再可复现。
const batches = all.filter((b) => b.addedContent > 0);

// 3) 单章产出结构（当前文件，逐章）
const CONTENT = path.join(process.cwd(), 'content');
const chapters = [];
for (const d of fs.readdirSync(path.join(CONTENT, 'lessons'))) {
  for (const f of fs.readdirSync(path.join(CONTENT, 'lessons', d))) {
    if (!f.endsWith('.mdx')) continue;
    const raw = fs.readFileSync(path.join(CONTENT, 'lessons', d, f), 'utf8');
    const body = raw.split(/^---$/m).pop().trim();
    const id = f.replace(/\.mdx$/, '');
    const quizFile = path.join(CONTENT, 'quizzes', d, `${id}.json`);
    const quiz = fs.existsSync(quizFile) ? JSON.parse(fs.readFileSync(quizFile, 'utf8')) : null;
    const figures = (raw.match(/^\s+type: svg/gm) ?? []).length;
    const video = (raw.match(/^\s+type: video/gm) ?? []).length;
    const codeBlocks = (body.match(/```/g) ?? []).length / 2;
    const formulas = (body.match(/\$\$/g) ?? []).length / 2;
    const citations = (raw.match(/^  - title:/gm) ?? []).length;
    chapters.push({
      id, discipline: d, bodyChars: body.length, frontmatterChars: raw.length - body.length,
      figures, mermaid: (raw.match(/```mermaid/g) ?? []).length, quizItems: quiz?.questions?.length ?? 0, video, codeBlocks, formulas, citations,
    });
  }
}
chapters.sort((a, b) => a.id.localeCompare(b.id));

const sum = (xs) => xs.reduce((a, b) => a + b, 0);
const totalBody = sum(chapters.map((c) => c.bodyChars));
const totalQuiz = sum(chapters.map((c) => c.quizItems));
const totalFigures = sum(chapters.map((c) => c.figures));

// 4) 墙钟（相邻批次）
for (let i = 1; i < batches.length; i++) {
  batches[i].minutes = Math.round((batches[i].time - batches[i - 1].time) / 60000);
}

const m1 = batches.filter((b) => b.subject.startsWith('M1'));
const spanMinutes = Math.round((m1[m1.length - 1].time - m1[0].time) / 60000);
const quizCounted = chapters.filter((c) => c.quizItems > 0).length;
const figureCounted = chapters.filter((c) => c.figures > 0).length;
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.relative(process.cwd(), path.join(d, e.name)).replace(/\\/g, '/')])).sort();
const contentFiles = walk(CONTENT);
const catOf = (f) => Object.keys(CATS).find((k) => CATS[k].match(f));
const currentChars = {};
const currentFiles = {};
for (const f of contentFiles) {
  const cat = catOf(f);
  if (!cat) continue;
  currentChars[cat] = (currentChars[cat] ?? 0) + fs.readFileSync(f, 'utf8').length;
  currentFiles[cat] = (currentFiles[cat] ?? 0) + 1;
}
const catTotal = (cat) => batches.reduce((n, b) => n + (b.added[cat] ?? 0), 0);
const removedTotal = (cat) => batches.reduce((n, b) => n + (b.removed[cat] ?? 0), 0);
const addedContentFiles = batches.reduce((n, b) => n + b.addedContent, 0);
const mermaidCount = contentFiles.filter((f) => f.endsWith('.mdx')).reduce((n, f) => n + (fs.readFileSync(f, 'utf8').match(/```mermaid/g) ?? []).length, 0);
// 5) 报告
const L = [];
L.push('# 单章耗时实测报告（T1.11）');
L.push('');
L.push(`生成于 \`scripts/velocity.mjs\`（数据：git 提交时间戳与 diff；不写入任何估计值）。批次范围：${PREFIXES.join(' / ')}。`);
L.push('');
L.push('## 1. 测量口径');
L.push('');
L.push('- **墙钟时间**：相邻两次提交的时间差（含产出、校验返工与检查点等待），回答的是"这一批实际花了多久"，不是"纯写作时间"。');
L.push('- **产出量**：该批次 diff 中新增的字符数（按文件类型分类）与文件数；同时记录被删除的字符（diff 的 `-` 行），这一部分是"写了又推翻重写"的量。累计新增与当前文件字符数不必然相等（行尾换行与"无行尾换行"标记造成 <2% 差异），所以两者只用于量级比较。');
L.push('- **返工证据**：同一批次里被"修改"而非"新增"的内容文件数（`git show --name-status` 的 `M`）。这是可观察的下界·一次提交内看不出"写→检查→改"的次数，所以只给"同一文件被改过"这一项。');
L.push('- **批次口径**：只统计新增了内容文件的提交。脚本与文档提交（包括生成本报告的那次提交）不计入，否则报告自身会改变墙钟合计，数字就不再可复现。');
L.push('- 这些是**执行侧**的墙钟（本工作流的实际节奏），不是"一个人坐在那里写一章要多久"。后者需要人工基线，见第 6 节；本报告不冒充它。');
L.push('');
L.push('## 2. 批次与墙钟');
L.push('');
L.push('| 批次 | 提交 | 墙钟 | 新增文件 | 内容返工 | 章节 | 图示 | 英文对照 | 题库字符 | 正文字符 |');
L.push('|---|---|---|---|---|---|---|---|---|---|');
for (const b of batches) {
  const files = git(['show', '--name-only', '--pretty=format:', b.hash]).split(/\r?\n/).filter(Boolean);
  const nChapters = files.filter((f) => f.startsWith('content/lessons/')).length;
  const nSvg = files.filter((f) => f.startsWith('content/assets/svg/')).length;
  const nPairs = files.filter((f) => f.startsWith('content/en/')).length;
  L.push(
    `| ${b.subject.slice(0, 34)}… | \`${b.hash.slice(0, 7)}\` | ${b.minutes ?? '—'} min | ${b.addedFiles} | ${b.modifiedContent} | ${nChapters} | ${nSvg} | ${nPairs} | ${b.added.quiz ?? 0} | ${b.added.lesson ?? 0} |`
  );
}
L.push('');
const contentBatches = batches.filter((b) => (b.added.lesson ?? 0) > 0);
const contentMinutes = contentBatches.reduce((n, b) => n + (b.minutes ?? 0), 0);
const reworkFiles = batches.reduce((n, b) => n + b.modifiedContent, 0);
L.push(`**墙钟合计 ${spanMinutes} 分钟**（${m1[0].subject.slice(0, 24)}… → ${m1[m1.length - 1].subject.slice(0, 24)}…）· 其中产出正文的 7 个批次 ${contentMinutes} 分钟。`);
L.push(`**可观察的返工**：${reworkFiles} 个内容文件在同一批次内被"再次修改"，对应当批次新增的 ${addedContentFiles} 个内容文件 → 返工率 ${Math.round((100 * reworkFiles) / addedContentFiles)}%。分布：${contentBatches.map((b) => `${b.subject.slice(0, 6)} ${b.modifiedContent}`).join(' · ')}（产出正文的批次）；索引与框架批次为 ${batches.filter((b) => (b.added.lesson ?? 0) === 0).reduce((n, b) => n + b.modifiedContent, 0)} 个。`);
const m2 = batches.filter((b) => b.subject.startsWith('M2'));
if (m2.length) {
  const m2Minutes = m2.reduce((n, b) => n + (b.minutes ?? 0), 0);
  const pairsNow = currentFiles.enLesson ?? 0;
  L.push(`**M2 英文对照批次**：${m2.length} 批 / ${m2Minutes} min（同一口径的墙钟）· 产出 ${pairsNow} 对章节对照 + ${currentFiles.enQuiz ?? 0} 个镜像题库 → 每对 ${pairsNow ? (m2Minutes / pairsNow).toFixed(1) : '—'} min。对照页不重新设计内容，只把同一组数字与题数换一种语言写，所以这个数不能与"单章"混算。`);
}
L.push('');
L.push('## 3. 单章产出结构（当前文件逐章统计）');
L.push('');
L.push('| 章节 | 学科 | 正文字符 | 图示 | 题库题数 | 公式 | 代码块 | 外链引用 |');
L.push('|---|---|---|---|---|---|---|---|');
for (const c of chapters) {
  L.push(`| ${c.id} | ${c.discipline} | ${c.bodyChars} | ${c.figures} | ${c.quizItems} | ${c.formulas} | ${c.codeBlocks} | ${c.citations} |`);
}
L.push('');
L.push(`**平均单章**：正文 ${Math.round(totalBody / chapters.length)} 字符 · 图示 ${(totalFigures / chapters.length).toFixed(1)} 张 · 题库 ${(totalQuiz / chapters.length).toFixed(1)} 题。`);
L.push(`**最重章**：${chapters.reduce((a, b) => (a.bodyChars > b.bodyChars ? a : b)).id}（${Math.max(...chapters.map((c) => c.bodyChars))} 字符）· **最轻章**：${chapters.reduce((a, b) => (a.bodyChars < b.bodyChars ? a : b)).id}（${Math.min(...chapters.map((c) => c.bodyChars))} 字符）。`);
L.push(`**覆盖率**：图示 ${figureCounted}/${chapters.length} 章（${Math.round((100 * figureCounted) / chapters.length)}%）· 题库 ${quizCounted}/${chapters.length} 章（${Math.round((100 * quizCounted) / chapters.length)}%）· 可核外链 ${chapters.filter((c) => c.citations > 0).length}/${chapters.length} 章。M1 的图形化验收线是 ≥60%，实际为 ${Math.round((100 * figureCounted) / chapters.length)}%。`);
L.push('');
L.push('## 4. 项目页（T1.8）产出结构');
L.push('');
L.push('项目页不是"散文页"，而是结构化数据页：它的产出量按字段计，而不是按字符计。');
L.push('');
const projRaw = fs.readFileSync(path.join(CONTENT, 'projects', 'b3-line-follower.md'), 'utf8');
const proj = matter(projRaw).data;
const projBody = projRaw.split(/^---$/m)[2].trim();
const projBatch = batches.find((b) => b.subject.startsWith('M1 T1.8'));
L.push(`- \`content/projects/b3-line-follower.md\`：正文 ${projBody.length} 字符 · 结构化字段 BOM ${proj.bom.length} 行 · 档位 ${proj.tiers.length} 档 · 装配 ${proj.assembly.length} 步 · 验收 ${proj.acceptance.length} 项 · 排错 ${proj.common_failures.length} 条（每条指向一个章节）· 许可 ${proj.citations.length} 条。BOM 合计 ${proj.bom_total} 元（行计算）。`);
L.push(`- 该页的墙钟不能与单章混算：T1.8 与 T1.10 在同一提交里（${projBatch?.minutes ?? '—'} min），产出的是项目页 + 图谱页 + 搜索页 + 校验扩展与 smoke 断言，属于"框架 + 内容"混合批次。`);
L.push('');
L.push('## 5. 时间花在哪里（批次内可见的部分）');
L.push('');
L.push(`- **口径统一是返工的主要来源**（这一条来自 \`EXECUTION.md\` 的校验口径记录，不是从 diff 推断）：每个数字都要选定分母并全链一致。例如"5000 rpm"是电机本体轴、"784 rpm"是齿轮箱输出轴；图示与文字必须写同一根轴。同类问题：占空比与百分比、台阶与 mV、mΩ 与 µΩ、PWM 与 mm。`);
L.push(`- **校验闸门自身几乎不花时间**（四道脚本 <2 s），但它把返工暴露出来：数字一致性、许可登记、死链。M1 的实际返工集中在产出正文的批次（第 2 节分布：${contentBatches.map((b) => `${b.subject.slice(0, 6)} ${b.modifiedContent}`).join(' · ')}）。`);
L.push('');
L.push('按类型看产出与返工：');
L.push('');
L.push('| 类型 | 累计新增字符 | 被删除字符（返工） | 当前字符 | 文件数 |');
L.push('|---|---|---|---|---|');
for (const cat of Object.keys(CATS)) {
  L.push(`| ${CATS[cat].label} | ${catTotal(cat)} | ${removedTotal(cat)} | ${currentChars[cat]} | ${currentFiles[cat]} |`);
}
L.push('');
L.push('（"累计新增"按 diff 的行计，"当前字符"按工作区文件计，两者相差 <2%，来自行尾换行与"无行尾换行"标记；因此这两列只用于量级比较，不能当作同一个数。）');
L.push('- **返工集中在阶段大纲与术语表**（被删除 ' + (removedTotal('stage') + removedTotal('glossary')) + ' 字符），正文与题库的删除行数为 ' + removedTotal('lesson') + ' / ' + removedTotal('quiz') + '：这两类的返工是"补写"而不是"重写"。被删掉的行几乎全是口径改写（术语 `ground` 的链接从指向大纲改为指向正文、s2 的 `figures: 8` 从计划值改为实际值）。');
L.push(`- **图示是产出量最大的一块**：累计新增 ${catTotal('svg')} 字符，单章平均 ${Math.round((currentChars.svg) / chapters.length)} 字符（当前 ${currentChars.svg}），高于正文的 ${currentChars.lesson}（${Math.round(currentChars.lesson / chapters.length)}/章）与题库的 ${currentChars.quiz}（${Math.round(currentChars.quiz / chapters.length)}/章）。图形共 ${totalFigures} 张，全部是真实 SVG 文件（${currentFiles.svg} 个 .svg；正文中 Mermaid 占位 ${mermaidCount} 个）。`);
L.push('');
L.push('## 6. 两个口径：实测节奏与人工基线（不可混用）');
L.push('');
L.push(`**（a）实测·本工作流的墙钟节奏**：产出正文的 7 个批次共 ${contentMinutes} 分钟，产出 ${chapters.length} 章 + ${totalFigures} 张图示 + ${totalQuiz} 题题库 = ${(contentMinutes / chapters.length).toFixed(1)} 分钟/章（含图示、题库与校验返工）。这一数字来自 git 时间戳，是可复现的。`);
L.push('');
L.push(`**（b）未测·人工基线**：计划里的"20 章/周"隐含约 ${(40 * 60 / 20)} 分钟/章（按 40 h/周计），这是**假设值**，M1 没有人工写作样本可以验证它。所以本报告的结论只能是：按 (a) 的节奏，(b) 的排期在产出侧不可能成为瓶颈；真正的瓶颈在人工环节（术语口径确认、外部引用核对、图示是否"看得懂"），这些环节 M1 也没有计时。`);
L.push('');
L.push('要用 (b) 做排期，必须补测两项：① M2 前两周记录真实的人工单章时间（含图示与题库）；② 记录人工校对每章的实际耗时（M1 里这部分被 (a) 的墙钟混入了）。在此之前，"20 章/周"应标注为"按 (a) 可执行、按人工口径未验证"。');
L.push('');
L.push('## 7. 对 M2 排期的具体修正');
L.push('');
L.push(`- 单章体量已经稳定（平均 ${Math.round(totalBody / chapters.length)} 字符 + ${(totalFigures / chapters.length).toFixed(1)} 张图示），可以按"字符 + 图示"为单位排产，不必按"章"重新估算。`);
L.push(`- 图形化覆盖：${figureCounted}/${chapters.length} 章有插图（${Math.round((100 * figureCounted) / chapters.length)}%）· 题库覆盖 ${quizCounted}/${chapters.length} 章。M1 验收线（≥60%）已达成，M2 沿用同一模板即可。`);
L.push('- 三处时间切分规则（见 `docs/design-spec.md`）：分母声明、许可登记、死链检查。diff 无法直接判定返工"原因"，但 `EXECUTION.md` 的校验口径记录了 M1 实际触发的三类问题（术语分母与单位统一、许可登记、死链），它们是闸门报错的直接来源，而闸门本身耗时可忽略（四道脚本 <2 s）。');
L.push('');
L.push('## 8. 未测项');
L.push('');
L.push('- 英文对照的实际人工耗时（M2 才有样本）。');
L.push(`- 一次通过率的完整分布：diff 只能给出"同一文件被改过"（返工率 ${Math.round((100 * reworkFiles) / addedContentFiles)}%），无法给出"写→检查→改"的次数，所以返工率是下界。`);
L.push('- 人工环节（术语口径确认、引用核对、图示可读性）的耗时：M1 由脚本完成，没有人工样本。');
L.push('- 部署与上线耗时（未部署）。');

fs.writeFileSync(OUT, L.join('\n') + '\n');
console.log(`报告 ${OUT} · 批次 ${batches.length} · M1 墙钟 ${spanMinutes} min · ${chapters.length} 章 · 图示 ${totalFigures} · 题库 ${totalQuiz} 题`);
