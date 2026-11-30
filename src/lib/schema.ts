// T0.2 内容 schema（字段定义）。校验实现见 scripts/validate.mjs。
// 每个章节文件 content/lessons/<discipline>/<lesson-id>.mdx 的 frontmatter 必须符合本文件。

export const LEVELS = ['L0', 'L1', 'L2', 'L3', 'L4'];

export const DISCIPLINES = [
  'foundation',        // 数学与工具基础
  'electronics',       // 电工与电子
  'mechanical-design', // 机械设计
  'manufacturing',     // 机械制造
  'electrical-automation', // 电气设计与自动化
  'sensing',           // 感知与传感器
  'programming-control', // 程序控制
  'ai',                // AI 与智能控制
  'integration',       // 系统集成与项目实战
];

/**
 * lesson frontmatter
 * id: string              小写 kebab-case，与文件名一致
 * title: { zh: string, en: string }
 * level: L0-L4
 * discipline: DISCIPLINES 之一
 * build: string | null    所属建造线（B1-B8），如 b3-vehicle
 * stage: string | null    所属阶段 slug
 * prereqs: string[]       前置章节 id
 * media: { type, src, caption, source?, license? }[]
 *   type: svg | video | audio | lab | model
 *   src: content/assets/... 路径，或外链 URL（lab 用 lab slug）
 * quiz: string | null     题库文件（content/quizzes/<discipline>/<lesson-id>.json）
 * hands_on: { materials: string[], steps: string[], expected: string } | null
 * pitfalls: string[]
 * citations: { title, url, license }[]
 * status: draft | review | published
 * updated: YYYY-MM-DD
 */
export const REQUIRED_LESSON_FIELDS = [
  'id', 'title', 'level', 'discipline', 'prereqs', 'media', 'quiz',
  'hands_on', 'pitfalls', 'citations', 'status', 'updated',
];

/** build frontmatter */
export const REQUIRED_BUILD_FIELDS = ['slug', 'title', 'target', 'stages', 'level_range'];

/** quiz json */
export const QUIZ_QUESTION_FIELDS = ['id', 'question', 'options', 'answer', 'explain'];
