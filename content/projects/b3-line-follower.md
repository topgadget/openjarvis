---
slug: b3-line-follower
title:
  zh: 循迹小车成品（B3 验收物）
  en: Line Follower (B3 Acceptance Build)
build: b3-vehicle
tier: tier_2
status: published
updated: 2026-12-01
budget:
  tier_1: 约 120-180 元（ESP32 + 两路直流电机 + 红外对管 + 面包板）
  tier_2: 约 350-500 元（加上打印车架、编码器电机、USB 调试串口）
  tier_3: 约 1200-2000 元（自制 PCB、IMU、线激光或单线激光雷达）
tiers:
  - key: tier_1
    range: 120-180 元
    includes: ESP32 开发板、两个无编码器 TT 电机、红外对管模块、面包板、9 V 电池
    difference: 只能开环。没有编码器就没有速度闭环，第 ⑤ 层的判据（注入 5 mm → 900 PWM）无从验证；面包板上的「能跑」不等于板子上的「能跑」（b3-13）。
  - key: tier_2
    range: 350-500 元
    includes: 本页的 BOM（17 行）· 编码电机（12 脉冲/转）、TB6612、双层板打样、打印车架、2S 18650
    difference: 三件事同时到位·编码器让机械层可量化（0.665 mm/计数）、USB 调试串口让延迟可见（时间戳）、打样让参考点连续性变成可检查的走线。
  - key: tier_3
    range: 1200-2000 元
    includes: tier_2 全部 + 单线激光雷达、IMU、四层板（2 oz 铜）、4S 电源与 BMS、金属车架
    difference: 多的是冗余而不是判据。判据不变（噪声底 9 个台阶、轮径差 < 0.5 mm、停车 20 ± 3 cm）；换的是传感器种类与容差，所以每一条判据都要重算。
bom:
  - item: ESP32-DevKitC-32 开发板
    spec: CP2102 · 3.3 V · ADC 12 bit（台阶宽 0.806 mV）
    qty: 1
    unit_price: 55
    alt: 任何 ESP32 核心板 · 换 ADC 位数会改变台阶宽（10 bit 时台阶变宽约 4 倍），噪声底 9 个台阶的判据要重算
    source: 渠道 + 批次（登记日期，批次影响 USB 桥芯片型号）
  - item: 编码电机（12 脉冲/转 霍尔）+ 6.4× 减速箱
    spec: 输出轴 784 rpm 空载 · Kt_eff 73 mN·m/A · 堵转 22 mN·m
    qty: 2
    unit_price: 45
    alt: 30 脉冲/转替代时登记的量是每计数距离·0.665 mm（307.2 计数/转）变 0.266 mm（768），Kp = 40 PWM/mm 不再对应同一个物理量
    source: 渠道 + 批次（霍尔阈值随批次变）
  - item: TB6612FNG 驱动模块
    spec: Vces 约 0.25 V · 需外部续流与死区
    qty: 1
    unit_price: 30
    alt: L298N 替代时压降约 1.8 V，同一电流下发热差 7 倍（b3-08）
    source: 渠道 + 批次
  - item: 100 µF 25 V 电解电容（电机端去耦）
    spec: 电机是电感，断电瞬间 45 µJ 要找路出去（尖峰约 300 V）
    qty: 2
    unit_price: 3
    alt: 换容值不改变能量，只改变尖峰的释放时间；判据是关断瞬间的尖峰幅值
    source: 渠道 + 批次
  - item: 104 陶瓷电容（0.1 µF，ADC 前与参考点）
    spec: 噪声底判据·静止 span ≤ 10 台阶（RMS 7.3 mV）
    qty: 4
    unit_price: 0.3
    alt: 无 · 位置比容值重要（b3-05）
    source: 渠道 + 批次
  - item: 快熔保险丝 300 mA + 座
    spec: 判据下限 259 mA（峰值 574 mA 是瞬态，静态 55 mA）
    qty: 2
    unit_price: 2
    alt: 换额定值时登记的是判据下限而不是名字·低于 259 mA 会在堵转时熔断，高于它判据失效
    source: 渠道 + 批次
  - item: 24 AWG 硅胶线（1 m）
    spec: 100 mm 段在 0.6 A 下 96 mV = 119 个台阶（温升口径 10 °C）
    qty: 2
    unit_price: 4
    alt: 换线径就是换电阻，整段压降与参考点平移判据一起变（b3-14）
    source: 渠道 + 批次
  - item: 10 kΩ 电阻 0805（5%）
    spec: 容差是判据的一部分·9.5–10.5 kΩ，所以「读到 10 kΩ」不成立
    qty: 10
    unit_price: 0.15
    alt: 换容差（1%）时判据成立，但分压比与阈值要重算
    source: 渠道 + 批次
  - item: 220 Ω 电阻 0805
    spec: LED 与红外发射管的限流
    qty: 6
    unit_price: 0.1
    alt: 无
    source: 渠道 + 批次（数量含 2 个损耗）
  - item: 红外循迹对管模块
    spec: 安装高度 5 mm 时黑白差 4.1 V（10 mm 时只剩 1.6 V）· 迟滞窗口 1 V
    qty: 1
    unit_price: 20
    alt: 换传感器就是换几何·差值变小后同一个 1 V 窗口从占 24% 变成占 63%，停车散布从 ±20 mm 变成 ±60 mm
    source: 渠道 + 批次
  - item: HC-SR04 超声波模块
    spec: 停车判据的触发源（20 ± 3 cm）· 判定与制动 100 ms
    qty: 1
    unit_price: 12
    alt: 换测距原理（红外/ToF）时登记的是判定延迟，不是名字
    source: 渠道 + 批次
  - item: DC-DC 稳压模块（6 V 设定）
    spec: 判据·负载端 5.90 V（静态 55 mA，限流 100 mA 首次上电）
    qty: 1
    unit_price: 8
    alt: 换稳压方式时登记的是负载端读数与压降，不是「5 V」
    source: 渠道 + 批次
  - item: 18650 电芯 ×2 + 2S 电池盒
    spec: 测试条件必须写 SOC（同一 SOC 才是同一次实验）
    qty: 3
    unit_price: 17
    alt: 换电芯类型时内阻进入判据（b3-02）
    source: 渠道 + 批次（内阻随批次与循环次数变）
  - item: 车架（PETG 3D 打印 1.5 mm）
    spec: 机械层判据·手推 1 m 编码器读数不变
    qty: 1
    unit_price: 60
    alt: 换材料不改判据，改的是刚度与重心（重心偏移会把机械问题伪装成控制问题）
    source: 自制 / 渠道
  - item: 轮径 65 mm 轮 + 胎
    spec: 判据·左右轮径差 < 0.5 mm（65.0 对 66.5 mm → 每米偏 11°）· 周长 204.2 mm
    qty: 2
    unit_price: 12
    alt: 换轮径就是换每计数距离（0.665 mm 按比例变）· 打滑 6% 编码器看不见
    source: 渠道 + 批次（同一型号不同批次直径可差 0.5 mm 以上）
  - item: 两层板打样 + 焊接耗材
    spec: 环宽判据 0.125 mm 对 IPC Class 2 的 0.15 mm 下限
    qty: 1
    unit_price: 20
    alt: 换制造商时登记的是最小线宽/孔径能力，不是价格
    source: 渠道 + 批次
  - item: 开关、铜柱、扎带、杜邦线
    spec: 上电前六步检查的前提（未通电测电阻）
    qty: 1
    unit_price: 25
    alt: 无
    source: 渠道 + 批次
bom_total: 416.3
tiers_note: tier_1 与 tier_3 的总额是区间而不是清单·判据相同（噪声底、轮径差、停车距离），变的是哪些层被显式化。
assembly:
  - step: 先做上电前六步（文档与实物一致、未通电测电阻、限流 100 mA 首次上电、在负载端测电源轨、参考点与使能、最后才测信号）
    check: 每一层的判据都必须在通电之前成立（b3-15）· 电源 5.90 V 与 55 mA
  - step: 参考点单点连接·传感地不走电机回路的 100 mm 段
    check: 静止 span ≤ 10 台阶且没有整体平移（平移 119 个台阶 = 那段地的压降）
  - step: 装传感头并把高度锁死在 5 mm
    check: 黑白差 4.1 V 对噪声 7.3 mV（判据 ≥ 6 倍）· 高度到 10 mm 时差值只剩 1.6 V
  - step: 执行器直连验证（绕过 PID，用固定 PWM）
    check: 两轮转速差 < 2%（必须用 100 ms 计数窗口，2.1%）· 20 ms 窗口分辨不出（10.3%）
  - step: 机械层用卷尺而不是串口读数验证
    check: 手推车走 1 m 编码器读数不变 · 轮径差 < 0.5 mm · 打滑 6% 编码器看不见
  - step: 接控制器，先脱机验证单模块
    check: 注入已知误差 5 mm（8 mm 以内不饱和）应得 700 + 40 × 5 = 900 PWM · 串口打印两个数作为切点
  - step: 记录代码参数与 commit
    check: Kp 40 / Ki 200 / 控制周期 20 ms / 滤波延迟 10 ms / 计数窗口 100 ms 写在文档里，不是只写在代码里
  - step: 跑验收 10 次并记录散布（不是单次结果）
    check: 3 m 轨道摆头 ≤ 2、停车 20 ± 3 cm、10 m 里程误差 ≤ 2%
acceptance:
  - item: 3 m 轨道摆头次数
    number: ≤ 2 次/趟
    method: 同一轨道同一电池（同一 SOC）跑 10 趟，记录每趟次数与散布
    repeats: 10
  - item: 障碍前停车距离
    number: 20 ± 3 cm
    method: 0.5 m/s、安装高度 5 mm、10 次记录散布（±20 mm；高度 10 mm 时散布 ±60 mm）
    repeats: 10
  - item: 里程误差
    number: 10 m 上 ≤ 2%
    method: 编码器计数（0.665 mm/计数）对卷尺；判据分辨率必须优于要判定的量
    repeats: 5
  - item: 噪声底与参考点
    number: 静止 span ≤ 10 台阶（7.3 mV），无整体平移
    method: 串口打印 ADC 读数 60 s，取极差与均值（台阶宽 0.806 mV，有效约 8.8 bit）
    repeats: 3
  - item: 电源轨与电流
    number: 负载端 5.90 V（设定 6.00 V）、静态 55 mA、瞬态峰值不超过 574 mA
    method: 限流 100 mA 首次上电，跑 5 分钟记录温升与压降；保险丝 300 mA（判据下限 259 mA）
    repeats: 1
common_failures:
  - layer: 电源
    symptom: 电压塌到 0 或读数接近设定值但带不动
    criterion: 限流 100 mA 下 5.90 V、55 mA；塌到 0 = 短路，接近设定值 = 只是电流不够
    chapter: b3-14-power-traces-and-gnd
  - layer: 参考点
    symptom: 读数整体平移，噪声底不变
    criterion: 平移 119 个台阶 = 那段地的压降；span 仍 ≤ 10 台阶说明传感器没坏
    chapter: b3-02-voltage-and-ground
  - layer: 传感器
    symptom: 停车距离散布变大
    criterion: 差值 4.1 V（5 mm）对 1.6 V（10 mm）；1 V 迟滞窗口在 1.6 V 里占 63% → 判定时刻散布 120 ms
    chapter: b3-04-ir-line-sensor
  - layer: 执行器
    symptom: 有 PWM 而电流为 0，或电流长期超过 574 mA
    criterion: 转速差 < 2% 必须用 100 ms 窗口（2.1%）；判据分辨率低于要判定的量就无法归因
    chapter: b3-08-h-bridge-and-flyback
  - layer: 控制器
    symptom: 参数「调好了」但车仍摆头
    criterion: 输出在 62 ms 周期等幅振荡（临界 Kp ≈ 338）或 I 项累到 1327 PWM（5.3 mm、560 ms）；先验证执行器再调 PID
    chapter: b3-11-pid-from-first-principles
  - layer: 机械
    symptom: 编码器报告直线行驶，实际每米偏 11°
    criterion: 轮径差 < 0.5 mm、手推 1 m 读数不变；打滑 6% 编码器永远看不见
    chapter: b3-12-encoders-and-odometry
  - layer: 文档
    symptom: 第二个人复跑结果不同
    criterion: 差异必须能归因到文档的某一项（通常是计数窗口 20 ms 而不是 100 ms，或安装高度没写）
    chapter: b3-17-project-docs-and-bom
chapters:
  - b3-16-troubleshooting-checklist
  - b3-17-project-docs-and-bom
citations:
  - title: Robot Design Project Report Guidelines（SJSU E10·写作目标明确写成「让同行能复现你的设计」）
    url: https://www.sjsu.edu/e10/docs/RobotProjectReportGuideline_S15.pdf
    license: 引用（未转载原文）
  - title: Final Project Documentation Checklist（CMU 16-480·目标、结果与失败、代码与 CAD 原件、引用；CC-BY-4.0）
    url: https://courses.ideate.cmu.edu/16-480/s2023/ref/text/assignments/documentation.html
    license: 引用（未转载原文）
  - title: Electronics Fault Finding·Where to Begin（先目视、再对照已知正常的单元、用每个测量缩小区域）
    url: https://electronicsgroup.co.uk/electronics-fault-finding-where-to-begin
    license: 引用（未转载原文）
---

## 1. 这台车是什么

B3 的验收物就是一台能循迹行驶、在障碍前稳定停下的两轮小车。它没有新概念·它把前五个阶段的每一条判据放在同一台机器上同时成立·任何一条不成立，症状出现的位置和故障所在的位置就不同。

这台车选的是 tier_2（约 350–500 元）。三档的差别不是价格，是**哪一层被显式化**·tier_1 没有编码器，机械层的判据只能靠眼睛；tier_2 让每计数 0.665 mm 成为可比较的量，让延迟进入时间戳；tier_3 增加的是冗余，判据一条都没变。

## 2. 装配顺序为什么是这个顺序

装配顺序就是六层判据的顺序（电源 → 参考点 → 传感器 → 执行器 → 控制器 → 机械）。理由很朴素·先确认上游，下游的读数才有解释。参考点上的 96 mV（119 个台阶）会让传感读数整体平移，而噪声底本身只有 9 个台阶——如果先测信号，你会把参考点异常判成传感器坏了。

装配表里的每一条 `check` 都是一条读数，不是形容词。写不出读数的步骤不算装配完成。

## 3. 三档预算的取舍

| 档 | 区间 | 取舍 |
|---|---|---|
| tier_1 | 120–180 元 | 只做 s1–s3 的开环演示。省掉的不是钱，是「可判定的机械层」。 |
| tier_2 | 350–500 元 | 本页的 BOM（17 行 · 合计 416.3 元，不含运费）。编码器 + 串口 + 打样三件同时到位，六层判据全部可执行。 |
| tier_3 | 1200–2000 元 | 换传感器种类与容差。判据不变，但每一条都要按新硬件重算（12 脉冲/转 → 30 脉冲/转就是这一类重算）。 |

## 4. BOM 的四类信息（这份清单为什么这样写）

每一条 BOM 行都有四类信息·标识（元件 + 封装 + 型号）、数量与单价（含损耗）、替代型号登记的**量**、来源与批次。缺哪一类就有对应的失败·缺标识装不上或读错；缺数量对不上损耗；缺替代型号，参数与硬件不再对应同一个物理量；缺批次，同一份文档给出两个结果。

三个具体的例子在这份清单里·10 kΩ 的 5% 是 9.5–10.5 kΩ（「读到 10 kΩ」的判据不成立）；12 脉冲/转换成 30 脉冲/转把 0.665 mm/计数变成 0.266 mm/计数；轮径差 0.5 mm 在同一型号的不同批次上是可以发生的，所以判据要写成「量到 65.0 对 66.5 mm」。

## 5. 验收标准（数字 + 测量方法 + 次数）

验收不是「跑起来了」。它是五条读数，每条都有测量方法与次数·3 m 轨道摆头 ≤ 2、停车 20 ± 3 cm、10 m 里程误差 ≤ 2%、静止 span ≤ 10 台阶、负载端 5.90 V。每条跑 10 次记录散布，单次结果不能区分「结果不同」和「散布不同」。

失败记录是验收的一部分·停车 26 cm（标准 20 ± 3 cm）这条记录的价值不在 26 这个数字，而在它能被归因·量化只有 2.1%（约 4 mm）、打滑只有 6%（约 12 mm），都解释不了 60 mm 的散布，所以结论是判定时刻的散布（1 V 迟滞窗口在 1.6 V 差值里占 63%），处置是回到 5 mm 并重跑 10 次，散布 ±20 mm。

## 6. 常见失败与对应章节

六个层各有一条症状与一条判据（见前面的表）。最常被误判的两条·把机械问题当控制问题（PID 会去补一个编码器看不见的差），把「偶发」当控制器问题（判据是数值随触碰或温度变化，控制器不会随触碰变化）。

## 7. 许可与来源

外部链接只做跳转与摘要，不转载原文；本页的数字与前面各阶段的「本章用的固定数字」小节同源（同一个阶段文件里的同一组数字，冒烟测试逐条比对）。完整登记见 `docs/citations.csv`。
