---
slug: b8-industrial-cell
title:
  zh: 工业级落地（一条真实的工作单元）
  en: The Industrial Cell (A Real Working Unit)
target: 一条真实的机器人工作单元（PLC + 伺服 + 气动 + 安全回路）——节拍、可用率、停机分类全部写成读数；安全回路的判据是时间（检测 ≤ 100 ms、从触发到停止的完整时间账），不是"符合规范"的形容词
level_range: L2-L4
why: 工业侧是前面所有口径最容易被硬约束的地方——PLC 扫描周期决定可判定的事件长度，看门狗决定"通信断了必须停"，安全回路决定"停在哪里由公式给出而不是由操作经验"。这条线把 B1 的读数口径、B2 的扭矩与效率账、B4 的误差预算、B7 的 5 N 包络合到一条可运行的单元上。
estimated_build_time: 5-7 周（每周 6-8 小时）
budget:
  tier_1: 约 1500-2500 元（小型 PLC + 单轴伺服 + 气缸与气源 + 急停按钮）
  tier_2: 约 4000-7000 元（现场总线模块 + 安全继电器 + 光幕 + 独立气源与过滤）
  tier_3: 约 10000-15000 元（工业级 PLC + 液压单元 + 安全类别认证件 + 数据采集）
prereq_builds: [b1-board-lights, b4-gripper-arm]
stages:
  - slug: s1-electrical-design
    title: { zh: 电气设计与电源预算, en: Electrical Design and Power Budget }
    deliverable: 电源按瞬态算——堵转/启动涌流 5-8 倍额定（1 kW 电机额定 5 A 时涌流 25-40 A），断路器不能按平均电流选；24 V 侧的线压降（0.2 Ω × 2 A = 0.4 V）与传感器供电判据（≥ 20 V）；屏蔽单端接地与等电位，噪声底在电机启动前后各测 1000 次
    learn: [b8-01-power-budget-and-inrush, b8-02-grounding-and-shielding, b8-03-sensor-supply-and-resolution-baseline]
    materials: [断路器与熔断器（按涌流选）, 24 V 电源与线束, 屏蔽线与接地排, 电流表与示波器或高速采样]
  - slug: s2-plc-and-motion-control
    title: { zh: PLC 扫描与运动控制, en: PLC Scan Cycle and Motion Control }
    deliverable: 扫描周期 10 ms 决定"可判定的事件长度"——短于 10 ms 的事件在 PLC 里判不了（承判据分辨率口径）；输入响应时间与扫描抖动分开（1000 次直方图，P95 与最大值）；梯形加减速的定位误差与 B4 的误差预算对账，扭矩账沿用 B2 的每级效率折扣（工业减速 0.95 对打印齿轮 0.729）
    learn: [b8-04-scan-cycle-and-resolvable-events, b8-05-input-response-and-jitter, b8-06-motion-profile-and-position-error, b8-07-torque-budget-industrial]
    materials: [PLC（或带实时环的控制器）, 伺服或步进 + 编码器（沿用 B4 的 12 bit 口径）, 1000 次计时日志]
  - slug: s3-pneumatics-and-hydraulics
    title: { zh: 气动与液压, en: Pneumatics and Hydraulics }
    deliverable: 气缸力 0.6 MPa × 50 mm 缸径（面积 1963 mm²）≈ 1180 N——含管路压降与实测对账；充气时间决定响应（判据是"从信号到到位"而不是"缸径够大"）；液压在同缸径下力 ×16（10 MPa），但泄漏与污染度是另一条读数，方法由判据选而不是由成本选
    learn: [b8-08-cylinder-force-and-measurement, b8-09-fill-time-and-response, b8-10-pneumatic-vs-hydraulic-by-criterion]
    materials: [气缸 + 电磁阀 + FRL, 压力表与流量计, 液压样单元（或对照数据）, 100 次响应记录]
  - slug: s4-industrial-bus
    title: { zh: 现场总线与看门狗, en: Fieldbus and Watchdog }
    deliverable: 周期性通信 1-4 ms 一档（周期抖动 P95 与最大值分开报）；看门狗超时（2 个周期，约 8 ms）触发停机是一条可复现读数；通信错误分类计数（CRC 错、丢帧、超时停机）与执行错误分开（承 b4-14 的分类口径）
    learn: [b8-11-cyclic-cycle-and-jitter, b8-12-watchdog-and-stop-behaviour, b8-13-topology-emc-and-error-counts]
    materials: [现场总线模块（或对照的 RS-485/CAN 实现）, 错误注入工具, 1000 帧计时与错误计数表]
  - slug: s5-safety-circuit-and-stop
    title: { zh: 安全回路与急停, en: Safety Circuit and Emergency Stop }
    deliverable: 安全回路响应 ≤ 100 ms（承 b7-12 的口径）并算完整时间账（检测 + 继电器 + 停机）；安全距离由公式给出——S = v × (R + T) + C，1 m/s 时约 300 mm；复位必须手动且不可自动重启，这条是可检查的判据而不是流程
    learn: [b8-14-safety-relay-time-account, b8-15-safety-distance-formula, b8-16-reset-authority-and-lockout]
    materials: [安全继电器, 急停按钮与光幕, 秒表或时间戳（1000 次触发）, 停机距离实测（标记法）]
  - slug: s6-commissioning-and-docs
    title: { zh: 联调与交付文档, en: Commissioning and Documentation }
    deliverable: 联调分三段（空载、负载、连续 24 小时）各有读数；节拍时间报 P95 与最大值（n ≥ 100），可用率 = 运行时间 / 总时间且停机按五类分开计数（通信 / 电气 / 机械 / 气动 / 安全）；文档四件套 + 安全回路图 + 替代型号登记（进入计算的量：扫描周期、看门狗超时、力与速度判据）
    learn: [b8-17-commissioning-three-stages, b8-18-cycle-time-and-uptime, b8-19-failure-classification-five-lines, b8-20-industrial-docs]
    materials: [24 小时连续运行记录, 节拍计时表（n ≥ 100）, 停机分类记录表, 文档四件套模板]
---

## 这条线的完成标准

1. 电源按瞬态算——涌流 5-8 倍额定的读数与断路器选择依据一致，24 V 侧的压降与传感器供电判据（≥ 20 V）有测量点。
2. 可判定的事件长度由扫描周期决定——短于 10 ms 的事件不进判据；输入响应与扫描抖动分开，报 P95 与最大值。
3. 安全回路的判据是时间——检测 ≤ 100 ms、从触发到停止的完整时间账、安全距离约 300 mm（含 C 的安装余量），复位必须手动且可检查。
4. 失败按五类分开计数（通信 / 电气 / 机械 / 气动 / 安全），每类挂到某条既有判据；可用率的分母写清（运行时间 / 总时间，n ≥ 100 节拍）。
5. 文档四件套齐全（同前口径）+ 安全回路图，最常被漏写的测试条件是负载状态（空载/带载）、气源压力与接地方式。
