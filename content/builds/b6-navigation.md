---
slug: b6-navigation
title:
  zh: 会导航的机器人
  en: The Robot That Navigates
target: 移动机器人 SLAM 建图与自主导航——里程计、扫描匹配与地图精度全部写成"数字 + 测量方法 + 次数"，仿真与真机的差距逐条归因
level_range: L3
why: 导航是"误差会累积"的第一条线——里程计的每个 0.665 mm 计数、每度陀螺漂移都会写进最终位置。这一条线把前面所有线的判据口径接进 ROS 2：时间戳、散布、分类计数、独立验收集。
estimated_build_time: 4-6 周（每周 6-8 小时）
budget:
  tier_1: 约 400-800 元（B3 底盘 + 入门 2D 激光雷达）
  tier_2: 约 1500-2500 元（IMU + 更好的 2D 雷达 + 独立供电）
  tier_3: 约 4000-6000 元（全驱动底盘 + 3D 雷达 + 嵌入式 GPU）
prereq_builds: [b3-vehicle]
stages:
  - slug: s1-ros2-communication
    title: { zh: ROS 2 通信与时间戳, en: ROS 2 Communication and Timestamps }
    deliverable: 节点与话题的 QoS 分开写明（传感器流 best-effort、指令 reliable），两个时间戳（采集与处理）分开计数，诊断工具每个话题一条读数（速率、抖动、丢帧）
    learn: [b6-01-nodes-topics-qos, b6-02-time-and-stamping, b6-03-ros2-toolchain-and-diagnostics]
    materials: [两台机器（车 + 工作站）或单机多进程, DDS 配置记录, ros2 topic 诊断输出]
  - slug: s2-frames-and-urdf
    title: { zh: 坐标系与 URDF, en: Frames and URDF }
    deliverable: tf2 树画出来并与 URDF 逐关节对账（实测关节角与模型值逐点对账，承 B4 的 DH 标定口径），时间插值与外推报警写成两个不同的数
    learn: [b6-04-tf2-tree, b6-05-urdf-vs-real-machine, b6-06-frames-conventions]
    materials: [URDF 文件, tf2 树导出, 卡尺与量角器（实测）]
  - slug: s3-odometry-and-filtering
    title: { zh: 里程计与滤波, en: Odometry and Filtering }
    deliverable: 轮式里程计沿用 B3 的数字——65 mm 轮（周长 204.2 mm）、307.2 计数/圈、0.665 mm/计数；轮径差 0.5 mm 贡献 7.7 mm/米；5 m 闭合回路回位误差 ≤ 50 mm，IMU 与轮各有一条独立误差线
    learn: [b6-07-wheel-odometry-b3, b6-08-imu-and-drift, b6-09-ekf-fusion, b6-10-closed-loop-drift-test]
    materials: [B3 底盘（编码器沿用）, MEMS IMU, 5 m 闭合回路场地与卷尺, 10 次记录]
  - slug: s4-slam-mapping
    title: { zh: SLAM 建图, en: SLAM Mapping }
    deliverable: 激光雷达点精度 ±1%（2 m 墙面上 20 mm），扫描匹配残差逐段记录，回环闭合后修正量单独报告；地图与卷尺对账——5×5 m 房间已知墙距，误差 ≤ 50 mm，里程计漂移与扫描误差分开
    learn: [b6-11-lidar-noise, b6-12-scan-matching, b6-13-loop-closure, b6-14-map-accuracy-check]
    materials: [2D 激光雷达, 已知尺寸的场地（卷尺基准）, 1000 点散布记录]
  - slug: s5-planning-and-nav2
    title: { zh: 代价地图与导航, en: Costmap and Navigation }
    deliverable: 代价地图三层分开（分辨率 50 mm、膨胀半径、足迹）各有实测读数；规划器 1 Hz 与控制环 20 Hz 分开计时；失败分类表（无法生成路径 / 路径有但走不到 / 超时）各一条读数
    learn: [b6-15-costmap-layers, b6-16-planner-vs-controller, b6-17-recovery-and-failure-classification]
    materials: [Nav2 配置（三层参数写进文件）, 固定测试路径, 计时日志]
  - slug: s6-sim2real-and-acceptance
    title: { zh: 仿真到真机与验收, en: Sim2Real and Acceptance }
    deliverable: 同一任务仿真与真机各跑 10 次，差距归因到摩擦、接触、传感噪声各一条读数；导航验收——固定路线 10 次的时间与偏差分布（P95 与最大值分开报，承 B4 的时延口径）
    learn: [b6-18-sim-vs-real-gap, b6-19-navigation-acceptance, b6-20-navigation-docs]
    materials: [仿真环境（与真机同几何）, 固定路线与计时表, 文档四件套模板]
---

## 这条线的完成标准

1. 误差累积是可见的——5 m 闭合回路回位误差 ≤ 50 mm，且能归因到轮径差（7.7 mm/米）、陀螺漂移、扫描匹配三源之一。
2. 时间戳有两个——采集与处理分开；tf2 外推报警不是日志噪声，是可计数的判据。
3. 失败分类表独立——无法生成路径、走不到、超时各一条读数，不合并成"导航失败"。
4. 仿真与真机的差距有归因——10 次对照，每条差距挂到摩擦/接触/噪声之一；没有归因的差距写"未归因"而不是忽略。
5. 文档四件套齐全（同 B1/B2/B4/B5 口径），测试条件含场地几何、雷达型号与 DDS 配置。
