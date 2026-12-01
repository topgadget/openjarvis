---
slug: b1-board-lights
title:
  zh: 会亮的板子
  en: The Board That Lights Up
target: 面包板 + ESP32——点亮 LED 并稳定读到一个模拟量（电位器），每个数都能用万用表复核
level_range: L0
why: 这是第一条"算出来的数 = 测出来的数"的链路。后面所有建造线都依赖这一习惯——先算、再测、对不上就找参考点。
estimated_build_time: 1-2 周（每周 5-6 小时）
budget:
  tier_1: 约 80-120 元（ESP32 + 9 V 电池 + 万用表 + 面包板与电阻）
prereq_builds: []
stages:
  - slug: s1-circuit-basics
    title: { zh: 电路基础, en: Circuit Basics }
    deliverable: 用 9 V 电池和电阻点亮 LED，并让"算出的电流"与"测出的压降"对上（220 Ω 上 31.8 mA、压降 7.0 V）
    learn: [b1-01-voltage-current-resistance, b1-02-ohms-law-with-led, b1-03-resistor-power-rating]
    materials: [9 V 电池, 220 Ω 与 1 kΩ 电阻（0.5 W）, 红色 LED, 面包板]
  - slug: s2-measuring-the-circuit
    title: { zh: 测量与参考点, en: Measuring the Circuit }
    deliverable: 在同一个回路上用万用表测出电压、电流与通断，并解释"测的是哪两点之差"（电压档输入阻抗 10 MΩ、电流档 burden 约 0.1 V）
    learn: [b1-04-measuring-voltage, b1-05-measuring-current-and-continuity, b1-06-reference-point]
    materials: [万用表, 面包板回路, 杜邦线]
  - slug: s3-the-microcontroller
    title: { zh: 主控与第一行代码, en: The Microcontroller and First Code }
    deliverable: ESP32 用 PWM 输出一个平均电压、用 ADC 读回它（50% 占空比 = 1.65 V = 2048 台阶）
    learn: [b1-07-gpio-and-first-code, b1-08-pwm-duty-and-average, b1-09-adc-and-resolution, b1-10-powering-the-board]
    materials: [ESP32 开发板, USB 数据线, RC 滤波（1 kΩ + 100 µF）]
  - slug: s4-getting-a-stable-reading
    title: { zh: 稳定的读数, en: Getting a Stable Reading }
    deliverable: 读 10 kΩ 电位器分压，10 次采样的散布不超过 3 个台阶（噪声底 7.3 mV，均值后约 2.3 mV）
    learn: [b1-11-voltage-divider-and-potentiometer, b1-12-averaging-noise, b1-13-first-signal-chain]
    materials: [10 kΩ 电位器, ESP32, 记录表（10 次读数与散布）]
  - slug: s5-first-project-docs
    title: { zh: 第一条完整链路与文档, en: The First Chain and Its Docs }
    deliverable: 交付"电源 → 分压 → ADC"完整链路 + 四件套文档（BOM、接线图、参数、验收数字），验收口径与 B3 相同（数字 + 测量方法 + 次数）
    learn: [b1-14-breadboard-habits, b1-15-b1-acceptance-and-docs]
    materials: [空白文档模板, 秒表（复跑 10 次记录散布）]
---

## 这条线的完成标准

1. 每个"判据"都是一个数——电阻反算的电流、万用表压降、ADC 台阶数，三个来源必须互相印证。
2. 能说清"电压是两点之差"：在电池负端与板子 GND 两点测量，读数差必须可解释（b3-02 用同一个口径）。
3. 噪声不是形容词——10 次采样的散布（台阶）写进文档，而不是"读数稳定"。
4. 文档四件套齐全，另一个人照着能复现同一个数。
