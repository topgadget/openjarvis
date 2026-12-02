---
slug: b7-learning-robot
title:
  zh: 会思考的机器人（具身）
  en: The Robot That Learns (Embodied)
target: 模仿学习策略 + Sim2Real 部署——成功率写成带置信区间的数字（n ≥ 100），动作分块与控制频率互相约束，Sim2Real 差距逐条归因；安全包络继承 B4 的判据而不是另立形容词
level_range: L4
why: 学习型系统最容易把"跑通一次"当能力。这一条线把前面所有口径收紧到三件事：样本量（n ≥ 100 与置信区间）、独立验收集（见过与没见过分开）、时间约束（推理 P95 必须小于动作分块的时长）。安全包络不新立判据，直接继承 B4 的 5 N 与关节速度限制。
estimated_build_time: 4-6 周（每周 6-8 小时）
budget:
  tier_1: 约 1500-2500 元（沿用 B4/B5 的机械臂与相机 + 单机 GPU 推理）
  tier_2: 约 4000-6000 元（灵巧夹爪 + 力/触觉传感 + 独立采集工作站）
  tier_3: 约 9000-12000 元（力控关节 + 边缘 GPU + 采集与回放基础设施）
prereq_builds: [b5-robot-vision, b6-navigation]
stages:
  - slug: s1-learning-methods-and-evidence
    title: { zh: 学习方法与证据口径, en: Learning Methods and the Evidence Standard }
    deliverable: 行为克隆与强化学习各有一条基线（随机策略、脚本策略）——成功率必须带样本量与 95% 置信区间（n ≥ 100 时 p = 0.8 的半宽为 7.8%，n = 400 时 3.9%）；基线与策略在同一个测试集上比较
    learn: [b7-01-behaviour-cloning-and-shift, b7-02-baselines-and-rewards, b7-03-success-rate-with-interval]
    materials: [采集环境（沿用 B4 臂 + B5 视觉）, 随机与脚本基线各一条, 记录表（100 次）]
  - slug: s2-data-collection
    title: { zh: 数据采集与分集, en: Data Collection and Splits }
    deliverable: ≥200 条演示按 70/20/10 分开（承 b5-09 的泄漏口径——同一物体连续帧不得跨集）；条件覆盖写成清单（物体、照度、位姿）；动作分块 T = 10 步在 30 Hz 控制下是 333 ms，推理 P95 必须小于分块时长否则判据自相矛盾
    learn: [b7-04-demonstration-dataset, b7-05-collection-splits, b7-06-action-chunking]
    materials: [遥操作采集（沿用 b4-19 的映射表）, 条件清单, 采集与回放日志]
  - slug: s3-generalisation-and-inference
    title: { zh: "泛化、推理与时延", en: "Generalisation, Inference and Latency" }
    deliverable: 见过与没见过两个测试集分开报告（各 n ≥ 100）；推理时延报 P95 与最大值（承 b4-16、b5-11），CPU 100 ms 与 GPU 20 ms 对应不同的可执行分块；语言驱动（VLA）用 10 条指令 × 10 次的矩阵判定，不靠单条演示
    learn: [b7-07-vla-and-language-grounding, b7-08-inference-latency, b7-09-seen-and-unseen-sets]
    materials: [GPU 与 CPU 计时日志, 语言指令集（10 条）, 未见物体清单]
  - slug: s4-sim2real-and-safety
    title: { zh: Sim2Real 与安全包络, en: Sim2Real and the Safety Envelope }
    deliverable: Sim2Real 差距逐条归因到摩擦、接触、传感噪声、执行器延迟四条原因线（承 b6-18）；安全包络继承 B4——力阈值 5 N、关节速度限 60°/s（0.5 kg 负载在 300 mm 处的动能约 0.025 J，20 mm 停止距离对应约 1.2 N）；急停与人工超驰各有一条读数
    learn: [b7-10-sim2real-attribution, b7-11-safety-envelope, b7-12-failsafe-and-override, b7-13-actuator-delay]
    materials: [仿真环境（与真机同几何与惯量）, 力传感器或弹簧秤, 急停回路与超驰开关, 10 次对照记录表]
  - slug: s5-evaluation-and-acceptance
    title: { zh: 评估与交付, en: Evaluation and Delivery }
    deliverable: 评估报告含成功率 + 置信区间 + 失败分类（动作失败 / 位置错 / 超时 / 安全触发各一条计数线，n = 100）；可复现性三件事写进文档（数据集版本、策略版本与随机种子、测试条件）；文档四件套沿用前口径，最常被漏写的是条件覆盖与种子
    learn: [b7-14-evaluation-report, b7-15-failure-classification, b7-16-learning-robot-docs]
    materials: [100 次运行记录表, 数据集与模型版本登记, 文档四件套模板]
---

## 这条线的完成标准

1. 成功率带样本量与区间——n ≥ 100、95% 置信区间半宽写明（p = 0.8 时 7.8%）；两个策略比较时样本量相同，否则比较无意义。
2. 见过与没见过分开——用于调参的数据不是验收数据（承 b5-09、b5-14）；泛化测试集一次都不参与阈值选择。
3. 时间约束自洽——推理 P95 小于动作分块时长（30 Hz × T = 10 步 = 333 ms），否则判据本身不可执行。
4. Sim2Real 差距逐条归因——四条原因线（摩擦、接触、传感噪声、执行器延迟）各有读数，未归因部分写出数值。
5. 安全包络继承 B4 的判据（5 N、关节速度限），不新立形容词；文档四件套齐全，最常被漏写的是条件覆盖与随机种子。
