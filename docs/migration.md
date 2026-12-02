# 迁移准备（Vercel 测试 → 阿里云 ECS 新加坡）

结论先说：应用层没有任何平台专有依赖（没有 `@vercel/*`、没有数据库、没有外部 API、没有字体网络请求），所以迁移不是"搬数据"，而是换一台机器跑同一条命令。真正会卡的是四处：内容什么时候被读、缓存谁给、运行时配置从哪来、进程与反代谁管。这四处现在按"两边同一份代码"写，迁移的工作量就降成复制粘贴。

## 1. 口径（迁移不改的部分）

- 四道闸门、单源分工、许可登记、生成文件不能手改——换主机不换口径。
- 本地绿与线上绿是两次读数，不能合并成一条（见 `docs/deploy.md`）。文档里不写死会变的数：路由数、断言数、commit hash、价格都不写进散文。
- **迁移会改一条口径**（已改，平台批 P1）：内容从"请求时读文件"改成"构建时读一次、进程内快照、预渲染"，失效只能由重新构建触发（不靠在线重新校验）。这条已记进 `EXECUTION.md`，冒烟断言按快照口径改。

## 2. 已经平台无关，不用准备

| 项 | 现状 |
|---|---|
| 数据 | 无数据库、无用户状态。内容单源在 git，迁移 = 重新部署同一条 commit |
| 字体 | system-ui 与系统等宽字体（`globals.css`），KaTeX CSS 是构建产物 → 没有运行时网络依赖，大陆访问不受字体 CDN 影响 |
| 平台专有 API | 无 `@vercel/*`、无 `next/headers`、无 edge 配置、无 IP/geolocation 读取 |
| 冒烟 | `BASE` 走环境变量（`.env.example`），换目标域名不用改脚本 |
| CI | 同一组四道闸门在 CI 复跑，与提交前人工跑的是同一组脚本 |

## 3. 需要在迁移前准备的（按"迁移时会不会卡"排）

| # | 现状 | 迁移时为什么卡 | 准备动作 | 验收 |
|---|---|---|---|---|
| 1 | 位置单源是 `src/lib/paths.ts`（运行时代码不再写死 `process.cwd()`） | Vercel 的函数只带 import 图里被追踪的文件；动态拼路径读的文件通常不在函数里 → 部署后读不到 content/，页面白或 404。VPS 上则取决于工作目录 | 已实现：`APP_ROOT`/`CONTENT_DIR` 从 env 读，`scripts/pack.mjs` 把 `content/` 与 `docs/citations.csv` 复制进部署产物（`output: 'standalone'` 只在 `STANDALONE=1` 时开） | 两个目标上都能渲染出内联 SVG（不能只看首页）；冒烟断言运行时代码里只有 `paths.ts` 出现 `process.cwd()` |
| 2 | 读法口径是"构建时快照一次 + 进程内缓存"，失效只由重新构建触发 | 每次访问都花 CPU。Vercel 有 Active CPU 月上限（比带宽先到），VPS 上要靠自建缓存 | 已实现：每个文件每进程读一次（`src/lib/content.ts` 的三份缓存），`MediaBlock` 走同一份读法，不另开一次读盘 | 快照与逐文件读取的两条读数并列，不能合并；冒烟断言 `MediaBlock` 没有第二处读盘 |
| 3 | 缓存头的单源是 `src/lib/cache.ts`（`S_MAXAGE`、`NO_STORE`），图示路由发文件时用它 | Vercel 的 CDN 只缓存带缓存头的响应；VPS 上 nginx 对动态上游默认不缓存，要显式加 `proxy_cache` | 已实现：缓存头只有一处定义，图示路由从同一份快照读文件（不另开一次读盘），`proxy_cache_valid` 必须等于 `S_MAXAGE` | 对同一 URL 请求两次，第二次来自缓存（`x-cache` / `cf-cache-status` / nginx `HIT`）；冒烟读响应头与单源相等 |
| 4 | 预渲染清单从内容生成（`src/lib/params.ts`），每个读内容的页声明 `revalidate = false` | 每次访问 = 一次函数调用（prefetch 也算），在 Vercel 是计数项，在 VPS 是进程工作 | 已实现：清单由内容算出，冒烟的 `PAGES` 读同一份内容而不是另抄一份；带 query 的搜索页保持动态、不进清单 | 构建产物里每个已产出章每语言各 1 份 HTML（读数来源是构建产物） |
| 5 | Node 主版本钉在 22：`.nvmrc`、`package.json` 的 `engines.node`、CI 的 `node-version` 三处必须读同一个数 | Shiki 与 KaTeX 的输出随版本变 → 跨机器的"逐字节一致"断言不可比 | 已实现：三处都是 22，冒烟读三处并比它们相等（读数的格必须有捕获组，否则读到的是空） | 同一篇章节在本机与服务器渲染逐字节一致 |
| 6 | `.gitattributes`：`* text=auto eol=lf` + 二进制清单 | Linux 上是 LF、Windows 工作副本是 CRLF → 字节比对类断言在不同机器上结果不同 | 已实现 | CI 里 `git diff --exit-code docs/citations.csv` 在两种工作副本下都过 |
| 7 | `metadataBase` 从 env（`BASE_URL`）读，域名不写进代码 | 换域名后 canonical 与 OG 链接没有单源；搜索页只发相对路径 | 已实现（`src/lib/site.ts`） | 线上页面的 OG 绝对 URL 指向实际域名 |
| 8 | 进程、TLS、反代、监控由 Vercel 白送 | VPS 上这些要自己搭：systemd 单元、nginx 或 Caddy、certbot、日志轮转、健康检查、重启策略 | 已写模板：`deploy/robocamp.service`、`deploy/nginx.conf`（含 `proxy_cache`，`proxy_cache_valid` 与 `S_MAXAGE` 相等）、`/healthz`（不写计数、`no-store`）。还缺 `scripts/deploy.mjs`（从同一条 commit 构建 → rsync → 重启） | 模板与脚本先跑通（本地可用 docker 或空跑校验），迁移时是复制粘贴 |
| 9 | 回滚：Vercel 保留上一次 deployment | VPS 上要把上一次产物留着 | 口径：回滚只认"产物的来源 commit"，不能把两个 commit 的产物混用（内容与索引来自不同批会互相矛盾） | 回滚后复跑四道闸门，读数与来源 commit 的消息一致 |
| 10 | 用量与账单是两边各自的读数 | 并存期间（Vercel 测试 + VPS）容易把两边的数写成一条 | 每月读数分开记：Vercel 用量页 / 阿里云账单；估算一律标注为估算 | 报告里两边各一条，不合并 |

## 4. 成本与限制（2026-12 查证，以官方页为准）

**Vercel Hobby**（个人非商用）：100 GB Fast Data Transfer、1M Edge Requests、1M function invocations、Active CPU 4 CPU·h、Provisioned memory 360 GB·h、6,000 build minutes、账号 200 项目 / 100 部署每日；超限后新部署被暂停，缓存内容仍服务。第三方总结里函数调用上限有写 100K 的（旧口径），与官方页的 1M 不一致 —— 用官方页的数，别用二手数。

对本站的实际影响（估算，标注为估算）：全站动态意味着每次访问算一次函数调用；Shiki 在请求时跑，按 150 ms/请求推算，4 CPU·h 约等于 9.6 万次请求/月 —— CPU 上限比带宽先到。预渲染 + 静态图示之后，请求走 CDN，这条上限基本不参与，剩下的只有带宽。

**阿里云新加坡**：ECS e 族 2C4G 国际站约 18 USD/月（另加云盘约 2 USD）；轻量应用服务器海外节点约 ¥468/年（2C2G + 40G + 200M 峰值带宽）。新加坡地域不需要 ICP 备案。轻量套餐流量包用完后新加坡按约 0.53 元/GB 计（香港约 1 元/GB）。

一条选型事实：大陆用户访问新加坡有物理距离带来的固有延迟，晚高峰跨境链路会抖动；如果主要读者在中国大陆，香港节点或大陆地域 + 备案更合适。这是选型决定，不是代码决定 —— 但它决定要不要提前留 CDN/加速的接口，所以现在就定。

## 5. 现在的状态与需要授权的部分

- 已实现（平台批 P1）：第 3 节的 #1–#7，以及 #8 的模板部分（`deploy/robocamp.service`、`deploy/nginx.conf`、`/healthz`）。#2 与 #4 是改口径的两条，已采纳并实现，口径记进 `EXECUTION.md`。
- 还没做：`scripts/deploy.mjs`（#8 剩下的那一条）、certbot 与日志轮转的实操（要一台真机器）、线上读数（要一次部署）。
- 需要你的授权（本机没有 `gh` 与 `vercel` CLI，也没有 token）：GitHub 用户名 + 带 `repo` 权限的 token，Vercel 的 `VERCEL_TOKEN`。仓库按你说的：公开、名字 `openjarvis`；Vercel 项目同名（少改一处配置）。token 只放 `.env.local`（`.gitignore` 已排除 `.env*`），不写进 `.git/config`、不写进任何文档。
- 测试部署与迁移是两件事，读数不合并：测试期用 Vercel Hobby（个人非商用），四道闸门与产物口径不变；迁移时换的是进程，仪器不变。

## 6. 授权后的执行顺序

```bash
# GitHub
git remote add origin https://github.com/<用户>/openjarvis.git
git branch -m master main          # 与远端默认分支一致，两条分支名不能并存
git push -u origin main

# Vercel
npx vercel link --project openjarvis        # 只写 .vercel/，不进 Git
npx vercel deploy --prod
```

推送后先看 CI 的第一次读数（四道闸门 + `docs/citations.csv` 的漂移检查），再跑线上冒烟（`BASE` 指线上域名），线上读数与本地读数并列记录。确认第 5 节两件事之后再开始推。
