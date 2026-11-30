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
```

已交付：17 章正文 + 47 张 SVG + 17 章题库（117 题）+ 74 条术语 + 项目页（BOM 17 行 · 三档预算）+ 知识图谱页 + 全文搜索 + PID 沙盘。四道闸门当前全绿（validate 0 警告 0 错误 · 引用 86 条 · 死链 0 · smoke 全过），`npx tsc --noEmit` 干净、`npm run build` 通过。

配色：6 色体系走 CSS 变量，深色模式跟随系统偏好（也可给 `<html>` 加 `.dark` 手动开关）；代码块是 Shiki 双主题输出，颜色由 `--code-ink` 决定。

注意：`npm run build` 与 `npm run dev` 共用 `.next`，两者同时运行会互相污染缓存 —— 跑构建前先停 dev server（或删 `.next`）。

## 当前待办

- M2：英文正文按"中文先行、成对补齐"（17 章的 en 对照页），每周 20 章的节奏按 `docs/velocity-report.md` 的实测口径排产（人工基线未测）。
- T1.5 的第二个交互演示（H 桥电路仿真）排在 M3；11 个 Lab 全部排在 M3。
- 部件百科、工具箱排在 M2；数据库、账户、后台排在 M4/M5。
- TTS 音频与自制短视频推迟到 M2/M3（M1 只做 SVG + 外链视频）。
- 已部署目标为 Vercel（尚未执行）；GitHub 远端尚未创建——M6 的 PR 修订流程需要先把内容仓库推到 GitHub。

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
docs/               design-spec.md（视觉与内容规范）、citations.csv（引用与许可登记）
scripts/            validate.mjs（校验）, build-index.mjs（索引与依赖图）, sync-citations.mjs（引用登记）, smoke.mjs（冒烟测试）, velocity.mjs（耗时报告）
```

## 章节的 7 段结构（固定）

1. 一句话概念 · 2. 为什么要学 · 3. 核心概念 · 4. 图示与交互 · 5. 动手实验 · 6. 自测 · 7. 常见坑与排错 · 8. 来源与许可

MDX 里可用的自定义标签：`<Callout type="tip|why|pitfall|warn">`、`<Figure name="…"/>`（对应 frontmatter.media）、`<HandsOn />`、`<Quiz />`、`<Lab name="…"/>`。

TOC 锚点由 `src/lib/slug.ts` 生成（7 段标题固定，slug 在 TOC 与 MDX 标题之间共用），冒烟测试会校验锚点一致性。
