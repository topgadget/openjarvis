import path from 'node:path';

/**
 * 运行时路径单源（迁移准备）。
 * 口径·内容目录不能写死 `process.cwd()`：Vercel 的函数只带 import 图里被追踪的文件，
 * 动态拼路径读的文件通常不在函数里；自托管时产物目录与仓库目录也不是同一个位置。
 * 所以位置由环境变量给：APP_ROOT（进程的工作目录）、CONTENT_DIR（内容目录）。
 * 内容仍是单源在仓库里：`scripts/pack.mjs` 把 content/ 与 docs/citations.csv 复制进部署产物，
 * 运行时读的是同一份文件的落点，不是另立一份可改的副本。
 */
export const ROOT = process.env.APP_ROOT ?? process.cwd();
export const CONTENT_DIR = process.env.CONTENT_DIR ?? path.join(ROOT, 'content');
