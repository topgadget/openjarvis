---
slug: b2-motion-linkage
title:
  zh: 会动的机构
  en: The Mechanism That Moves
target: 3D 打印齿轮组 + 舵机驱动的夹爪——传动链上每个扭矩和间隙都能算出来、能量化的重复精度
level_range: L0-L1
why: 机构是"算出来的数被物理世界打折"的第一课——传动比放大扭矩、每级啮合打折扣、间隙吃掉精度。B3 的机械层与 B4 的刚度全部沿用这套口径。
estimated_build_time: 2-3 周（每周 6-8 小时）
budget:
  tier_1: 约 150-250 元（舵机 + 打印齿轮组 + 紧固件 + 耗材）
  tier_2: 约 400-600 元（金属齿轮舵机 + 轴承 + 螺纹杆）
  tier_3: 约 900-1200 元（步进 + 行星减速 + 铝型材）
prereq_builds: [b1-board-lights]
stages:
  - slug: s1-levers-and-torque
    title: { zh: 杠杆与扭矩, en: Levers and Torque }
    deliverable: 用杠杆与扭矩算式预测并实测一个 0.2 N·m 的输出（100 mm 臂上 2 N），并解释功率不省、只换形式
    learn: [b2-01-levers-and-moments, b2-02-torque-as-transmission, b2-03-work-and-energy-in-mechanism]
    materials: [杠杆与配重, 弹簧秤, 直尺, 扭矩扳手（或力 × 臂长换算）]
  - slug: s2-gears-and-backlash
    title: { zh: 传动比与间隙, en: Gears and Backlash }
    deliverable: 20T/40T 一级（2 倍）与三级 8:1 对比——扭矩 ×8 ×效率 0.729 = 实测折扣，输入端 1° 间隙变成输出端 3° 死区
    learn: [b2-04-gear-ratio-and-torque, b2-05-backlash-and-gear-types, b2-06-efficiency-per-mesh]
    materials: [打印齿轮组（20T/40T ×3）, 手摇输入轴, 角度刻度盘]
  - slug: s3-choosing-actuators
    title: { zh: 执行器选型与堵转, en: Choosing Actuators and Stall }
    deliverable: 在同一负载（0.25 N·m 夹爪需求）下对比舵机堵转曲线——0.147 N·m 的 stall 不够，必须减速；堵转电流与杜邦线压降（650 mA × 0.2 Ω = 0.13 V）进入判据
    learn: [b2-07-choosing-actuators, b2-08-torque-curve-and-stall, b2-09-power-wiring-brownout]
    materials: [舵机（stall 1.5 kg·cm 档）, 电流表, 200 mm 杜邦线, 可调负载]
  - slug: s4-cad-and-tolerance
    title: { zh: CAD 与公差, en: CAD and Tolerance }
    deliverable: 画出可打印的齿轮与夹爪：公差（±0.2 mm）与装配间隙（0.4 mm）写进图纸，并解释"哪个尺寸决定哪个判据"
    learn: [b2-10-cad-units-and-tolerance, b2-11-fit-clearance-and-press-fit, b2-12-materials-and-orientation]
    materials: [CAD（Fusion/SolidWorks/OpenSCAD 任一）, 卡尺, 打印样块]
  - slug: s5-printing-and-assembly
    title: { zh: 打印与装配, en: Printing and Assembly }
    deliverable: 按参数打印并装配（层高 0.2 mm、Z 向强度约为 XY 的三分之一）；压配合过盈 0.1 mm、轴承与紧固件按额定值选
    learn: [b2-13-print-parameters, b2-14-press-fits-and-fasteners, b2-15-bearings-and-assembly]
    materials: [3D 打印机, PLA, 过盈样件, 608 轴承, M3 紧固件]
  - slug: s6-testing-and-docs
    title: { zh: 测试与文档, en: Testing and Docs }
    deliverable: 交付夹爪总成与验收：100 次空载循环的位置重复性 ≤ 3°（即 3° 死区的直接复现）、指尖力 ≥ 5 N（0.25 N·m 口径）、10 次记录散布；文档四件套同 B1 口径
    learn: [b2-16-torque-budget-and-acceptance, b2-17-backlash-and-repeatability-test, b2-18-b2-docs]
    materials: [秒表, 角度刻度盘, 弹簧秤（5 N 量程）, 记录表]
---

## 这条线的完成标准

1. 传动链的账能写全：输入扭矩 × 传动比 × 每级效率 = 输出扭矩，每一级都有实测或额定值支撑。
2. 间隙是数字不是形容词——1°/级的啮合间隙写成 3° 死区，100 次循环的重复精度 ≤ 3°。
3. 执行器账与电气账接上：stall 扭矩、堵转电流、线压降三个数在同一张纸上（B3 的驱动板沿用同一组数）。
4. 文档四件套齐全（同 B1/B3 口径），公差与判据一一对应。
