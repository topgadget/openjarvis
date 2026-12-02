---
slug: b4-gripper-arm
title:
  zh: 会抓的机械臂
  en: The Arm That Grasps
target: 3–4 DOF 桌面机械臂——运动学模型预测的位置与卷尺实测逐点对账，重复精度 ±0.5 mm 写成误差预算而不是形容词
level_range: L1-L2
why: 机械臂是"模型 + 误差"第一次叠在一起的地方——运动学给预测值，物理世界（刚度、预压、死区）给残差。B2 的传动账在这里升级为误差预算表，B5 的手眼标定以这里的残差表为前提。
estimated_build_time: 3-4 周（每周 6-8 小时）
budget:
  tier_1: 约 300-500 元（舵机臂套件 + 打印结构件）
  tier_2: 约 800-1200 元（铝型材 + 608/交叉滚子轴承 + 绝对值编码器）
  tier_3: 约 2000-3000 元（总线舵机 + 预压减速 + 谐波/RV 级替代）
prereq_builds: [b2-motion-linkage]
stages:
  - slug: s1-joints-and-encoders
    title: { zh: 关节与角度测量, en: Joints and Angle Measurement }
    deliverable: 六个关节把角度读成 12 bit 计数（0.088°/计数，150 mm 臂端对应 0.23 mm 弧长），并立"单向接近"规则——预压间隙 0.1°（0.2 mm）计入误差预算，非预压的 3° 死区从验收中排除
    learn: [b4-01-joint-servos-and-duty, b4-02-absolute-encoder-resolution, b4-03-position-error-budget]
    materials: [6 舵机（stall 1.5 kg·cm 档起步）, 绝对值编码器（12 bit）, 角度刻度盘, 8:1 减速组（沿用 B2）]
  - slug: s2-frames-and-forward-kinematics
    title: { zh: 坐标系与正运动学, en: Frames and Forward Kinematics }
    deliverable: 写出 150/120 mm 两连杆的 DH 表，用正运动学预测 3 个点，再用卷尺实测逐点对账（标定前残差 ≤ 3 mm）
    learn: [b4-04-frames-and-transforms, b4-05-dh-convention, b4-06-forward-kinematics-check]
    materials: [机械臂装配体, 卷尺与直尺, 标记点（可贴十字标记）]
  - slug: s3-inverse-kinematics
    title: { zh: 逆运动学与工作空间, en: Inverse Kinematics and Workspace }
    deliverable: 解平面两连杆逆运动学（两组解，固定选肘上分支），把工作空间边界与奇异位与真机对照，验证"关节极限不能越过奇异点"
    learn: [b4-07-two-link-ik, b4-08-ik-branch-choice, b4-09-workspace-singularity]
    materials: [Python 或计算器（atan2）, 真机, 工作空间描点记录表]
  - slug: s4-stiffness-and-bearings
    title: { zh: "刚度、轴承与误差预算", en: "Stiffness, Bearings and the Error Budget" }
    deliverable: 误差预算表合计 ≤ 0.5 mm 重复精度——编码器 0.23 mm + 舵机定位 0.15 mm + 挠度 0.02 mm（铝方管）+ 预压间隙 0.10 mm；PLA 12×8 截面挠度 1.26 mm 直接否决
    learn: [b4-10-deflection-and-stiffness, b4-11-bearings-preload, b4-12-backlash-verify]
    materials: [铝方管样条（15×15×2）与 PLA 样条（12×8）, 弹簧秤 2 N, 608 轴承与预压环, 刻度读数]
  - slug: s5-serial-protocol
    title: { zh: 串口协议与时序, en: Serial Protocol and Timing }
    deliverable: 14 字节帧在 115200 波特下跑通（每帧约 1.2 ms），50 Hz 控制回路的链路开销约 6%；校验错误与执行错误分开计数，六关节峰值电流 3.9 A 的电源预算含瞬态
    learn: [b4-13-serial-frame-and-baud, b4-14-checksum-and-retry, b4-15-power-for-six-servos, b4-16-loop-rate-and-latency]
    materials: [USB 串口（或 UART 转接）, 独立 5-6 V 供电, 电流表, 秒表或时间戳日志]
  - slug: s6-calibration-and-acceptance
    title: { zh: "标定、抓取与交付", en: "Calibration, Grasping and Acceptance" }
    deliverable: 5×5 网格 25 点标定——拟合后模型残差 ≤ 1 mm；抓取力 5 N × 50 mm = 0.25 N·m（与 B2 同口径）；验收 = 单向接近 100 次循环重复精度 ≤ 0.5 mm + 文档四件套，每条判据带测量方法与次数
    learn: [b4-17-calibration-grid, b4-18-grasp-force, b4-19-teleoperation-mapping, b4-20-acceptance-and-docs]
    materials: [5×5 网格与标记, 弹簧秤（5 N 量程）, 遥操作手柄或电位器组, 记录表（100 次循环）]
---

## 这条线的完成标准

1. 运动学是预测、标定是残差——3 个预测点与卷尺实测逐点对账，25 点网格拟合后残差 ≤ 1 mm，两个数字都写进文档。
2. ±0.5 mm 是预算表不是承诺——编码器 0.23 + 定位 0.15 + 挠度 0.02 + 预压 0.10 四分项可测、可归因，超预算的那一项必须能单独复现。
3. 接近方向写进验收——B2 的 3° 死区在这里变成 6.3 mm（1° × 3 级 × 120 mm 弧长），所以"单向接近"是判据的一部分，不是操作习惯。
4. 通信与控制分开计数——校验错误、重发、控制误差各是一条读数；六关节峰值 3.9 A 与 USB 500 mA 的矛盾在文档里有明确处置。
5. 文档四件套齐全（同 B1/B2 口径），最常被漏写的测试条件是接近方向与预压状态。
