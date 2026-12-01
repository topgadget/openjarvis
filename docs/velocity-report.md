# 单章耗时实测报告（T1.11）

生成于 `scripts/velocity.mjs`（数据：git 提交时间戳与 diff；不写入任何估计值）。批次范围：M0 / M1 / M2。

## 1. 测量口径

- **墙钟时间**：相邻两次提交的时间差（含产出、校验返工与检查点等待），回答的是"这一批实际花了多久"，不是"纯写作时间"。
- **产出量**：该批次 diff 中新增的字符数（按文件类型分类）与文件数；同时记录被删除的字符（diff 的 `-` 行），这一部分是"写了又推翻重写"的量。累计新增与当前文件字符数不必然相等（行尾换行与"无行尾换行"标记造成 <2% 差异），所以两者只用于量级比较。
- **返工证据**：同一批次里被"修改"而非"新增"的内容文件数（`git show --name-status` 的 `M`）。这是可观察的下界·一次提交内看不出"写→检查→改"的次数，所以只给"同一文件被改过"这一项。
- **批次口径**：只统计新增了内容文件的提交。脚本与文档提交（包括生成本报告的那次提交）不计入，否则报告自身会改变墙钟合计，数字就不再可复现。
- 这些是**执行侧**的墙钟（本工作流的实际节奏），不是"一个人坐在那里写一章要多久"。后者需要人工基线，见第 6 节；本报告不冒充它。

## 2. 批次与墙钟

| 批次 | 提交 | 墙钟 | 新增文件 | 内容返工 | 章节 | 图示 | 英文对照 | 题库字符 | 正文字符 |
|---|---|---|---|---|---|---|---|---|---|
| M0: 骨架与规范（schema+校验、组件库、三模板、i18n、视… | `cc46182` | — min | 47 | 0 | 1 | 2 | 0 | 1597 | 2676 |
| M1 首批：B3 六阶段大纲 + 依赖图 + 术语表 74 条 + … | `e3b49d3` | 28 min | 9 | 1 | 0 | 0 | 0 | 0 | 0 |
| M1 s1: b3-02/b3-03 章节 + 自测题库 + 4 张… | `9a2fbc8` | 46 min | 10 | 0 | 2 | 4 | 0 | 4275 | 8389 |
| M1 s2: b3-04/05/06 三章 + 题库 + 9 张图示… | `c5b919d` | 21 min | 15 | 1 | 3 | 9 | 0 | 6994 | 14475 |
| M1 s3: b3-07/08/09 三章 + 题库 + 9 张图示… | `855b468` | 29 min | 15 | 1 | 3 | 9 | 0 | 7556 | 14107 |
| M1 s4: b3-10/11/12 三章 + 题库 + 10 张图… | `242f2a6` | 57 min | 16 | 1 | 3 | 10 | 0 | 9498 | 14899 |
| M1 s5: b3-13/14/15 三章 + 题库 + 7 张图示… | `9371be8` | 43 min | 13 | 1 | 3 | 7 | 0 | 8364 | 14206 |
| M1 s6: b3-16/b3-17 两章 + 题库 + 6 张图示… | `61838f2` | 20 min | 10 | 1 | 2 | 6 | 0 | 5550 | 11009 |
| M1 T1.8/T1.10：项目页（BOM 17 行·行计算合计 4… | `2ad9fe4` | 29 min | 7 | 0 | 0 | 0 | 0 | 0 | 0 |
| M2 T2.6 s1 英文对照（s1-power-and-signa… | `25d0f81` | 115 min | 6 | 0 | 0 | 0 | 6 | 0 | 0 |
| M2 T2.6 s2 英文对照（s2-sensing 三章）… | `b119e05` | 12 min | 6 | 0 | 0 | 0 | 6 | 0 | 0 |
| M2 T2.6 s3 英文对照（s3-driving 三章）… | `4260c10` | 18 min | 6 | 0 | 0 | 0 | 6 | 0 | 0 |
| M2 T2.6 s4 英文对照（s4-closed-loop 三章）… | `9fbfd5e` | 12 min | 6 | 0 | 0 | 0 | 6 | 0 | 0 |
| M2 T2.6 s5 英文对照（s5-make-board 三章）… | `d3531f2` | 15 min | 6 | 0 | 0 | 0 | 6 | 0 | 0 |
| M2 T2.6 s6 英文对照（s6-assemble-test 两… | `567b285` | 9 min | 4 | 0 | 0 | 0 | 4 | 0 | 0 |
| M2 T2.1 B1 大纲（s1-s5 · 15 章）… | `6317820` | 17 min | 7 | 0 | 0 | 0 | 0 | 0 | 0 |
| M2 T2.1 B2 大纲（s1-s6 · 18 章）… | `da0c78f` | 5 min | 8 | 0 | 0 | 0 | 0 | 0 | 0 |
| M2 T2.1 B4 大纲（s1-s6 · 20 章）… | `f0056f9` | 12 min | 8 | 0 | 0 | 0 | 0 | 0 | 0 |
| M2 T2.1 B5 大纲（s1-s5 · 18 章）… | `7b8ec29` | 6 min | 7 | 0 | 0 | 0 | 0 | 0 | 0 |
| M2 T2.1 B6 大纲（s1-s6 · 20 章）… | `597635e` | 11 min | 8 | 0 | 0 | 0 | 0 | 0 | 0 |
| M2 T2.1 B7 大纲（s1-s5 · 16 章）… | `76e5536` | 6 min | 7 | 0 | 0 | 0 | 0 | 0 | 0 |
| M2 T2.1 B8 大纲（s1-s6 · 20 章）… | `607c48b` | 11 min | 8 | 0 | 0 | 0 | 0 | 0 | 0 |

**墙钟合计 244 分钟**（M1 首批：B3 六阶段大纲 + 依赖图 + 术… → M1 T1.8/T1.10：项目页（BOM 17…）· 其中产出正文的 7 个批次 216 分钟。
**可观察的返工**：6 个内容文件在同一批次内被"再次修改"，对应当批次新增的 178 个内容文件 → 返工率 3%。分布：M0: 骨架 0 · M1 s1: 0 · M1 s2: 1 · M1 s3: 1 · M1 s4: 1 · M1 s5: 1 · M1 s6: 1（产出正文的批次）；索引与框架批次为 1 个。
**M2 英文对照批次**：13 批 / 249 min（同一口径的墙钟）· 产出 53 对章节对照 + 53 个镜像题库 → 每对 4.7 min。对照页不重新设计内容，只把同一组数字与题数换一种语言写，所以这个数不能与"单章"混算。

## 3. 单章产出结构（当前文件逐章统计）

| 章节 | 学科 | 正文字符 | 图示 | 题库题数 | 公式 | 代码块 | 外链引用 |
|---|---|---|---|---|---|---|---|
| b1-01-voltage-current-resistance | electronics | 1265 | 2 | 6 | 0 | 0 | 2 |
| b1-02-ohms-law-with-led | electronics | 1364 | 2 | 6 | 0 | 0 | 2 |
| b1-03-resistor-power-rating | electronics | 1424 | 2 | 6 | 0 | 0 | 2 |
| b1-04-measuring-voltage | electronics | 1554 | 2 | 6 | 0 | 0 | 2 |
| b1-05-measuring-current-and-continuity | electronics | 1366 | 2 | 6 | 0 | 0 | 1 |
| b1-06-reference-point | electronics | 1271 | 2 | 6 | 0 | 0 | 2 |
| b1-07-gpio-and-first-code | programming-control | 1271 | 2 | 6 | 0 | 0 | 1 |
| b1-08-pwm-duty-and-average | programming-control | 1540 | 2 | 6 | 0 | 0 | 1 |
| b1-09-adc-and-resolution | electronics | 1594 | 2 | 6 | 0 | 0 | 1 |
| b1-10-powering-the-board | electronics | 1423 | 2 | 6 | 0 | 0 | 1 |
| b1-11-voltage-divider-and-potentiometer | electronics | 1847 | 2 | 6 | 0 | 0 | 1 |
| b1-12-averaging-noise | sensing | 1958 | 1 | 6 | 0 | 1 | 1 |
| b1-13-first-signal-chain | sensing | 1521 | 1 | 6 | 0 | 0 | 1 |
| b1-14-breadboard-habits | manufacturing | 1623 | 1 | 6 | 0 | 0 | 2 |
| b1-15-b1-acceptance-and-docs | integration | 1764 | 2 | 7 | 0 | 0 | 2 |
| b2-01-levers-and-moments | mechanical-design | 1781 | 1 | 6 | 0 | 0 | 2 |
| b2-02-torque-as-transmission | mechanical-design | 1840 | 1 | 6 | 0 | 0 | 2 |
| b2-03-work-and-energy-in-mechanism | mechanical-design | 2201 | 1 | 6 | 0 | 0 | 2 |
| b2-04-gear-ratio-and-torque | mechanical-design | 2186 | 2 | 6 | 0 | 0 | 2 |
| b2-05-backlash-and-gear-types | mechanical-design | 2424 | 1 | 6 | 0 | 0 | 1 |
| b2-06-efficiency-per-mesh | mechanical-design | 2466 | 1 | 6 | 0 | 0 | 1 |
| b2-07-choosing-actuators | electrical-automation | 1992 | 1 | 6 | 0 | 0 | 1 |
| b2-08-torque-curve-and-stall | electrical-automation | 2004 | 1 | 6 | 0 | 0 | 1 |
| b2-09-power-wiring-brownout | electrical-automation | 1942 | 1 | 6 | 0 | 0 | 1 |
| b2-10-cad-units-and-tolerance | mechanical-design | 1756 | 1 | 6 | 0 | 0 | 1 |
| b2-11-fit-clearance-and-press-fit | mechanical-design | 1662 | 1 | 6 | 0 | 0 | 1 |
| b2-12-materials-and-orientation | manufacturing | 1682 | 1 | 6 | 0 | 0 | 1 |
| b2-13-print-parameters | manufacturing | 2373 | 1 | 6 | 0 | 0 | 1 |
| b2-14-press-fits-and-fasteners | manufacturing | 1829 | 1 | 6 | 0 | 0 | 1 |
| b2-15-bearings-and-assembly | manufacturing | 1678 | 1 | 6 | 0 | 0 | 1 |
| b2-16-torque-budget-and-acceptance | integration | 2524 | 1 | 6 | 0 | 0 | 1 |
| b2-17-backlash-and-repeatability-test | integration | 2073 | 1 | 6 | 0 | 0 | 1 |
| b2-18-b2-docs | integration | 2207 | 1 | 6 | 0 | 0 | 1 |
| b3-01-limiting-current | electronics | 1104 | 2 | 6 | 0 | 0 | 2 |
| b3-02-voltage-and-ground | electronics | 2181 | 2 | 6 | 1 | 1 | 3 |
| b3-03-pwm-and-adc | electronics | 2629 | 2 | 7 | 3 | 1 | 4 |
| b3-04-ir-line-sensor | sensing | 2316 | 3 | 7 | 1 | 1 | 3 |
| b3-05-reading-noisy-sensors | sensing | 2653 | 3 | 7 | 0 | 1 | 1 |
| b3-06-power-and-wiring | electronics | 2984 | 3 | 7 | 0 | 1 | 3 |
| b3-07-motors-and-torque | mechanical-design | 2002 | 3 | 7 | 0 | 0 | 2 |
| b3-08-h-bridge-and-flyback | electronics | 2291 | 4 | 7 | 0 | 0 | 4 |
| b3-09-motor-driver-wiring | electrical-automation | 2095 | 2 | 7 | 0 | 0 | 3 |
| b3-10-open-loop-vs-closed-loop | programming-control | 2347 | 3 | 7 | 0 | 0 | 3 |
| b3-11-pid-from-first-principles | programming-control | 2464 | 4 | 7 | 0 | 0 | 3 |
| b3-12-encoders-and-odometry | sensing | 1830 | 3 | 7 | 0 | 0 | 3 |
| b3-13-schematic-to-pcb | electronics | 1920 | 3 | 7 | 0 | 0 | 3 |
| b3-14-power-traces-and-gnd | electronics | 2208 | 2 | 7 | 0 | 0 | 3 |
| b3-15-soldering-and-checks | manufacturing | 1926 | 2 | 7 | 0 | 0 | 3 |
| b3-16-troubleshooting-checklist | integration | 2389 | 3 | 7 | 0 | 1 | 2 |
| b3-17-project-docs-and-bom | integration | 2602 | 3 | 7 | 1 | 0 | 3 |
| b4-01-joint-servos-and-duty | electrical-automation | 2272 | 1 | 6 | 0 | 0 | 1 |
| b4-02-absolute-encoder-resolution | sensing | 1970 | 1 | 6 | 0 | 0 | 1 |
| b4-03-position-error-budget | integration | 2258 | 2 | 6 | 0 | 0 | 1 |

**平均单章**：正文 1959 字符 · 图示 1.8 张 · 题库 6.3 题。
**最重章**：b3-06-power-and-wiring（2984 字符）· **最轻章**：b3-01-limiting-current（1104 字符）。
**覆盖率**：图示 53/53 章（100%）· 题库 53/53 章（100%）· 可核外链 53/53 章。M1 的图形化验收线是 ≥60%，实际为 100%。

## 4. 项目页（T1.8）产出结构

项目页不是"散文页"，而是结构化数据页：它的产出量按字段计，而不是按字符计。

- `content/projects/b3-line-follower.md`：正文 1623 字符 · 结构化字段 BOM 17 行 · 档位 3 档 · 装配 8 步 · 验收 5 项 · 排错 7 条（每条指向一个章节）· 许可 3 条。BOM 合计 416.3 元（行计算）。
- 该页的墙钟不能与单章混算：T1.8 与 T1.10 在同一提交里（29 min），产出的是项目页 + 图谱页 + 搜索页 + 校验扩展与 smoke 断言，属于"框架 + 内容"混合批次。

## 5. 时间花在哪里（批次内可见的部分）

- **口径统一是返工的主要来源**（这一条来自 `EXECUTION.md` 的校验口径记录，不是从 diff 推断）：每个数字都要选定分母并全链一致。例如"5000 rpm"是电机本体轴、"784 rpm"是齿轮箱输出轴；图示与文字必须写同一根轴。同类问题：占空比与百分比、台阶与 mV、mΩ 与 µΩ、PWM 与 mm。
- **校验闸门自身几乎不花时间**（四道脚本 <2 s），但它把返工暴露出来：数字一致性、许可登记、死链。M1 的实际返工集中在产出正文的批次（第 2 节分布：M0: 骨架 0 · M1 s1: 0 · M1 s2: 1 · M1 s3: 1 · M1 s4: 1 · M1 s5: 1 · M1 s6: 1）。

按类型看产出与返工：

| 类型 | 累计新增字符 | 被删除字符（返工） | 当前字符 | 文件数 |
|---|---|---|---|---|
| 章节正文 | 79761 | 0 | 233761 | 53 |
| 题库 | 43834 | 0 | 118878 | 53 |
| 英文对照（章节） | 177016 | 0 | 531377 | 53 |
| 英文题库 | 93898 | 0 | 232680 | 53 |
| 图示 | 110718 | 0 | 233691 | 96 |
| 术语表 | 14009 | 400 | 14129 | 1 |
| 阶段大纲 | 116715 | 1838 | 138189 | 45 |

（"累计新增"按 diff 的行计，"当前字符"按工作区文件计，两者相差 <2%，来自行尾换行与"无行尾换行"标记；因此这两列只用于量级比较，不能当作同一个数。）
- **返工集中在阶段大纲与术语表**（被删除 2238 字符），正文与题库的删除行数为 0 / 0：这两类的返工是"补写"而不是"重写"。被删掉的行几乎全是口径改写（术语 `ground` 的链接从指向大纲改为指向正文、s2 的 `figures: 8` 从计划值改为实际值）。
- **图示是产出量最大的一块**：累计新增 110718 字符，单章平均 4409 字符（当前 233691），高于正文的 233761（4411/章）与题库的 118878（2243/章）。图形共 97 张，全部是真实 SVG 文件（96 个 .svg；正文中 Mermaid 占位 0 个）。

## 6. 两个口径：实测节奏与人工基线（不可混用）

**（a）实测·本工作流的墙钟节奏**：产出正文的 7 个批次共 216 分钟，产出 53 章 + 97 张图示 + 334 题题库 = 4.1 分钟/章（含图示、题库与校验返工）。这一数字来自 git 时间戳，是可复现的。

**（b）未测·人工基线**：计划里的"20 章/周"隐含约 120 分钟/章（按 40 h/周计），这是**假设值**，M1 没有人工写作样本可以验证它。所以本报告的结论只能是：按 (a) 的节奏，(b) 的排期在产出侧不可能成为瓶颈；真正的瓶颈在人工环节（术语口径确认、外部引用核对、图示是否"看得懂"），这些环节 M1 也没有计时。

要用 (b) 做排期，必须补测两项：① M2 前两周记录真实的人工单章时间（含图示与题库）；② 记录人工校对每章的实际耗时（M1 里这部分被 (a) 的墙钟混入了）。在此之前，"20 章/周"应标注为"按 (a) 可执行、按人工口径未验证"。

## 7. 对 M2 排期的具体修正

- 单章体量已经稳定（平均 1959 字符 + 1.8 张图示），可以按"字符 + 图示"为单位排产，不必按"章"重新估算。
- 图形化覆盖：53/53 章有插图（100%）· 题库覆盖 53/53 章。M1 验收线（≥60%）已达成，M2 沿用同一模板即可。
- 三处时间切分规则（见 `docs/design-spec.md`）：分母声明、许可登记、死链检查。diff 无法直接判定返工"原因"，但 `EXECUTION.md` 的校验口径记录了 M1 实际触发的三类问题（术语分母与单位统一、许可登记、死链），它们是闸门报错的直接来源，而闸门本身耗时可忽略（四道脚本 <2 s）。

## 8. 未测项

- 英文对照的实际人工耗时（M2 才有样本）。
- 一次通过率的完整分布：diff 只能给出"同一文件被改过"（返工率 3%），无法给出"写→检查→改"的次数，所以返工率是下界。
- 人工环节（术语口径确认、引用核对、图示可读性）的耗时：M1 由脚本完成，没有人工样本。
- 部署与上线耗时（未部署）。
