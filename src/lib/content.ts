import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';

const CONTENT_DIR = path.join(process.cwd(), 'content');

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

function parse(file: string): { data: Record<string, any>; content: string } {
  return matter(fs.readFileSync(file, 'utf8'));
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

/** 章节按 id 定位，跨学科目录扫描 */
export function readLesson(id: string): Lesson | null {
  const dir = path.join(CONTENT_DIR, 'lessons');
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

export function listLessons(): Lesson[] {
  const dir = path.join(CONTENT_DIR, 'lessons');
  if (!fs.existsSync(dir)) return [];
  const out: Lesson[] = [];
  for (const discipline of fs.readdirSync(dir)) {
    const d = path.join(dir, discipline);
    if (!fs.statSync(d).isDirectory()) continue;
    for (const f of fs.readdirSync(d)) {
      if (!f.endsWith('.mdx')) continue;
      const { data, content } = parse(path.join(d, f));
      out.push({ ...data, body: content } as Lesson);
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
  const raw = JSON.parse(fs.readFileSync(file, 'utf8'));
  return raw.questions ?? [];
}

export function readGlossary(): Term[] {
  const file = path.join(CONTENT_DIR, 'glossary', 'terms.json');
  if (!fs.existsSync(file)) return [];
  return JSON.parse(fs.readFileSync(file, 'utf8'));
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
    const data = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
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

export function contentStats() {
  const lessons = listLessons();
  return {
    builds: listBuilds().length,
    lessons: lessons.length,
    terms: readGlossary().length,
    labs: LABS.length,
    media: lessons.reduce((n, l) => n + (l.media?.length ?? 0), 0),
    quizQuestions: lessons.reduce((n, l) => n + readQuiz(l.quiz).length, 0),
  };
}
