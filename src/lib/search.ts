import {
  listBuilds,
  listLessons,
  listProjects,
  listStages,
  readGlossary,
  type Build,
  type LangCode,
  type Lesson,
  type Project,
  type Term,
} from './content';
import { pick } from './i18n';

/**
 * 全文搜索索引（T1.10）：由内容扫描生成，不另建索引文件。
 * 口径·每个可搜索单元（章节、建造线、阶段、项目页、术语）都是一条文档；
 * 搜索是「每个词都必须出现」的与查询，标题命中权重高于正文命中。
 * 语言（T2.6）·文档取当前语言的版本——章节用英文对照页，没有对照页时回落到中文母版，
 * 所以 en 搜索不会因缺页漏内容，而 zh 搜索的命中数不受对照页影响（可复现）。
 */
export type SearchDoc = {
  type: 'lesson' | 'build' | 'stage' | 'project' | 'term';
  id: string;
  title: string;
  path: string;
  text: string;
};

export type SearchHit = { doc: SearchDoc; score: number; snippet: string };

function stringsOf(value: any, out: string[] = []): string[] {
  if (typeof value === 'string') out.push(value);
  else if (Array.isArray(value)) for (const v of value) stringsOf(v, out);
  else if (value && typeof value === 'object') for (const v of Object.values(value)) stringsOf(v, out);
  return out;
}

function docFrom(kind: SearchDoc['type'], id: string, title: string, path: string, value: any): SearchDoc {
  return { type: kind, id, title, path, text: stringsOf(value).join(' ') };
}

export function searchDocs(lang: LangCode = 'zh'): SearchDoc[] {
  const docs: SearchDoc[] = [];

  for (const l of listLessons(lang)) {
    docs.push(docFrom('lesson', l.id, pick(lang, l.title), `/lesson/${l.id}`, [l.body, l.pitfalls, l.hands_on, l.media, l.citations]));
  }
  for (const b of listBuilds()) {
    docs.push(docFrom('build', b.slug, pick(lang, b.title), `/builds/${b.slug}`, [b.body, b.target, b.why, b.stages]));
    for (const s of listStages(b.slug)) {
      docs.push(docFrom('stage', `${b.slug}/${s.slug}`, pick(lang, s.title), `/builds/${b.slug}/${s.slug}`, [s.body, s.deliverable]));
    }
  }
  for (const p of listProjects()) {
    docs.push(docFrom('project', p.slug, pick(lang, p.title), `/projects/${p.slug}`, [p.body, p.bom, p.assembly, p.acceptance, p.common_failures]));
  }
  for (const term of readGlossary()) {
    docs.push(docFrom('term', term.id, lang === 'en' ? term.en : term.zh, `/glossary#${term.id}`, [term.zh, term.en, term.short, term.lessons]));
  }

  return docs;
}

function occurrences(hay: string, needle: string): number {
  let n = 0;
  let i = hay.indexOf(needle);
  while (i >= 0) {
    n++;
    i = hay.indexOf(needle, i + needle.length);
  }
  return n;
}

function snippet(doc: SearchDoc, token: string): string {
  const lower = doc.text.toLowerCase();
  const at = lower.indexOf(token);
  if (at < 0) return doc.text.slice(0, 120);
  const start = Math.max(0, at - 60);
  const end = Math.min(doc.text.length, at + token.length + 70);
  return `${start > 0 ? '…' : ''}${doc.text.slice(start, end)}${end < doc.text.length ? '…' : ''}`;
}

export function runSearch(query: string, lang: LangCode = 'zh', limit = 25): SearchHit[] {
  const tokens = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!tokens.length) return [];

  const hits: SearchHit[] = [];
  for (const doc of searchDocs(lang)) {
    const title = doc.title.toLowerCase();
    const body = doc.text.toLowerCase();
    let score = 0;
    let complete = true;
    for (const token of tokens) {
      const inTitle = occurrences(title, token);
      const inBody = occurrences(body, token);
      if (inTitle + inBody === 0) {
        complete = false;
        break;
      }
      score += inTitle * 5 + inBody;
    }
    if (complete) hits.push({ doc, score, snippet: snippet(doc, tokens[0]) });
  }

  const order: Record<SearchDoc['type'], number> = { lesson: 0, project: 1, term: 2, build: 3, stage: 4 };
  return hits
    .sort((a, b) => b.score - a.score || order[a.doc.type] - order[b.doc.type] || a.doc.id.localeCompare(b.doc.id))
    .slice(0, limit);
}

export function searchPath(lang: string, doc: SearchDoc): string {
  return `/${lang}${doc.path}`;
}

export type SearchableCounts = Record<SearchDoc['type'], number>;

export function searchCounts(lang: LangCode = 'zh'): SearchableCounts {
  const counts: SearchableCounts = { lesson: 0, build: 0, stage: 0, project: 0, term: 0 };
  for (const doc of searchDocs(lang)) counts[doc.type]++;
  return counts;
}
