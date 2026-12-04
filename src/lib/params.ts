import { LANGS } from './i18n';
import { LABS, listAssetPaths, listBuilds, listLessons, listProjects, listStages } from './content';

/**
 * 预渲染清单（迁移准备）：路由清单从内容算，不另立一份可改的清单。
 * 口径·冒烟里的 PAGES 是断言用的路由清单，这里的清单是构建时生成 HTML 用的清单，
 * 两者必须从同一组内容读（都走 content.ts 的同一份快照），不能各自数一遍。
 * 搜索页不进这里：它按 query 走请求，天然是动态页。
 */
const langs = LANGS.map((lang) => ({ lang }));

export function langParams() {
  return langs;
}

export function lessonParams() {
  const ids = listLessons().map((l) => l.id);
  return langs.flatMap((p) => ids.map((slug) => ({ ...p, slug })));
}

export function buildParams() {
  const slugs = listBuilds().map((b) => b.slug);
  return langs.flatMap((p) => slugs.map((slug) => ({ ...p, slug })));
}

export function stageParams() {
  return langs.flatMap((p) =>
    listBuilds().flatMap((b) => listStages(b.slug).map((s) => ({ ...p, slug: b.slug, stage: s.slug }))),
  );
}

export function projectParams() {
  const slugs = listProjects().map((p2) => p2.slug);
  return langs.flatMap((p) => slugs.map((slug) => ({ ...p, slug })));
}

export function labParams() {
  return langs.flatMap((p) => LABS.map((lab) => ({ ...p, slug: lab.slug })));
}

/**
 * 资产路径（`/assets/[...path]`）：从内容目录算，不手写第二份清单。
 * 口径·`listAssetPaths()` 的相对路径就是 URL 里 `/assets/` 之后那几段（它相对 `content/assets`），
 * 所以这里不能再补 `assets/`——补了就与路由里的 `assets/` 前缀数两遍。
 * 这条清单只给路径；文件从哪来按跑法不同（Vercel 靠 next.config 的 tracing include 随产物走，
 * 自托管靠 scripts/pack.mjs 复制），所以两条跑法读的是同一组文件，清单只能有一处算法。
 */
export function assetParams() {
  return listAssetPaths().map((rel) => ({ path: rel.split('/') }));
}
