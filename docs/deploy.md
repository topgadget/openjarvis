# 部署与远端（M6 前需要，尚未执行）

当前状态：只有本地仓库（提交数与最新 hash 由 `docs/log.md` 第 2 节给出，不在这里写死），**没有远端、没有部署**。这一步卡在一个事实上：本机没有 `gh` 与 `vercel` CLI，也没有任何 token，所以"设置 GitHub 与 Vercel"需要账号授权，不能由脚本自己完成。

## 1. 需要用户给的两样东西

| 项 | 需要 | 拿到后我做什么 |
|---|---|---|
| GitHub | 用户名 + 带 `repo` 权限的 token（PAT 或 fine-grained 含 Contents: Read/Write） | 建仓库（名字建议 `robocamp`，可见性由用户定）→ `git remote add origin https://github.com/<用户>/robocamp.git` → 推 `master` → 确认 `.github/workflows/ci.yml` 被识别 |
| Vercel | `VERCEL_TOKEN`（team 与 project 名可留默认） | `npx vercel link`（写 `.vercel/`，已被 `.gitignore` 排除）→ `npx vercel deploy --prod`（构建走 `npm run build`） |

没有 token 时能做的准备工作已做完：`vercel.json`（framework / buildCommand / installCommand）、`.gitignore` 排除 `.env*`（保留 `.env.example`）、`.github/workflows/ci.yml`（四道闸门 + 生成文件漂移检查）。

## 2. 口径

- **生成文件不进 CI 的可信区**：`docs/citations.csv`、`content/index.json`、`docs/velocity-report.md`、`docs/log.md` 都是脚本产物。Vercel 构建会重跑 `build-index` 与 `sync-citations`（`npm run build` 的脚本顺序里就有），所以线上读到的引用与索引是构建时算出来的，不是工作区里那份的副本。CI 里加了一条 `git diff --exit-code docs/citations.csv`：手改过就失败。
- **冒烟跑在生产服务器上**（`BASE` 默认 `http://localhost:3000`，CI 里 `npm start` 后跑）。dev 服务器的静态资源路由对普通 fetch 返回 400（浏览器拿 200），所以冒烟不能对 dev 跑——这条是已记录的坑，CI 按生产口径写。
- **密钥与本地状态不进 Git**：`.env*`、`.vercel/`、`node_modules/`、`.next/`、`content/index.json`、`tsconfig.tsbuildinfo`。`.env.example` 只写变量名与用途，不写值。
- **许可口径不因部署改变**：自制内容 CC BY 4.0，外链按 Commons 文件页逐字节登记（`docs/citations.csv`）。部署页只是把同一组内容换一种投递方式，不产生新的许可。
- **仓库默认分支**：现有提交在 `master`。建远端时如果 GitHub 默认 `main`，以远端为准并把本地分支改名（`git branch -m master main`），两条分支名不能并存——否则 CI 的 `branches:` 与推送目标会指向不同的分支。

## 3. 拿到授权后的执行顺序

```bash
# GitHub
git remote add origin https://github.com/<用户>/robocamp.git
git branch -m master main          # 与远端默认分支一致
git push -u origin main

# Vercel（Next.js 自动识别，vercel.json 已写明构建命令）
npx vercel link --token "$VERCEL_TOKEN"        # 只写 .vercel/，不进 Git
npx vercel deploy --prod --token "$VERCEL_TOKEN"
```

上线后要复跑一次冒烟（把 `BASE` 指到线上域名），路由数与断言数必须与本地那次一致——本地绿与线上绿是两次读数，不能合并成一条。
