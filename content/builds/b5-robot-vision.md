---
slug: b5-robot-vision
title:
  zh: 会看的机器人
  en: The Robot That Sees
target: 视觉识别 + 定位抓取——像素到毫米的换算、手眼残差与深度分辨率全部写成数字判据，抓取点误差预算 ≤ 3 mm 且分项可归因
level_range: L2-L3
why: 视觉是"判据分辨率必须优于判定量"这条口径最容易被违反的地方——0.267 mm/像素的分辨率判不了 0.5 mm 的量，深度分辨率随距离平方增长。这一条线把 B4 的误差预算扩展到光学与数据侧。
estimated_build_time: 3-4 周（每周 6-8 小时）
budget:
  tier_1: 约 200-400 元（USB 工业相机 + 固定焦距镜头 + LED 环形光源）
  tier_2: 约 800-1500 元（全局快门相机 + 可选镜头 + 结构化光源）
  tier_3: 约 2500-4000 元（双目/结构光深度相机 + GPU 推理）
prereq_builds: [b4-gripper-arm]
stages:
  - slug: s1-sensor-optics-and-light
    title: { zh: "相机、镜头与光源", en: "Sensor, Optics and Light" }
    deliverable: 500 mm 工作距离下用 f=6 mm、1/2.7 英寸传感器（1920×1080）算出并实测视场——0.513 m 视场、0.267 mm/像素；曝光与景深写成判据——快门 ≤ 1 ms（0.5 m/s 运动物体模糊 ≤ 2 像素）、f/8 景深只有 2 mm、照度预算（EV19 约 10000 lux）与滤光片波长登记
    learn: [b5-01-sensor-size-fov-resolution, b5-02-depth-of-field, b5-03-exposure-and-motion-blur, b5-04-lighting-and-filters]
    materials: [工业相机（1/2.7 英寸、1920×1080）, f=6 mm 镜头, 白光与红光光源, 滤光片, 标尺（实测视场）]
  - slug: s2-image-processing
    title: { zh: 图像处理与判据, en: Image Processing }
    deliverable: 双峰直方图 + 迟滞窗口分割（承 B1 的迟滞口径），目标斑点 ≥ 300 像素在 100 帧内稳定；棋盘格校核"像素到毫米"的换算（0.267 mm/像素，3 个位置逐点对账）
    learn: [b5-05-threshold-and-hysteresis, b5-06-blob-criteria, b5-07-pixels-to-mm-checkerboard]
    materials: [棋盘格标定板, 测试物体（含反光与哑光各一）, 100 帧记录表]
  - slug: s3-detection
    title: { zh: 目标检测与评估, en: Detection and Evaluation }
    deliverable: 50 张独立测试集上分开报告 precision/recall（假阳性与假阴性分开计数），判据 precision ≥ 0.95、recall ≥ 0.90；推理时间预算 CPU 100 ms 对 GPU 20 ms，决定控制回路能否跑 10 Hz（接 B4 的 P95 口径）
    learn: [b5-08-template-vs-feature-detection, b5-09-dataset-and-splits, b5-10-precision-recall, b5-11-inference-budget]
    materials: [标注数据集（≥200 张，按 70/20/10 或训练/验证/测试分开）, CPU 与 GPU 计时日志]
  - slug: s4-hand-eye-calibration
    title: { zh: 手眼标定, en: Hand-Eye Calibration }
    deliverable: 9 个姿态解 AX=XB，独立测试点上验证——旋转残差 ≤ 1°、平移残差 ≤ 2 mm；全链抓取误差预算 = 视觉 0.8 mm（±3 像素）+ 手眼 2 mm + B4 臂 0.5 mm，合计 ≤ 3 mm，每分项可单独复现
    learn: [b5-12-eye-to-hand-hand-eye, b5-13-ax-xb-solve, b5-14-hand-eye-residual-test, b5-15-grasp-pose-accuracy]
    materials: [标定板或已知标记, 机械臂（沿用 B4 拟合后的 DH）, 独立验证点清单（≥9）]
  - slug: s5-depth-and-accuracy
    title: { zh: "深度、点云与验收", en: "Depth, Point Cloud and Acceptance" }
    deliverable: 0.5 m 处双目深度分辨率 1.4 mm/像素（f 6 mm、像元 2 µm、基线 60 mm），1 m 处增长到 5.6 mm/像素（平方律）；点云 10 点用块规复核 ≤ 2 mm；ToF 约 10 mm 量级不满足该判据，方法选择由判据决定而不是由成本决定
    learn: [b5-16-stereo-depth-resolution, b5-17-point-cloud-filtering, b5-18-vision-acceptance]
    materials: [双目相机（或立体套件）, 块规, 10 个验证点记录表]
---

## 这条线的完成标准

1. 像素到毫米的换算有实测支撑——视场用标尺对账，0.267 mm/像素不是从数据表抄的，是量出来的。
2. 判据分辨率优于判定量——0.5 mm 的判定量在 0.267 mm/像素下勉强成立（约 2 像素），在深度侧由 1.4 mm/像素决定：深度判据必须放宽到分辨率之上。
3. 数据集分开——测试集没参与训练与阈值选择，precision/recall 才有意义；同一张图既训练又验收的数字不作数。
4. 全链误差预算逐项可归因——视觉 0.8 + 手眼 2 + 臂 0.5 = 3 mm，超预算的点必须能归到某一项并单独复现。
5. 文档四件套齐全（同 B1/B2/B4 口径），测试条件含工作距离、照度、快门与镜头光圈。
