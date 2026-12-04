import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import type { Lang } from './i18n';
import { CONTENT_DIR } from './paths';

/**
 * 语言与文件布局（T2.6）：中文母版是单源，英文是"成对补齐"的镜像文件。
 *   content/lessons/<discipline>/<id>.mdx            母版
 *   content/en/lessons/<discipline>/<id>.mdx         英文对照（同一 id、同一字段）
 *   content/quizzes/<discipline>/<id>.json           母版题库
 *   content/en/quizzes/<discipline>/<id>.json        英文题库（同题数、同答案下标）
 * 镜像不存在时回落到母版（页面显示"待补齐"提示），所以 en 页不会坏。
 * paired 字段表示这一页用的是真正的对照文件，不是母版的回落。
 */
export type LangCode = Lang;

export type Media = {
  name: string;
  type: 'svg' | 'video' | 'audio' | 'lab' | 'model';
  src: string;
  caption?: string;
  source?: string;
  license?: string;
};

export type Lesson = {
  id: string;
  title: { zh: string; en: string };
  level: string;
  discipline: string;
  build: string | null;
  stage: string | null;
  prereqs: string[];
  media: Media[];
  quiz: string | null;
  hands_on: { materials: string[]; steps: string[]; expected: string } | null;
  pitfalls: string[];
  citations: { title: string; url: string; license: string }[];
  status: string;
  updated: string;
  body: string;
  /** true = 这一页用的是真正的语言对照文件（T2.6）；false = 回落到中文母版 */
  paired?: boolean;
};

export type Build = {
  slug: string;
  title: { zh: string; en: string };
  target: string;
  level_range: string;
  why?: string;
  stages: { slug: string; title: { zh: string; en: string }; deliverable: string; learn: string[]; materials: string[] }[];
  body: string;
};

/** 阶段大纲（建造线的中间层：建造线 → 阶段 → 章节） */
export type Stage = {
  build: string;
  slug: string;
  title: { zh: string; en: string };
  deliverable: string;
  hours: number;
  discipline: string;
  lessons: string[];
  figures: number;
  /** 大纲正文（按 "### <lesson id>" 分块，每块含状态、要点、插图计划） */
  body: string;
  blocks: Record<string, string>;
};

export type QuizQuestion = {
  id: string;
  question: string;
  options: string[];
  answer: number;
  explain: string;
};

export type Term = { id: string; zh: string; en: string; short: string; lessons: string[] };

/** 项目页（T1.8）：BOM、装配步骤、验收标准、常见失败都是结构化数据，页面由数据渲染 */
export type BomRow = {
  item: string;
  spec: string;
  qty: number;
  unit_price: number;
  alt: string;
  source: string;
};

export type Project = {
  slug: string;
  title: { zh: string; en: string };
  build: string;
  tier: string;
  budget: Record<string, string>;
  tiers: { key: string; range: string; includes: string; difference: string }[];
  bom: BomRow[];
  bom_total: number;
  assembly: { step: string; check: string }[];
  acceptance: { item: string; number: string; method: string; repeats: string }[];
  common_failures: { layer: string; symptom: string; criterion: string; chapter: string }[];
  chapters: string[];
  citations: { title: string; url: string; license: string }[];
  status: string;
  updated: string;
  body: string;
};

/**
 * 进程内快照（T2.2 迁移口径）：每个文件每进程读一次。
 * 构建时读一次生成预渲染页，请求时不再重复读同一份文件 —— 这是 Vercel 的 CPU 上限与自托管的
 * 缓存层共同的前提。口径：快照只在进程内，内容变化靠重新构建（重新部署或重启进程），
 * 不靠在线重验证；改了内容文件而不重启进程，读到的还是上一份快照。
 */
const parsedFiles = new Map<string, { data: Record<string, any>; content: string }>();

function parse(file: string): { data: Record<string, any>; content: string } {
  const hit = parsedFiles.get(file);
  if (hit) return hit;
  const got = matter(fs.readFileSync(file, 'utf8'));
  parsedFiles.set(file, got);
  return got;
}

const parsedJson = new Map<string, any>();

function readJson(file: string): any {
  const hit = parsedJson.get(file);
  if (hit) return hit;
  const got = JSON.parse(fs.readFileSync(file, 'utf8'));
  parsedJson.set(file, got);
  return got;
}

const parsedAssets = new Map<string, Buffer | null>();

/**
 * 图示与媒体文件的读取也走同一份快照：MediaBlock 与 `/assets/*` 路由读的是同一个仪器，
 * 不能各自读盘（读法不同就会在同一页上给出两个读数）。文件不存在返回 null。
 */
export function readAsset(rel: string): Buffer | null {
  const file = path.join(CONTENT_DIR, rel);
  const hit = parsedAssets.get(file);
  if (hit !== undefined) return hit;
  const got = fs.existsSync(file) ? fs.readFileSync(file) : null;
  parsedAssets.set(file, got);
  return got;
}

/**
 * 资产路径清单（由内容目录算出）。口径：预渲染清单不能另立一份可改的清单，
 * 所以 `/assets/*` 路由要预渲染的路径也从这里读，与冒烟断言读的是同一组文件。
 * 返回值相对 `content/assets`（不是相对内容根）：`/assets/` 这一段是路由本身，
 * 所以 URL 段 = 这里的相对路径；写成相对内容根会把 `assets/` 数两遍（实测：产物落在
 * `assets/assets/...`，真实请求读不到，线上 404）。
 * 两种跑法的文件来源不同（所以读数分开记）：自托管在请求时读 CONTENT_DIR（实测本地 `.next` 有 134 份产物）；
 * Vercel 把这条路由判为函数（实测 manifest：assets 条目 `type=lambda`、`prerender` 为空），
 * 函数里只带 import 图里的文件，所以 `content/` 要靠 next.config 的 tracing include 随产物走。
 * 两条跑法读的是同一组文件，所以清单只能有一处算法。
 */
export function listAssetPaths(): string[] {
  const dir = path.join(CONTENT_DIR, 'assets');
  if (!fs.existsSync(dir)) return [];
  const walk = (d: string): string[] =>
    fs.readdirSync(d, { withFileTypes: true }).flatMap((e) =>
      e.isDirectory()
        ? walk(path.join(d, e.name))
        : [path.relative(dir, path.join(d, e.name)).split(path.sep).join('/')],
    );
  return walk(dir).sort();
}

export function listBuilds(): Build[] {
  const dir = path.join(CONTENT_DIR, 'builds');
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir)
    .filter((f) => f.endsWith('.md'))
    .map((f) => {
      const { data, content } = parse(path.join(dir, f));
      return { ...data, body: content } as Build;
    })
    .sort((a, b) => a.slug.localeCompare(b.slug));
}

export function readBuild(slug: string): Build | null {
  const file = path.join(CONTENT_DIR, 'builds', `${slug}.md`);
  if (!fs.existsSync(file)) return null;
  const { data, content } = parse(file);
  return { ...data, body: content } as Build;
}

/** 章节按 id 定位，跨学科目录扫描；lang='en' 时优先英文对照，缺失则回落母版 */
function readLessonIn(dir: string, id: string): Lesson | null {
  if (!fs.existsSync(dir)) return null;
  for (const discipline of fs.readdirSync(dir)) {
    const file = path.join(dir, discipline, `${id}.mdx`);
    if (fs.existsSync(file)) {
      const { data, content } = parse(file);
      return { ...data, body: content } as Lesson;
    }
  }
  return null;
}

export function readLesson(id: string, lang: LangCode = 'zh'): Lesson | null {
  if (lang === 'en') {
    const pair = readLessonIn(path.join(CONTENT_DIR, 'en', 'lessons'), id);
    if (pair) return { ...pair, paired: true };
  }
  const master = readLessonIn(path.join(CONTENT_DIR, 'lessons'), id);
  return master ? { ...master, paired: false } : null;
}

export function listLessons(lang: LangCode = 'zh'): Lesson[] {
  const dir = path.join(CONTENT_DIR, 'lessons');
  if (!fs.existsSync(dir)) return [];
  const out: Lesson[] = [];
  for (const discipline of fs.readdirSync(dir)) {
    const d = path.join(dir, discipline);
    if (!fs.statSync(d).isDirectory()) continue;
    for (const f of fs.readdirSync(d)) {
      if (!f.endsWith('.mdx')) continue;
      const { data, content } = parse(path.join(d, f));
      const master = { ...data, body: content, paired: false } as Lesson;
      if (lang === 'en') {
        const pairFile = path.join(CONTENT_DIR, 'en', 'lessons', discipline, f);
        if (fs.existsSync(pairFile)) {
          const p = parse(pairFile);
          out.push({ ...p.data, body: p.content, paired: true } as Lesson);
          continue;
        }
      }
      out.push(master);
    }
  }
  return out.sort((a, b) => a.id.localeCompare(b.id));
}

/** 大纲正文按 "### <lesson id>" 分块，锚点即章节 id（与 slugify(id) 相同） */
function outlineBlocks(content: string): Record<string, string> {
  const blocks: Record<string, string> = {};
  for (const part of content.split(/\r?\n### /).slice(1)) {
    const [heading, ...rest] = part.split(/\r?\n/);
    blocks[heading.split('（')[0].trim()] = rest.join('\n').trim();
  }
  return blocks;
}

export function listStages(buildSlug: string): Stage[] {
  const dir = path.join(CONTENT_DIR, 'stages', buildSlug);
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir)
    .filter((f) => f.endsWith('.md'))
    .map((f) => {
      const { data, content } = parse(path.join(dir, f));
      return { ...data, body: content, blocks: outlineBlocks(content) } as Stage;
    })
    .sort((a, b) => a.slug.localeCompare(b.slug));
}

export function readStage(buildSlug: string, slug: string): Stage | null {
  const file = path.join(CONTENT_DIR, 'stages', buildSlug, `${slug}.md`);
  if (!fs.existsSync(file)) return null;
  const { data, content } = parse(file);
  return { ...data, body: content, blocks: outlineBlocks(content) } as Stage;
}

export function readQuiz(quizPath: string | null): QuizQuestion[] {
  if (!quizPath) return [];
  const file = path.join(CONTENT_DIR, quizPath);
  if (!fs.existsSync(file)) return [];
  const raw = readJson(file);
  return raw.questions ?? [];
}

export function readGlossary(): Term[] {
  const file = path.join(CONTENT_DIR, 'glossary', 'terms.json');
  if (!fs.existsSync(file)) return [];
  return readJson(file);
}

function asProject(data: Record<string, any>, body: string): Project {
  // gray-matter 把 2026-12-01 解析成 Date，页面渲染前要归一成字符串
  return { ...data, updated: String(data.updated), body } as Project;
}

export function listProjects(): Project[] {
  const dir = path.join(CONTENT_DIR, 'projects');
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir)
    .filter((f) => f.endsWith('.md'))
    .map((f) => {
      const { data, content } = parse(path.join(dir, f));
      return asProject(data, content);
    })
    .sort((a, b) => a.slug.localeCompare(b.slug));
}

export function readProject(slug: string): Project | null {
  const file = path.join(CONTENT_DIR, 'projects', `${slug}.md`);
  if (!fs.existsSync(file)) return null;
  const { data, content } = parse(file);
  return asProject(data, content);
}

/** BOM 合计由行计算（不手工维护），校验脚本比对声明值与计算值 */
export function bomTotal(rows: BomRow[]): number {
  return Math.round(rows.reduce((s, r) => s + r.qty * r.unit_price, 0) * 100) / 100;
}

/** 8 条建造线（M1 先做 B3，其余在 M2 按顺序产出） */
export const PLANNED_BUILDS = [
  { slug: 'b1-board-lights', title: { zh: '会亮的板子', en: 'The Board That Lights Up' } },
  { slug: 'b2-motion-linkage', title: { zh: '会动的机构', en: 'The Linkage That Moves' } },
  { slug: 'b3-vehicle', title: { zh: '会走的小车', en: 'The Robot That Moves' } },
  { slug: 'b4-arm', title: { zh: '会抓的机械臂', en: 'The Arm That Grasps' } },
  { slug: 'b5-vision', title: { zh: '会看的机器人', en: 'The Robot That Sees' } },
  { slug: 'b6-navigation', title: { zh: '会导航的机器人', en: 'The Robot That Navigates' } },
  { slug: 'b7-embodied', title: { zh: '会思考的机器人', en: 'The Robot That Learns' } },
  { slug: 'b8-industrial', title: { zh: '工业级落地', en: 'Industrial Deployment' } },
];

/** 交互实验室清单（M0 只有 pid-sandbox，M3 补 12 个） */
export const LABS = [
  { slug: 'pid-sandbox', title: { zh: 'PID 调参沙盘', en: 'PID Sandbox' }, priority: 'P0' },
];

/** 依赖图（content/graph/*.json）：章节 id → 所属建造线与阶段，用于链接与状态判断 */
export type GraphNode = {
  id: string;
  build: string;
  stage: string;
  level: string;
  discipline: string;
  prereqs: string[];
  status: 'produced' | 'planned';
};

export function graphNodes(): GraphNode[] {
  const dir = path.join(CONTENT_DIR, 'graph');
  if (!fs.existsSync(dir)) return [];
  const out: GraphNode[] = [];
  for (const f of fs.readdirSync(dir)) {
    if (!f.endsWith('.json')) continue;
    const data = readJson(path.join(dir, f));
    for (const n of data.nodes) {
      out.push({
        id: n.id,
        build: data.build,
        stage: n.stage,
        level: n.level,
        discipline: n.discipline,
        prereqs: n.prereqs,
        status: readLesson(n.id) ? 'produced' : 'planned',
      });
    }
  }
  return out;
}

export function locateLesson(id: string): GraphNode | null {
  return graphNodes().find((n) => n.id === id) ?? null;
}

/** 依赖深度（1 = 无前置）·用于「最短可学顺序」；防御环，遇到环按 1 计 */
export function graphDepth(input: GraphNode[] = graphNodes()): { node: GraphNode; depth: number }[] {
  const nodes = input;
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const memo = new Map<string, number>();
  const depth = (id: string, seen: Set<string>): number => {
    if (memo.has(id)) return memo.get(id)!;
    if (seen.has(id)) return 1;
    seen.add(id);
    const n = byId.get(id);
    const d = 1 + Math.max(0, ...(n?.prereqs ?? []).map((p) => depth(p, seen)));
    memo.set(id, d);
    return d;
  };
  return nodes.map((n) => ({ node: n, depth: depth(n.id, new Set()) }));
}

export function contentStats() {
  const lessons = listLessons();
  const builds = listBuilds();
  return {
    builds: builds.length,
    projects: listProjects().length,
    lessons: lessons.length,
    stages: builds.reduce((n, b) => n + listStages(b.slug).length, 0),
    terms: readGlossary().length,
    labs: LABS.length,
    media: lessons.reduce((n, l) => n + (l.media?.length ?? 0), 0),
    quizQuestions: lessons.reduce((n, l) => n + readQuiz(l.quiz).length, 0),
  };
}
