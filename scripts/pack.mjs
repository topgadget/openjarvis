#!/usr/bin/env node
// 自托管的产物打包（迁移准备）。
// 口径·产物 = 构建输出 + 构建时读到的内容 + 引用登记表。content/ 与 docs/citations.csv 里
// 有一部分在请求时仍被读（搜索页与 /assets/*），所以它们必须随产物走，不能靠"机器上碰巧有一份仓库"。
// 跑法：STANDALONE=1 npm run build && npm run pack（standalone 输出只在自托管时开，Vercel 用不到它）。
// 这个目录是脚本产物，不能手改；内容与许可的单源仍是 content/ 与 docs/citations.csv。
import fs from 'node:fs';
import path from 'node:path';

const OUT = path.join(process.cwd(), '.deploy');
const SRC = path.join(process.cwd(), '.next', 'standalone');

if (!fs.existsSync(SRC)) {
  console.error('✗ 没有 .next/standalone：先跑 STANDALONE=1 npm run build');
  process.exit(1);
}

const copy = (from, to) => {
  if (!fs.existsSync(from)) return 0;
  if (fs.statSync(from).isFile()) {
    fs.mkdirSync(path.dirname(to), { recursive: true });
    fs.copyFileSync(from, to);
    return 1;
  }
  let n = 0;
  for (const e of fs.readdirSync(from, { withFileTypes: true })) {
    n += copy(path.join(from, e.name), path.join(to, e.name));
  }
  return n;
};

fs.mkdirSync(OUT, { recursive: true });
const copied = {
  runtime: copy(SRC, path.join(OUT, 'runtime')),
  static: copy(path.join(process.cwd(), '.next', 'static'), path.join(OUT, 'static')),
  content: copy(path.join(process.cwd(), 'content'), path.join(OUT, 'content')),
  citations: copy(path.join(process.cwd(), 'docs', 'citations.csv'), path.join(OUT, 'docs', 'citations.csv')),
};

// 运行时读的是这一份：CONTENT_DIR 必须指向产物里的 content，不能指向开发机的仓库
const RUN = [
  '运行（自托管）：',
  `  node runtime/server.js`,
  `  环境变量：PORT=3000 · HOSTNAME=127.0.0.1 · CONTENT_DIR=${path.join(OUT, 'content')} · BASE_URL=<对外域名>`,
  `  Node 主版本要与 .nvmrc 一致（见冒烟的那条三处读数一致的断言）。`,
  `  冒烟用 BASE=http://127.0.0.1:3000 跑，读数与本地那次分开记，不能合并成一条。`,
  '',
  `本产物的来源提交：${(process.env.SOURCE_COMMIT ?? '未记录').trim()}（回滚只认来源提交，不能混用两个 commit 的产物）`,
  '',
  `打包文件数：runtime ${copied.runtime} · static ${copied.static} · content ${copied.content} · 引用 ${copied.citations}`,
];
fs.writeFileSync(path.join(OUT, 'RUN-HERE.txt'), RUN.join('\n') + '\n');
console.log(`产物 ${OUT} · runtime ${copied.runtime} · static ${copied.static} · content ${copied.content} · 引用 ${copied.citations}`);
