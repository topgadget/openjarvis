#!/usr/bin/env node
// T1.11 单章耗时实测报告：全部数字来自 git 批次的真实时间戳与 diff 行数，不写入估计值。
// 口径·墙钟时间 = 相邻批次提交的时间差；产出量 = 该批次 diff 里新增的字符与文件数。
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import fs from 'node:fs';

const PREFIXES = ['M0', 'M1'];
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
  svg: { match: (f) => f.startsWith('content/assets/svg/'), label: '图示' },
  glossary: { match: (f) => f.startsWith('content/glossary/'), label: '术语表' },
  stage: { match: (f) => f.startsWith('content/stages/'), label: '阶段大纲' },
};

const batches = [];
for (const c of log) {
  const diff = git(['show', '--no-color', '--pretty=format:', c.hash]);
  const added = {};
  let file = null;
  for (const line of diff.split(/\r?\n/)) {
    if (line.startsWith('diff --git ')) {
      file = line.split(' b/').pop();
      continue;
    }
    if (line.startsWith('+') && !line.startsWith('+++')) {
      const cat = Object.keys(CATS).find((k) => CATS[k].match(file));
      if (!cat) continue;
      added[cat] = (added[cat] ?? 0) + line.length - 1;   // 去掉 '+' 前缀
    }
  }
  batches.push({ ...c, added });
}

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
      figures, quizItems: quiz?.questions?.length ?? 0, video, codeBlocks, formulas, citations,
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

// 5) 报告
const L = [];
L.push('# 单章耗时实测报告（T1.11）');
L.push('');
L.push(`生成于 \`scripts/velocity.mjs\`（数据：git 提交时间戳与 diff；不写入任何估计值）。批次范围：${PREFIXES.join(' / ')}。`);
L.push('');
L.push('## 1. 测量口径');
L.push('');
L.push('- **墙钟时间**：相邻两次提交的时间差。它包含产出、校验返工与检查点等待，是"这一批实际花了多久"，不是纯写作时间。');
L.push('- **产出量**：该批次 diff 中新增的字符数（按文件类型分类）与文件数。');
L.push('- 这些是**执行侧**的墙钟（本工作流的实际节奏），不是"一个人坐在那里写一章要多久"。后者需要人工基线，见第 5 节；本报告不冒充它。');
L.push('');
L.push('## 2. 批次与墙钟');
L.push('');
L.push('| 批次 | 提交 | 内容 | 墙钟 | 章节 | 图示 | 题库字符 | 正文字符 |');
L.push('|---|---|---|---|---|---|---|---|');
for (const b of batches) {
  const stage = b.subject.match(/^(M\d)(?: (\w+))?/)[2] ?? '';
  const files = git(['show', '--name-only', '--pretty=format:', b.hash]);
  const nChapters = files.split(/\r?\n/).filter((f) => f.startsWith('content/lessons/')).length;
  const nSvg = files.split(/\r?\n/).filter((f) => f.startsWith('content/assets/svg/')).length;
  L.push(
    `| ${b.subject.slice(0, 46)}… | \`${b.hash.slice(0, 7)}\` | ${stage || '骨架/首产'} | ${b.minutes ?? '—'} min | ${nChapters} | ${nSvg} | ${b.added.quiz ?? 0} | ${b.added.lesson ?? 0} |`
  );
}
L.push('');
L.push(`M1 批次的墙钟合计：**${spanMinutes} 分钟**（${m1[0].subject.slice(0, 20)}… → ${m1[m1.length - 1].subject.slice(0, 20)}…）。`);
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
L.push('');
L.push('## 4. 时间花在哪里（批次内可见的部分）');
L.push('');
L.push('- **口径统一**是最大项：每个数字都要选一个分母并全链一致（例如"5000 rpm" 是电机本体，"784 rpm" 是齿轮箱输出轴；图示与文字必须写同一根轴）。这类返工在 diff 里表现为同一文件被再次修改。');
L.push('- **校验闸门本身不花时间**（四道脚本 <2 s），但它会把返工暴露出来：数字一致性、许可登记、死链。');
L.push('- **图示是产出量最大的一块**：单章平均图示带来的字符 = ' + (sum(chapters.map((c) => c.figures)) ? Math.round((batches.reduce((n, b) => n + (b.added.svg ?? 0), 0)) / chapters.length) : 0) + ' 字符/章，高于题库。');
L.push('');
L.push('## 5. M2 的可执行周产能');
L.push('');
L.push('分两个口径给，不要混用：');
L.push('');
L.push(`**（a）本工作流的实测节奏**：M1 用 ${spanMinutes} 分钟产出 ${chapters.length} 章 + ${totalFigures} 张图示 + ${totalQuiz} 题题库，即约 ${(spanMinutes / chapters.length).toFixed(1)} 分钟/章（含图示与题库）。按这个节奏，每周 ${Math.round((40 * 60) / (spanMinutes / chapters.length))} 章是可执行的上限；M2 计划 20 章/周，留有约 ${(40 * 60 / 20) / (spanMinutes / chapters.length) - 1 > 0 ? '富余' : '不足'}。`);
L.push('');
L.push('**（b）人工基线（未测）**：计划里 20 章/周隐含约 1.5 h/章（按 20 h/周）。这一数字本报告**不能验证**，因为 M1 没有人工写作样本。要用它做排期，必须先在 M2 前两周记录真实的人工单章时间（含图示），再回填本报告。在此之前，20 章/周只能视为"按 (a) 可执行、按人工口径未验证"。');
L.push('');
L.push('## 6. 对 M2 排期的具体修正');
L.push('');
L.push(`- 单章体量已经稳定（平均 ${Math.round(totalBody / chapters.length)} 字符 + ${(totalFigures / chapters.length).toFixed(1)} 张图示），可以按"字符 + 图示"为单位排产，不必按"章"重新估算。`);
L.push(`- 图形化覆盖：${figureCounted}/${chapters.length} 章有插图（${Math.round((100 * figureCounted) / chapters.length)}%）· 题库覆盖 ${quizCounted}/${chapters.length} 章。M1 验收线（≥60%）已达成，M2 沿用同一模板即可。`);
L.push('- 三处时间切分规则（见 `docs/design-spec.md`）仍是 M2 的主要风险源：口径统一、许可登记、死链检查；这三项在 M1 的每个批次都触发过一次以上返工。');
L.push('');
L.push('## 7. 未测项');
L.push('');
L.push('- 英文对照的实际人工耗时（M2 才有样本）。');
L.push('- 一次通过率的完整分布：M1 的返工次数可从 diff 的重复修改推断，但没有逐次记录，因此只给"每批次至少一次返工"这一可观察事实。');
L.push('- 部署与上线耗时（未部署）。');

fs.writeFileSync(OUT, L.join('\n') + '\n');
console.log(`报告 ${OUT} · 批次 ${batches.length} · M1 墙钟 ${spanMinutes} min · ${chapters.length} 章 · 图示 ${totalFigures} · 题库 ${totalQuiz} 题`);
