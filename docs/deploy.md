# 部署与远端（GitHub 已通，Vercel 待授权）

当前状态：远端已建立并推上（`main`），CI 第一次读数全绿——具体读数不在这里写死，记在那一次的 commit message 里，日志第 4 节能读到。Vercel 还没部署：`VERCEL_TOKEN` 是空的，所以这一步仍卡在账号授权。仓库名按用户定的：公开、名字 `openjarvis`；Vercel 项目与仓库同名。提交数与最新 hash 由 `docs/log.md` 第 2 节给出，不在这里写死。

## 1. 需要用户给的两样东西

| 项 | 需要 | 拿到后我做什么 |
|---|---|---|
| GitHub | 用户名 + fine-grained token（Permissions: Contents: Read and write **加 Workflow: Read and write**，Repository access 只选 openjarvis）——已给且已执行 | 仓库由用户在网页上建（空仓库，不勾 README/.gitignore/license）→ `git remote add origin https://github.com/<用户>/openjarvis.git` → 推 `main` → 确认 `.github/workflows/ci.yml` 被识别 |
| Vercel | `VERCEL_TOKEN`（team 留默认） | `npx vercel link --project openjarvis`（写 `.vercel/`，已被 `.gitignore` 排除）→ `npx vercel deploy --prod`（构建走 `npm run build`） |

没有 token 时能做的准备工作已做完：`vercel.json`（framework / buildCommand / installCommand）、`.gitignore` 排除 `.env*`（保留 `.env.example`）、`.github/workflows/ci.yml`（四道闸门 + 生成文件漂移检查）。

## 2. 口径

- **生成文件不进 CI 的可信区**：`docs/citations.csv`、`content/index.json`、`docs/velocity-report.md`、`docs/log.md` 都是脚本产物。Vercel 构建会重跑 `build-index` 与 `sync-citations`（`npm run build` 的脚本顺序里就有），所以线上读到的引用与索引是构建时算出来的，不是工作区里那份的副本。CI 里加了一条 `git diff --exit-code docs/citations.csv`：手改过就失败。
- **冒烟跑在生产服务器上**（`BASE` 默认 `http://localhost:3000`，CI 里 `npm start` 后跑）。dev 服务器的静态资源路由对普通 fetch 返回 400（浏览器拿 200），所以冒烟不能对 dev 跑——这条是已记录的坑，CI 按生产口径写。
- **密钥与本地状态不进 Git**：`.env*`、`.vercel/`、`node_modules/`、`.next/`、`content/index.json`、`tsconfig.tsbuildinfo`。`.env.example` 只写变量名与用途，不写值。
- **token 只在推送那一刻用**：值放 `.env.local`，remote URL 保持不含 token 的干净形式（否则 token 落进 `.git/config`）。fine-grained token 没有建仓权限，所以创建这一步只能由用户在网页上点；要脚本建仓则需 classic PAT 的 `repo` scope。撤销 token 比改文件再删历史干净。
- **推送需要 `workflow` 权限**：首次推送含 `.github/workflows/ci.yml`，fine-grained token 必须勾 `Workflow: Read and write`（只有 `Contents` 会被拒），classic PAT 需 `repo` + `workflow`。第一次推送的实际读数：`remote rejected · refusing to allow a Personal Access Token to create or update workflow .github/workflows/ci.yml without workflow scope`，远端 branches 仍是 0 条——被拒不等于部分推送，仓库内容没变。
- **凭证文件里的变量行只能是 ASCII**：按系统代码页读 UTF-8 时，全角标点的尾字节会把紧随其后的换行当成尾字节吃掉，于是变量被并进注释行、读不到值（这次就是 `）` 后紧跟换行）。值本身不进文档。
- **提交作者**：新提交用用户的 GitHub noreply 邮箱（由用户名经 GitHub API 读出，不在文档里写死），`git config` 只改本仓库。历史提交的作者字段不改写——改写会改变每个提交的 hash，已记录的 hash 与 `docs/log.md` 的读数全部失效。
- **三个读数来源不能合并**：本地（工作区跑四道闸门）、CI（Actions 环境跑同一组脚本）、线上（部署后的服务器跑冒烟）。CI 绿只说明它那个环境绿——引用与索引在 CI 与 Vercel 构建里是重算的，三处读数可以不同，报告时分开列，不能拿一个说另一个也绿。
- **许可口径不因部署改变**：自制内容 CC BY 4.0，外链按 Commons 文件页逐字节登记（`docs/citations.csv`）。部署页只是把同一组内容换一种投递方式，不产生新的许可。
- **仓库默认分支**：现有提交在 `master`。建远端时如果 GitHub 默认 `main`，以远端为准并把本地分支改名（`git branch -m master main`），两条分支名不能并存——否则 CI 的 `branches:` 与推送目标会指向不同的分支。

## 3. 拿到授权后的执行顺序

```bash
# GitHub
git remote add origin https://github.com/<用户>/openjarvis.git
git branch -m master main          # 与远端默认分支一致
git push -u origin main

# Vercel（Next.js 自动识别，vercel.json 已写明构建命令）
npx vercel link --project openjarvis --token "$VERCEL_TOKEN"        # 只写 .vercel/，不进 Git
npx vercel deploy --prod --token "$VERCEL_TOKEN"
```

GitHub 那三条已执行（读数在 commit message 里：第一次被拒缺 `workflow` scope，补权限后成功，CI 的 job 全步骤 success）。Vercel 那两条还没执行。执行之后要跑线上冒烟（把 `BASE` 指到线上域名，`BASE_URL` 也指到它，两者是同一目标但仍是两个读数）。线上冒烟必须读平台层那 7 条：内容目录在函数里读不到时，`CONTENT_DIR` 由 env 给，这条不能靠本地跑通来假定。本地绿、CI 绿、线上绿是三次读数，不能合并成一条。
