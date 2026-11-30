# 视觉与内容规范（T0.5）

## 1. 6 色体系（可主题化）

| token | 用途 | 亮色 | 暗色 |
|---|---|---|---|
| `--c-paper` | 页面背景 | `#f7f6f2` | `#12161b` |
| `--c-panel` | 卡片/面板 | `#ffffff` | `#171c22` |
| `--c-ink` | 文字与线条 | `#171c22` | `#e9e7e2` |
| `--c-muted` | 次要文字、图注 | `#6b7280` | `#98a1ad` |
| `--c-accent` | 主强调（正确、完成、结果） | `#2f6f4f` | `#6fbf8e` |
| `--c-signal` | 信号/链接/流程 | `#2f5f8f` | `#7fb3e0` |
| `--c-warn` | 元件与提醒（电阻、能量） | `#b8740f` | `#e0a24a` |
| `--c-danger` | 错误、过流、危险区 | `#a13b3b` | `#e07a72` |

规则：颜色只表达**语义**，不做装饰。同一含义全站一致（例如 warn 永远表示"元件/能量"，danger 永远表示"超限/危险"）。

## 2. 排版

- 正文 15.5px / 行高 1.75，最大宽度 520 汉字宽（阅读列宽），段 ≤ 4 行。
- 二级标题用于 7 段结构，编号固定 `1.`–`8.`。
- 代码与公式用等宽字体；公式走 KaTeX（M1 起接入）。
- 术语首次出现给英文对照，并在术语表登记。

## 3. SVG 插图规范

- 2px 描边、无阴影、无填充色块（除非表示能量/危险区）。
- 线条颜色用 CSS 变量（`var(--c-ink)` 等），保证暗色模式可用。
- 字体 13px 等宽，标注写"数值 + 单位"，不写形容词。
- 命名：`content/assets/svg/<discipline>/<concept>.svg`；一个概念一个文件。
- 每张图必须有 caption（图注）与 license（自制默认 CC BY 4.0）。

## 4. 交互演示规范

- 每个 Lab 独立 URL（`/labs/<slug>`），可嵌入章节页。
- 必须有：参数控件 + 现象曲线/图形 + 300–500 字讲解 + 参数–现象对照表。
- 移动端降级为静态 SVG + 文字说明。

## 5. 媒体与许可

- 视频/音频只登记 URL 与许可，不抓取原文。
- `citations` 字段是强制的；自制内容写 `source: 自制`、`license: CC BY 4.0`。
- 许可登记表（`docs/citations.csv`）在 M1 建立，可导出。

## 6. 命名与目录

```
content/builds/<build-slug>.md
content/stages/<build-slug>/<stage-slug>.md（M1 起）
content/lessons/<discipline>/<lesson-id>.mdx
content/quizzes/<discipline>/<lesson-id>.json
content/components/<category>/<item>.md
content/glossary/terms.json
content/assets/{svg,video,audio,3d}/<discipline>/
```
- 所有 slug 小写 kebab-case，且与 frontmatter `id` 一致。
- 章节 id 前缀用建造线编号（如 `b3-01-...`），便于排序与检索。
