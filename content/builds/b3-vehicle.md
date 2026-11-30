---
slug: b3-vehicle
title:
  zh: 会走的小车
  en: The Robot That Moves
target: 一台能循迹行驶、遇到障碍减速停下的两轮小车（含自制驱动板）
level_range: L0-L1
why: 小车是第一个"感知 + 驱动 + 闭环"三者齐全的机器人。它逼你补齐电路、机构、代码三块最基础的能力。
estimated_build_time: 2-3 周（每周 6-8 小时）
budget:
  tier_1: 约 120-180 元（ESP32 + 两路直流电机 + 红外对管 + 面包板）
  tier_2: 约 350-500 元（加上打印车架、编码器电机、USB 调试串口）
  tier_3: 约 1200-2000 元（自制 PCB、IMU、线激光或单线激光雷达）
prereq_builds: [b1-board-lights, b2-motion-linkage]
stages:
  - slug: s1-power-and-signals
    title: { zh: 供电与信号基础, en: Power and Signals }
    deliverable: 在面包板上点亮 LED 并稳定读到一个模拟量（电位器）
    learn: [b3-01-limiting-current, b3-02-voltage-and-ground, b3-03-pwm-and-adc]
    materials: [ESP32 开发板, 面包板, 220Ω/1kΩ 电阻, LED, 10kΩ 电位器, USB 数据线]
  - slug: s2-sensing
    title: { zh: 让小车"感觉到"环境, en: Sensing }
    deliverable: 红外对管读黑线、超声波读距离，串口打印稳定数值
    learn: [b3-04-ir-line-sensor, b3-05-reading-noisy-sensors, b3-06-power-and-wiring]
    materials: [红外循迹对管模块, HC-SR04, 杜邦线, 9V/7.4V 电源]
  - slug: s3-driving
    title: { zh: 让轮子转起来, en: Driving }
    deliverable: 用 H 桥驱动两个电机，能正反转并可调速
    learn: [b3-07-motors-and-torque, b3-08-h-bridge-and-flyback, b3-09-motor-driver-wiring]
    materials: [两个 TT 电机或编码电机, L298N 或 TB6612 模块, 100µF 电解电容, 保险丝]
  - slug: s4-closed-loop
    title: { zh: 闭环与 PID, en: Closed Loop }
    deliverable: 小车在循迹时不摆头、不失控；用编码器实现速度闭环
    learn: [b3-10-open-loop-vs-closed-loop, b3-11-pid-from-first-principles, b3-12-encoders-and-odometry]
    materials: [编码器电机, 100µF 去耦电容, 稳压模块]
  - slug: s5-make-board
    title: { zh: 把面包板变成板子, en: From Breadboard to PCB }
    deliverable: 画出原理图、布一个两层板、焊接后能跑同样程序
    learn: [b3-13-schematic-to-pcb, b3-14-power-traces-and-gnd, b3-15-soldering-and-checks]
    materials: [KiCad, 双层板打样, 焊接工具, 跳线, 铜柱]
  - slug: s6-assemble-test
    title: { zh: 装配、调试与验收, en: Assemble and Verify }
    deliverable: 完成验收任务：3 米循迹轨道通过，障碍前稳定停 20 cm
    learn: [b3-16-troubleshooting-checklist, b3-17-project-docs-and-bom]
    materials: [车架, 轮胎, 电池仓, 开关, 扎带]
---

## 为什么从这条线开始

小车的价值不在于"简单"，而在于它是第一个把**四件事同时压在你面前**的项目：电源、传感、驱动、闭环。任何一件不对，车就不走或者乱走，而你会被迫去理解它们之间的关系。

这条线的组织方式是倒推的：先定"要造什么"，再列出每个阶段必须掌握的知识单元。学习顺序就是问题出现的顺序。

## 走完这条线的判定标准

1. 能画出一张完整供电与信号图（电池 → 稳压 → 主控 → 驱动 → 电机），标出每条线的电流与压降。
2. 能解释"为什么 LED 要串电阻""为什么电机驱动需要续流路径"。
3. 能独立调好一个 PID，并说明每个参数的物理意义与副作用。
4. 有一块自己画的板子，焊接后跑通同样程序。
5. 完成验收任务并有可复现的文档（BOM、接线图、代码、失败记录）。
