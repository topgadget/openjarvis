# RoboCamp

面向初学者的机器人设计与制造学习站。主导航是"建造主线"（先决定造什么，再倒推要学什么），次导航是"学科板块 + 知识图谱"。

完整计划见 [`PLAN.md`](./PLAN.md)，执行模块与排期见 [`EXECUTION.md`](./EXECUTION.md)。

## 当前状态：M1 已完成（B3 可测试版）

```bash
npm install
npm run validate   # 内容 schema 与引用校验（含阶段大纲与项目页）
npm run index      # 内容索引与依赖图（死链检查）
npm run dev        # http://localhost:3000
npm run build      # 生产构建（含类型检查）；与 dev 共用 .next，跑前先停 dev
npm start          # 用生产构建起服务器（当前可测试版就是这么跑的）
npm run smoke      # 冒烟测试（48 条路由 + 84 项断言，含跨文件数字一致性）
npm run velocity   # 由 git 时间戳与 diff 生成 docs/velocity-report.md
npm run log        # 由 git 提交与 name-status 生成 docs/log.md（工作日志，不能手写）
```

已交付：17 章正文 + 47 张 SVG + 17 章题库（117 题）+ 74 条术语 + 项目页（BOM 17 行 · 三档预算）+ 知识图谱页 + 全文搜索 + PID 沙盘。四道闸门当时全绿（validate 0 警告 0 错误 · 引用 86 条 · 死链 0 · smoke 全过），`npx tsc --noEmit` 干净、`npm run build` 通过。

进度（T2.2 批 14 · `942d9d5` · 2026-12-02）：8 条线大纲齐全，已产出 59 章（英文对照 59/59）· 103 张图示 · 74 条术语 · 45 个阶段页 · 192 条引用 · 死链 0。四道闸门读数（提交前全绿）：validate 59 章 · 警告 85（= 大纲章数，随批次下降）· 错误 0；sync-citations 192 条（外链 89 · 自制 103）；build-index 59 已产出 + 85 大纲 · 45 阶段 · 1 项目页（BOM 17 行）· 74 术语 · 192 引用 · 死链 0；smoke 187 条路由 + 431 条断言（共 618 项）全过。逐批流水见 [`docs/log.md`](./docs/log.md)（由 `npm run log` 生成），口径与固定数字见 [`EXECUTION.md`](./EXECUTION.md)。

配色：6 色体系走 CSS 变量，深色模式跟随系统偏好（也可给 `<html>` 加 `.dark` 手动开关）；代码块是 Shiki 双主题输出，颜色由 `--code-ink` 决定。

注意：`npm run build` 与 `npm run dev` 共用 `.next`，两者同时运行会互相污染缓存 —— 跑构建前先停 dev server（或删 `.next`）。

## 当前待办

- M2：英文正文按"中文先行、成对补齐"（17 章的 en 对照页），每周 20 章的节奏按 `docs/velocity-report.md` 的实测口径排产（人工基线未测）。
- T1.5 的第二个交互演示（H 桥电路仿真）排在 M3；11 个 Lab 全部排在 M3。
- 部件百科、工具箱排在 M2；数据库、账户、后台排在 M4/M5。
- TTS 音频与自制短视频推迟到 M2/M3（M1 只做 SVG + 外链视频）。
- GitHub 远端尚未创建（仓库按定的：公开、名字 `openjarvis`），Vercel 项目同名 `openjarvis`（先用于测试部署，之后迁到阿里云新加坡）。这一步需要账号授权（本机没有 `gh` / `vercel` CLI，也没有 token），需要的是：GitHub 用户名 + 带 `repo` 权限的 token（建仓库并推），Vercel 的 `VERCEL_TOKEN`。授权前能做的准备工作已做完：`.gitignore` 已排除 `.env*`（保留 `.env.example`）与 `.vercel/`，`vercel.json` 写明框架与构建命令，`.github/workflows/ci.yml` 在 CI 里复跑同一组四道闸门（并按"生成文件不能手改"的口径比对 `docs/citations.csv` 的漂移），`docs/log.md` 与 `docs/velocity-report.md` 的口径不依赖远端；平台层（路径单源、每文件每进程读一次、缓存头单源、预渲染清单由内容算出、Node 主版本三处一致、`/healthz`）也已落地。执行顺序与所需权限见 `docs/deploy.md`；迁移准备清单见 `docs/migration.md`（口径：内容按"构建时快照 + 预渲染"读，两边共用同一份代码，所以迁移换的是进程，不是仪器）。

## 页面路由

`/[lang]` · `/[lang]/builds` · `/[lang]/builds/[slug]`（建造线）· `/[lang]/builds/[slug]/[stage]`（阶段大纲）· `/[lang]/lesson/[slug]`（章节）· `/[lang]/projects` 与 `/[lang]/projects/[slug]`（项目页）· `/[lang]/graph`（知识图谱）· `/[lang]/search`（全文搜索）· `/[lang]/glossary` · `/[lang]/labs` · `/[lang]/disciplines`

未产出的章节在阶段大纲页内可浏览，术语表指向大纲锚点而不是 404。

## 目录

```
content/            内容（MDX + 数据，进 Git）
  builds/           建造线定义（B1–B8）
  stages/           阶段大纲（每阶段一个文件，含章节大纲块）
  graph/            依赖图数据（节点 + prereqs，索引与页面共用）
  lessons/          章节（7 段结构，中英双语 title）
  quizzes/          题库
  glossary/         术语桥（中英对照）
  assets/           svg / audio / video 登记 / 3d
src/
  app/[lang]/       页面（zh / en）
  app/assets/       媒体路由（读取 content/assets）
  components/       Card / Callout / MediaBlock / Quiz / Progress / TOC / HandsOn / PidSandbox
  lib/              content.ts（内容加载）, schema.ts（字段定义）, i18n.ts, mdx.tsx, slug.ts（7 段标题与锚点）
docs/               design-spec.md（视觉与内容规范）、citations.csv（引用与许可登记，脚本生成）、velocity-report.md（耗时报告，脚本生成）、log.md（工作日志，脚本生成）、deploy.md（部署与远端口径）
scripts/            validate.mjs（校验）, build-index.mjs（索引与依赖图）, sync-citations.mjs（引用登记）, smoke.mjs（冒烟测试）, velocity.mjs（耗时报告）, log.mjs（工作日志）
```

## 章节的 7 段结构（固定）

1. 一句话概念 · 2. 为什么要学 · 3. 核心概念 · 4. 图示与交互 · 5. 动手实验 · 6. 自测 · 7. 常见坑与排错 · 8. 来源与许可

MDX 里可用的自定义标签：`<Callout type="tip|why|pitfall|warn">`、`<Figure name="…"/>`（对应 frontmatter.media）、`<HandsOn />`、`<Quiz />`、`<Lab name="…"/>`。

TOC 锚点由 `src/lib/slug.ts` 生成（7 段标题固定，slug 在 TOC 与 MDX 标题之间共用），冒烟测试会校验锚点一致性。
