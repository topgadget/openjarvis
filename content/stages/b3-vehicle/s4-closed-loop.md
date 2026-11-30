---
build: b3-vehicle
slug: s4-closed-loop
title: { zh: 闭环与 PID, en: Closed Loop }
deliverable: 小车在循迹时不摆头、不失控；用编码器实现速度闭环
hours: 12
discipline: programming-control
lessons: [b3-10-open-loop-vs-closed-loop, b3-11-pid-from-first-principles, b3-12-encoders-and-odometry]
figures: 8
---

## 本阶段主线

前三个阶段是"能通电、能读、能转"。这一阶段把它们连成一个会自我修正的系统：测量 → 比较 → 动作。这也是整台机器人从"零件集合"变成"机器"的时刻。

## 章节大纲

### b3-10-open-loop-vs-closed-loop

- 状态：待写 · L1

- 一句话概念：开环是"我给了多大输出"，闭环是"实际结果与目标差多少"；只有闭环能被测量纠正。
- 要点：被控对象与控制器两个概念、延迟与稳定性（延迟越大越容易振荡）、稳态误差与积分的关系、采样周期与执行周期的匹配。
- 计划插图（3 张）：`open-vs-closed-block.svg`（方块图对比）、`delay-instability.svg`（延迟如何把修正推过头）、`steady-state-error.svg`（稳态误差与积分项）。
- 实验：同一循迹任务跑开环与闭环各 10 次，比较偏差分布。
- 自测焦点：为什么"响应快"和"稳定"经常冲突；闭环不成立的前提（测量可信）来自 s2。
- 交互演示：`control-loop-block`（M3 排期，P0）。
- 常见坑：把滤波后的数据当作实时数据（延迟叠加）；执行器饱和时积分继续累积。

### b3-11-pid-from-first-principles

- 状态：待写 · L1

- 一句话概念：PID 三项对应三种时间视角——现在（P）、过去（I）、未来（D）；每项都有物理意义和副作用。
- 要点：三项各自的输入输出与副作用（P 过大振荡、I 消除稳态误差但会饱和、D 抑制振荡但对噪声敏感）、整定的顺序与判据（先 P 后 I 后 D）、抗积分饱和（anti-windup）、离散实现的采样一致性。
- 计划插图（4 张）：`pid-three-terms.svg`（三项与时间视角）、`step-response-annotated.svg`（超调、稳态误差、建立时间标注）、`integral-windup.svg`（执行器饱和与积分饱和）、`noise-vs-derivative.svg`（D 项放大噪声）。
- 实验：在 PID 沙盘里完成一次可复现的整定，写出"参数—现象"对照表。
- 自测焦点：哪个参数会放大噪声；为什么整定顺序不能颠倒。
- 交互演示：`pid-sandbox`（已上线，M0）。
- 常见坑：用未归一化的误差直接乘系数；采样周期不一致导致 Kd 爆炸。

### b3-12-encoders-and-odometry

- 状态：待写 · L2

- 一句话概念：编码器给出"转过多少"，里程计给出"走过多少"；两者之间隔着打滑与量化误差。
- 要点：增量式与绝对式、霍尔与光栅、量化误差与最低可测速度、Z 计数与中断丢脉冲、里程计误差的不可修复性（必须靠外部测量校正）、双轮差速模型。
- 计划插图（3 张）：`encoder-quantization.svg`（低速时量化台阶）、`odometry-error.svg`（打滑导致误差累积）、`differential-drive.svg`（差速模型与转向）。
- 实验：走 1 米直线，用编码器推算距离与实测距离对比，估算打滑率。
- 自测焦点：为什么编码器无法发现打滑；最低可测速度由什么决定。
- 常见坑：中断里做重活丢脉冲；把编码器计数当成绝对位置。

## 本阶段完成标准

能独立调好一个 PID 并解释每个参数的物理意义与副作用；能说明"测量—延迟—修正"三者如何共同决定稳定性。
