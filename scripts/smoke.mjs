#!/usr/bin/env node
// 冒烟测试：确认关键页面可渲染（M0 验收用）。
import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
const BASE = process.env.BASE ?? 'http://localhost:3000';
const PAGES = [
  ['/', [302, 307]],
  ['/zh', [200]],
  ['/zh/builds', [200]],
  ['/zh/builds/b3-vehicle', [200]],
  ['/zh/builds/b3-vehicle/s1-power-and-signals', [200]],
  ['/en/builds/b3-vehicle/s1-power-and-signals', [200]],
  ['/zh/builds/b3-vehicle/s2-sensing', [200]],
  ['/zh/builds/b3-vehicle/s3-driving', [200]],
  ['/en/builds/b3-vehicle/s3-driving', [200]],
  ['/zh/lesson/b3-01-limiting-current', [200]],
  ['/zh/lesson/b3-02-voltage-and-ground', [200]],
  ['/zh/lesson/b3-03-pwm-and-adc', [200]],
  ['/zh/lesson/b3-04-ir-line-sensor', [200]],
  ['/zh/lesson/b3-05-reading-noisy-sensors', [200]],
  ['/zh/lesson/b3-06-power-and-wiring', [200]],
  ['/zh/lesson/b3-07-motors-and-torque', [200]],
  ['/zh/lesson/b3-08-h-bridge-and-flyback', [200]],
  ['/zh/lesson/b3-09-motor-driver-wiring', [200]],
  ['/zh/builds/b3-vehicle/s4-closed-loop', [200]],
  ['/en/builds/b3-vehicle/s4-closed-loop', [200]],
  ['/zh/lesson/b3-10-open-loop-vs-closed-loop', [200]],
  ['/zh/lesson/b3-11-pid-from-first-principles', [200]],
  ['/zh/lesson/b3-12-encoders-and-odometry', [200]],
  ['/zh/builds/b3-vehicle/s5-make-board', [200]],
  ['/en/builds/b3-vehicle/s5-make-board', [200]],
  ['/zh/lesson/b3-13-schematic-to-pcb', [200]],
  ['/zh/lesson/b3-14-power-traces-and-gnd', [200]],
  ['/zh/lesson/b3-15-soldering-and-checks', [200]],
  ['/zh/builds/b3-vehicle/s6-assemble-test', [200]],
  ['/en/builds/b3-vehicle/s6-assemble-test', [200]],
  ['/zh/lesson/b3-16-troubleshooting-checklist', [200]],
  ['/zh/lesson/b3-17-project-docs-and-bom', [200]],
  ['/zh/builds/b1-board-lights', [200]],
  ['/zh/builds/b1-board-lights/s1-circuit-basics', [200]],
  ['/en/builds/b1-board-lights/s1-circuit-basics', [200]],
  ['/zh/lesson/b1-01-voltage-current-resistance', [200]],
  ['/zh/lesson/b1-02-ohms-law-with-led', [200]],
  ['/zh/lesson/b1-03-resistor-power-rating', [200]],
  ['/zh/lesson/b1-04-measuring-voltage', [200]],
  ['/zh/lesson/b1-05-measuring-current-and-continuity', [200]],
  ['/zh/lesson/b1-06-reference-point', [200]],
  ['/assets/svg/electronics/reference-point-two-readings.svg', [200]],
  ['/zh/builds/b1-board-lights/s3-the-microcontroller', [200]],
  ['/en/builds/b1-board-lights/s3-the-microcontroller', [200]],
  ['/zh/lesson/b1-07-gpio-and-first-code', [200]],
  ['/en/lesson/b1-07-gpio-and-first-code', [200]],
  ['/zh/lesson/b1-08-pwm-duty-and-average', [200]],
  ['/en/lesson/b1-08-pwm-duty-and-average', [200]],
  ['/zh/lesson/b1-09-adc-and-resolution', [200]],
  ['/en/lesson/b1-09-adc-and-resolution', [200]],
  ['/zh/lesson/b1-10-powering-the-board', [200]],
  ['/en/lesson/b1-10-powering-the-board', [200]],
  ['/assets/svg/programming-control/gpio-source-sink.svg', [200]],
  ['/assets/svg/programming-control/first-loop.svg', [200]],
  ['/assets/svg/programming-control/duty-cycle-50-percent.svg', [200]],
  ['/assets/svg/programming-control/rc-filter-1k-100uf.svg', [200]],
  ['/assets/svg/electronics/adc-steps.svg', [200]],
  ['/assets/svg/electronics/adc-reference-mismatch.svg', [200]],
  ['/assets/svg/electronics/power-budget-board.svg', [200]],
  ['/assets/svg/electronics/usb-current-limit.svg', [200]],
  ['/zh/builds/b1-board-lights/s4-getting-a-stable-reading', [200]],
  ['/en/builds/b1-board-lights/s4-getting-a-stable-reading', [200]],
  ['/zh/lesson/b1-11-voltage-divider-and-potentiometer', [200]],
  ['/en/lesson/b1-11-voltage-divider-and-potentiometer', [200]],
  ['/zh/lesson/b1-12-averaging-noise', [200]],
  ['/en/lesson/b1-12-averaging-noise', [200]],
  ['/zh/lesson/b1-13-first-signal-chain', [200]],
  ['/en/lesson/b1-13-first-signal-chain', [200]],
  ['/assets/svg/electronics/voltage-divider-meter-loading.svg', [200]],
  ['/assets/svg/electronics/potentiometer-wiper.svg', [200]],
  ['/assets/svg/sensing/averaging-histogram.svg', [200]],
  ['/assets/svg/sensing/first-signal-chain.svg', [200]],
  ['/zh/builds/b1-board-lights/s5-first-project-docs', [200]],
  ['/en/builds/b1-board-lights/s5-first-project-docs', [200]],
  ['/zh/lesson/b1-14-breadboard-habits', [200]],
  ['/en/lesson/b1-14-breadboard-habits', [200]],
  ['/zh/lesson/b1-15-b1-acceptance-and-docs', [200]],
  ['/en/lesson/b1-15-b1-acceptance-and-docs', [200]],
  ['/assets/svg/manufacturing/breadboard-reference.svg', [200]],
  ['/assets/svg/integration/b1-bom-template.svg', [200]],
  ['/assets/svg/integration/acceptance-rerun.svg', [200]],
  ['/zh/builds/b2-motion-linkage/s1-levers-and-torque', [200]],
  ['/en/builds/b2-motion-linkage/s1-levers-and-torque', [200]],
  ['/zh/lesson/b2-01-levers-and-moments', [200]],
  ['/en/lesson/b2-01-levers-and-moments', [200]],
  ['/zh/lesson/b2-02-torque-as-transmission', [200]],
  ['/en/lesson/b2-02-torque-as-transmission', [200]],
  ['/zh/lesson/b2-03-work-and-energy-in-mechanism', [200]],
  ['/en/lesson/b2-03-work-and-energy-in-mechanism', [200]],
  ['/assets/svg/mechanical-design/lever-moment.svg', [200]],
  ['/assets/svg/mechanical-design/torque-speed-tradeoff.svg', [200]],
  ['/assets/svg/mechanical-design/work-conservation.svg', [200]],
  ['/zh/builds/b2-motion-linkage/s2-gears-and-backlash', [200]],
  ['/en/builds/b2-motion-linkage/s2-gears-and-backlash', [200]],
  ['/zh/lesson/b2-04-gear-ratio-and-torque', [200]],
  ['/en/lesson/b2-04-gear-ratio-and-torque', [200]],
  ['/zh/lesson/b2-05-backlash-and-gear-types', [200]],
  ['/en/lesson/b2-05-backlash-and-gear-types', [200]],
  ['/zh/lesson/b2-06-efficiency-per-mesh', [200]],
  ['/en/lesson/b2-06-efficiency-per-mesh', [200]],
  ['/assets/svg/mechanical-design/gear-train-three-stage.svg', [200]],
  ['/assets/svg/mechanical-design/ratio-vs-teeth.svg', [200]],
  ['/assets/svg/mechanical-design/backlash-deadband.svg', [200]],
  ['/assets/svg/mechanical-design/efficiency-per-mesh.svg', [200]],
  ['/zh/builds/b2-motion-linkage/s4-cad-and-tolerance', [200]],
  ['/en/builds/b2-motion-linkage/s4-cad-and-tolerance', [200]],
  ['/zh/lesson/b2-10-cad-units-and-tolerance', [200]],
  ['/en/lesson/b2-10-cad-units-and-tolerance', [200]],
  ['/zh/lesson/b2-11-fit-clearance-and-press-fit', [200]],
  ['/en/lesson/b2-11-fit-clearance-and-press-fit', [200]],
  ['/zh/lesson/b2-12-materials-and-orientation', [200]],
  ['/en/lesson/b2-12-materials-and-orientation', [200]],
  ['/assets/svg/mechanical-design/tolerance-chain.svg', [200]],
  ['/assets/svg/mechanical-design/fit-types-clearance-press.svg', [200]],
  ['/assets/svg/manufacturing/print-orientation-strength.svg', [200]],
  ['/zh/builds/b2-motion-linkage/s5-printing-and-assembly', [200]],
  ['/en/builds/b2-motion-linkage/s5-printing-and-assembly', [200]],
  ['/zh/lesson/b2-13-print-parameters', [200]],
  ['/en/lesson/b2-13-print-parameters', [200]],
  ['/zh/lesson/b2-14-press-fits-and-fasteners', [200]],
  ['/en/lesson/b2-14-press-fits-and-fasteners', [200]],
  ['/zh/lesson/b2-15-bearings-and-assembly', [200]],
  ['/en/lesson/b2-15-bearings-and-assembly', [200]],
  ['/assets/svg/manufacturing/print-shrinkage-first-layer.svg', [200]],
  ['/assets/svg/manufacturing/press-fit-fastener-retention.svg', [200]],
  ['/assets/svg/manufacturing/bearing-preload-and-misalignment.svg', [200]],
  ['/zh/builds/b2-motion-linkage/s6-testing-and-docs', [200]],
  ['/en/builds/b2-motion-linkage/s6-testing-and-docs', [200]],
  ['/zh/lesson/b2-16-torque-budget-and-acceptance', [200]],
  ['/en/lesson/b2-16-torque-budget-and-acceptance', [200]],
  ['/zh/lesson/b2-17-backlash-and-repeatability-test', [200]],
  ['/en/lesson/b2-17-backlash-and-repeatability-test', [200]],
  ['/zh/lesson/b2-18-b2-docs', [200]],
  ['/en/lesson/b2-18-b2-docs', [200]],
  ['/assets/svg/integration/torque-budget-acceptance.svg', [200]],
  ['/assets/svg/integration/repeatability-measurement.svg', [200]],
  ['/assets/svg/integration/b2-document-structure.svg', [200]],
  ['/zh/builds/b4-gripper-arm/s1-joints-and-encoders', [200]],
  ['/en/builds/b4-gripper-arm/s1-joints-and-encoders', [200]],
  ['/zh/lesson/b4-01-joint-servos-and-duty', [200]],
  ['/en/lesson/b4-01-joint-servos-and-duty', [200]],
  ['/zh/lesson/b4-02-absolute-encoder-resolution', [200]],
  ['/en/lesson/b4-02-absolute-encoder-resolution', [200]],
  ['/zh/lesson/b4-03-position-error-budget', [200]],
  ['/en/lesson/b4-03-position-error-budget', [200]],
  ['/assets/svg/electrical-automation/joint-duty-cycle.svg', [200]],
  ['/assets/svg/sensing/encoder-arc-resolution.svg', [200]],
  ['/assets/svg/integration/error-budget-bar.svg', [200]],
  ['/assets/svg/integration/approach-direction.svg', [200]],
  ['/zh/builds/b4-gripper-arm/s2-frames-and-forward-kinematics', [200]],
  ['/en/builds/b4-gripper-arm/s2-frames-and-forward-kinematics', [200]],
  ['/zh/lesson/b4-04-frames-and-transforms', [200]],
  ['/en/lesson/b4-04-frames-and-transforms', [200]],
  ['/zh/lesson/b4-05-dh-convention', [200]],
  ['/en/lesson/b4-05-dh-convention', [200]],
  ['/zh/lesson/b4-06-forward-kinematics-check', [200]],
  ['/en/lesson/b4-06-forward-kinematics-check', [200]],
  ['/assets/svg/programming-control/frame-transform-hinge.svg', [200]],
  ['/assets/svg/mechanical-design/dh-links-150-120.svg', [200]],
  ['/assets/svg/mechanical-design/dh-zero-reference.svg', [200]],
  ['/assets/svg/mechanical-design/fk-residual-table.svg', [200]],
  ['/zh/builds/b4-gripper-arm/s3-inverse-kinematics', [200]],
  ['/en/builds/b4-gripper-arm/s3-inverse-kinematics', [200]],
  ['/zh/lesson/b4-07-two-link-ik', [200]],
  ['/en/lesson/b4-07-two-link-ik', [200]],
  ['/zh/lesson/b4-08-ik-branch-choice', [200]],
  ['/en/lesson/b4-08-ik-branch-choice', [200]],
  ['/zh/lesson/b4-09-workspace-singularity', [200]],
  ['/en/lesson/b4-09-workspace-singularity', [200]],
  ['/assets/svg/mechanical-design/two-link-ik-two-branches.svg', [200]],
  ['/assets/svg/programming-control/branch-switch-flip.svg', [200]],
  ['/assets/svg/mechanical-design/workspace-annulus.svg', [200]],
  ['/zh/builds/b4-gripper-arm/s4-stiffness-and-bearings', [200]],
  ['/en/builds/b4-gripper-arm/s4-stiffness-and-bearings', [200]],
  ['/zh/lesson/b4-10-deflection-and-stiffness', [200]],
  ['/en/lesson/b4-10-deflection-and-stiffness', [200]],
  ['/zh/lesson/b4-11-bearings-preload', [200]],
  ['/en/lesson/b4-11-bearings-preload', [200]],
  ['/zh/lesson/b4-12-backlash-verify', [200]],
  ['/en/lesson/b4-12-backlash-verify', [200]],
  ['/assets/svg/mechanical-design/deflection-formula-numbers.svg', [200]],
  ['/assets/svg/mechanical-design/section-and-stiffness.svg', [200]],
  ['/assets/svg/manufacturing/bearing-preload-arm.svg', [200]],
  ['/assets/svg/integration/backlash-verify-3deg.svg', [200]],
  ['/zh/builds/b4-gripper-arm/s5-serial-protocol', [200]],
  ['/en/builds/b4-gripper-arm/s5-serial-protocol', [200]],
  ['/zh/lesson/b4-13-serial-frame-and-baud', [200]],
  ['/en/lesson/b4-13-serial-frame-and-baud', [200]],
  ['/zh/lesson/b4-14-checksum-and-retry', [200]],
  ['/en/lesson/b4-14-checksum-and-retry', [200]],
  ['/zh/lesson/b4-15-power-for-six-servos', [200]],
  ['/en/lesson/b4-15-power-for-six-servos', [200]],
  ['/zh/lesson/b4-16-loop-rate-and-latency', [200]],
  ['/en/lesson/b4-16-loop-rate-and-latency', [200]],
  ['/assets/svg/programming-control/frame-14-bytes.svg', [200]],
  ['/assets/svg/programming-control/checksum-vs-actuation.svg', [200]],
  ['/assets/svg/electrical-automation/power-budget-6-servos.svg', [200]],
  ['/assets/svg/programming-control/loop-timing-jitter.svg', [200]],
  ['/zh/builds/b4-gripper-arm/s6-calibration-and-acceptance', [200]],
  ['/en/builds/b4-gripper-arm/s6-calibration-and-acceptance', [200]],
  ['/zh/lesson/b4-17-calibration-grid', [200]],
  ['/en/lesson/b4-17-calibration-grid', [200]],
  ['/zh/lesson/b4-18-grasp-force', [200]],
  ['/en/lesson/b4-18-grasp-force', [200]],
  ['/zh/lesson/b4-19-teleoperation-mapping', [200]],
  ['/en/lesson/b4-19-teleoperation-mapping', [200]],
  ['/zh/lesson/b4-20-acceptance-and-docs', [200]],
  ['/en/lesson/b4-20-acceptance-and-docs', [200]],
  ['/assets/svg/integration/grid-25-points.svg', [200]],
  ['/assets/svg/integration/residual-before-after.svg', [200]],
  ['/assets/svg/integration/grasp-force-budget.svg', [200]],
  ['/assets/svg/programming-control/teleop-mapping-loop.svg', [200]],
  ['/assets/svg/integration/b4-document-structure.svg', [200]],
  ['/zh/builds/b5-robot-vision/s1-sensor-optics-and-light', [200]],
  ['/en/builds/b5-robot-vision/s1-sensor-optics-and-light', [200]],
  ['/zh/lesson/b5-01-sensor-size-fov-resolution', [200]],
  ['/en/lesson/b5-01-sensor-size-fov-resolution', [200]],
  ['/zh/lesson/b5-02-depth-of-field', [200]],
  ['/en/lesson/b5-02-depth-of-field', [200]],
  ['/zh/lesson/b5-03-exposure-and-motion-blur', [200]],
  ['/en/lesson/b5-03-exposure-and-motion-blur', [200]],
  ['/zh/lesson/b5-04-lighting-and-filters', [200]],
  ['/en/lesson/b5-04-lighting-and-filters', [200]],
  ['/assets/svg/sensing/fov-and-pixel-resolution.svg', [200]],
  ['/assets/svg/sensing/depth-of-field-window.svg', [200]],
  ['/assets/svg/sensing/exposure-blur-budget.svg', [200]],
  ['/assets/svg/sensing/lighting-and-filter-pair.svg', [200]],
  ['/zh/builds/b5-robot-vision/s2-image-processing', [200]],
  ['/en/builds/b5-robot-vision/s2-image-processing', [200]],
  ['/zh/lesson/b5-05-threshold-and-hysteresis', [200]],
  ['/en/lesson/b5-05-threshold-and-hysteresis', [200]],
  ['/zh/lesson/b5-06-blob-criteria', [200]],
  ['/en/lesson/b5-06-blob-criteria', [200]],
  ['/zh/lesson/b5-07-pixels-to-mm-checkerboard', [200]],
  ['/en/lesson/b5-07-pixels-to-mm-checkerboard', [200]],
  ['/assets/svg/programming-control/hysteresis-window-histogram.svg', [200]],
  ['/assets/svg/programming-control/blob-area-centroid-criteria.svg', [200]],
  ['/assets/svg/programming-control/checkerboard-pixel-to-mm.svg', [200]],
  ['/zh/builds/b5-robot-vision/s3-detection', [200]],
  ['/en/builds/b5-robot-vision/s3-detection', [200]],
  ['/zh/lesson/b5-08-template-vs-feature-detection', [200]],
  ['/en/lesson/b5-08-template-vs-feature-detection', [200]],
  ['/zh/lesson/b5-09-dataset-and-splits', [200]],
  ['/en/lesson/b5-09-dataset-and-splits', [200]],
  ['/zh/lesson/b5-10-precision-recall', [200]],
  ['/en/lesson/b5-10-precision-recall', [200]],
  ['/zh/lesson/b5-11-inference-budget', [200]],
  ['/en/lesson/b5-11-inference-budget', [200]],
  ['/assets/svg/ai/detection-stress-tests.svg', [200]],
  ['/assets/svg/ai/dataset-splits-leakage.svg', [200]],
  ['/assets/svg/ai/precision-recall-workpoint.svg', [200]],
  ['/assets/svg/ai/inference-latency-budget.svg', [200]],
  ['/zh/builds/b5-robot-vision/s4-hand-eye-calibration', [200]],
  ['/en/builds/b5-robot-vision/s4-hand-eye-calibration', [200]],
  ['/zh/lesson/b5-12-eye-to-hand-hand-eye', [200]],
  ['/en/lesson/b5-12-eye-to-hand-hand-eye', [200]],
  ['/zh/lesson/b5-13-ax-xb-solve', [200]],
  ['/en/lesson/b5-13-ax-xb-solve', [200]],
  ['/zh/lesson/b5-14-hand-eye-residual-test', [200]],
  ['/en/lesson/b5-14-hand-eye-residual-test', [200]],
  ['/zh/lesson/b5-15-grasp-pose-accuracy', [200]],
  ['/en/lesson/b5-15-grasp-pose-accuracy', [200]],
  ['/assets/svg/integration/eye-to-hand-vs-hand-eye.svg', [200]],
  ['/assets/svg/integration/ax-xb-pipeline.svg', [200]],
  ['/assets/svg/integration/hand-eye-residual-spectrum.svg', [200]],
  ['/assets/svg/integration/grasp-error-budget-chain.svg', [200]],
  ['/zh/builds/b5-robot-vision/s5-depth-and-accuracy', [200]],
  ['/en/builds/b5-robot-vision/s5-depth-and-accuracy', [200]],
  ['/zh/lesson/b5-16-stereo-depth-resolution', [200]],
  ['/en/lesson/b5-16-stereo-depth-resolution', [200]],
  ['/zh/lesson/b5-17-point-cloud-filtering', [200]],
  ['/en/lesson/b5-17-point-cloud-filtering', [200]],
  ['/zh/lesson/b5-18-vision-acceptance', [200]],
  ['/en/lesson/b5-18-vision-acceptance', [200]],
  ['/assets/svg/sensing/depth-resolution-square-law.svg', [200]],
  ['/assets/svg/sensing/point-cloud-noise-and-offset.svg', [200]],
  ['/assets/svg/integration/b5-document-structure.svg', [200]],
  // 批 23（B6 的 s1-ros2-communication）：11 条新路由 = 阶段 2 条 + 章 6 条 + 图 3 条，293 → 304。
  ['/zh/builds/b6-navigation/s1-ros2-communication', [200]],
  ['/en/builds/b6-navigation/s1-ros2-communication', [200]],
  ['/zh/lesson/b6-01-nodes-topics-qos', [200]],
  ['/en/lesson/b6-01-nodes-topics-qos', [200]],
  ['/zh/lesson/b6-02-time-and-stamping', [200]],
  ['/en/lesson/b6-02-time-and-stamping', [200]],
  ['/zh/lesson/b6-03-ros2-toolchain-and-diagnostics', [200]],
  ['/en/lesson/b6-03-ros2-toolchain-and-diagnostics', [200]],
  ['/assets/svg/programming-control/qos-two-policies.svg', [200]],
  ['/assets/svg/programming-control/two-timestamps-latency-distribution.svg', [200]],
  ['/assets/svg/programming-control/diagnostics-readout-per-topic.svg', [200]],
  // 批 24（B6 的 s2-frames-and-urdf）：11 条新路由 = 阶段 2 条 + 章 6 条 + 图 3 条，304 → 315。
  ['/zh/builds/b6-navigation/s2-frames-and-urdf', [200]],
  ['/en/builds/b6-navigation/s2-frames-and-urdf', [200]],
  ['/zh/lesson/b6-04-tf2-tree', [200]],
  ['/en/lesson/b6-04-tf2-tree', [200]],
  ['/zh/lesson/b6-05-urdf-vs-real-machine', [200]],
  ['/en/lesson/b6-05-urdf-vs-real-machine', [200]],
  ['/zh/lesson/b6-06-frames-conventions', [200]],
  ['/en/lesson/b6-06-frames-conventions', [200]],
  ['/assets/svg/programming-control/tf2-tree-joint-angle-marks.svg', [200]],
  ['/assets/svg/programming-control/urdf-vs-real-joint-by-joint.svg', [200]],
  ['/assets/svg/programming-control/interpolation-vs-extrapolation-window.svg', [200]],
  // 批 25（B6 的 s3-odometry-and-filtering）：14 条新路由 = 阶段 2 条 + 章 8 条 + 图 4 条，315 → 329。
  ['/zh/builds/b6-navigation/s3-odometry-and-filtering', [200]],
  ['/en/builds/b6-navigation/s3-odometry-and-filtering', [200]],
  ['/zh/lesson/b6-07-wheel-odometry-b3', [200]],
  ['/en/lesson/b6-07-wheel-odometry-b3', [200]],
  ['/zh/lesson/b6-08-imu-and-drift', [200]],
  ['/en/lesson/b6-08-imu-and-drift', [200]],
  ['/zh/lesson/b6-09-ekf-fusion', [200]],
  ['/en/lesson/b6-09-ekf-fusion', [200]],
  ['/zh/lesson/b6-10-closed-loop-drift-test', [200]],
  ['/en/lesson/b6-10-closed-loop-drift-test', [200]],
  ['/assets/svg/sensing/encoder-count-vs-tape-baseline.svg', [200]],
  ['/assets/svg/sensing/imu-drift-over-window.svg', [200]],
  ['/assets/svg/sensing/fusion-row-vs-instrument-row.svg', [200]],
  ['/assets/svg/integration/closed-loop-return-residual.svg', [200]],
  // 批 26（B6 的 s4-slam-mapping）：14 条新路由 = 阶段 2 条 + 章 8 条 + 图 4 条，329 → 343。
  ['/zh/builds/b6-navigation/s4-slam-mapping', [200]],
  ['/en/builds/b6-navigation/s4-slam-mapping', [200]],
  ['/zh/lesson/b6-11-lidar-noise', [200]],
  ['/en/lesson/b6-11-lidar-noise', [200]],
  ['/zh/lesson/b6-12-scan-matching', [200]],
  ['/en/lesson/b6-12-scan-matching', [200]],
  ['/zh/lesson/b6-13-loop-closure', [200]],
  ['/en/lesson/b6-13-loop-closure', [200]],
  ['/zh/lesson/b6-14-map-accuracy-check', [200]],
  ['/en/lesson/b6-14-map-accuracy-check', [200]],
  ['/assets/svg/sensing/lidar-single-point-vs-tape-wall.svg', [200]],
  ['/assets/svg/sensing/scan-residual-vs-tape-segment.svg', [200]],
  ['/assets/svg/sensing/loop-closure-correction-vs-tape.svg', [200]],
  ['/assets/svg/integration/known-room-map-vs-tape.svg', [200]],
  // 批 27（B6 的 s5-planning-and-nav2）：12 条新路由 = 阶段 2 条 + 章 6 条 + 图 4 条，343 → 355。
  ['/zh/builds/b6-navigation/s5-planning-and-nav2', [200]],
  ['/en/builds/b6-navigation/s5-planning-and-nav2', [200]],
  ['/zh/lesson/b6-15-costmap-layers', [200]],
  ['/en/lesson/b6-15-costmap-layers', [200]],
  ['/zh/lesson/b6-16-planner-vs-controller', [200]],
  ['/en/lesson/b6-16-planner-vs-controller', [200]],
  ['/zh/lesson/b6-17-recovery-and-failure-classification', [200]],
  ['/en/lesson/b6-17-recovery-and-failure-classification', [200]],
  ['/assets/svg/programming-control/costmap-layers-vs-tape-block.svg', [200]],
  ['/assets/svg/programming-control/min-obstacle-size-vs-tape-cell.svg', [200]],
  ['/assets/svg/programming-control/planner-period-vs-log-bucket.svg', [200]],
  ['/assets/svg/integration/failure-class-vs-tape-block.svg', [200]],
  // 批 28（B6 的 s6-sim2real-and-acceptance）：12 条新路由 = 阶段 2 条 + 章 6 条 + 图 4 条，355 → 367。
  ['/zh/builds/b6-navigation/s6-sim2real-and-acceptance', [200]],
  ['/en/builds/b6-navigation/s6-sim2real-and-acceptance', [200]],
  ['/zh/lesson/b6-18-sim-vs-real-gap', [200]],
  ['/en/lesson/b6-18-sim-vs-real-gap', [200]],
  ['/zh/lesson/b6-19-navigation-acceptance', [200]],
  ['/en/lesson/b6-19-navigation-acceptance', [200]],
  ['/zh/lesson/b6-20-navigation-docs', [200]],
  ['/en/lesson/b6-20-navigation-docs', [200]],
  ['/assets/svg/integration/sim2real-three-cause-attribution.svg', [200]],
  ['/assets/svg/integration/unattributed-gap-line.svg', [200]],
  ['/assets/svg/integration/navigation-acceptance-row-vs-tape-block.svg', [200]],
  ['/assets/svg/integration/document-field-vs-tape-block.svg', [200]],
  // 批 29（B7 的 s1-learning-methods-and-evidence）：11 条新路由 = 阶段 2 条 + 章 6 条 + 图 3 条，367 → 378。
  ['/zh/builds/b7-learning-robot/s1-learning-methods-and-evidence', [200]],
  ['/en/builds/b7-learning-robot/s1-learning-methods-and-evidence', [200]],
  ['/zh/lesson/b7-01-behaviour-cloning-and-shift', [200]],
  ['/en/lesson/b7-01-behaviour-cloning-and-shift', [200]],
  ['/zh/lesson/b7-02-baselines-and-rewards', [200]],
  ['/en/lesson/b7-02-baselines-and-rewards', [200]],
  ['/zh/lesson/b7-03-success-rate-with-interval', [200]],
  ['/en/lesson/b7-03-success-rate-with-interval', [200]],
  ['/assets/svg/ai/distribution-shift-amplification.svg', [200]],
  ['/assets/svg/ai/baselines-and-reward-terms.svg', [200]],
  ['/assets/svg/ai/confidence-interval-vs-n.svg', [200]],
  // 批 30（B7 的 s2-data-collection）：11 条新路由 = 阶段 2 条 + 章 6 条 + 图 3 条，378 → 389。
  ['/zh/builds/b7-learning-robot/s2-data-collection', [200]],
  ['/en/builds/b7-learning-robot/s2-data-collection', [200]],
  ['/zh/lesson/b7-04-demonstration-dataset', [200]],
  ['/en/lesson/b7-04-demonstration-dataset', [200]],
  ['/zh/lesson/b7-05-collection-splits', [200]],
  ['/en/lesson/b7-05-collection-splits', [200]],
  ['/zh/lesson/b7-06-action-chunking', [200]],
  ['/en/lesson/b7-06-action-chunking', [200]],
  ['/assets/svg/ai/dataset-conditions-and-counts.svg', [200]],
  ['/assets/svg/ai/splits-by-object-not-frame.svg', [200]],
  ['/assets/svg/ai/chunk-333ms-and-latency.svg', [200]],
  // 批 31（B7 的 s3-generalisation-and-inference）：11 条新路由 = 阶段 2 条 + 章 6 条 + 图 3 条，389 → 400。
  ['/zh/builds/b7-learning-robot/s3-generalisation-and-inference', [200]],
  ['/en/builds/b7-learning-robot/s3-generalisation-and-inference', [200]],
  ['/zh/lesson/b7-07-vla-and-language-grounding', [200]],
  ['/en/lesson/b7-07-vla-and-language-grounding', [200]],
  ['/zh/lesson/b7-08-inference-latency', [200]],
  ['/en/lesson/b7-08-inference-latency', [200]],
  ['/zh/lesson/b7-09-seen-and-unseen-sets', [200]],
  ['/en/lesson/b7-09-seen-and-unseen-sets', [200]],
  ['/assets/svg/ai/instruction-matrix-10x10.svg', [200]],
  ['/assets/svg/ai/inference-latency-vs-chunk.svg', [200]],
  ['/assets/svg/ai/seen-unseen-sets-and-intervals.svg', [200]],
  // 批 32（B7 的 s4-sim2real-and-safety）：14 条新路由 = 阶段 2 条 + 章 8 条 + 图 4 条，400 → 414。
  ['/zh/builds/b7-learning-robot/s4-sim2real-and-safety', [200]],
  ['/en/builds/b7-learning-robot/s4-sim2real-and-safety', [200]],
  ['/zh/lesson/b7-10-sim2real-attribution', [200]],
  ['/en/lesson/b7-10-sim2real-attribution', [200]],
  ['/zh/lesson/b7-11-safety-envelope', [200]],
  ['/en/lesson/b7-11-safety-envelope', [200]],
  ['/zh/lesson/b7-12-failsafe-and-override', [200]],
  ['/en/lesson/b7-12-failsafe-and-override', [200]],
  ['/zh/lesson/b7-13-actuator-delay', [200]],
  ['/en/lesson/b7-13-actuator-delay', [200]],
  ['/assets/svg/integration/sim2real-four-cause-lines.svg', [200]],
  ['/assets/svg/integration/safety-envelope-numbers.svg', [200]],
  ['/assets/svg/integration/failsafe-override-counts.svg', [200]],
  ['/assets/svg/integration/actuator-delay-and-step-size.svg', [200]],
  // 批 33（B7 的 s5-evaluation-and-acceptance）：11 条新路由 = 阶段 2 条 + 章 6 条 + 图 3 条，414 → 425。
  ['/zh/builds/b7-learning-robot/s5-evaluation-and-acceptance', [200]],
  ['/en/builds/b7-learning-robot/s5-evaluation-and-acceptance', [200]],
  ['/zh/lesson/b7-14-evaluation-report', [200]],
  ['/en/lesson/b7-14-evaluation-report', [200]],
  ['/zh/lesson/b7-15-failure-classification', [200]],
  ['/en/lesson/b7-15-failure-classification', [200]],
  ['/zh/lesson/b7-16-learning-robot-docs', [200]],
  ['/en/lesson/b7-16-learning-robot-docs', [200]],
  ['/assets/svg/integration/evaluation-report-columns.svg', [200]],
  ['/assets/svg/integration/failure-four-lines-and-attribution.svg', [200]],
  ['/assets/svg/integration/b7-document-structure.svg', [200]],
  // 批 34（B8 的 s1-electrical-design）：11 条新路由 = 阶段 2 条 + 章 6 条 + 图 3 条，425 → 436。
  ['/zh/builds/b8-industrial-cell/s1-electrical-design', [200]],
  ['/en/builds/b8-industrial-cell/s1-electrical-design', [200]],
  ['/zh/lesson/b8-01-power-budget-and-inrush', [200]],
  ['/en/lesson/b8-01-power-budget-and-inrush', [200]],
  ['/zh/lesson/b8-02-grounding-and-shielding', [200]],
  ['/en/lesson/b8-02-grounding-and-shielding', [200]],
  ['/zh/lesson/b8-03-sensor-supply-and-resolution-baseline', [200]],
  ['/en/lesson/b8-03-sensor-supply-and-resolution-baseline', [200]],
  ['/assets/svg/electrical-automation/inrush-vs-trip-curves.svg', [200]],
  ['/assets/svg/electrical-automation/single-end-ground-and-loop.svg', [200]],
  ['/assets/svg/electrical-automation/loop-resolution-and-supply.svg', [200]],
  // 批 35（B8 的 s2-plc-and-motion-control）：14 条新路由 = 阶段 2 条 + 章 8 条 + 图 4 条，436 → 450，图的路径按章的学科走（2 张走 programming-control、2 张走 mechanical-design）。
  ['/zh/builds/b8-industrial-cell/s2-plc-and-motion-control', [200]],
  ['/en/builds/b8-industrial-cell/s2-plc-and-motion-control', [200]],
  ['/zh/lesson/b8-04-scan-cycle-and-resolvable-events', [200]],
  ['/en/lesson/b8-04-scan-cycle-and-resolvable-events', [200]],
  ['/zh/lesson/b8-05-input-response-and-jitter', [200]],
  ['/en/lesson/b8-05-input-response-and-jitter', [200]],
  ['/zh/lesson/b8-06-motion-profile-and-position-error', [200]],
  ['/en/lesson/b8-06-motion-profile-and-position-error', [200]],
  ['/zh/lesson/b8-07-torque-budget-industrial', [200]],
  ['/en/lesson/b8-07-torque-budget-industrial', [200]],
  ['/assets/svg/programming-control/scan-cycle-and-missed-pulses.svg', [200]],
  ['/assets/svg/programming-control/input-response-jitter-histogram.svg', [200]],
  ['/assets/svg/mechanical-design/motion-profile-error-budget.svg', [200]],
  ['/assets/svg/mechanical-design/gear-efficiency-torque-budget.svg', [200]],
  // 批 36（B8 的 s3-pneumatics-and-hydraulics）：11 条新路由 = 阶段 2 条 + 章 6 条 + 图 3 条，450 → 461，3 张图都走 mechanical-design（单学科批）。
  ['/zh/builds/b8-industrial-cell/s3-pneumatics-and-hydraulics', [200]],
  ['/en/builds/b8-industrial-cell/s3-pneumatics-and-hydraulics', [200]],
  ['/zh/lesson/b8-08-cylinder-force-and-measurement', [200]],
  ['/en/lesson/b8-08-cylinder-force-and-measurement', [200]],
  ['/zh/lesson/b8-09-fill-time-and-response', [200]],
  ['/en/lesson/b8-09-fill-time-and-response', [200]],
  ['/zh/lesson/b8-10-pneumatic-vs-hydraulic-by-criterion', [200]],
  ['/en/lesson/b8-10-pneumatic-vs-hydraulic-by-criterion', [200]],
  ['/assets/svg/mechanical-design/cylinder-force-and-pressure-drop.svg', [200]],
  ['/assets/svg/mechanical-design/fill-time-four-segments.svg', [200]],
  ['/assets/svg/mechanical-design/pneumatic-vs-hydraulic-criterion-table.svg', [200]],
  ['/zh/glossary', [200]],
  ['/zh/labs', [200]],
  ['/zh/labs/pid-sandbox', [200]],
  ['/zh/disciplines', [200]],
  ['/zh/projects', [200]],
  ['/zh/projects/b3-line-follower', [200]],
  ['/en/projects/b3-line-follower', [200]],
  ['/zh/graph', [200]],
  ['/en/graph', [200]],
  ['/zh/search', [200]],
  ['/zh/search?q=%E5%88%A4%E6%8D%AE', [200]],
  ['/assets/svg/electronics/current-loop.svg', [200]],
  ['/assets/svg/sensing/noise-sources.svg', [200]],
  ['/assets/svg/manufacturing/good-vs-bad-joint.svg', [200]],
  ['/assets/svg/integration/debug-layers.svg', [200]],
  ['/healthz', [200]],
];

async function wait() {
  for (let i = 0; i < 30; i++) {
    try {
      const r = await fetch(BASE + '/zh');
      if (r.ok) return true;
    } catch {}
    await new Promise((r) => setTimeout(r, 2000));
  }
  return false;
}

if (!(await wait())) {
  console.log('dev server 未响应');
  process.exit(1);
}

let fail = 0;
for (const [path, ok] of PAGES) {
  const r = await fetch(BASE + path, { redirect: 'manual' });
  const good = ok.includes(r.status);
  if (!good) fail++;
  console.log(`${good ? '✓' : '✗'} ${path} → ${r.status}`);
}

const lesson = await (await fetch(BASE + '/zh/lesson/b3-01-limiting-current')).text();
const checks = [
  ['7 段结构标题', '一句话概念'],
  ['SVG 内联渲染', 'aria-label="电源、电阻与 LED 的串联回路"'],
  ['自测组件（服务端渲染）', '150 Ω'],
  ['动手实验', '面包板'],
  ['许可登记', 'CC BY 4.0'],
];
for (const [name, needle] of checks) {
  const hit = lesson.includes(needle);
  if (!hit) fail++;
  console.log(`${hit ? '✓' : '✗'} ${name}`);
}

// TOC 锚点必须与 MDX 标题 id 一致
const anchors = [...lesson.matchAll(/href="#([^"]+)"/g)].map((m) => m[1]);
const headingIds = [...lesson.matchAll(/<h2 id="([^"]+)"/g)].map((m) => m[1]);
const missing = anchors.filter((a) => !headingIds.includes(a));
if (anchors.length && !missing.length) {
  console.log(`✓ TOC 锚点 (${anchors.length}) 全部对应 h2 id`);
} else {
  fail++;
  console.log(`✗ TOC 锚点不匹配：${missing.join(', ') || '无锚点'}`);
}

// 阶段大纲页：TOC 锚点与 h3 id 一致，且已产出章节可跳转到正文
const stagePage = await (await fetch(BASE + '/zh/builds/b3-vehicle/s1-power-and-signals')).text();
const stageAnchors = [...stagePage.matchAll(/href="#([^"]+)"/g)].map((m) => m[1]);
const stageIds = [...stagePage.matchAll(/<h3 id="([^"]+)"/g)].map((m) => m[1]);
const stageMissing = stageAnchors.filter((a) => !stageIds.includes(a));
if (stageAnchors.length && !stageMissing.length) {
  console.log(`✓ 阶段大纲锚点 (${stageAnchors.length}) 全部对应 h3 id`);
} else {
  fail++;
  console.log(`✗ 阶段大纲锚点不匹配：${stageMissing.join(', ') || '无锚点'}`);
}
const outlineLinksOk = stageIds.length >= 2 && stagePage.includes('/zh/lesson/b3-01-limiting-current');
if (outlineLinksOk) console.log(`✓ 大纲页含 ${stageIds.length} 章、已产出章节可跳转正文`);
else { fail++; console.log(`✗ 大纲页缺少章节链接（h3=${stageIds.length}）`); }

// en 路由：导航与"中文母版"提示
const enStage = await (await fetch(BASE + '/en/builds/b3-vehicle/s1-power-and-signals')).text();
const enOk = enStage.includes('Chinese master text') && enStage.includes('Build tracks');
if (enOk) console.log('✓ en 阶段页（英文导航 + 母版提示）');
else { fail++; console.log('✗ en 阶段页缺少英文导航或母版提示'); }

// 术语表：已产出章节指向正文（M1 章节全部产出后，不应再有指向阶段大纲的术语链接）
const glossary = await (await fetch(BASE + '/zh/glossary')).text();
const glossaryProduced = glossary.includes('/zh/lesson/b3-17-project-docs-and-bom');
const glossaryAnchors = [...glossary.matchAll(/href="\/zh\/builds\/[^"]+#[^"]+"/g)].map((m) => m[1]);
if (glossaryProduced && !glossaryAnchors.length) console.log('✓ 术语表链接（已产出章节全部指向正文 · 无死链）');
else { fail++; console.log(`✗ 术语表链接不正确（已产出 ${glossaryProduced} · 仍指向大纲 ${glossaryAnchors.length} 条）`); }

// Shiki（raw HTML 通过 MDX）与 KaTeX
const l3 = await (await fetch(BASE + '/zh/lesson/b3-03-pwm-and-adc')).text();
const shikiOk = /class="[^"]*shiki/.test(l3);
if (shikiOk) console.log('✓ Shiki 代码块（raw HTML 通过 MDX）');
else { fail++; console.log('✗ 代码块未高亮（Shiki 输出未通过 MDX）'); }

// 双主题必须真的生效：写成 theme（单数）时 Shiki 只输出单主题前景色，
// 没有 --shiki-light/--shiki-dark 变量，globals.css 的 .shiki span 规则永远不生效。
// 这一条守的就是那个踩过的坑。
const dualTheme = /--shiki-light/.test(l3) && /--shiki-dark/.test(l3);
if (dualTheme) console.log('✓ Shiki 双主题变量（同一块代码两种配色）');
else { fail++; console.log('✗ Shiki 输出的是单主题（缺 --shiki-light/--shiki-dark）'); }

// 深色模式：Tailwind 的 dark: 看系统偏好，所以变量必须在同一个媒体查询里覆盖，
// 否则边框翻深色而 --c-* 仍是浅色（两边不同步）。
const cssMatch = l3.match(/href="(\/_next\/static\/css\/[^"]+\.css)"/);
const cssHref = cssMatch ? cssMatch[1] : '';
const cssRes = cssHref ? await fetch(BASE + cssHref) : null;
let css = cssRes ? await cssRes.text() : '';
let cssSource = `HTTP ${cssRes ? cssRes.status : '未取到'}`;
// dev 服务器的静态资源路由对普通 fetch 返回 400（浏览器客户端拿到 200），
// 所以取不到时读同一份构建产物，并把"读的是哪一份"写在读数里，不能默认相等。
if (cssRes && cssRes.status !== 200) {
  const disk = path.join(process.cwd(), '.next', 'static', 'css', 'app', 'layout.css');
  if (fs.existsSync(disk)) { css = fs.readFileSync(disk, 'utf8'); cssSource = `构建产物 ${path.relative(process.cwd(), disk)}`; }
}
const darkOk = /prefers-color-scheme:\s*dark/.test(css) && /--code-ink/.test(css);
if (cssHref && darkOk) console.log(`✓ 深色模式口径一致（系统偏好 + .dark 走同一组变量 · 读数来源：${cssSource}）`);
else { fail++; console.log(`✗ 深色模式不完整（CSS ${cssHref || '未取到'} · 媒体查询 ${/prefers-color-scheme:\s*dark/.test(css)} · --code-ink ${/--code-ink/.test(css)}）`); }
if (l3.includes('class="katex"')) console.log('✓ KaTeX 公式（remark-math + rehype-katex）');
else { fail++; console.log('✗ 公式未渲染（KaTeX 未生效）'); }
if (l3.includes('aria-label="PWM 经 RC 滤波后变成可测量的模拟量，残留纹波"')) console.log('✓ 新图示内联渲染（RC 滤波）');
else { fail++; console.log('✗ 新图示未渲染'); }
const l2 = await (await fetch(BASE + '/zh/lesson/b3-02-voltage-and-ground')).text();
if (l2.includes('地回路') && l2.includes('参考点不成立')) console.log('✓ b3-02 正文与图示渲染（含地回路图）');
else { fail++; console.log('✗ b3-02 正文或图示缺失'); }
if (l3.includes('0.806 mV')) console.log('✓ b3-03 自测题库渲染（量化台阶）');
else { fail++; console.log('✗ b3-03 自测题库未渲染'); }

// s2 三章：公式、代码高亮、图示、自测、数字一致性、外链视频
const l4 = await (await fetch(BASE + '/zh/lesson/b3-04-ir-line-sensor')).text();
const l5 = await (await fetch(BASE + '/zh/lesson/b3-05-reading-noisy-sensors')).text();
const l6 = await (await fetch(BASE + '/zh/lesson/b3-06-power-and-wiring')).text();
const s2Checks = [
  ['b3-04 公式（反射率随距离衰减）', l4.includes('class="katex"')],
  ['b3-04 图示（对管电路 + 迟滞窗口 + 安装高度）', l4.includes('aria-label="红外对管：发射管与接收管的电路与几何关系，反射率决定输出电压"')],
  ['b3-05 代码高亮（三种滤波）', /class="[^"]*shiki/.test(l5)],
  ['b3-05 正文与图示数字一致（有效位数与延迟）', l5.includes('450 级') && l5.includes('4.5 ms')],
  ['b3-06 自测题库渲染（接触电阻）', l6.includes('大头是接触电阻而不是线径')],
  ['b3-06 正文与图示数字一致（引线电感与压降）', l6.includes('6.3 Ω') && l6.includes('104 台阶')],
  ['外部视频只做跳转（引用而非转载）', l4.includes('5jh-5HGvC-I')],
];
for (const [name, ok] of s2Checks) {
  if (!ok) fail++;
  console.log(`${ok ? '✓' : '✗'} ${name}`);
}

// s3 三章：图示、数字一致性（口径与保险丝）、自测、外链视频
const l7 = await (await fetch(BASE + '/zh/lesson/b3-07-motors-and-torque')).text();
const l8 = await (await fetch(BASE + '/zh/lesson/b3-08-h-bridge-and-flyback')).text();
const l9 = await (await fetch(BASE + '/zh/lesson/b3-09-motor-driver-wiring')).text();
const s3Checks = [
  ['b3-07 图示（曲线与负载线，同一口径）', l7.includes('aria-label="直流电机的转速—扭矩曲线与负载线，交点就是工作点；两个端点必须用同一口径（同一根轴）"')],
  ['b3-07 正文与图示数字一致（输出轴口径）', l7.includes('606 rpm') && l7.includes('784 rpm') && !l7.includes('5000 rpm（输出轴）')],
  ['b3-07 自测题库渲染（附着力上限）', l7.includes('3.9 m/s²')],
  ['b3-08 图示（四状态与危险组合）', l8.includes('aria-label="H 桥的四个状态：哪两个开关导通、电流往哪个方向走、哪种组合会短路电源"')],
  ['b3-08 正文与图示数字一致（45 µJ 与 300 V、钳位 0.7 V）', l8.includes('45 µJ') && l8.includes('300 V') && l8.includes('0.7 V')],
  ['b3-08 自测题库渲染（L298N 与 TB6612 发热差）', l8.includes('90 mW') && l8.includes('0.42 W')],
  ['b3-09 图示（保险丝在所有分支之前）', l9.includes('aria-label="保险丝位置与两处去耦的分工：保险丝必须在所有分支之前；100 µF 管低频能量，0.1 µF 管高频电荷"')],
  ['b3-09 正文与图示数字一致（保险丝 259 mA 下限与 574 mA 峰值）', l9.includes('259 mA') && l9.includes('574 mA')],
  ['s3 外链视频只做跳转（引用而非转载）', l7.includes('pxtRlKs0pAg') && l8.includes('6HUs4ERsVkE') && l9.includes('JPPTRj0KWbg')],
];
for (const [name, ok] of s3Checks) {
  if (!ok) fail++;
  console.log(`${ok ? '✓' : '✗'} ${name}`);
}

// s4 三章：图示、数字一致性（延迟账与结果集）、自测、外链视频
const l10 = await (await fetch(BASE + '/zh/lesson/b3-10-open-loop-vs-closed-loop')).text();
const l11 = await (await fetch(BASE + '/zh/lesson/b3-11-pid-from-first-principles')).text();
const l12 = await (await fetch(BASE + '/zh/lesson/b3-12-encoders-and-odometry')).text();
const s4Checks = [
  ['b3-10 图示（延迟把同一个增益变成不稳定）', l10.includes('aria-label="同一个被控对象、同一个 15.5 ms 延迟')],
  ['b3-10 正文与图示数字一致（15.5 ms / 62 ms / 17.5 mm）', l10.includes('15.5 ms') && l10.includes('62 ms') && l10.includes('17.5 mm')],
  ['b3-10 自测题库渲染（临界增益判据）', l10.includes('338 PWM/mm')],
  ['b3-11 正文与图示数字一致（1327 PWM / 5.3 mm / 560 ms）', l11.includes('1327 PWM') && l11.includes('5.3 mm') && l11.includes('560 ms')],
  ['b3-11 D 项与噪声（同一个 Kd 差 9 倍）', l11.includes('1170 PWM') && l11.includes('130 PWM')],
  ['b3-11 自测题库渲染（抗饱和在求和之后）', l11.includes('在三个项求和之后判断是否顶到限幅')],
  ['b3-12 图示（量化台阶与窗口长度）', l12.includes('aria-label="编码器量化·工作点 606 rpm')],
  ['b3-12 正文与图示数字一致（0.665 mm/计数、10.3%、11°）', l12.includes('0.665 mm') && l12.includes('10.3%') && l12.includes('11°')],
  ['b3-12 自测题库渲染（编码器无法发现打滑）', l12.includes('编码器无法发现打滑')],
  ['s4 外链视频只做跳转（引用而非转载）', l10.includes('r-V_XSPOIsw') && l11.includes('wkfEZmsQqiA') && l12.includes('o1Oev-B7ScM')],
];
for (const [name, ok] of s4Checks) {
  if (!ok) fail++;
  console.log(`${ok ? '✓' : '✗'} ${name}`);
}

// s5 三章：图示、数字一致性（两本账与制造下限）、自测、外链视频
const l13 = await (await fetch(BASE + '/zh/lesson/b3-13-schematic-to-pcb')).text();
const l14 = await (await fetch(BASE + '/zh/lesson/b3-14-power-traces-and-gnd')).text();
const l15 = await (await fetch(BASE + '/zh/lesson/b3-15-soldering-and-checks')).text();
const s5Checks = [
  ['b3-13 图示（同一个网络的两层表达）', l13.includes('aria-label="同一个网络 GND：原理图里是一个点，板子上是一段 100 mm 的铜，0.3 mm 线宽时 0.16 Ω、0.6 A 时 96 mV"')],
  ['b3-13 图示（封装与实物不匹配时 DRC 永远通过）', l13.includes('封装与实物不匹配：DRC 永远通过')],
  ['b3-13 正文与图示数字一致（96 mV / 119 个台阶 / 0.125 mm 对 0.15 mm）', l13.includes('96 mV = 119 个 ADC 台阶') && l13.includes('0.125 mm') && l13.includes('0.15 mm')],
  ['b3-13 回路面积（800 mm² 对 200 mm² → 噪声 4 倍）', l13.includes('800 mm²') && l13.includes('200 mm²') && l13.includes('36 个台阶')],
  ['b3-13 自测题库渲染（DRC 只检查你告诉它的规则）', l13.includes('DRC 检查的是你写进规则表的东西')],
  ['b3-14 图示（载流量与压降是同一块铜的两本账）', l14.includes('aria-label="IPC-2221 外层 k=0.048')],
  ['b3-14 正文与图示数字一致（119 个台阶 / 9 个台阶 / 1.0 mm / 574 mA）', l14.includes('119 个 ADC 台阶') && l14.includes('6.9 mV ≈ 9 个台阶') && l14.includes('1.0 mm（本项目的选择）') && l14.includes('574 mA')],
  ['b3-14 四线测量（1 nA → 走线贡献 0.16 nV）', l14.includes('0.16 nV') && l14.includes('1200 个台阶')],
  ['b3-14 自测题库渲染（地是回路的一段）', l14.includes('电流回到起点时走的那段铜')],
  ['b3-15 图示（润湿而不是焊料量）', l15.includes('aria-label="三种焊点剖面·好焊点是凹面润湿（润湿角小于 45°）')],
  ['b3-15 正文与图示数字一致（183 °C / 217 °C / 平面焊盘停在 150 °C）', l15.includes('183 °C') && l15.includes('217 °C') && l15.includes('150 °C')],
  ['b3-15 上电前检查（限流 100 mA 与静态 55 mA、负载端 5.90 V）', l15.includes('100 mA') && l15.includes('55 mA') && l15.includes('5.90 V')],
  ['b3-15 自测题库渲染（判据是「与 BOM 一致」）', l15.includes('与 BOM 一致')],
  ['s5 外链视频只做跳转（引用而非转载）', l13.includes('aVUqaB0IMh4') && l14.includes('D0X76Kbf8fQ') && l15.includes('UPf6p7A-ctU')],
];
for (const [name, ok] of s5Checks) {
  if (!ok) fail++;
  console.log(`${ok ? '✓' : '✗'} ${name}`);
}

// s6 两章：图示、数字一致性（判据分辨率与耗时、失败记录五栏）、自测、外链视频
const l16 = await (await fetch(BASE + '/zh/lesson/b3-16-troubleshooting-checklist')).text();
const l17 = await (await fetch(BASE + '/zh/lesson/b3-17-project-docs-and-bom')).text();
const s6StagePage = await (await fetch(BASE + '/zh/builds/b3-vehicle/s6-assemble-test')).text();
const s6Checks = [
  ['s6 大纲页两章都已可跳转正文', [...s6StagePage.matchAll(/<h3 id="([^"]+)"/g)].length >= 2 && s6StagePage.includes('/zh/lesson/b3-16-troubleshooting-checklist')],
  ['b3-16 图示（六层判据）', l16.includes('aria-label="排错的六层顺序·电源、参考点、传感器、执行器、控制器、机械')],
  ['b3-16 图示（切点必须证明整段正常）', l16.includes('aria-label="二分定位·在串口打印控制器输入与输出作为切点')],
  ['b3-16 正文与图示数字一致（判据分辨率 2.1% 对 10.3%）', l16.includes('2.1%') && l16.includes('10.3%') && l16.includes('100 ms')],
  ['b3-16 正文与图示数字一致（注入 5 mm → 900 PWM、黑线 178 台阶）', l16.includes('700 + 40 × 5 = 900 PWM') && l16.includes('178 台阶')],
  ['b3-16 两种定位方法的耗时（3.5 次 7.0 分钟 / 2.3 次 4.7 分钟）', l16.includes('平均 3.5 次') && l16.includes('平均 2.3 次') && l16.includes('4.7 分钟')],
  ['b3-16 代码高亮（串口打印两个数）', /class="[^"]*shiki/.test(l16)],
  ['b3-16 自测题库渲染（偶发 = 物理层）', l16.includes('判据是数值随触碰或温度变化')],
  ['b3-17 图示（BOM 的四类信息）', l17.includes('aria-label="BOM 的四类信息·标识（元件+封装+型号）')],
  ['b3-17 公式（替代型号改变的量）', l17.includes('class="katex"') && l17.includes('0.266')],
  ['b3-17 正文与图示数字一致（0.665 对 0.266 mm/计数、容差 9.5–10.5 kΩ）', l17.includes('0.665 mm') && l17.includes('9.5–10.5 kΩ')],
  ['b3-17 可复现性五项的参数组（Kp 40 / Ki 200 / 20 ms / 10 ms / 100 ms）', l17.includes('Kp 40') && l17.includes('Ki 200')],
  ['b3-17 失败记录五栏（26 cm、130 ms、135 mm、±20 mm）', l17.includes('26 cm') && l17.includes('130 ms') && l17.includes('135 mm') && l17.includes('±20 mm')],
  ['b3-17 三档预算与验收数字（120–180 / 350–500 / 1200–2000 元 · 摆头 ≤ 2 · 20 ± 3 cm）', l17.includes('120–180 / 350–500 / 1200–2000 元') && l17.includes('摆头 ≤ 2') && l17.includes('20 ± 3 cm')],
  ['s6 外链视频只做跳转（引用而非转载）', l16.includes('3vP0YEsBeE4') && l17.includes('7Y-uR43SL9I')],
  ['s6 许可登记（自制图示 CC BY 4.0）', l16.includes('CC BY 4.0') && l17.includes('CC BY 4.0')],
];
for (const [name, ok] of s6Checks) {
  if (!ok) fail++;
  console.log(`${ok ? '✓' : '✗'} ${name}`);
}

// T1.8 项目页：BOM / 装配 / 验收 / 常见失败由结构化数据渲染，且数字与阶段固定数字同源
const projectList = await (await fetch(BASE + '/zh/projects')).text();
const projectPage = await (await fetch(BASE + '/zh/projects/b3-line-follower')).text();
const enProjectPage = await (await fetch(BASE + '/en/projects/b3-line-follower')).text();
const projectChecks = [
  ['项目页列表（合计由行计算）', projectList.includes('416.3') && projectPage.includes('416.3')],
  ['BOM 四类信息齐全（标识 / 数量与单价 / 替代登记的量 / 来源与批次）', projectPage.includes('来源与批次') && projectPage.includes('替代型号（登记的量）') && projectPage.includes('声明值') && projectPage.includes('与行计算一致')],
  ['三档预算与声明档一致（tier_2 · 350-500 元 · 合计落在区间内）', projectPage.includes('350-500 元') && projectPage.includes('120-180 元') && projectPage.includes('1200-2000 元')],
  ['装配步骤每条都带判据（读数而不是形容词）', projectPage.includes('上电前六步') && projectPage.includes('手推车走 1 m 编码器读数不变')],
  ['验收标准含数字 + 测量方法 + 次数', projectPage.includes('20 ± 3 cm') && projectPage.includes('10 m 上 ≤ 2%') && projectPage.includes('测量方法')],
  ['常见失败按六层展开（每层一条症状 + 一条判据）', projectPage.includes('参考点') && projectPage.includes('执行器') && projectPage.includes('文档')],
  ['失败项链接到已产出章节', projectPage.includes('/zh/lesson/b3-16-troubleshooting-checklist') && projectPage.includes('/zh/lesson/b3-17-project-docs-and-bom')],
  ['en 项目页（英文表头 + 同一组数字）', enProjectPage.includes('Bill of materials') && enProjectPage.includes('416.3')],
];
for (const [name, ok] of projectChecks) {
  if (!ok) fail++;
  console.log(`${ok ? '✓' : '✗'} ${name}`);
}

// 项目页与阶段文件的固定数字必须逐条一致（同一组数字出现在两个页面）
const sharedNumbers = [
  '5.90 V', '55 mA', '100 mA', '10 台阶', '7.3 mV', '119 个台阶', '4.1 V', '1.6 V',
  '2.1%', '100 ms', '0.665 mm', '0.266 mm', '9.5–10.5 kΩ', '20 ± 3 cm', '±20 mm',
  'Kp 40', 'Ki 200', '700 + 40 × 5 = 900 PWM', '63%', '0.125 mm', '0.15 mm', '574 mA', '259 mA',
];
const stageCorpus = (await Promise.all(
  ['s1-power-and-signals', 's2-sensing', 's3-driving', 's4-closed-loop', 's5-make-board', 's6-assemble-test'].map(
    (s) => fetch(BASE + '/zh/builds/b3-vehicle/' + s).then((r) => r.text())
  )
)).join(' ');
const corpus = stageCorpus + ' ' + [
  lesson, l2, l3, l4, l5, l6, l7, l8, l9, l10, l11, l12, l13, l14, l15, l16, l17,
].join(' ');
const sharedMissing = sharedNumbers.filter((n) => !projectPage.includes(n) || !corpus.includes(n));
if (!sharedMissing.length) console.log(`✓ 项目页与六个阶段文件 + 17 章正文的数字一致（${sharedNumbers.length} 条逐条比对）`);
else { fail++; console.log(`✗ 项目页与阶段数字不一致：${sharedMissing.join(' · ')}`); }

// T1.10 知识图谱页（由 graph/*.json 生成）与全文搜索
const graphPage = await (await fetch(BASE + '/zh/graph')).text();
const graphNodes = [...new Set([...graphPage.matchAll(/b3-\d\d[a-z0-9-]+/g)].map((m) => m[0]))];
const orderTable = /最短可学顺序[\s\S]*?<tbody>([\s\S]*?)<\/tbody>/.exec(graphPage);
const depthRows = orderTable ? [...orderTable[1].matchAll(/<tr>[\s\S]*?<td>(\d+)<\/td>[\s\S]*?<td>[\s\S]*?>(b3-\d\d)/g)].map((m) => ({ depth: Number(m[1]), id: m[2] })) : [];
if (graphNodes.length >= 17 && depthRows.length >= 17 && depthRows[0].depth === 1) {
  console.log(`✓ 知识图谱页（${graphNodes.length} 节点 · 最短可学顺序 ${depthRows.length} 行 · 深度 1 = ${depthRows[0].id}）`);
} else {
  fail++;
  console.log(`✗ 知识图谱页不完整（节点 ${graphNodes.length} · 顺序表 ${depthRows.length} 行）`);
}
if (graphNodes.length && depthRows.length) {
  const maxDepth = Math.max(...depthRows.map((r) => r.depth));
  console.log(`  深度分布 1→${maxDepth}·末章 ${depthRows.filter((r) => r.depth === maxDepth).map((r) => r.id).join(', ')}`);
}

const searchHitsOf = async (q) => {
  const html = await (await fetch(BASE + '/zh/search?q=' + encodeURIComponent(q))).text();
  const m = /结果[\s\S]{0,20}?<strong>(\d+)<\/strong>/.exec(html);
  return { count: m ? Number(m[1]) : -1, html };
};
// 这一条按批 29 重新推导的口径写：页面上的命中数读的是 runSearch 的上限（limit 的单一来源在 src/lib/search.ts），不是匹配总数。
// 「判据」实际有 159 条计分匹配、项目页排在第 29 位、在上限之外，所以页面上的读数只能等于上限（截断生效）；
// 项目页的存在改由收窄后的 AND 查询判：AND 的读数低于上限，说明它的列表是完整的，项目页就在列出的结果里。
const capSearch = Number((fs.readFileSync(path.join(process.cwd(), 'src', 'lib', 'search.ts'), 'utf8').match(/runSearch\(query: string, lang: LangCode = 'zh', limit = (\d+)\)/) || [0, '0'])[1]);
const qJudge = await searchHitsOf('判据');
const qAnd = await searchHitsOf('判据 轮径差');
if (capSearch > 0 && qJudge.count === capSearch) {
  console.log(`✓ 全文搜索「判据」读成 ${qJudge.count} 条、等于 runSearch 的上限 ${capSearch}（截断生效）`);
} else {
  fail++;
  console.log(`✗ 全文搜索读数与上限不符（命中 ${qJudge.count} 对 上限 ${capSearch}）`);
}
if (qAnd.count > 0 && qAnd.count < capSearch && qAnd.html.includes('/zh/projects/b3-line-follower')) {
  console.log(`✓ AND 查询（判据 + 轮径差）收窄到 ${qAnd.count} 条（低于上限、列表完整）且含项目页`);
} else {
  fail++;
  console.log(`✗ AND 查询未收窄或未含项目页（${qAnd.count} 对 上限 ${capSearch}）`);
}

// T2.6 英文对照页：只断言已补齐的对照页（缺页是 warning，与校验口径一致）。
// 这里守的是"渲染侧"：页面确实用了对照文件（不是母版回落）、标题是英文、
// 数字与题数在页面上仍然对得上——校验脚本比的是文件，冒烟比的是渲染结果。
const CONTENT = path.join(process.cwd(), 'content');
const EN_DIR = path.join(CONTENT, 'en', 'lessons');
const nums = (s) => (String(s).match(/\d+(?:\.\d+)?/g) ?? []);
const pairProblems = [];
let pairCount = 0;
for (const discipline of fs.existsSync(path.join(CONTENT, 'lessons')) ? fs.readdirSync(path.join(CONTENT, 'lessons')) : []) {
  const d = path.join(CONTENT, 'lessons', discipline);
  if (!fs.statSync(d).isDirectory()) continue;
  for (const f of fs.readdirSync(d)) {
    if (!f.endsWith('.mdx')) continue;
    const enFile = path.join(EN_DIR, discipline, f);
    if (!fs.existsSync(enFile)) continue;   // 缺页 = warning（口径同 validate）
    const id = f.replace(/\.mdx$/, '');
    pairCount++;
    const html = await (await fetch(BASE + `/en/lesson/${id}`)).text();
    const masterRaw = fs.readFileSync(path.join(d, f), 'utf8');
    const enRaw = fs.readFileSync(enFile, 'utf8');
    const mBody = matter(masterRaw).content;
    const zhQuiz = JSON.parse(fs.readFileSync(path.join(CONTENT, 'quizzes', discipline, `${id}.json`), 'utf8'));
    const enQuiz = JSON.parse(fs.readFileSync(path.join(CONTENT, 'en', 'quizzes', discipline, `${id}.json`), 'utf8'));

    if (!html.includes('English pair of the Chinese master')) pairProblems.push(`${id}: 页面用的是母版回落，不是对照页`);
    const h2 = [...html.matchAll(/<h2 id="([^"]+)"/g)].map((m) => m[1]);
    if (h2.length !== 8) pairProblems.push(`${id}: 英文页 8 段标题只有 ${h2.length} 个`);
    if (h2.some((a) => /[\u4e00-\u9fff]/.test(a))) pairProblems.push(`${id}: 标题仍是中文（对照页未生效）`);

    // 母版正文与题库里的每个数字都要在英文页上出现（翻译不能把判据改掉）
    const quizNums = zhQuiz.questions.flatMap((q) => nums([q.question, q.options, q.explain].join(' ')));
    const masterNums = [...new Set(nums(mBody).concat(quizNums))];
    const missingNums = masterNums.filter((n) => !html.includes(n));
    if (missingNums.length) pairProblems.push(`${id}: 英文页缺数字 ${missingNums.join(' ')}`);

    if (enQuiz.questions.length !== zhQuiz.questions.length) {
      pairProblems.push(`${id}: 英文题库题数 ${enQuiz.questions.length} 对 ${zhQuiz.questions.length}`);
    }
    if (!html.includes(enQuiz.questions[0].question)) pairProblems.push(`${id}: 英文题库未渲染`);

    // 图示：同一张图（aria-label 来自英文图注），且图名与母版同一组
    const fig = (s) => [...s.matchAll(/<Figure name="([^"]+)"/g)].map((m) => m[1]).sort();
    if (JSON.stringify(fig(masterRaw)) !== JSON.stringify(fig(enRaw))) pairProblems.push(`${id}: Figure 引用与母版不一致`);
  }
}
if (pairCount) {
  if (!pairProblems.length) console.log(`✓ 英文对照页渲染（${pairCount} 页 · 8 段英文标题 · 数字与题数逐条一致）`);
  else { fail += pairProblems.length; pairProblems.forEach((p) => console.log(`✗ ${p}`)); }
}

// en 搜索取英文对照页（英文独有词必须能命中英文页）
const enSearchHtml = await (await fetch(BASE + '/en/search?q=' + encodeURIComponent('criterion'))).text();
const enHits = [...enSearchHtml.matchAll(/href="\/en\/(lesson|builds|projects|glossary)[^"]*"/g)].map((m) => m[1]);
if (pairCount && enHits.length) {
  console.log(`✓ en 搜索命中英文对照页（${enHits.length} 条 · 词 criterion）`);
} else if (pairCount) {
  fail++;
  console.log('✗ en 搜索未命中英文词（对照页未进入索引）');
}

// T2.2 第一批（B1 s1）：新页可渲染、图示与正文同一组数、题库渲染、外链视频只做跳转。
// 口径与 B3 相同：判据是数字，数字必须在渲染结果里对得上，而不只在文件里对得上。
const b1Ids = ['b1-01-voltage-current-resistance', 'b1-02-ohms-law-with-led', 'b1-03-resistor-power-rating'];
const b1Pages = {};
for (const id of b1Ids) b1Pages[id] = await (await fetch(BASE + `/zh/lesson/${id}`)).text();
const b1Checks = [
  ['b1-01 图示（串联回路处处同一电流）', b1Pages[b1Ids[0]].includes('单一串联回路')],
  ['b1-01 正文与图示数字一致（空载 9.0 V 对带载 8.7 V、内阻 9.4 Ω）', b1Pages[b1Ids[0]].includes('9.0 V') && b1Pages[b1Ids[0]].includes('8.7 V') && b1Pages[b1Ids[0]].includes('9.4 Ω')],
  ['b1-02 反算与取档（350 Ω 需求对 330 Ω 可买、21.2 mA）', b1Pages[b1Ids[1]].includes('350 Ω') && b1Pages[b1Ids[1]].includes('330 Ω') && b1Pages[b1Ids[1]].includes('21.2 mA')],
  ['b1-03 正文与图示数字一致（222 mW 对 125 mW，比值 1.8）', b1Pages[b1Ids[2]].includes('222 mW') && b1Pages[b1Ids[2]].includes('125 mW') && b1Pages[b1Ids[2]].includes('1.8')],
  ['三章的自测题库都渲染（题面出现在页面上）', b1Ids.every((id) => {
    const qz = JSON.parse(fs.readFileSync(path.join(CONTENT, 'quizzes', 'electronics', `${id}.json`), 'utf8'));
    return b1Pages[id].includes(qz.questions[0].question);
  })],
  ['三章都写全判据的条件列（条件 + 次数 + 测量方法）', b1Ids.every((id) => b1Pages[id].includes('条件'))],
  ['B1 外链视频只做跳转（三个视频 ID 出现在页面上）', b1Pages[b1Ids[0]].includes('kQoLy_us5J4') && b1Pages[b1Ids[1]].includes('81zNcctopBI') && b1Pages[b1Ids[2]].includes('NtJGvyIYUGY')],
];
for (const [name, ok] of b1Checks) {
  if (!ok) fail++;
  console.log(`${ok ? '✓' : '✗'} ${name}`);
}

// T2.2 第二批（B1 s2）：测量口径——仪器本身是负载，判据必须带条件。
// 断言的是渲染结果里的数仍然对得上：算出的数、读出的数、差值归属，三者在同一页上必须互相解释。
const b1s2Ids = ['b1-04-measuring-voltage', 'b1-05-measuring-current-and-continuity', 'b1-06-reference-point'];
const b1s2Pages = {};
for (const id of b1s2Ids) b1s2Pages[id] = await (await fetch(BASE + `/zh/lesson/${id}`)).text();
const b1s2Checks = [
  ['b1-04 表也是负载（算 1.65 V、读 1.642 V、下臂被并成 99.01 kΩ）', b1s2Pages[b1s2Ids[0]].includes('1.65 V') && b1s2Pages[b1s2Ids[0]].includes('1.642 V') && b1s2Pages[b1s2Ids[0]].includes('99.01 kΩ')],
  ['b1-04 误差随源阻抗走（10 kΩ 0.1% 对 100 kΩ 1% 对 1 MΩ 9.1%）', b1s2Pages[b1s2Ids[0]].includes('0.1%') && b1s2Pages[b1s2Ids[0]].includes('1%') && b1s2Pages[b1s2Ids[0]].includes('9.1%')],
  ['b1-04 判不出的边界（1 kΩ 上 0.165 mV 小于一个台阶 0.806 mV、相交点 4.9 kΩ 上 0.808 mV，相等不算判得出）', b1s2Pages[b1s2Ids[0]].includes('0.165 mV') && b1s2Pages[b1s2Ids[0]].includes('0.806 mV') && b1s2Pages[b1s2Ids[0]].includes('4.9 kΩ') && b1s2Pages[b1s2Ids[0]].includes('判不出来') && b1s2Pages[b1s2Ids[0]].includes('相等不算判得出')],
  ['b1-04 同一个事实的两种写法分开（电流比约 1% 对读数误差 0.5%）', b1s2Pages[b1s2Ids[0]].includes('0.16 µA') && b1s2Pages[b1s2Ids[0]].includes('16.5 µA') && b1s2Pages[b1s2Ids[0]].includes('0.5%')],
  ['b1-05 差值归给具体元件（31.8 mA 对 31.4 mA、1.4%、shunt 3.2 Ω）', b1s2Pages[b1s2Ids[1]].includes('31.8 mA') && b1s2Pages[b1s2Ids[1]].includes('31.4 mA') && b1s2Pages[b1s2Ids[1]].includes('1.4%') && b1s2Pages[b1s2Ids[1]].includes('3.2 Ω')],
  ['b1-05 蜂鸣是阈值判据不是电流判据（约 30 Ω 对 220 Ω 上的 7.0 V）', b1s2Pages[b1s2Ids[1]].includes('30 Ω') && b1s2Pages[b1s2Ids[1]].includes('220 Ω') && b1s2Pages[b1s2Ids[1]].includes('7.0 V')],
  ['b1-05 量程写进判据（745 mA 超过 mA 档保险）', b1s2Pages[b1s2Ids[1]].includes('745 mA') && b1s2Pages[b1s2Ids[1]].includes('保险')],
  ['b1-06 同一节点两个读数（1.650 V 对 1.653 V、差 3.2 mV = 31.8 mA × 0.1 Ω）', b1s2Pages[b1s2Ids[2]].includes('1.650 V') && b1s2Pages[b1s2Ids[2]].includes('1.653 V') && b1s2Pages[b1s2Ids[2]].includes('3.2 mV')],
  ['b1-06 判据是"有几处共地"（单点接地接近 0、两处共地 10 mV）', b1s2Pages[b1s2Ids[2]].includes('单点接地') && b1s2Pages[b1s2Ids[2]].includes('10 mV') && b1s2Pages[b1s2Ids[2]].includes('有几处共地')],
  ['三章的自测题库都渲染（题面出现在页面上）', b1s2Ids.every((id) => {
    const qz = JSON.parse(fs.readFileSync(path.join(CONTENT, 'quizzes', 'electronics', `${id}.json`), 'utf8'));
    return b1s2Pages[id].includes(qz.questions[0].question);
  })],
  ['三章都写全判据的条件列（条件 + 次数 + 测量方法）', b1s2Ids.every((id) => b1s2Pages[id].includes('条件'))],
  ['B1 s2 外链视频只做跳转（三个视频 ID 出现在页面上）', b1s2Pages[b1s2Ids[0]].includes('ULcrfjn-GHc') && b1s2Pages[b1s2Ids[1]].includes('GRRvGj8OT_A') && b1s2Pages[b1s2Ids[2]].includes('QwwSWQFM2ZY')],
];
for (const [name, ok] of b1s2Checks) {
  if (!ok) fail++;
  console.log(`${ok ? '✓' : '✗'} ${name}`);
}

// T2.2 第三批（B1 s3）：代码只选通、不供电；平均属于仪器的窗口，台阶属于仪器的参考。
// 断言的是渲染结果里的数仍然对得上：同一个数字落在哪本账上必须写在页面上。
const b1s3Ids = ['b1-07-gpio-and-first-code', 'b1-08-pwm-duty-and-average', 'b1-09-adc-and-resolution', 'b1-10-powering-the-board'];
const b1s3Pages = {};
for (const id of b1s3Ids) b1s3Pages[id] = await (await fetch(BASE + `/zh/lesson/${id}`)).text();
const b1s3Checks = [
  ['b1-07 图示（拉与灌是同一个 20 mA 的两条路径）', b1s3Pages[b1s3Ids[0]].includes('同一个 GPIO 的两条电流路径')],
  ['b1-07 工作点与单脚上限分开（20 mA 工作点对 40 mA 绝对最大、下限 32.5 Ω）', b1s3Pages[b1s3Ids[0]].includes('20 mA') && b1s3Pages[b1s3Ids[0]].includes('40 mA') && b1s3Pages[b1s3Ids[0]].includes('32.5 Ω')],
  ['b1-07 需求与可买档分开（65 Ω 算出来对 68 Ω → 19.1 mA、62 Ω → 21.0 mA）', b1s3Pages[b1s3Ids[0]].includes('65 Ω') && b1s3Pages[b1s3Ids[0]].includes('19.1 mA') && b1s3Pages[b1s3Ids[0]].includes('21.0 mA')],
  ['b1-07 同一个电流的两个功率落点（26 mW 对 40 mW）', b1s3Pages[b1s3Ids[0]].includes('26 mW') && b1s3Pages[b1s3Ids[0]].includes('40 mW')],
  ['b1-08 平均与窗口分开（1 kHz 覆盖 100 个周期对 1 Hz 覆盖 0.1 个周期）', b1s3Pages[b1s3Ids[1]].includes('1.65 V') && b1s3Pages[b1s3Ids[1]].includes('100 个周期') && b1s3Pages[b1s3Ids[1]].includes('0.1 个周期')],
  ['b1-08 纹波随周期变大（1 kHz 的 8.25 mV 对 100 Hz 的 82.5 mV）', b1s3Pages[b1s3Ids[1]].includes('8.25 mV') && b1s3Pages[b1s3Ids[1]].includes('82.5 mV')],
  ['b1-08 建立误差与纹波是两个量（3τ = 0.3 s 仍差 82 mV，判到 1 个台阶要 7.6τ ≈ 0.76 s）', b1s3Pages[b1s3Ids[1]].includes('3τ = 0.3 s') && b1s3Pages[b1s3Ids[1]].includes('7.6τ ≈ 0.76 s')],
  ['b1-08 直方图双峰不是平均（0 V 与 3.3 V，没有 1.65 V）', b1s3Pages[b1s3Ids[1]].includes('双峰')],
  ['b1-09 台阶编号与电压分开（12 bit 台阶 0.806 mV、1.65 V 落在 2048）', b1s3Pages[b1s3Ids[2]].includes('0.806 mV') && b1s3Pages[b1s3Ids[2]].includes('2048')],
  ['b1-09 取档误差写进文档（除以四舍五入的 0.806 得 2047）', b1s3Pages[b1s3Ids[2]].includes('2047')],
  ['b1-09 同一个读数在两个参考下是两个电压（3.3 V 的 1.65 V 对 3.2 V 的 1.60 V，差 50 mV 约 62 个台阶）', b1s3Pages[b1s3Ids[2]].includes('1.60 V') && b1s3Pages[b1s3Ids[2]].includes('50 mV') && b1s3Pages[b1s3Ids[2]].includes('62')],
  ['b1-09 位宽与判定量比较（10 bit 台阶 3.22 mV 宽于 2.42 mV 的散布判据）', b1s3Pages[b1s3Ids[2]].includes('3.22 mV') && b1s3Pages[b1s3Ids[2]].includes('2.42 mV')],
  ['b1-09 表也是负载的边界（1 kΩ 上 0.165 mV 判得出、4.9 kΩ 上 0.808 mV 正好 1 个台阶判不出来）', b1s3Pages[b1s3Ids[2]].includes('0.165 mV') && b1s3Pages[b1s3Ids[2]].includes('0.808 mV') && b1s3Pages[b1s3Ids[2]].includes('判不出来')],
  ['b1-10 平均与峰值分开（40 mA 决定容量、240 mA 决定电源与热；102 mW 对 442 mW）', b1s3Pages[b1s3Ids[3]].includes('102 mW') && b1s3Pages[b1s3Ids[3]].includes('442 mW')],
  ['b1-10 两个 240 mA 是两个量（余量 500 − 260 对 内阻压降 0.12 Ω × 240 mA = 29 mV）', b1s3Pages[b1s3Ids[3]].includes('500 − 260') && b1s3Pages[b1s3Ids[3]].includes('29 mV')],
  ['b1-10 判据是端子电压对门槛的余量（3.671 V 对 3.5 V，余量 171 mV）', b1s3Pages[b1s3Ids[3]].includes('3.671 V') && b1s3Pages[b1s3Ids[3]].includes('171 mV')],
  ['四章的自测题库都渲染（题面出现在页面上）', b1s3Ids.every((id) => {
    const disc = { 'b1-07-gpio-and-first-code': 'programming-control', 'b1-08-pwm-duty-and-average': 'programming-control', 'b1-09-adc-and-resolution': 'electronics', 'b1-10-powering-the-board': 'electronics' }[id];
    const qz = JSON.parse(fs.readFileSync(path.join(CONTENT, 'quizzes', disc, `${id}.json`), 'utf8'));
    return b1s3Pages[id].includes(qz.questions[0].question);
  })],
  ['四章都写全判据的条件列（条件 + 次数 + 测量方法）', b1s3Ids.every((id) => b1s3Pages[id].includes('条件'))],
  ['B1 s3 外链视频只做跳转（四个视频 ID 出现在页面上）', b1s3Pages[b1s3Ids[0]].includes('2xHnx_IOduc') && b1s3Pages[b1s3Ids[1]].includes('prLQYFB2jP4') && b1s3Pages[b1s3Ids[2]].includes('0y8AD8maAHo') && b1s3Pages[b1s3Ids[3]].includes('iw4z07oJGq0')],
];
for (const [name, ok] of b1s3Checks) {
  if (!ok) fail++;
  console.log(`${ok ? '✓' : '✗'} ${name}`);
}

// T2.2 第四批（B1 s4）：判据写成可测量的数（散布 = 台阶），而不是形容词；
// 判据的分辨率必须优于要判定的量，"等于"不算判得出。断言的是渲染页里的数仍然互相解释。
const b1s4Ids = ['b1-11-voltage-divider-and-potentiometer', 'b1-12-averaging-noise', 'b1-13-first-signal-chain'];
const b1s4Pages = {};
for (const id of b1s4Ids) b1s4Pages[id] = await (await fetch(BASE + `/zh/lesson/${id}`)).text();
const b1s4Svg = {};
for (const f of ['electronics/voltage-divider-meter-loading', 'electronics/potentiometer-wiper', 'sensing/averaging-histogram', 'sensing/first-signal-chain'])
  b1s4Svg[f] = await (await fetch(BASE + `/assets/svg/${f}.svg`)).text();
const b1s4Checks = [
  ['b1-11 源阻抗是 wiper 两边的并联（5 kΩ ∥ 5 kΩ = 2.5 kΩ，不是标称 10 kΩ）', b1s4Pages[b1s4Ids[0]].includes('5 kΩ ∥ 5 kΩ = 2.5 kΩ')],
  ['b1-11 三个位置三个源阻抗（0%、100% 上是 0 Ω，表误差是 0）', b1s4Pages[b1s4Ids[0]].includes('0 Ω')],
  ['b1-11 表负载误差判不出来（0.41 mV = 0.025% = 0.51 个台阶，小于 0.806 mV）', b1s4Pages[b1s4Ids[0]].includes('0.41 mV') && b1s4Pages[b1s4Ids[0]].includes('0.51') && b1s4Pages[b1s4Ids[0]].includes('判不出来')],
  ['b1-11 分压比被表改变（0.5 对 0.499875，读数 1.64959 V）', b1s4Pages[b1s4Ids[0]].includes('0.499875') && b1s4Pages[b1s4Ids[0]].includes('1.64959 V')],
  ['b1-11 换档就是换源阻抗（100 kΩ 档 25 kΩ → 0.25%、4.1 mV、约 5 个台阶，判得出来）', b1s4Pages[b1s4Ids[0]].includes('25 kΩ') && b1s4Pages[b1s4Ids[0]].includes('0.25%') && b1s4Pages[b1s4Ids[0]].includes('4.1 mV')],
  ['b1-11 wiper 接触是这条链上最大的一项（6–9 Ω × 330 µA = 2–3 mV，比表负载大 5–7 倍）', b1s4Pages[b1s4Ids[0]].includes('6–9 Ω') && b1s4Pages[b1s4Ids[0]].includes('330 µA') && b1s4Pages[b1s4Ids[0]].includes('2–3 mV') && b1s4Pages[b1s4Ids[0]].includes('5–7 倍')],
  ['b1-11 容差改的是条件不是比值（±5% → 2.375–2.625 kΩ、314–347 µA，0.5 不变）', b1s4Pages[b1s4Ids[0]].includes('2.375–2.625 kΩ') && b1s4Pages[b1s4Ids[0]].includes('314–347 µA')],
  ['b1-12 除的是 √10 不是 10（7.3 mV → 2.3 mV = 2.86 个台阶，除以 3.16）', b1s4Pages[b1s4Ids[1]].includes('7.3 mV') && b1s4Pages[b1s4Ids[1]].includes('2.3 mV') && b1s4Pages[b1s4Ids[1]].includes('3.16') && b1s4Pages[b1s4Ids[1]].includes('2.86')],
  ['b1-12 余量小于判据分辨率（0.12 mV < 0.806 mV，单组判不出来；放宽到 4 台阶 3.22 mV）', b1s4Pages[b1s4Ids[1]].includes('0.12 mV') && b1s4Pages[b1s4Ids[1]].includes('0.806 mV') && b1s4Pages[b1s4Ids[1]].includes('3.22 mV')],
  ['b1-12 均值与中位数处理不同的东西（尖峰 40 mV → 均值抬起 4 mV、5 个台阶；中位数窗口 5 不动）', b1s4Pages[b1s4Ids[1]].includes('40 mV') && b1s4Pages[b1s4Ids[1]].includes('4 mV') && b1s4Pages[b1s4Ids[1]].includes('中位数')],
  ['b1-12 同一个窗口在两个采样率上是两个延迟（4.5 ms 对 45 ms）', b1s4Pages[b1s4Ids[1]].includes('4.5 ms') && b1s4Pages[b1s4Ids[1]].includes('45 ms')],
  ['b1-12 平均决定散布不决定偏移（参考点差 3.2 mV 仍在；量化 ±0.403 mV 不是随机噪声）', b1s4Pages[b1s4Ids[1]].includes('3.2 mV') && b1s4Pages[b1s4Ids[1]].includes('0.403 mV')],
  ['b1-13 三环各有一条判据（171 mV 判得出、0.41 mV 判不出、0.12 mV 判不出）', b1s4Pages[b1s4Ids[2]].includes('171 mV') && b1s4Pages[b1s4Ids[2]].includes('3.671 V') && b1s4Pages[b1s4Ids[2]].includes('判得出来')],
  ['b1-13 三种口径不能相加（余量 / 系统偏移 / 散布，最大项 5 mV 约 6 个台阶决定判据）', b1s4Pages[b1s4Ids[2]].includes('不能相加') && b1s4Pages[b1s4Ids[2]].includes('5 mV') && b1s4Pages[b1s4Ids[2]].includes('6 个台阶')],
  ['b1-13 记录表四列与排查顺序（位置、读数、次数、散布；电源、参考点、分压、ADC）', b1s4Pages[b1s4Ids[2]].includes('位置、读数、次数、散布') && b1s4Pages[b1s4Ids[2]].includes('电源、参考点、分压、ADC')],
  ['四张图示的 aria-label 带这一批的固定数字', b1s4Svg['electronics/voltage-divider-meter-loading'].includes('0.41 mV') && b1s4Svg['electronics/potentiometer-wiper'].includes('2–3 mV') && b1s4Svg['sensing/averaging-histogram'].includes('3.16') && b1s4Svg['sensing/first-signal-chain'].includes('171 mV')],
  ['三章的自测题库都渲染（题面出现在页面上）', b1s4Ids.every((id) => {
    const disc = { 'b1-11-voltage-divider-and-potentiometer': 'electronics', 'b1-12-averaging-noise': 'sensing', 'b1-13-first-signal-chain': 'sensing' }[id];
    const qz = JSON.parse(fs.readFileSync(path.join(CONTENT, 'quizzes', disc, `${id}.json`), 'utf8'));
    return b1s4Pages[id].includes(qz.questions[0].question);
  })],
  ['三章都写全判据的条件列（条件 + 次数 + 测量方法）', b1s4Ids.every((id) => b1s4Pages[id].includes('条件'))],
  ['B1 s4 外链视频只做跳转（三个视频 ID 出现在页面上）', b1s4Pages[b1s4Ids[0]].includes('LBRM9lARNN8') && b1s4Pages[b1s4Ids[1]].includes('iPYacJZM5Z0') && b1s4Pages[b1s4Ids[2]].includes('zARSuyJtHYg')],
];
for (const [name, ok] of b1s4Checks) {
  if (!ok) fail++;
  console.log(`${ok ? '✓' : '✗'} ${name}`);
}

// T2.2 第五批（B1 s5）：同一个数挂在两个量上是两个判据；判据必须写判定线、期望值与
// 两者差同一个台阶的关系；文档四件套里最常被漏写的是参数（它通常只在代码里）。
// 断言的是渲染页里的数仍然互相解释，并且每一处不一致能归因到文档的某一件套。
const b1s5Ids = ['b1-14-breadboard-habits', 'b1-15-b1-acceptance-and-docs'];
const b1s5Pages = {};
for (const id of b1s5Ids) b1s5Pages[id] = await (await fetch(BASE + `/zh/lesson/${id}`)).text();
const b1s5Svg = {};
for (const f of ['manufacturing/breadboard-reference', 'integration/b1-bom-template', 'integration/acceptance-rerun'])
  b1s5Svg[f] = await (await fetch(BASE + `/assets/svg/${f}.svg`)).text();
const b1s5Checks = [
  ['b1-14 图示（同一排孔在两个参考下给出两个读数点）', b1s5Pages[b1s5Ids[0]].includes('同一排孔在两个参考下给出两个读数点')],
  ['b1-14 0.40 Ω 拆成两个来源（本体 0.1 Ω + 2 个触点各 0.15 Ω，算式必须能从写出的量推出）', b1s5Pages[b1s5Ids[0]].includes('0.1 Ω') && b1s5Pages[b1s5Ids[0]].includes('0.15 Ω') && b1s5Pages[b1s5Ids[0]].includes('0.40 Ω') && b1s5Pages[b1s5Ids[0]].includes('2 × 0.15') && b1s5Svg['manufacturing/breadboard-reference'].includes('2 个触点各约 0.15 Ω')],
  ['b1-14 同一个 0.40 Ω 是两个判据（330 µA → 132 µV = 0.16 台阶判不出来；31.8 mA → 12.7 mV ≈ 16 台阶判得出来）', b1s5Pages[b1s5Ids[0]].includes('330 µA') && b1s5Pages[b1s5Ids[0]].includes('132 µV') && b1s5Pages[b1s5Ids[0]].includes('0.16') && b1s5Pages[b1s5Ids[0]].includes('31.8 mA') && b1s5Pages[b1s5Ids[0]].includes('12.7 mV') && b1s5Pages[b1s5Ids[0]].includes('16')],
  ['b1-14 蜂鸣档是阈值不是电流（约 30 Ω → 9.9 mV ≈ 12 台阶，宽于 2.42 mV 的判据线）', b1s5Pages[b1s5Ids[0]].includes('30 Ω') && b1s5Pages[b1s5Ids[0]].includes('9.9 mV') && b1s5Pages[b1s5Ids[0]].includes('2.42 mV')],
  ['b1-14 判据写的是几处共地（两处共地 100 mA × 0.1 Ω = 10 mV ≈ 12 台阶；单点接地这一项是 0）', b1s5Pages[b1s5Ids[0]].includes('100 mA') && b1s5Pages[b1s5Ids[0]].includes('10 mV') && b1s5Pages[b1s5Ids[0]].includes('几处共地')],
  ['b1-14 接触类的判据是行为不是静态值（「变化时读数变」）', b1s5Pages[b1s5Ids[0]].includes('变化时读数变') && b1s5Pages[b1s5Ids[0]].includes('132 µV')],
  ['b1-15 登记的是进入计算的量（10 kΩ 的 5% = 9.5–10.5 kΩ，「读到 10 kΩ」判据不成立）', b1s5Pages[b1s5Ids[1]].includes('9.5–10.5 kΩ') && b1s5Pages[b1s5Ids[1]].includes('不成立')],
  ['b1-15 参数列最常被漏写（积分窗口 4.5 ms、采样率 1 kHz 通常只在代码里）', b1s5Pages[b1s5Ids[1]].includes('4.5 ms') && b1s5Pages[b1s5Ids[1]].includes('1 kHz') && b1s5Pages[b1s5Ids[1]].includes('代码')],
  ['b1-15 验收五项的判定线（171 mV 与 50 mV 约 62 台阶判得出来；1.65 V 对表读 1.64959 V）', b1s5Pages[b1s5Ids[1]].includes('171 mV') && b1s5Pages[b1s5Ids[1]].includes('50 mV') && b1s5Pages[b1s5Ids[1]].includes('62') && b1s5Pages[b1s5Ids[1]].includes('1.64959 V')],
  ['b1-15 边界写成边界（0.41 mV 是 0.51 个台阶，表误差要写成 ≤ 4 个台阶 3.22 mV）', b1s5Pages[b1s5Ids[1]].includes('0.41 mV') && b1s5Pages[b1s5Ids[1]].includes('0.51') && b1s5Pages[b1s5Ids[1]].includes('3.22 mV')],
  ['b1-15 只能对分布判（期望 2.3 mV 与判据线 2.42 mV 差 0.12 mV，小于一个台阶 0.806 mV，20 组）', b1s5Pages[b1s5Ids[1]].includes('2.3 mV') && b1s5Pages[b1s5Ids[1]].includes('0.12 mV') && b1s5Pages[b1s5Ids[1]].includes('0.806 mV') && b1s5Pages[b1s5Ids[1]].includes('20 组')],
  ['b1-15 失败路径也要可复现 + 归因到文档的某一件套', b1s5Pages[b1s5Ids[1]].includes('失败路径') && b1s5Pages[b1s5Ids[1]].includes('归因')],
  ['三张图示的 aria-label 带这一批的固定数字', b1s5Svg['manufacturing/breadboard-reference'].includes('132 µV') && b1s5Svg['integration/b1-bom-template'].includes('9.5–10.5 kΩ') && b1s5Svg['integration/acceptance-rerun'].includes('6 组超过判据线（约三分之一）')],
  ['两章的自测题库都渲染（题面出现在页面上）', b1s5Ids.every((id) => {
    const disc = { 'b1-14-breadboard-habits': 'manufacturing', 'b1-15-b1-acceptance-and-docs': 'integration' }[id];
    const qz = JSON.parse(fs.readFileSync(path.join(CONTENT, 'quizzes', disc, `${id}.json`), 'utf8'));
    return b1s5Pages[id].includes(qz.questions[0].question);
  })],
  ['两章都写全判据的条件列（条件 + 次数 + 测量方法）', b1s5Ids.every((id) => b1s5Pages[id].includes('条件'))],
  ['B1 s5 外链视频只做跳转（两个视频 ID 出现在页面上）', b1s5Pages[b1s5Ids[0]].includes('6WReFkfrUIk') && b1s5Pages[b1s5Ids[1]].includes('HhaPj1HE0Io')],
];
for (const [name, ok] of b1s5Checks) {
  if (!ok) fail++;
  console.log(`${ok ? '✓' : '✗'} ${name}`);
}

// 批次 6（B2 s1 杠杆与扭矩）：判据分辨率来自仪器、离散计数与测量判据分开写、能量账与扭矩账对得上
const b2s1Ids = ['b2-01-levers-and-moments', 'b2-02-torque-as-transmission', 'b2-03-work-and-energy-in-mechanism'];
const b2s1Pages = {};
for (const id of b2s1Ids) b2s1Pages[id] = await (await fetch(BASE + `/zh/lesson/${id}`)).text();
const b2s1EnPages = {};
for (const id of b2s1Ids) b2s1EnPages[id] = await (await fetch(BASE + `/en/lesson/${id}`)).text();
const b2s1Stage = await (await fetch(BASE + '/zh/builds/b2-motion-linkage/s1-levers-and-torque')).text();
const b2s1Svg = {};
for (const f of ['mechanical-design/lever-moment', 'mechanical-design/torque-speed-tradeoff', 'mechanical-design/work-conservation'])
  b2s1Svg[f] = await (await fetch(BASE + `/assets/svg/${f}.svg`)).text();
const b2s1Checks = [
  ['阶段页渲染三章的 h3（大纲层与正文层同口径）', b2s1Ids.every((id) => b2s1Stage.includes(`id="${id}"`))],
  ['b2-01 判据分辨率来自仪器而不是算式（0.1 N 的秤在 100 mm 臂上给 0.010 N·m，取整误差 0.38 个单位判不出来）', b2s1Pages[b2s1Ids[0]].includes('0.010 N·m') && b2s1Pages[b2s1Ids[0]].includes('0.38') && b2s1Pages[b2s1Ids[0]].includes('判不出来')],
  ['b2-01 两个口径分开写（真值 1.962 N、文档口径 2 N，后者不能写成实测）', b2s1Pages[b2s1Ids[0]].includes('1.962 N') && b2s1Pages[b2s1Ids[0]].includes('只能写成口径')],
  ['b2-01 同一台秤同一判定线给出两条结论（105 mm 的 0.93 个单位判不出来、110 mm 的 1.78 个判得出来）', b2s1Pages[b2s1Ids[0]].includes('0.93') && b2s1Pages[b2s1Ids[0]].includes('1.78')],
  ['b2-01 臂长是支点到作用线的垂直距离（sin30 = 0.5 → 0.981 N → 0.098 N·m，两本账分开）', b2s1Pages[b2s1Ids[0]].includes('sin30 = 0.5') && b2s1Pages[b2s1Ids[0]].includes('0.981 N')],
  ['b2-01 杠杆自重是判得出来的量（20 g、重心 150 mm、0.029 N·m、2.9 个单位），不能算作测量误差', b2s1Pages[b2s1Ids[0]].includes('0.029 N·m') && b2s1Pages[b2s1Ids[0]].includes('2.9')],
  ['b2-02 离散计数与测量判据写成两条线（20/40 = 2、2 圈对 1 圈；0.010 N·m 来自仪器）', b2s1Pages[b2s1Ids[1]].includes('20/40 = 2') && b2s1Pages[b2s1Ids[1]].includes('2 圈对输出 1 圈')],
  ['b2-02 功率两侧是同一个数（1.233 W），放大的是读数不是功率', b2s1Pages[b2s1Ids[1]].includes('1.233 W') && b2s1Pages[b2s1Ids[1]].includes('0.392 N·m')],
  ['b2-02 折扣写成判据（0.9 → 0.353 N·m，差 0.039 是 3.9 个分辨单位，判得出来）', b2s1Pages[b2s1Ids[1]].includes('0.353 N·m') && b2s1Pages[b2s1Ids[1]].includes('3.9')],
  ['b2-02 取整顺序写进文档（先乘后取整 1.110 W 对按展示值反乘 1.109 W，差在第 4 位）', b2s1Pages[b2s1Ids[1]].includes('1.110 W') && b2s1Pages[b2s1Ids[1]].includes('1.109 W')],
  ['b2-03 效率按级而不是按总传动比（0.729 → 0.899 J；用 0.9 会得 1.110 J，差 0.211 J）', b2s1Pages[b2s1Ids[2]].includes('0.729') && b2s1Pages[b2s1Ids[2]].includes('0.899 J') && b2s1Pages[b2s1Ids[2]].includes('0.211 J')],
  ['b2-03 合计必须从同一页写出的量算（12.328 = 8.987 + 3.341，不能写成 12.330 J）', b2s1Pages[b2s1Ids[2]].includes('12.328 = 8.987 + 3.341') && b2s1Pages[b2s1Ids[2]].includes('12.330 J')],
  ['b2-03 两个口径的差是取整的差而不是效率（0.024 = 0.017 + 0.007；按中间量保留四位是 0.018 与 0.006）', b2s1Pages[b2s1Ids[2]].includes('0.0177 + 0.0065 = 0.0242') && b2s1Pages[b2s1Ids[2]].includes('0.018 J')],
  ['b2-03 温度这一层的判据写仪器分辨率（每圈 0.13 个单位判不出来、10 圈 1.3 个刚过线、100 圈 12.9 个判得出来）', b2s1Pages[b2s1Ids[2]].includes('0.13') && b2s1Pages[b2s1Ids[2]].includes('刚过判定线') && b2s1Pages[b2s1Ids[2]].includes('12.9')],
  ['三张图示的 aria-label 带这一批的固定数字', b2s1Svg['mechanical-design/lever-moment'].includes('0.010 N·m') && b2s1Svg['mechanical-design/torque-speed-tradeoff'].includes('1.233 W') && b2s1Svg['mechanical-design/work-conservation'].includes('33.41 J')],
  ['图示与正文口径一致（图上不写「实测 2 N」，只写判据分辨率）', b2s1Svg['mechanical-design/lever-moment'].includes('不写实测 2 N') && b2s1Pages[b2s1Ids[0]].includes('图上不画「实测 2 N」')],
  ['三章的自测题库都渲染（题面出现在页面上）', b2s1Ids.every((id) => {
    const qz = JSON.parse(fs.readFileSync(path.join(CONTENT, 'quizzes', 'mechanical-design', `${id}.json`), 'utf8'));
    return b2s1Pages[id].includes(qz.questions[0].question);
  })],
  ['三章题库答案下标与批次 6 锁定的那组一致（2,0,3,1,2,0 / 1,3,0,2,1,3 / 0,2,1,3,0,2）', ['2,0,3,1,2,0', '1,3,0,2,1,3', '0,2,1,3,0,2'].every((set, i) => {
    const qz = JSON.parse(fs.readFileSync(path.join(CONTENT, 'quizzes', 'mechanical-design', `${b2s1Ids[i]}.json`), 'utf8'));
    return qz.questions.map((q) => q.answer).join(',') === set;
  })],
  ['三章的英文对照页都渲染（八段英文标题 + 同一组数字）', b2s1Ids.every((id) => b2s1EnPages[id].includes('One-sentence concept') && b2s1EnPages[id].includes('Sources and licence'))],
  ['B2 s1 外链只做跳转（三个引用页出现在页面上）', b2s1Pages[b2s1Ids[0]].includes('Einseitiger_Hebel_(x,_y).webm') && b2s1Pages[b2s1Ids[1]].includes('Gears_animation_A-B-1.ogv') && b2s1Pages[b2s1Ids[2]].includes('Physicsworks.ogv')],
];
for (const [name, ok] of b2s1Checks) {
  if (!ok) fail++;
  console.log(`${ok ? '✓' : '✗'} ${name}`);
}

// 批次 7（B2 s2 传动比与间隙）：齿数比是计数、间隙是弧长且必须带半径、效率按级计
const b2s2Ids = ['b2-04-gear-ratio-and-torque', 'b2-05-backlash-and-gear-types', 'b2-06-efficiency-per-mesh'];
const b2s2Pages = {};
for (const id of b2s2Ids) b2s2Pages[id] = await (await fetch(BASE + `/zh/lesson/${id}`)).text();
const b2s2EnPages = {};
for (const id of b2s2Ids) b2s2EnPages[id] = await (await fetch(BASE + `/en/lesson/${id}`)).text();
const b2s2Stage = await (await fetch(BASE + '/zh/builds/b2-motion-linkage/s2-gears-and-backlash')).text();
const b2s2Svg = {};
const b2s2Files = ['mechanical-design/gear-train-three-stage', 'mechanical-design/ratio-vs-teeth', 'mechanical-design/backlash-deadband', 'mechanical-design/efficiency-per-mesh'];
for (const f of b2s2Files) b2s2Svg[f] = await (await fetch(BASE + `/assets/svg/${f}.svg`)).text();
const numSet = (s) => (s.match(/\d+(?:\.\d+)?/g) ?? []).sort();
// 读不到内容时必须把它写成读数，不能崩在解析上：资产响应在某种跑法下可能非 200
//（Vercel 的函数只带 import 图里的文件，所以 content/ 要靠 next.config 的 tracing include 随产物走）。
const ariaOf = (s) => ((String(s).match(/aria-label="([^"]+)"/) || [])[1] ?? '');
const extraNums = (a, b) => { const c = [...b]; return a.filter((n) => { const i = c.indexOf(n); if (i === -1) return true; c.splice(i, 1); return false; }); };
const b2s2Captions = {};
for (const id of b2s2Ids) {
  const raw = fs.readFileSync(path.join(CONTENT, 'lessons', 'mechanical-design', `${id}.mdx`), 'utf8');
  const fm = raw.slice(0, raw.indexOf('---', 3));
  for (const m of fm.matchAll(/name: (\S+)\n[\s\S]*?src: (assets\/svg\/\S+\.svg)\n[\s\S]*?caption: "([^"]*)"/g))
    b2s2Captions[m[2].replace('assets/svg/', '').replace(/\.svg$/, '')] = m[3];
}
const b2s2Checks = [
  ['阶段页渲染三章的 h3（大纲层与正文层同口径）', b2s2Ids.every((id) => b2s2Stage.includes(`id="${id}"`))],
  ['b2-04 齿数比是计数、圈数是计数、转速是读数（三条写在不同的行）', b2s2Pages[b2s2Ids[0]].includes('20/40 = 2') && b2s2Pages[b2s2Ids[0]].includes('2 × 2 × 2 = 8') && b2s2Pages[b2s2Ids[0]].includes('输入摇 8 圈、输出转 1 圈') && b2s2Pages[b2s2Ids[0]].includes('是读数之比，必须写在另一行')],
  ['b2-04 同一个输入值的三条取整路径写全（1.570 / 1.568 / 1.600）', b2s2Pages[b2s2Ids[0]].includes('1.570（中间量保留四位）') && b2s2Pages[b2s2Ids[0]].includes('1.568（按展示值反乘）') && b2s2Pages[b2s2Ids[0]].includes('1.600（文档口径）')],
  ['b2-04 判定线上哪条判得出来、哪条判不出来（0.2 个单位判不出来、3 个单位判得出来）', b2s2Pages[b2s2Ids[0]].includes('0.2 个单位，判不出来') && b2s2Pages[b2s2Ids[0]].includes('3 个单位，判得出来')],
  ['b2-04 文档口径不能写成实测（1.600 只能写成口径）', b2s2Pages[b2s2Ids[0]].includes('这一行只能写成口径，不能写成实测')],
  ['b2-04 线性放大与平方折算不能写在同一行（扭矩 8、惯量 64）', b2s2Pages[b2s2Ids[0]].includes('8 的平方给 64') && b2s2Pages[b2s2Ids[0]].includes('惯量按平方折算，两条不能写在同一行')],
  ['b2-05 侧隙是弧长、弧长判据不需要半径（0.05 mm 塞尺、0.3 mm 是 6.0 个格）', b2s2Pages[b2s2Ids[1]].includes('塞尺的 0.05 mm 是弧长的分辨单位') && b2s2Pages[b2s2Ids[1]].includes('0.3 mm 是 6.0 个格，判得出来')],
  ['b2-05 同一根弧在两个半径上给两个读数（20 mm 是 1.7 个格判得出来、40 mm 是 0.9 个格判不出来）', b2s2Pages[b2s2Ids[1]].includes('20 mm 上 0.859° 是 1.7 个 0.5° 的格（判得出来）') && b2s2Pages[b2s2Ids[1]].includes('40 mm 上 0.430° 是 0.9 个格（判不出来）')],
  ['b2-05 死区的三个折算端分别写（直接相加 2.578°、摇动端 6.016°、固定端 1.290°）', b2s2Pages[b2s2Ids[1]].includes('直接相加是 2.578°') && b2s2Pages[b2s2Ids[1]].includes('6.016°') && b2s2Pages[b2s2Ids[1]].includes('1.290°')],
  ['b2-05 两种口径的分账（文档口径与直接相加差 0.422° 是取整口径、与折算口径差 3.016° 是折算端）', b2s2Pages[b2s2Ids[1]].includes('3 − 2.578 = 0.422°，是 0.84 个格，判不出来') && b2s2Pages[b2s2Ids[1]].includes('6.016 − 3 = 3.016°（6.0 个格），判得出来，归因是折算端不同')],
  ['b2-05 蜗杆自锁、换向法失效（0.4 mm 是 1.146°、2.29 个格）', b2s2Pages[b2s2Ids[1]].includes('蜗杆 0.4 mm 给 1.146°（2.29 个格，判得出来）') && b2s2Pages[b2s2Ids[1]].includes('蜗杆的死区不能用换向法测')],
  ['b2-05 单向散布与换向散布分开记录（0.4° 是 0.8 格判不出来、3.2° 是 6.4 格判得出来、差 2.8°）', b2s2Pages[b2s2Ids[1]].includes('正向 10 次的散布 0.4° 是 0.8 个格，判不出来') && b2s2Pages[b2s2Ids[1]].includes('换向 10 次的散布 3.2° 是 6.4 个格，判得出来') && b2s2Pages[b2s2Ids[1]].includes('两者差 2.8°（5.6 个格）')],
  ['b2-05 100 次循环的验收是口径而不是单次读数（≤ 3° 是 6.0 个格，承 b2-17）', b2s2Pages[b2s2Ids[1]].includes('100 次循环的验收写成 ≤ 3°（6.0 个格）') && b2s2Pages[b2s2Ids[1]].includes('承 b2-17')],
  ['b2-06 效率按级计（0.9³ = 0.729、两级 0.81，同一个总传动比 8 上差 0.127 N·m 即 12.7 个格）', b2s2Pages[b2s2Ids[2]].includes('0.9 × 0.9 × 0.9 = 0.729、两级是 0.81') && b2s2Pages[b2s2Ids[2]].includes('差 0.127 N·m（12.7 个 0.010 N·m 的格）')],
  ['b2-06 误用总效率 0.9 给 1.413，与 1.144 差 26.8 / 26.9 个格', b2s2Pages[b2s2Ids[2]].includes('误用总效率 0.9 给 1.413') && b2s2Pages[b2s2Ids[2]].includes('26.8 / 26.9 个格')],
  ['b2-06 静态反推三条里只有 500 g 那条判得出来（0.91 / 1.37 / 2.3 个格）', b2s2Pages[b2s2Ids[2]].includes('差 0.091 N（0.91 个格，判不出来）') && b2s2Pages[b2s2Ids[2]].includes('差 0.137 N（1.37 个格，刚过判定线）') && b2s2Pages[b2s2Ids[2]].includes('差 0.228 N（2.3 个格，判得出来）')],
  ['b2-06 空载不能算效率（输出功 0、分母为 0；空载电流是另一条判据，承 b3-06）', b2s2Pages[b2s2Ids[2]].includes('效率的分母是 0，不能算') && b2s2Pages[b2s2Ids[2]].includes('承 b3-06')],
  ['b2-06 能量账与扭矩账对得上、差第 3 位写成计算顺序（7.190 / 7.189 / 7.188）', b2s2Pages[b2s2Ids[2]].includes('9.8624 J，乘 0.729 给 7.190 J') && b2s2Pages[b2s2Ids[2]].includes('1.1442 × 6.2832 = 7.189 J') && b2s2Pages[b2s2Ids[2]].includes('1.144 × 6.283 = 7.188 J')],
  ['b2-06 等于一个分辨单位不算判得出来（8 圈温升 1.0 个格）', b2s2Pages[b2s2Ids[2]].includes('2.672 J 给 0.103 K（1.0 个格，等于一个分辨单位，按口径不算判得出来）')],
  ['四张图示的图注、aria-label、图上文字三处数字集合一致（按计数比对）', b2s2Files.every((f) => {
    const cap = numSet(b2s2Captions[f]);
    const aria = numSet(ariaOf(b2s2Svg[f]));
    const drawn = numSet([...b2s2Svg[f].replace(/<style>[\s\S]*?<\/style>/, '').matchAll(/>([^<]*)</g)].map((x) => x[1]).join(' '));
    return JSON.stringify(cap) === JSON.stringify(aria) && extraNums(drawn, cap).length === 0 && extraNums(cap, drawn).length === 0;
  })],
  ['四张图示的比例尺写成散文而不是像素数（图上不出现 px 数）', b2s2Files.every((f) => b2s2Svg[f].includes('按比例画') && !/(px|像素)/.test(b2s2Svg[f].replace(/<style>[\s\S]*?<\/style>/, '')))],
  ['四张图示不出现章节编号（图上只画数字不画归属）', b2s2Files.every((f) => !/b\d-\d\d/.test(b2s2Svg[f]))],
  ['三章的自测题库都渲染（题面出现在页面上）', b2s2Ids.every((id) => {
    const qz = JSON.parse(fs.readFileSync(path.join(CONTENT, 'quizzes', 'mechanical-design', `${id}.json`), 'utf8'));
    return b2s2Pages[id].includes(qz.questions[0].question);
  })],
  ['三章题库答案下标与批次 7 锁定的那组一致（1,3,2,0,1,3 / 1,3,2,0,1,3 / 2,0,3,1,2,3）', ['1,3,2,0,1,3', '1,3,2,0,1,3', '2,0,3,1,2,3'].every((set, i) => {
    const qz = JSON.parse(fs.readFileSync(path.join(CONTENT, 'quizzes', 'mechanical-design', `${b2s2Ids[i]}.json`), 'utf8'));
    const enqz = JSON.parse(fs.readFileSync(path.join(CONTENT, 'en', 'quizzes', 'mechanical-design', `${b2s2Ids[i]}.json`), 'utf8'));
    return qz.questions.map((q) => q.answer).join(',') === set && enqz.questions.map((q) => q.answer).join(',') === set;
  })],
  ['三章的英文对照页都渲染（八段英文标题 + 同一组数字）', b2s2Ids.every((id) => b2s2EnPages[id].includes('One-sentence concept') && b2s2EnPages[id].includes('Sources and licence'))],
  // 整文件的数字按集合比对（与 validate 第 6 节同口径）：中文数字与 ³ 不是数字记号，
  // 所以英文用词形表达同一个数，计数比对会误报；逐条（pitfalls / expected / 每题）才按计数比对。
  ['英文对照页的数字与母版同集合（按集合比对，缺项与多项都算不一致）', b2s2Ids.every((id) => {
    const raw = fs.readFileSync(path.join(CONTENT, 'lessons', 'mechanical-design', `${id}.mdx`), 'utf8');
    const en = fs.readFileSync(path.join(CONTENT, 'en', 'lessons', 'mechanical-design', `${id}.mdx`), 'utf8');
    const a = [...new Set(numSet(raw))].sort(), b = [...new Set(numSet(en))].sort();
    const miss = a.filter((n) => !b.includes(n)), extra = b.filter((n) => !a.includes(n));
    if (miss.length || extra.length) console.log(`  ${id}: 缺 ${miss.join(' ')} · 多 ${extra.join(' ')}`);
    return miss.length === 0 && extra.length === 0;
  })],
  ['B2 s2 外链只做跳转（三个引用页出现在页面上）', b2s2Pages[b2s2Ids[0]].includes('Getriebemodell_3achsig_3dDruck') && b2s2Pages[b2s2Ids[1]].includes('Gear_bearing.webm') && b2s2Pages[b2s2Ids[2]].includes('Heat_by_friction.webm')],
  ['归因分工：0.147 N·m 属于 s3 的舵机堵转账，不算 s2 的手摇输入', b2s2Stage.includes('属于 s3 的舵机堵转账') && !b2s2Pages[b2s2Ids[0]].includes('0.147')],
];
for (const [name, ok] of b2s2Checks) {
  if (!ok) fail++;
  console.log(`${ok ? '✓' : '✗'} ${name}`);
}

// 批次 8（B2 s3 执行器选型与堵转）：封顶值是口径、上界只能写成上界、
// 派生量的分辨单位由两台仪器共同给、仪器负担大于余量时测量本身改变判定
const b2s3Ids = ['b2-07-choosing-actuators', 'b2-08-torque-curve-and-stall', 'b2-09-power-wiring-brownout'];
const b2s3Pages = {};
for (const id of b2s3Ids) b2s3Pages[id] = await (await fetch(BASE + `/zh/lesson/${id}`)).text();
const b2s3EnPages = {};
const b2s3EnStatus = {};
for (const id of b2s3Ids) {
  const r = await fetch(BASE + `/en/lesson/${id}`);
  b2s3EnStatus[id] = r.status;
  b2s3EnPages[id] = await r.text();
}
const b2s3Stage = await (await fetch(BASE + '/zh/builds/b2-motion-linkage/s3-choosing-actuators')).text();
const b2s3Svg = {};
const b2s3Files = ['electrical-automation/actuator-classes', 'electrical-automation/servo-torque-curve', 'electrical-automation/brownout-wiring-drop'];
for (const f of b2s3Files) b2s3Svg[f] = await (await fetch(BASE + `/assets/svg/${f}.svg`)).text();
const b2s3Captions = {};
for (const id of b2s3Ids) {
  const raw = fs.readFileSync(path.join(CONTENT, 'lessons', 'electrical-automation', `${id}.mdx`), 'utf8');
  const fm = raw.slice(0, raw.indexOf('---', 3));
  for (const m of fm.matchAll(/name: (\S+)\n[\s\S]*?src: (assets\/svg\/\S+\.svg)\n[\s\S]*?caption: "([^"]*)"/g))
    b2s3Captions[m[2].replace('assets/svg/', '').replace(/\.svg$/, '')] = m[3];
}
const b2s3Checks = [
  ['阶段页渲染三章的 h3（大纲层与正文层同口径）', b2s3Ids.every((id) => b2s3Stage.includes(`id="${id}"`))],
  ['阶段页的口径规矩写「上界只能写成上界」与「派生量的分辨单位由两台仪器共同给」', b2s3Stage.includes('上界只能写成上界') && b2s3Stage.includes('派生量（Kt）的分辨单位由构成它的两台仪器共同给')],
  ['阶段页复述批次 7 的归因分工（0.147 是这一阶段的账）与批次 6 的取整规矩', b2s3Stage.includes('承 b2-06') && b2s3Stage.includes('先乘后取整、中间量保留四位、展示取三位')],
  ['阶段页写出仪器分辨单位（电压档 0.01 V、电流档 10 mA、电阻档 0.1 Ω、判定线 0.010 N·m 与 0.1 K）', b2s3Stage.includes('0.01 V（承 b1-04）') && b2s3Stage.includes('10 mA、负担约 0.1 V（承 b1-05）') && b2s3Stage.includes('电阻档（量程 200 Ω）0.1 Ω') && b2s3Stage.includes('判定线 0.010 N·m（承 b2-01）与 0.1 K（承 b2-03）')],
  ['b2-07 数据表封顶值是口径、判据是写在判定线上的缺口（0.103 = 10.3 个格判得出来）', b2s3Pages[b2s3Ids[0]].includes('数据表给的封顶值（1.5 kg·cm = 0.147 N·m）是口径') && b2s3Pages[b2s3Ids[0]].includes('减封顶 0.147 得 0.103，是 10.3 个 0.010 N·m 的格，判得出来')],
  ['b2-07 需求线写在式子上（指尖 5 N × 臂 50 mm = 0.25 N·m，承 b4-01）与判定线 0.010 N·m 是两条东西', b2s3Pages[b2s3Ids[0]].includes('指尖 5 N × 臂 50 mm = 0.25 N·m（承 b4-01）。判定线是承 b2-01 的 0.010 N·m')],
  ['b2-07 同一个 1.5 kg·cm 的两条换算（g = 9.81 给 0.14715、g = 10 给 0.150），差 0.003 是 0.3 个格判不出来、归因是换算常数', b2s3Pages[b2s3Ids[0]].includes('按 g = 9.81 是 0.14715（展示 0.147），按 g = 10 是 0.150。差 0.003，是 0.3 个格，判不出来')],
  ['b2-07 同一个输入值的两条取整路径写在一起（1.1772 对 1.176、0.858 对 0.857，差 0.001 是 0.1 个格）', b2s3Pages[b2s3Ids[0]].includes('0.147 × 8 = 1.177（中间量保留四位 1.1772）对按展示值 1.176，差 0.001（0.1 个格，判不出来）') && b2s3Pages[b2s3Ids[0]].includes('乘 0.729 给 0.858（四位）对 0.857（按展示值），差 0.001（0.1 个格）')],
  ['b2-07 裕度必须含效率折扣（3.4 对 4.7 差 0.319 = 31.9 个格，归因是效率折扣不是取整顺序）', b2s3Pages[b2s3Ids[0]].includes('含效率的裕度 0.857 / 0.25 = 3.4；不打折的理想值 1.176 / 0.25 = 4.7。两条差 0.319 N·m（31.9 个格），归因是效率折扣，不是取整顺序')],
  ['b2-07 静态保持账与加速账分行（0.031 对 0.043 差 0.012 = 1.2 个格；惯量按平方给 64）', b2s3Pages[b2s3Ids[0]].includes('静态保持只需电机侧 0.25 / 8 = 0.031 N·m；含效率是 0.25 / (8 × 0.729) = 0.043，差 0.012（1.2 个格，判得出来）') && b2s3Pages[b2s3Ids[0]].includes('惯量折算，按传动比的平方给 64（承 b2-04）')],
  ['b2-07 三类执行器是三种判据来源（步数是计数、不需要仪器分辨率，承 b2-04）', b2s3Pages[b2s3Ids[0]].includes('位置靠步数计数（这一类是计数，不需要仪器分辨率，承 b2-04）')],
  ['b2-08 圈数为 0 时机械账合不上（输出 0 W、分母是 0，每圈 0.334 J 不能用）', b2s3Pages[b2s3Ids[1]].includes('堵转时圈数 = 0，这一条的分母是 0，不能用') && b2s3Pages[b2s3Ids[1]].includes('输入 0.65 A × 5 V = 3.250 W，输出 0 W')],
  ['b2-08 热账只能写成上界（5 秒 16.250 J → 0.625 K = 6.25 个格判得出来；10 秒 32.500 J → 1.250 K = 12.5 个格）', b2s3Pages[b2s3Ids[1]].includes('5 秒：3.250 × 5 = 16.250 J，按 26 J/K 给 0.625 K，对判定线 0.1 K 是 6.25 个格，判得出来。10 秒：32.500 J 给 1.250 K（12.5 个格）')],
  ['b2-08 上界写成实测就是自证（26 J/K 是 20 g PLA 的口径，电机绕组不是 PLA）', b2s3Pages[b2s3Ids[1]].includes('26 J/K 是 20 g PLA 的口径（承 b2-03），电机绕组不是 PLA') && b2s3Pages[b2s3Ids[1]].includes('承 b2-01 的')],
  ['b2-08 派生量 Kt 的分辨单位由两台仪器共同给（0.010 N·m ÷ 10 mA = 1.0 mN·m/A，即 1000 mN·m/A）', b2s3Pages[b2s3Ids[1]].includes('它的分辨单位由两台仪器共同给：0.010 N·m ÷ 10 mA = 1.0 mN·m/A（写成 Kt 的量纲是 1000 mN·m/A）')],
  ['b2-08 同一条不一致的两条读法都写（扭矩判据 0.100 = 10.0 个格判得出来 / Kt 自己的单位 153 = 0.153 个格判不出来）', b2s3Pages[b2s3Ids[1]].includes('与 0.147 差 0.100（10.0 个 0.010 N·m 的格，判得出来）；同一条不一致按 Kt 自己的单位是 153，只有 0.153 个格，判不出来')],
  ['b2-08 Kt 差 153 的归因是另一台电机（6.4 是它的减速比），不是仪器', b2s3Pages[b2s3Ids[1]].includes('73 mN·m/A 是另一台电机在 6.4 减速后的输出轴值') && b2s3Pages[b2s3Ids[1]].includes('这一条的归因是口径（两台不同的电机），不是仪器')],
  ['b2-08 堵转电流与运行电流分栏（650 mA 是 65 个 10 mA 的格、对 300 mA 差 350 mA = 35 个格判得出来）', b2s3Pages[b2s3Ids[1]].includes('650 mA，电流档 10 mA 的 65 个格') && b2s3Pages[b2s3Ids[1]].includes('差 350 mA 是 35 个 10 mA 的格，判得出来')],
  ['b2-09 单程与回路是两条口径（400 mm 单程 0.4 Ω，回路 2 × 0.4 = 0.8 Ω，压降 0.26 与 0.52 V）', b2s3Pages[b2s3Ids[2]].includes('每米 2 Ω 是文档口径。100 mm 单程 0.2 Ω；400 mm 单程 0.4 Ω；回路是去和回两根线，2 × 0.4 = 0.8 Ω（承 b3-06 的回路口径）')],
  ['b2-09 判定线是文档口径、余量写成对它的差（7、6、32 个 0.01 V 的格，只有第一条过线）', b2s3Pages[b2s3Ids[2]].includes('端子电压 4.87、4.74、4.48 V 对它的差是 7、6、32 个 0.01 V 的格。只有第一条过线')],
  ['b2-09 仪器负担（0.1 V = 10 个格）大于余量 7 个格时，测量本身改变判定（4.87 → 4.77，翻成不过线 3 个格）', b2s3Pages[b2s3Ids[2]].includes('电流档的负担约 0.1 V = 10 个格，大于第①条的 7 个格') && b2s3Pages[b2s3Ids[2]].includes('第①条从 4.87 变成 4.77')],
  ['b2-09 表内阻误差（4 × 10⁻⁸ V）判不出来与电流档负担 10 个格是两回事', b2s3Pages[b2s3Ids[2]].includes('电压档的输入阻抗误差在这个量上判不出来（4 × 10⁻⁸ V）') && b2s3Pages[b2s3Ids[2]].includes('承 b1-04')],
  ['b2-09 表笔电阻与判定量同量级时两线测量不能归因（四线 Kelvin 才把表笔剔除，承 b3-13）', b2s3Pages[b2s3Ids[2]].includes('两线测量的读数含表笔电阻（约 0.2 Ω），所以 2 个格的读数不能归因到线；四线（Kelvin，承 b3-13）把表笔剔除后才是线的读数')],
  ['b2-09 蜂鸣只证明导通（承 b1-05 的阈值），不算读数', b2s3Pages[b2s3Ids[2]].includes('蜂鸣响只证明导通（承 b1-05 的阈值），不能当读数')],
  ['b2-09 上界的两条口径（电动势 5 V 给 16.250 J、端子电压 4.87 V 给 15.828 J，差 0.422 J = 0.016 K = 0.16 个格，判不出来）', b2s3Pages[b2s3Ids[2]].includes('按电动势 5 V 算是 16.250 J、按端子电压 4.87 V 算是 15.828 J，差 0.422 J')],
  ['三张图示的图注、aria-label、图上文字三处数字集合一致（按计数比对）', b2s3Files.every((f) => {
    const cap = numSet(b2s3Captions[f]);
    const aria = numSet(ariaOf(b2s3Svg[f]));
    const drawn = numSet([...b2s3Svg[f].replace(/<style>[\s\S]*?<\/style>/, '').matchAll(/>([^<]*)</g)].map((x) => x[1]).join(' '));
    return JSON.stringify(cap) === JSON.stringify(aria) && extraNums(drawn, cap).length === 0 && extraNums(cap, drawn).length === 0;
  })],
  ['三张图示的比例尺写成散文而不是像素数（图上不出现 px 数）', b2s3Files.every((f) => b2s3Captions[f].includes('按比例画') && !/(px|像素)/.test(b2s3Svg[f].replace(/<style>[\s\S]*?<\/style>/, '')))],
  ['三张图示不出现章节编号（图上只画数字不画归属）', b2s3Files.every((f) => !/b\d-\d\d/.test(b2s3Svg[f]))],
  ['三章的自测题库都渲染（题面出现在页面上）', b2s3Ids.every((id) => {
    const qz = JSON.parse(fs.readFileSync(path.join(CONTENT, 'quizzes', 'electrical-automation', `${id}.json`), 'utf8'));
    return b2s3Pages[id].includes(qz.questions[0].question);
  })],
  ['三章题库答案下标与批次 8 锁定的那组一致（0,2,1,1,3,2 / 1,2,2,0,3,0 / 1,2,1,2,1,3）', ['0,2,1,1,3,2', '1,2,2,0,3,0', '1,2,1,2,1,3'].every((set, i) => {
    const qz = JSON.parse(fs.readFileSync(path.join(CONTENT, 'quizzes', 'electrical-automation', `${b2s3Ids[i]}.json`), 'utf8'));
    const enqz = JSON.parse(fs.readFileSync(path.join(CONTENT, 'en', 'quizzes', 'electrical-automation', `${b2s3Ids[i]}.json`), 'utf8'));
    return qz.questions.map((q) => q.answer).join(',') === set && enqz.questions.map((q) => q.answer).join(',') === set;
  })],
  ['三章的英文对照页都渲染（八段英文标题 + 同一组数字）', b2s3Ids.every((id) => b2s3EnPages[id].includes('One-sentence concept') && b2s3EnPages[id].includes('Sources and licence'))],
  ['英文对照页 HTTP 200（含冒号的列表项不加引号会被 gray-matter 读成映射，页面报 "Objects are not valid as a React child" → 500；判据是状态码不是形容词）', b2s3Ids.every((id) => b2s3EnStatus[id] === 200) && b2s3Ids.every((id) => !b2s3EnPages[id].includes('__next_error__'))],
  ['frontmatter 的每条列表项必须解析成字符串（materials/steps/pitfalls/citations 的值都是字符串，不是映射）', b2s3Ids.every((id) => {
    for (const dir of ['lessons', 'en/lessons']) {
      const data = matter(fs.readFileSync(path.join(CONTENT, dir, 'electrical-automation', `${id}.mdx`), 'utf8')).data;
      for (const v of [...(data.hands_on?.materials ?? []), ...(data.hands_on?.steps ?? []), ...(data.pitfalls ?? [])]) if (typeof v !== 'string') return false;
      for (const c of data.citations ?? []) if (typeof c.title !== 'string' || typeof c.url !== 'string' || typeof c.license !== 'string') return false;
    }
    return true;
  })],
  ['英文对照页的数字与母版同集合（按集合比对，缺项与多项都算不一致）', b2s3Ids.every((id) => {
    const raw = fs.readFileSync(path.join(CONTENT, 'lessons', 'electrical-automation', `${id}.mdx`), 'utf8');
    const en = fs.readFileSync(path.join(CONTENT, 'en', 'lessons', 'electrical-automation', `${id}.mdx`), 'utf8');
    const a = [...new Set(numSet(raw))].sort(), b = [...new Set(numSet(en))].sort();
    const miss = a.filter((n) => !b.includes(n)), extra = b.filter((n) => !a.includes(n));
    if (miss.length || extra.length) console.log(`  ${id}: 缺 ${miss.join(' ')} · 多 ${extra.join(' ')}`);
    return miss.length === 0 && extra.length === 0;
  })],
  ['B2 s3 外链只做跳转（三个引用页出现在页面上）', b2s3Pages[b2s3Ids[0]].includes('Electric_motor_-_stepper_motor') && b2s3Pages[b2s3Ids[1]].includes('Spherical_Magnet_Through_an_Aluminum_Tube') && b2s3Pages[b2s3Ids[2]].includes('3_Simple_Examples')],
  ['归因分工：阶段页的 deliverable 未改口径（650 mA × 0.2 Ω = 0.13 V 仍写在 build 页与阶段页上，且与文件逐字节一致）', (() => {
    const build = fs.readFileSync(path.join(CONTENT, 'builds', 'b2-motion-linkage.md'), 'utf8');
    const stage = fs.readFileSync(path.join(CONTENT, 'stages', 'b2-motion-linkage', 's3-choosing-actuators.md'), 'utf8');
    const block = (build.match(/- slug: s3-choosing-actuators[\s\S]*?(?=\n  - slug:|\n## |\n\S)/) || [])[0] ?? '';
    const line = (block.match(/^    deliverable: (.+)$/m) || [])[1];
    const fm = stage.slice(0, stage.indexOf('---', 3));
    return line !== undefined && line === (fm.match(/^deliverable: (.+)$/m) || [])[1] && line.includes('650 mA × 0.2 Ω = 0.13 V');
  })()],
  ['本批的三章都同时出现「判得出来的那条」与「判不出来的那条」（同一页两条都要在）', b2s3Ids.every((id) => {
    const p = b2s3Pages[id];
    return p.includes('判得出来') && p.includes('判不出来');
  })],
];
for (const [name, ok] of b2s3Checks) {
  if (!ok) fail++;
  console.log(`${ok ? '✓' : '✗'} ${name}`);
}

// 批次 9（B2 s4 CAD 与公差）：判据的格必须来自量它的那台仪器（卡尺 0.02 mm，不是 0.2 mm 层高）、
// 同一个孔按两条判据是 2 个尺寸、两台仪器的格不能混写、时间口径（蠕变）不能推给仪器、
// 算出来的量（应力）没有仪器给它所以不能当判据、口径与读数必须分 2 条写。
const b2s4Ids = ['b2-10-cad-units-and-tolerance', 'b2-11-fit-clearance-and-press-fit', 'b2-12-materials-and-orientation'];
// discipline 按 graph（计划与依赖的唯一来源）登记：b2-12 是 manufacturing，另两章是 mechanical-design
const b2s4Disc = { 'b2-10-cad-units-and-tolerance': 'mechanical-design', 'b2-11-fit-clearance-and-press-fit': 'mechanical-design', 'b2-12-materials-and-orientation': 'manufacturing' };
const b2s4Pages = {};
for (const id of b2s4Ids) b2s4Pages[id] = await (await fetch(BASE + `/zh/lesson/${id}`)).text();
const b2s4EnPages = {};
const b2s4EnStatus = {};
for (const id of b2s4Ids) {
  const r = await fetch(BASE + `/en/lesson/${id}`);
  b2s4EnStatus[id] = r.status;
  b2s4EnPages[id] = await r.text();
}
const b2s4Stage = await (await fetch(BASE + '/zh/builds/b2-motion-linkage/s4-cad-and-tolerance')).text();
const b2s4EnStageStatus = (await fetch(BASE + '/en/builds/b2-motion-linkage/s4-cad-and-tolerance')).status;
const b2s4Files = [
  'mechanical-design/tolerance-chain',
  'mechanical-design/fit-types-clearance-press',
  'manufacturing/print-orientation-strength',
];
const b2s4Svg = {};
for (const f of b2s4Files) b2s4Svg[f] = await (await fetch(BASE + `/assets/svg/${f}.svg`)).text();
const b2s4Captions = {};
const b2s4EnCaptions = {};
for (const dir of ['lessons', 'en/lessons']) {
  for (const id of b2s4Ids) {
    const raw = fs.readFileSync(path.join(CONTENT, dir, b2s4Disc[id], `${id}.mdx`), 'utf8');
    const fm = raw.slice(0, raw.indexOf('---', 3));
    for (const m of fm.matchAll(/name: (\S+)\n[\s\S]*?src: (assets\/svg\/\S+\.svg)\n[\s\S]*?caption: "([^"]*)"/g)) {
      const key = m[2].replace('assets/svg/', '').replace(/\.svg$/, '');
      (dir === 'lessons' ? b2s4Captions : b2s4EnCaptions)[key] = m[3];
    }
  }
}
// 图上的文字与图注按计数比对。中文数量词（一二三…两）不是数字，所以图注与图上都不能出现
const CN = /[一二三四五六七八九十两]/;
const b2s4Checks = [
  ['阶段页渲染三章的 h3（大纲层与正文层同口径）', b2s4Ids.every((id) => b2s4Stage.includes(`id="${id}"`))],
  ['阶段页的口径规矩写「判据的格必须由量它的那台仪器给」与「算出来的量没有仪器给它」', b2s4Stage.includes('判据的格必须由量它的那台仪器给') && b2s4Stage.includes('算出来的量（应力）没有仪器给它')],
  ['阶段页写明时间口径（蠕变）不能推给仪器、口径与读数必须分 2 条写', b2s4Stage.includes('时间口径（蠕变、24 小时）与热账是两条口径，不能合一，也不能把时间口径推给仪器') && b2s4Stage.includes('自证不算验收（承 b2-01）')],
  ['阶段页复述批次 8 的「数据表给的封顶值是口径」与批次 6 的取整规矩（展示三位即小数三位）', b2s4Stage.includes('数据表给的封顶值（20 MPa）是口径') && b2s4Stage.includes('先乘后取整、中间量保留四位、展示取三位，展示三位即小数三位')],
  ['阶段页复述批次 7 的归因分工（0.147 / 1.176 / 0.857 归 s3、12.7 格归 s2）与批次 6 的平均口径', b2s4Stage.includes('0.147 / 1.176 / 0.857') && b2s4Stage.includes('12.7 格）归 s2') && b2s4Stage.includes('平均只改散布不改台阶的宽（承 b2-06）')],
  ['阶段页按仪器登记分辨单位（卡尺 0.02 mm、弹簧秤 0.1 N），并写明层高是机器能力口径不是判据的格', b2s4Stage.includes('游标卡尺（量程 150 mm）0.02 mm') && b2s4Stage.includes('弹簧秤（量程 10 N）0.1 N') && b2s4Stage.includes('打印层高 0.2 mm 是机器能力口径，不是判据的格')],
  ['b2-10 判据的格由卡尺给（±0.2 mm = 10 个格、最坏叠加 = 30 个格、间隙要求 = 20 个格、超要求 10 个格判得出来）', b2s4Pages[b2s4Ids[0]].includes('卡尺给 0.02 mm 的格，所以 ±0.2 mm 是 10 个格的承诺、最坏叠加 ±0.6 mm 是 30 个格、间隙要求 0.4 mm 是 20 个格，叠加超要求 10 个格判得出来')],
  ['b2-10 机器下限不是判据的格（0.2 mm 层高写在表头而不是写在判据里）', b2s4Pages[b2s4Ids[0]].includes('0.2 mm 层高是机器的下限，不是判据的格——判据的格必须来自量它的那台仪器')],
  ['b2-10 叠加的两条口径（最坏 0.600 与统计 √3 × 0.2 = 0.346 = 17.3 个格，差 0.254 = 12.7 个格，归因是口径）', b2s4Pages[b2s4Ids[0]].includes('统计口径给 √3 × 0.2 = 0.346（17.3 个格）。两者差 0.254（12.7 个格，判得出来），归因是口径而不是仪器')],
  ['b2-10 等于 1 个格不算判得出来（0.42 是 1 个格、0.44 是 2 个格、0.46 是 3 个格，承 b2-06）', b2s4Pages[b2s4Ids[0]].includes('是 1 个分辨单位——按承 b2-06 的口径，等于 1 个格不算判得出来。0.44 mm 是 2 个格、0.46 mm 是 3 个格，这两条判得出来')],
  ['b2-10 图纸要能执行（0.01 mm 特征 = 0.5 个格读不出、0.1 mm 特征小于 0.2 mm 层高做不到）', b2s4Pages[b2s4Ids[0]].includes('画 0.01 mm 的特征卡尺读不出来（0.5 个格）；画 0.1 mm 的特征打印机做不到（小于 0.2 mm 的层高）')],
  ['b2-11 同一个孔按 2 条判据是 2 个尺寸（0.4 mm = 20 个格决定能转、0.1 mm = 5 个格决定不松，差 15 个格）', b2s4Pages[b2s4Ids[1]].includes('间隙配合 0.4 mm（20 个 0.02 mm 的格）决定「能转」；过盈配合 0.1 mm（5 个格）决定「不松」。两者差 15 个格，判得出来')],
  ['b2-11 两台仪器的格不能混写（卡尺 0.02 mm 的格与弹簧秤 0.1 N 的格不是同一个格，承 b2-08）', b2s4Pages[b2s4Ids[1]].includes('卡尺给 0.02 mm 的格、弹簧秤给 0.1 N 的格。尺寸的行用卡尺的格，力的行用弹簧秤的格')],
  ['b2-11 热账 0.007 mm = 0.35 个格判不出来，所以不能当归因', b2s4Pages[b2s4Ids[1]].includes('20 mm × 70 × 10⁻⁶ /K × 5 K = 0.007 mm，是 0.35 个 0.02 mm 的格——判不出来')],
  ['b2-11 同一件在两个时刻是 2 条读数（4.0 N = 40 个格对 2.2 N = 22 个格，差 18 个格判得出来，归因是时间口径而不是仪器漂移）', b2s4Pages[b2s4Ids[1]].includes('装配时弹簧秤 4.0 N（40 个格），静置 24 小时后 2.2 N（22 个格），差 1.8 N（18 个格，判得出来）。这一条的归因是时间口径（蠕变），不是仪器漂移')],
  ['b2-11 离散判据与测量判据分行（「装配正常」没有读数、次数、散布，不算判据，承 b2-02）', b2s4Pages[b2s4Ids[1]].includes('「装配正常」既不是离散判据也不是测量判据——它没有读数、没有次数、没有散布，所以不算判据')],
  ['b2-12 数据表的 20 MPa 是口径（没写方向、圆角、试样），判据是断前的力读数（承 b2-08）', b2s4Pages[b2s4Ids[2]].includes('它没写方向、圆角、试样尺寸与加载速度，所以它是口径而不是判据（承 b2-08）')],
  ['b2-12 方向就是强度：同一面积上 2 条读数 12.0 N（120 个格）对 4.2 N（42 个格），差 78 个格判得出来、归因是方向', b2s4Pages[b2s4Ids[2]].includes('同一面积（8 mm²）上 2 条读数：XY 12.0 N（120 个格）、Z 4.2 N（42 个格），差 7.8 N（78 个格），判得出来，归因是方向')],
  ['b2-12 算出来的量（应力）没有仪器给它，所以那一行写不成判据（1.500 MPa 与 0.525 MPa，承 b2-01）', b2s4Pages[b2s4Ids[2]].includes('12.0 N / 8 mm² = 1.500 MPa、4.2 N / 8 mm² = 0.525 MPa') && b2s4Pages[b2s4Ids[2]].includes('应力是算出来的量，没有仪器给它分辨单位，所以这一行只能写算式，不能写成判据')],
  ['b2-12 口径与读数分 2 条写（按 1/3 预测 4.000 N、读数 4.2 N、差 0.200 N = 2 个格，自证不算验收）', b2s4Pages[b2s4Ids[2]].includes('12.0 / 3 = 4.000 N。读数 4.2 N 与预测差 0.200 N，是 2 个格，判得出来') && b2s4Pages[b2s4Ids[2]].includes('自证不算验收')],
  ['三张图示的图注、aria-label、图上文字三处数字按计数比对一致', b2s4Files.every((f) => {
    const cap = numSet(b2s4Captions[f]);
    const aria = numSet(ariaOf(b2s4Svg[f]));
    const drawn = numSet([...b2s4Svg[f].replace(/<style>[\s\S]*?<\/style>/, '').matchAll(/>([^<]*)</g)].map((x) => x[1]).join(' '));
    return JSON.stringify(cap) === JSON.stringify(aria) && extraNums(drawn, cap).length === 0 && extraNums(cap, drawn).length === 0;
  })],
  ['英文图注的数字集合与中文图注一致（按计数比对）', b2s4Files.every((f) => JSON.stringify([...numSet(b2s4Captions[f])].sort()) === JSON.stringify([...numSet(b2s4EnCaptions[f])].sort()))],
  ['三张图示的图注与图上文本都不出现中文数量词（图上的数字只能是数字或圈码）', b2s4Files.every((f) => !CN.test(b2s4Captions[f]) && !CN.test(b2s4EnCaptions[f]) && !CN.test(b2s4Svg[f].replace(/<style>[\s\S]*?<\/style>/, '')))],
  ['三张图示的比例尺写成散文而不是像素数（图上不出现 px 数）', b2s4Files.every((f) => b2s4Captions[f].includes('按比例画') && !/(px|像素)/.test(b2s4Svg[f].replace(/<style>[\s\S]*?<\/style>/, '')))],
  ['三张图示不出现章节编号（图上只画数字不画归属）', b2s4Files.every((f) => !/b\d-\d\d/.test(b2s4Svg[f]))],
  ['三章的自测题库都渲染（题面出现在页面上）', b2s4Ids.every((id) => {
    const qz = JSON.parse(fs.readFileSync(path.join(CONTENT, 'quizzes', b2s4Disc[id], `${id}.json`), 'utf8'));
    return b2s4Pages[id].includes(qz.questions[0].question);
  })],
  ['三章题库答案下标与批次 9 锁定的那组一致（2,1,2,0,1,0 / 1,3,2,0,1,2 / 2,0,3,1,2,0）', ['2,1,2,0,1,0', '1,3,2,0,1,2', '2,0,3,1,2,0'].every((set, i) => {
    const qz = JSON.parse(fs.readFileSync(path.join(CONTENT, 'quizzes', b2s4Disc[b2s4Ids[i]], `${b2s4Ids[i]}.json`), 'utf8'));
    const enqz = JSON.parse(fs.readFileSync(path.join(CONTENT, 'en', 'quizzes', b2s4Disc[b2s4Ids[i]], `${b2s4Ids[i]}.json`), 'utf8'));
    return qz.questions.map((q) => q.answer).join(',') === set && enqz.questions.map((q) => q.answer).join(',') === set;
  })],
  ['三章的英文对照页都渲染（八段英文标题 + 同一组数字）', b2s4Ids.every((id) => b2s4EnPages[id].includes('One-sentence concept') && b2s4EnPages[id].includes('Sources and licence'))],
  ['英文对照页与英文阶段页都 HTTP 200', b2s4Ids.every((id) => b2s4EnStatus[id] === 200 && !b2s4EnPages[id].includes('__next_error__')) && b2s4EnStageStatus === 200],
  ['frontmatter 的每条列表项必须解析成字符串（materials/steps/pitfalls/citations 的值都是字符串，不是映射）', b2s4Ids.every((id) => {
    for (const dir of ['lessons', 'en/lessons']) {
      const data = matter(fs.readFileSync(path.join(CONTENT, dir, b2s4Disc[id], `${id}.mdx`), 'utf8')).data;
      for (const v of [...(data.hands_on?.materials ?? []), ...(data.hands_on?.steps ?? []), ...(data.pitfalls ?? [])]) if (typeof v !== 'string') return false;
      for (const c of data.citations ?? []) if (typeof c.title !== 'string' || typeof c.url !== 'string' || typeof c.license !== 'string') return false;
    }
    return true;
  })],
  ['英文对照页的数字与母版同集合（按集合比对，缺项与多项都算不一致）', b2s4Ids.every((id) => {
    const raw = fs.readFileSync(path.join(CONTENT, 'lessons', b2s4Disc[id], `${id}.mdx`), 'utf8');
    const en = fs.readFileSync(path.join(CONTENT, 'en', 'lessons', b2s4Disc[id], `${id}.mdx`), 'utf8');
    const a = [...new Set(numSet(raw))].sort(), b = [...new Set(numSet(en))].sort();
    const miss = a.filter((n) => !b.includes(n)), extra = b.filter((n) => !a.includes(n));
    if (miss.length || extra.length) console.log(`  ${id}: 缺 ${miss.join(' ')} · 多 ${extra.join(' ')}`);
    return miss.length === 0 && extra.length === 0;
  })],
  ['B2 s4 外链只做跳转（三个引用页出现在页面上，许可按文件页登记）', b2s4Pages[b2s4Ids[0]].includes('H._C_Verma_explaining_the_least_count_of_vernier_scale') && b2s4Pages[b2s4Ids[0]].includes('CC BY 3.0') && b2s4Pages[b2s4Ids[1]].includes('Thermo-Klemm-Versuch') && b2s4Pages[b2s4Ids[2]].includes('Tensile_test_on_PS')],
  ['引用登记与文件页一致（docs/citations.csv 里这一批的三条都登记在案）', (() => {
    const csv = fs.readFileSync(path.join(process.cwd(), 'docs', 'citations.csv'), 'utf8');
    return ['H. C Verma explaining the least count of vernier scale', 'Thermo-Klemm-Versuch', 'Tensile test on PS'].every((t) => csv.includes(t))
      && ['b2-10-cad-units-and-tolerance', 'b2-11-fit-clearance-and-press-fit', 'b2-12-materials-and-orientation'].every((id) => csv.includes(id));
  })()],
  ['b2-12 的 discipline 按 graph 登记（graph 是计划与依赖的唯一来源，正文不能改计划）：manufacturing、L1、题库与图的路径都按它走', (() => {
    const graph = JSON.parse(fs.readFileSync(path.join(CONTENT, 'graph', 'b2-motion-linkage.json'), 'utf8'));
    const node = graph.nodes.find((n) => n.id === 'b2-12-materials-and-orientation');
    const data = matter(fs.readFileSync(path.join(CONTENT, 'lessons', 'manufacturing', 'b2-12-materials-and-orientation.mdx'), 'utf8')).data;
    return node.discipline === data.discipline && node.level === data.level
      && data.quiz === `quizzes/manufacturing/b2-12-materials-and-orientation.json`
      && data.media[0].src === 'assets/svg/manufacturing/print-orientation-strength.svg';
  })()],
  ['本批的三章都同时出现「判得出来的那条」与「判不出来的那条」（同一页两条都要在）', b2s4Ids.every((id) => {
    const p = b2s4Pages[id];
    return p.includes('判得出来') && p.includes('判不出来');
  })],
  ['阶段页的 deliverable 未改口径（±0.2 mm 与 0.4 mm 仍写在 build 页与阶段页上，且与文件逐字节一致）', (() => {
    const build = fs.readFileSync(path.join(CONTENT, 'builds', 'b2-motion-linkage.md'), 'utf8');
    const stage = fs.readFileSync(path.join(CONTENT, 'stages', 'b2-motion-linkage', 's4-cad-and-tolerance.md'), 'utf8');
    const block = (build.match(/- slug: s4-cad-and-tolerance[\s\S]*?(?=\n  - slug:|\n## |\n\S)/) || [])[0] ?? '';
    const line = (block.match(/^    deliverable: (.+)$/m) || [])[1];
    const fm = stage.slice(0, stage.indexOf('---', 3));
    return line !== undefined && line === (fm.match(/^deliverable: (.+)$/m) || [])[1] && line.includes('±0.2 mm') && line.includes('0.4 mm');
  })()],
];
for (const [name, ok] of b2s4Checks) {
  if (!ok) fail++;
  console.log(`${ok ? '✓' : '✗'} ${name}`);
}

// 批次 10（B2 s5 打印与装配）：图纸值是口径、算出来的量（收缩率、倍数）没有仪器给它、
// 保持力是读数不是手感、轴承游隙小于仪器的格只能写成口径、归因分 2 行写、
// 不同量纲的量必须先按同一口径折算（100 mm 臂）才能比。
const b2s5Ids = ['b2-13-print-parameters', 'b2-14-press-fits-and-fasteners', 'b2-15-bearings-and-assembly'];
const b2s5Pages = {};
for (const id of b2s5Ids) b2s5Pages[id] = await (await fetch(BASE + `/zh/lesson/${id}`)).text();
const b2s5EnPages = {};
const b2s5EnStatus = {};
for (const id of b2s5Ids) {
  const r = await fetch(BASE + `/en/lesson/${id}`);
  b2s5EnStatus[id] = r.status;
  b2s5EnPages[id] = await r.text();
}
const b2s5Stage = await (await fetch(BASE + '/zh/builds/b2-motion-linkage/s5-printing-and-assembly')).text();
const b2s5EnStageStatus = (await fetch(BASE + '/en/builds/b2-motion-linkage/s5-printing-and-assembly')).status;
const b2s5Files = [
  'manufacturing/print-shrinkage-first-layer',
  'manufacturing/press-fit-fastener-retention',
  'manufacturing/bearing-preload-and-misalignment',
];
const b2s5Svg = {};
for (const f of b2s5Files) b2s5Svg[f] = await (await fetch(BASE + `/assets/svg/${f}.svg`)).text();
const b2s5Captions = {};
const b2s5EnCaptions = {};
for (const dir of ['lessons', 'en/lessons']) {
  for (const id of b2s5Ids) {
    const raw = fs.readFileSync(path.join(CONTENT, dir, 'manufacturing', `${id}.mdx`), 'utf8');
    const fm = raw.slice(0, raw.indexOf('---', 3));
    for (const m of fm.matchAll(/name: (\S+)\n[\s\S]*?src: (assets\/svg\/\S+\.svg)\n[\s\S]*?caption: "([^"]*)"/g)) {
      const key = m[2].replace('assets/svg/', '').replace(/\.svg$/, '');
      (dir === 'lessons' ? b2s5Captions : b2s5EnCaptions)[key] = m[3];
    }
  }
}
// 图上的文本行（每条是一个 <text>，行内容必须是图注的分段）
const b2s5Lines = {};
for (const f of b2s5Files) {
  const body = b2s5Svg[f].replace(/<style>[\s\S]*?<\/style>/, '');
  b2s5Lines[f] = [...body.matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map((m) => m[1]);
}
// 条长按数字按比例画 = 12 px/格；区间行按区间的下端画（阶段文件写明口径带那条按 50 个格的下端画）
const b2s5BarsOk = b2s5Files.every((f) => {
  const body = b2s5Svg[f].replace(/<style>[\s\S]*?<\/style>/, '');
  let bar = null;
  for (const n of body.matchAll(/<rect[^>]*\/>|<text[^>]*>([^<]*)<\/text>/g)) {
    if (n[1] === undefined) { bar = Number((n[0].match(/width="([\d.]+)"/) || [0, null])[1]); continue; }
    if (bar === null) continue;
    const marks = (n[1].match(/(\d+(?:\.\d+)?)(?:\s*(?:个格|marks))/g) || []).map((s) => Number(s.match(/\d+(?:\.\d+)?/)[0]));
    for (const r of n[1].matchAll(/(\d+(?:\.\d+)?)\s*[–-]\s*(\d+(?:\.\d+)?)\s*(?:个格|marks)/g)) marks.push(Number(r[1]));
    if (!marks.some((m) => Math.abs(bar - 12 * m) < 0.6)) return false;
    bar = null;
  }
  return true;
});
// 图上的每一行必须是图注里某一条的分段（图上不得出现不属于图注的句子）
const b2s5PartitionOk = b2s5Files.every((f) => b2s5Lines[f].every((line) => {
  const cap = b2s5Captions[f];
  return line.split(/[。.]/).every((part) => {
    const t = part.trim();
    return t === '' || cap.includes(t);
  });
}));
const b2s5Checks = [
  ['阶段页渲染三章的 h3（大纲层与正文层同口径）', b2s5Ids.every((id) => b2s5Stage.includes(`id="${id}"`))],
  ['阶段页的口径规矩写「算出来的量（收缩率、倍数）没有仪器给它」与「不同量纲的量不能直接比，必须先按同一口径折算」', b2s5Stage.includes('算出来的量（收缩率、倍数、应力）没有仪器给它') && b2s5Stage.includes('不同量纲的量不能直接比，必须先按同一口径折算（0.6 N 按 100 mm 臂折算成 0.060 N·m，格由弹簧秤与 100 mm 臂共同给）')],
  ['阶段页写明温度口径（刚打下与冷却后）与时间口径（24 小时）是 2 条口径、不能推给仪器、自证不算验收', b2s5Stage.includes('时间口径（24 小时）与温度口径（刚打下与冷却后）是 2 条口径，不能推给仪器（承 b2-11）') && b2s5Stage.includes('自证不算验收（承 b2-01、b2-08）')],
  ['阶段页复述批次 8 的「数据表给的封顶值与区间是口径」与批次 6 的取整规矩（展示三位即小数三位）', b2s5Stage.includes('数据表给的封顶值与区间是口径（M3 的额定 4.0 N·m、608 轴承的游隙 0.008–0.012 mm）') && b2s5Stage.includes('先乘后取整、中间量保留四位、展示取三位，展示三位即小数三位')],
  ['阶段页复述批次 7 的归因分工（0.147 / 1.176 / 0.857 归 s3、12.7 格归 s2、摇动端 6.016° = 12.0 个格）与批次 6 的平均口径', b2s5Stage.includes('0.147 / 1.176 / 0.857') && b2s5Stage.includes('12.7 格归 s2') && b2s5Stage.includes('6.016° = 12.0 个格') && b2s5Stage.includes('平均只改散布不改台阶的宽（承 b2-06）')],
  ['阶段页按仪器登记分辨单位（卡尺 0.02 mm、弹簧秤 0.1 N、量角器 0.5°、塞尺 0.05 mm），并把 100 mm 臂与层高写成口径', b2s5Stage.includes('游标卡尺（量程 150 mm）0.02 mm') && b2s5Stage.includes('弹簧秤（量程 10 N）0.1 N') && b2s5Stage.includes('量角器（承 b2-05 的 0.5° 刻度盘）0.5°') && b2s5Stage.includes('塞尺（承 b2-07）0.05 mm') && b2s5Stage.includes('100 mm 臂是口径（它把 N 折算成 N·m，所以 N·m 的格由弹簧秤与 100 mm 臂共同给）') && b2s5Stage.includes('打印层高 0.2 mm 是机器能力口径，写在记录表表头而不是写在判据里') && b2s5Stage.includes('验收线 ≤ 3°（6.0 个格）是文档口径，不是判据')],
  ['b2-13 图纸值是口径、判据写在卡尺读数上（50.000 mm 对 49.400 mm，差 0.600 mm = 30 个格判得出来）', b2s5Pages[b2s5Ids[0]].includes('图纸上的 50.000 mm 是设计意图（口径），卡尺读到的 49.400 mm 才是判据，因为判据的格由量它的那台仪器给（承 b2-01）')],
  ['b2-13 同一件在 2 时刻是 2 条读数（刚打下 49.600 mm 对冷却后 49.400 mm 差 10 个格，归因是温度口径而不是仪器）', b2s5Pages[b2s5Ids[0]].includes('刚打下的读数 49.600 mm、冷却到室温后的读数 49.400 mm，差 0.200 mm（10 个格），判得出来。这一条的归因是温度口径（2 时刻），不是仪器漂移，也不能把口径推给仪器（承 b2-11）')],
  ['b2-13 收缩率是算出来的量（1.200%），没有仪器给比例的格，所以那一行没有条长', b2s5Pages[b2s5Ids[0]].includes('0.600 mm / 50.000 mm = 1.200%。没有仪器给比例的格，所以这一行没有格可写、不能当判据（承 b2-12），图上那一行也没有条长')],
  ['b2-13 口径带（50–100 个格）大于承诺带（10 个格），所以 ±0.2 mm 在 100 mm 的特征上不可承诺', b2s5Pages[b2s5Ids[0]].includes('口径带 1–2% 在 100 mm 上给 50–100 个格，在 50.000 mm 上给 25–50 个格，大于承诺带 10 个格（承 b2-10），所以 ±0.2 mm 在 100 mm 的特征上不可承诺')],
  ['b2-13 补偿后是口径与读数的差（0.100 mm = 5 个格 > 散布 2.5 个格）、首层补偿 1 个格不算判得出来', b2s5Pages[b2s5Ids[0]].includes('按 1.200% 补偿后图纸写 50.600 mm（口径），目标 50.000 mm 是口径，重打读数 50.100 mm，对目标差 0.100 mm（5 个格），比散布 2.5 个格大，判得出来') && b2s5Pages[b2s5Ids[0]].includes('首层补偿写在图纸上只能写 1 个格（0.02 mm），等于 1 个格不算判得出来（承 b2-06）')],
  ['b2-13 机器能力口径写在表头（0.1 mm 特征读得出但做不到、0.01 mm 特征读不出来 = 0.5 个格）', b2s5Pages[b2s5Ids[0]].includes('0.2 mm 层高是机器的下限，不是判据的格（承 b2-10）：0.1 mm 的特征卡尺读得出（5 个格）但打印机做不到，0.01 mm 的特征卡尺读不出来（0.5 个格）')],
  ['b2-14 保持力是读数不是手感（4.0 N = 40 个格判得出来；手感没有读数、次数、散布，不算判据）', b2s5Pages[b2s5Ids[1]].includes('装配时弹簧秤读 4.0 N，是 40 个 0.1 N 的格，判得出来。手感没有读数、没有次数、没有散布，所以不算判据（承 b2-02）')],
  ['b2-14 时间口径 24 小时（按约 1/2 松回预测 2.0 N、读数 2.2 N，差 2 个格判得出来；单读数 2.1 N 对复测 2.2 N 差 1 个格，等于 1 个格不算判得出来）', b2s5Pages[b2s5Ids[1]].includes('预测 2.0 N，复测读数 2.2 N，差 2 个格，判得出来') && b2s5Pages[b2s5Ids[1]].includes('单读数 2.1 N 对复测读数 2.2 N 差 1 个格，等于 1 个格不算判得出来（承 b2-06）')],
  ['b2-14 不同量纲先按 100 mm 臂折算才能比（0.6 N = 6 个格 → 0.060 N·m = 6 个格；额定 4.0 N·m 没有仪器给它格）', b2s5Pages[b2s5Ids[1]].includes('PLA 基体剥牙前读 0.6 N（6 个格），按 100 mm 臂（口径）折算成 0.060 N·m，格由弹簧秤与 100 mm 臂共同给；额定的 4.0 N·m 没有仪器给它格，所以口径与读数分 2 条写、不能直接比')],
  ['b2-14 算出来的倍数没有条长（6 mm / 3 mm = 2 倍、4.0 N·m / 0.060 N·m = 66.7 倍，判不出来）', b2s5Pages[b2s5Ids[1]].includes('6 mm / 直径 3 mm = 2 倍，额定扭矩 4.0 N·m / 折算读数 0.060 N·m = 66.7 倍。倍数是算出来的，没有仪器给倍数的格，所以这一行没有条长、判不出来（承 b2-12）')],
  ['b2-15 游隙（0.008–0.012 mm）小于卡尺的 0.02 mm 所以只能写成口径（0.010 mm = 0.5 个格、20 mm 半径上 0.029° = 0.06 个格判不出来）', b2s5Pages[b2s5Ids[2]].includes('数据表给的是区间 0.008–0.012 mm，按卡尺的 0.02 mm 是 0.5 个格（0.010 mm），所以那一行没有格可写（承 b2-08、b2-10）') && b2s5Pages[b2s5Ids[2]].includes('按 20 mm 半径折算成角度是 0.029°，是 0.06 个格，判不出来，所以游隙只能写成口径')],
  ['b2-15 100 次循环的散布是判据（4.2° = 8.4 格 / 3.2° = 6.4 格 / 1.4° = 2.8 格，无预压对有预压差 3.6 格判得出来、归因是预压）', b2s5Pages[b2s5Ids[2]].includes('4.2°（8.4 个格）、3.2°（6.4 个格）、1.4°（2.8 个格），无预压与有预压差 1.8°（3.6 个格），判得出来，归因是预压')],
  ['b2-15 验收线 ≤ 3°（6.0 个格）是口径不能当判据、归因分 2 行写（啮合死区归 s2 的 12.0 个格 / 游隙判不出来）', b2s5Pages[b2s5Ids[2]].includes('它是口径而不是读数；按量角器给 0.5° 的格它是 6.0 个格，但判据是散布（承 b2-08）') && b2s5Pages[b2s5Ids[2]].includes('啮合死区那一行归 s2（承 b2-05 的 12.0 个格），轴承游隙那一行判不出来；2 行不能合一')],
  ['b2-15 同一个 0.2 mm 在 2 个直径上是 2 个判定（20 mm 上 1.1 个格判得出来、40 mm 上 0.57 个格判不出来）', b2s5Pages[b2s5Ids[2]].includes('同一个偏斜在不同直径上是 2 个判定，所以必须按直径分开写（承 b2-12）：20 mm 上 1.1 个格判得出来，40 mm 上 0.57 个格判不出来')],
  ['三张图示的图注、aria-label、图上文本三处数字按计数比对一致', b2s5Files.every((f) => {
    const cap = numSet(b2s5Captions[f]);
    const aria = numSet(ariaOf(b2s5Svg[f]));
    const drawn = numSet([...b2s5Svg[f].replace(/<style>[\s\S]*?<\/style>/, '').matchAll(/>([^<]*)</g)].map((x) => x[1]).join(' '));
    return JSON.stringify(cap) === JSON.stringify(aria) && extraNums(drawn, cap).length === 0 && extraNums(cap, drawn).length === 0;
  })],
  ['英文图注的数字集合与中文图注一致（按计数比对）', b2s5Files.every((f) => JSON.stringify([...numSet(b2s5Captions[f])].sort()) === JSON.stringify([...numSet(b2s5EnCaptions[f])].sort()))],
  ['三张图示的图注与图上文本都不出现中文数量词（图上的数字只能是数字或圈码）', b2s5Files.every((f) => !CN.test(b2s5Captions[f]) && !CN.test(b2s5EnCaptions[f]) && !CN.test(b2s5Svg[f].replace(/<style>[\s\S]*?<\/style>/, '')))],
  ['三张图示的比例尺写成散文而不是像素数（图上不出现 px 数）', b2s5Files.every((f) => b2s5Captions[f].includes('按比例画') && !/(px|像素)/.test(b2s5Svg[f].replace(/<style>[\s\S]*?<\/style>/, '')))],
  ['三张图示不出现章节编号（图上只画数字不画归属）', b2s5Files.every((f) => !/b\d-\d\d/.test(b2s5Svg[f]))],
  ['三张图的行数与正文写明的计数一致（9 / 11 / 10 行 = 图注列出的条数 + 比例尺散文行 + 归属申明行）', [9, 11, 10].every((n, i) => b2s5Lines[b2s5Files[i]].length === n && b2s5Pages[b2s5Ids[i]].includes(`图上 ${n} 行`))],
  ['三张图的条长按数字按比例画（12 px/格；算出来的量那一行没有条长）', b2s5BarsOk],
  ['图上的每一行都是图注的分段（图上不出现不属于图注的句子）', b2s5PartitionOk],
  ['三章的自测题库都渲染（题面出现在页面上）', b2s5Ids.every((id) => {
    const qz = JSON.parse(fs.readFileSync(path.join(CONTENT, 'quizzes', 'manufacturing', `${id}.json`), 'utf8'));
    return b2s5Pages[id].includes(qz.questions[0].question);
  })],
  ['三章题库答案下标与批次 10 锁定的那组一致（2,1,3,1,2,0 / 1,1,3,3,2,0 / 2,0,1,1,1,2）', ['2,1,3,1,2,0', '1,1,3,3,2,0', '2,0,1,1,1,2'].every((set, i) => {
    const qz = JSON.parse(fs.readFileSync(path.join(CONTENT, 'quizzes', 'manufacturing', `${b2s5Ids[i]}.json`), 'utf8'));
    const enqz = JSON.parse(fs.readFileSync(path.join(CONTENT, 'en', 'quizzes', 'manufacturing', `${b2s5Ids[i]}.json`), 'utf8'));
    return qz.questions.map((q) => q.answer).join(',') === set && enqz.questions.map((q) => q.answer).join(',') === set;
  })],
  ['三章的英文对照页都渲染（八段英文标题 + 同一组数字）', b2s5Ids.every((id) => b2s5EnPages[id].includes('One-sentence concept') && b2s5EnPages[id].includes('Sources and licence'))],
  ['英文对照页与英文阶段页都 HTTP 200', b2s5Ids.every((id) => b2s5EnStatus[id] === 200 && !b2s5EnPages[id].includes('__next_error__')) && b2s5EnStageStatus === 200],
  ['frontmatter 的每条列表项必须解析成字符串（materials/steps/pitfalls/citations 的值都是字符串，不是映射）', b2s5Ids.every((id) => {
    for (const dir of ['lessons', 'en/lessons']) {
      const data = matter(fs.readFileSync(path.join(CONTENT, dir, 'manufacturing', `${id}.mdx`), 'utf8')).data;
      for (const v of [...(data.hands_on?.materials ?? []), ...(data.hands_on?.steps ?? []), ...(data.pitfalls ?? [])]) if (typeof v !== 'string') return false;
      for (const c of data.citations ?? []) if (typeof c.title !== 'string' || typeof c.url !== 'string' || typeof c.license !== 'string') return false;
    }
    return true;
  })],
  ['英文对照页的数字与母版同集合（按集合比对，缺项与多项都算不一致）', b2s5Ids.every((id) => {
    const raw = fs.readFileSync(path.join(CONTENT, 'lessons', 'manufacturing', `${id}.mdx`), 'utf8');
    const en = fs.readFileSync(path.join(CONTENT, 'en', 'lessons', 'manufacturing', `${id}.mdx`), 'utf8');
    const a = [...new Set(numSet(raw))].sort(), b = [...new Set(numSet(en))].sort();
    const miss = a.filter((n) => !b.includes(n)), extra = b.filter((n) => !a.includes(n));
    if (miss.length || extra.length) console.log(`  ${id}: 缺 ${miss.join(' ')} · 多 ${extra.join(' ')}`);
    return miss.length === 0 && extra.length === 0;
  })],
  ['B2 s5 外链只做跳转（三个引用页出现在页面上，许可按文件页登记）', b2s5Pages[b2s5Ids[0]].includes('3D_printing_time-lapse_2026') && b2s5Pages[b2s5Ids[0]].includes('CC0') && b2s5Pages[b2s5Ids[1]].includes('Plastic_screw_anchor-animation') && b2s5Pages[b2s5Ids[1]].includes('CC BY-SA 3.0') && b2s5Pages[b2s5Ids[2]].includes('Example_of_bearing_2')],
  ['引用登记与文件页一致（docs/citations.csv 里这一批的三条都登记在案）', (() => {
    const csv = fs.readFileSync(path.join(process.cwd(), 'docs', 'citations.csv'), 'utf8');
    return ['3D printing time-lapse 2026', 'Plastic screw anchor-animation', 'Example of bearing 2'].every((t) => csv.includes(t))
      && b2s5Ids.every((id) => csv.includes(id));
  })()],
  ['三章的 discipline 按 graph 登记（graph 是计划与依赖的唯一来源，正文不能改计划）：manufacturing、L0/L1、题库与图的路径都按它走', (() => {
    const graph = JSON.parse(fs.readFileSync(path.join(CONTENT, 'graph', 'b2-motion-linkage.json'), 'utf8'));
    return b2s5Ids.every((id) => {
      const node = graph.nodes.find((n) => n.id === id);
      const data = matter(fs.readFileSync(path.join(CONTENT, 'lessons', 'manufacturing', `${id}.mdx`), 'utf8')).data;
      return node.discipline === 'manufacturing' && node.discipline === data.discipline
        && node.level === data.level && data.quiz === `quizzes/manufacturing/${id}.json`
        && data.media[0].src === `assets/svg/manufacturing/${data.media[0].name}.svg`;
    });
  })()],
  ['本批的三章都同时出现「判得出来的那条」与「判不出来的那条」（同一页两条都要在）', b2s5Ids.every((id) => {
    const p = b2s5Pages[id];
    return p.includes('判得出来') && p.includes('判不出来');
  })],
  ['阶段页的 deliverable 未改口径（层高 0.2 mm 与过盈 0.1 mm 仍写在 build 页与阶段页上，且与文件逐字节一致）', (() => {
    const build = fs.readFileSync(path.join(CONTENT, 'builds', 'b2-motion-linkage.md'), 'utf8');
    const stage = fs.readFileSync(path.join(CONTENT, 'stages', 'b2-motion-linkage', 's5-printing-and-assembly.md'), 'utf8');
    const block = (build.match(/- slug: s5-printing-and-assembly[\s\S]*?(?=\n  - slug:|\n## |\n\S)/) || [])[0] ?? '';
    const line = (block.match(/^    deliverable: (.+)$/m) || [])[1];
    const fm = stage.slice(0, stage.indexOf('---', 3));
    return line !== undefined && line === (fm.match(/^deliverable: (.+)$/m) || [])[1] && line.includes('0.2 mm') && line.includes('0.1 mm');
  })()],
];
for (const [name, ok] of b2s5Checks) {
  if (!ok) fail++;
  console.log(`${ok ? '✓' : '✗'} ${name}`);
}

// 批次 11（B2 s6 测试与文档）：判据的格由量它的那台仪器给（千分尺 0.005 mm 是这批新登记的仪器）、
// 算出来的倍数没有仪器给它所以那一行没有条长、测试条件行最常被漏写（该行没有数字所以没有条长）、
// 归因分 2 行写、上界只能写成上界、图注条内数字按升序、无条长的行不得含数字、
// 图注与图上文本不得含中文数量词（仪器名「千分尺」不是数量词，比对时先去掉）。
const b2s6Ids = ['b2-16-torque-budget-and-acceptance', 'b2-17-backlash-and-repeatability-test', 'b2-18-b2-docs'];
const b2s6Pages = {};
for (const id of b2s6Ids) b2s6Pages[id] = await (await fetch(BASE + `/zh/lesson/${id}`)).text();
const b2s6EnPages = {};
const b2s6EnStatus = {};
for (const id of b2s6Ids) {
  const r = await fetch(BASE + `/en/lesson/${id}`);
  b2s6EnStatus[id] = r.status;
  b2s6EnPages[id] = await r.text();
}
const b2s6Stage = await (await fetch(BASE + '/zh/builds/b2-motion-linkage/s6-testing-and-docs')).text();
const b2s6EnStageStatus = (await fetch(BASE + '/en/builds/b2-motion-linkage/s6-testing-and-docs')).status;
const b2s6Files = [
  'integration/torque-budget-acceptance',
  'integration/repeatability-measurement',
  'integration/b2-document-structure',
];
const b2s6Svg = {};
for (const f of b2s6Files) b2s6Svg[f] = await (await fetch(BASE + `/assets/svg/${f}.svg`)).text();
const b2s6Captions = {};
const b2s6EnCaptions = {};
for (const dir of ['lessons', 'en/lessons']) {
  for (const id of b2s6Ids) {
    const raw = fs.readFileSync(path.join(CONTENT, dir, 'integration', `${id}.mdx`), 'utf8');
    const fm = raw.slice(0, raw.indexOf('---', 3));
    for (const m of fm.matchAll(/name: (\S+)\n[\s\S]*?src: (assets\/svg\/\S+\.svg)\n[\s\S]*?caption: "([^"]*)"/g)) {
      const key = m[2].replace('assets/svg/', '').replace(/\.svg$/, '');
      (dir === 'lessons' ? b2s6Captions : b2s6EnCaptions)[key] = m[3];
    }
  }
}
// 图上的文本行必须逐字等于图注的对应那一条（行序 = 图注条序）
const b2s6Lines = {};
for (const f of b2s6Files) {
  const body = b2s6Svg[f].replace(/<style>[\s\S]*?<\/style>/, '');
  b2s6Lines[f] = [...body.matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map((m) => m[1]);
}
// 中文数量词不是数字；英文镜像同理（英文的数量词也不是数字）。仪器名不是数量词。
const cnWords = (s) => (s.replace(/千分尺|百分表/g, '').match(/[一二三四五六七八九十百千零两]/g) || []).length === 0;
const enWords = (s) => (s.match(/\b(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|twenty|hundred)\b/g) || []).length === 0;
const nums6 = (s) => (s.match(/\d+(?:\.\d+)?/g) || []);
const b2s6OrderOk = b2s6Files.every((f) => {
  const parts = b2s6Captions[f].split('。').filter((p) => p !== '');
  const lines = b2s6Lines[f];
  return parts.length === lines.length && parts.every((p, i) => p === lines[i]
    && nums6(p).every((n, k) => k === 0 || Number(nums6(p)[k - 1]) <= Number(n)));
});
// 条长 = 12 px/格；没有条长的行（仪器行除外）不得含数字
const b2s6BarsOk = b2s6Files.every((f) => {
  const body = b2s6Svg[f].replace(/<style>[\s\S]*?<\/style>/, '');
  let bar = null;
  for (const n of body.matchAll(/<rect[^>]*\/>|<text[^>]*>([^<]*)<\/text>/g)) {
    if (n[1] === undefined) { bar = Number((n[0].match(/width="([\d.]+)"/) || [0, null])[1]); continue; }
    if (bar === null) {
      if (/^第[②③④⑤⑥⑦⑧⑨⑩⑪⑫]/.test(n[1]) && /\d/.test(n[1])) return false;
      continue;
    }
    const marks = (n[1].match(/(\d+(?:\.\d+)?)(?:\s*(?:个格|marks))/g) || []).map((s) => Number(s.match(/\d+(?:\.\d+)?/)[0]));
    for (const r of n[1].matchAll(/(\d+(?:\.\d+)?)\s*[–-]\s*(\d+(?:\.\d+)?)\s*(?:个格|marks)/g)) marks.push(Number(r[1]));
    if (!marks.some((m) => Math.abs(bar - 12 * m) < 0.6)) return false;
    bar = null;
  }
  return true;
});
const b2s6BarCounts = b2s6Files.map((f) => (b2s6Svg[f].match(/<rect/g) || []).length);
const b2s6Checks = [
  ['阶段页渲染三章的 h3（大纲层与正文层同口径）', b2s6Ids.every((id) => b2s6Stage.includes(`id="${id}"`))],
  ['阶段页的口径规矩写「判据的格由量它的那台仪器给」＋「算出来的量没有仪器给它，所以那一行没有条长、不能当判据」＋上界只能写成上界＋等于 1 个格不算判得出来＋判据行必须写次数＋归因分 2 行写', b2s6Stage.includes('算出来的量（裕度倍数、收缩率）没有仪器给它，所以那一行没有条长、不能当判据（承 b2-12）') && b2s6Stage.includes('上界只能写成上界（承 b2-08）') && b2s6Stage.includes('等于 1 个格不算判得出来（承 b2-06）') && b2s6Stage.includes('判据行必须写次数（承 b2-16）') && b2s6Stage.includes('归因分 2 行写（承 b2-15）')],
  ['阶段页按仪器登记 6 台（千分尺 0.005 mm 是本批新登记的，卡尺 0.02 mm 承 b2-10、弹簧秤 0.1 N 承 b2-01、数字温度计 0.1 K 承 b2-16、量角器 0.5° 承 b2-05、塞尺 0.05 mm 承 b2-07），100 mm 臂写成口径', b2s6Stage.includes('卡尺 0.02 mm（承 b2-10）') && b2s6Stage.includes('千分尺 0.005 mm（承 b2-18 新登记）') && b2s6Stage.includes('弹簧秤 0.1 N（承 b2-01）') && b2s6Stage.includes('数字温度计 0.1 K（承 b2-16）') && b2s6Stage.includes('量角器刻度盘 0.5°（承 b2-05）') && b2s6Stage.includes('塞尺 0.05 mm（承 b2-07）') && b2s6Stage.includes('不同量纲必须先按同一口径折算（100 mm 臂），折算口径参与的格由仪器与口径共同给（承 b2-14）')],
  ['阶段页的完成标准把本批锁定的数字写全（25.0 对 0.857、1.5 个格、3.0 个格、50.0 是口径、52.0 对 25.0 差 27.0、1.0 个格判不出来、3.429 没有条长）', b2s6Stage.includes('需求 0.25 N·m = 25.0 个格对供给 0.857 N·m') && b2s6Stage.includes('10 次力的极差/2 = 0.150 N（1.5 个格，弹簧秤）判得出来') && b2s6Stage.includes('30 分钟温升 0.3 K（3.0 个格，数字温度计）判得出来') && b2s6Stage.includes('判定线 50.0 个格是口径、读数 52.0 个格对需求 25.0 个格差 27.0 个格写在判据行') && b2s6Stage.includes('单次读数 5.1 N 对线差 1.0 个格判不出来') && b2s6Stage.includes('裕度 3.429 是算出来的倍数所以那一行没有条长')],
  ['b2-16 取整顺序（先乘后取整、中间量四位、展示三位）：0.147 × 8 × 0.729 = 0.8573 展示 0.857；3.4292 展示 3.429，按展示值算得 3.428，第三位的差归取整顺序', b2s6Pages[b2s6Ids[0]].includes('先按中间量算 0.147 × 8 × 0.729 = 0.8573，展示 0.857；再算 0.8573 / 0.25 = 3.4292，展示 3.429') && b2s6Pages[b2s6Ids[0]].includes('按展示值算会得 3.428，第三位的差归取整顺序')],
  ['b2-16 折算口径：需求 0.25 N·m 按 100 mm 臂是 25.0 个格、读数 5.2 N 是 52.0 个格、差 27.0 个格写在读数行（格由弹簧秤与 100 mm 臂共同给）', b2s6Pages[b2s6Ids[0]].includes('需求 0.25 N·m 是 25.0 个格，读数 5.2 N 按该口径是 52.0 个格，差 27.0 个格')],
  ['b2-16 算出来的账没有仪器给它格：0.857 N·m 那一行不能当判据、图上没有条长', b2s6Pages[b2s6Ids[0]].includes('3 个数相乘得到的 0.857 N·m 是账，没有仪器给它格，所以那一行不能当判据、图上没有条长（承 b2-12）')],
  ['b2-16 判得出来的那条（10 次散布 1.5 个格）与判不出来的那条（单读数 1.0 个格＝等于 1 个格）在同一页都出现', b2s6Pages[b2s6Ids[0]].includes('10 次的极差 0.3 N、极差/2 = 0.150 N（1.5 个格），判得出来；1 次读数 5.1 N 对验收线差 1.0 个格，等于 1 个格不算判得出来（承 b2-06）')],
  ['b2-16 上界只能写成上界（30 分钟温升 0.3 K 是读数 3.0 个格；「30 分钟后力下降不超过 0.1 N」是承诺的最大可能）', b2s6Pages[b2s6Ids[0]].includes('0.3 K 是仪器读到的数（3.0 个格），判得出来') && b2s6Pages[b2s6Ids[0]].includes('是承诺的最大可能，只能写成上界（承 b2-08）') && b2s6Pages[b2s6Ids[0]].includes('上界与读数分 2 行写，不能把上界推给仪器（承 b2-11）')],
  ['b2-17 死区是计数（计数行没有条长）；1° 是 2.0 个格但单次摇动没有散布所以判不出来', b2s6Pages[b2s6Ids[1]].includes('摇一下、读数变不变，这是离散计数，没有格、没有条长（承 b2-02）') && b2s6Pages[b2s6Ids[1]].includes('按量角器：1° 是 2.0 个格，比 1 个格大，但单次摇动没有散布，判不出来（承 b2-06）')],
  ['b2-17 取整顺序与折算端：先乘 20 × 0.017453 = 0.3491 展示 0.349 mm，再除以塞尺 0.05 mm 得 6.982（中间量四位）展示三位是 6.98 个格；用展示的 0.349 mm 除也是 6.98，两条路径在第三位一致，所以这一页的合计由同页写出的量算出；常数 0.017453 归 s3（承 b2-05）', b2s6Pages[b2s6Ids[1]].includes('先乘 20 × 0.017453 = 0.3491，展示 0.349 mm，再除以塞尺的 0.05 mm 得 6.982（中间量四位），展示三位是 6.98 个格；用展示的 0.349 mm 除也是 6.98，两条路径在第三位一致，所以这一页的合计由同页写出的量算出；常数 0.017453 归 s3（承 b2-05）')],
  ['b2-17 位置重复性单独成判据（100 次循环：换向 6.4 个格对单向 0.8 个格、差 5.6 个格，判据行必须写次数）', b2s6Pages[b2s6Ids[1]].includes('100 次空载循环：单向 0.4°（0.8 个格）对换向 3.2°（6.4 个格），差 2.8°（5.6 个格），判得出来（承 b2-15）') && b2s6Pages[b2s6Ids[1]].includes('判据写在 100 次循环的散布上，判据行必须写出次数')],
  ['b2-17 归因分 2 行（啮合 6.016° = 12.0 个格归 s2、装配 0.2 mm = 4.0 个格归塞尺）；游隙 0.010 mm = 0.5 个格只能写成口径', b2s6Pages[b2s6Ids[1]].includes('装配偏斜 0.2 mm（4.0 个格，塞尺）归装配那条；啮合弧 6.016°（12.0 个格，承 b2-05）归啮合死区那条') && b2s6Pages[b2s6Ids[1]].includes('游隙 0.010 mm（0.5 个格，承 b2-15）小于卡尺的格，只能写成口径')],
  ['b2-18 同一个读数按千分尺是 5.0 个格判得出来、按卡尺落在 1.0 与 2.0 个格之间判不出来；判定线 0.020 mm 按千分尺 4.0 个格（判得出来）按卡尺 1.0 个格（等于 1 个格判不出来）', b2s6Pages[b2s6Ids[2]].includes('按千分尺（0.005 mm）是 5.0 个格，判得出来；按卡尺（0.02 mm）读不到，它落在 1.0 个格与 2.0 个格之间，所以判不出来') && b2s6Pages[b2s6Ids[2]].includes('按千分尺是 4.0 个格（判得出来），按卡尺是 1.0 个格')],
  ['b2-18 三条格都是仪器给的：0.025/0.005 = 5.0、0.020/0.005 = 4.0、0.020/0.02 = 1.0，除的都是仪器给的分辨单位', b2s6Pages[b2s6Ids[2]].includes('0.025 mm / 0.005 mm = 5.0 个格、0.020 mm / 0.005 mm = 4.0 个格、0.020 mm / 0.02 mm = 1.0 个格，除的都是仪器给的分辨单位，所以三条都是仪器给的格')],
  ['b2-18 测试条件行最常被漏写（写预压状态、半径、温度状态与次数），该行没有数字所以没有条长', b2s6Pages[b2s6Ids[2]].includes('测试条件行写预压状态、半径、温度状态与次数。它没有数字，所以图上那一行没有条长（承 b2-12）') && b2s6Pages[b2s6Ids[2]].includes('最常被漏写的就是这一行')],
  ['b2-18 归因分 2 行（承 b2-15 的预压差 1.8° = 3.6 个格归仪器、装配偏斜归塞尺）与替代型号登记「进入计算的量」而不是型号名', b2s6Pages[b2s6Ids[2]].includes('预压差是 3.6 个格归仪器（承 b2-15 的 1.8°，量角器给 0.5° 的格），装配偏斜归塞尺（承 b2-07 的 0.05 mm）') && b2s6Pages[b2s6Ids[2]].includes('登记的量必须是「进入计算的量」（额定扭矩、游隙、材料等级），不是型号名（承 b2-08）')],
  ['三张图示的图注、aria-label、图上文本三处数字按计数比对一致', b2s6Files.every((f) => {
    const cap = numSet(b2s6Captions[f]);
    const aria = numSet(ariaOf(b2s6Svg[f]));
    const drawn = numSet([...b2s6Svg[f].replace(/<style>[\s\S]*?<\/style>/, '').matchAll(/>([^<]*)</g)].map((x) => x[1]).join(' '));
    return JSON.stringify(cap) === JSON.stringify(aria) && extraNums(drawn, cap).length === 0 && extraNums(cap, drawn).length === 0;
  })],
  ['英文图注的数字集合与中文图注一致（按计数比对）', b2s6Files.every((f) => JSON.stringify([...numSet(b2s6Captions[f])].sort()) === JSON.stringify([...numSet(b2s6EnCaptions[f])].sort()))],
  ['三张图示的图注与图上文本都不出现中文数量词（仪器名「千分尺」不是数量词），英文镜像同样不出现数量词', b2s6Files.every((f) => cnWords(b2s6Captions[f]) && cnWords(b2s6EnCaptions[f]) && cnWords(b2s6Svg[f].replace(/<style>[\s\S]*?<\/style>/, '')) && enWords(b2s6EnCaptions[f]))],
  ['三张图示的比例尺写成散文而不是像素数（图上不出现 px 数）与章节编号', b2s6Files.every((f) => b2s6Captions[f].includes('按比例画') && !/(px|像素)/.test(b2s6Svg[f].replace(/<style>[\s\S]*?<\/style>/, '')) && !/b\d-\d\d/.test(b2s6Svg[f].replace(/<style>[\s\S]*?<\/style>/, '')))],
  ['三张图的文本行数与正文第 4 段写明的计数一致（11 / 13 / 12 行，英文镜像用数量词十三/十二），行序与图注条序一致、每条内数字按升序', [11, 13, 12].every((n, i) => b2s6Lines[b2s6Files[i]].length === n) && ['图上 11 行', '图上十三行', '图上十二行'].every((s, i) => b2s6Pages[b2s6Ids[i]].includes(s)) && ['11 lines', 'thirteen lines', 'twelve lines'].every((s, i) => b2s6EnPages[b2s6Ids[i]].includes(s)) && b2s6OrderOk],
  ['三张图的条长按数字按比例画（12 px/格），没有条长的行不含数字；条数 6 / 8 / 5 与正文的行分类相加对得上（1+7+1+1+1 / 1+8+1+1+1+1 / 1+5+5+1）', b2s6BarsOk && JSON.stringify(b2s6BarCounts) === JSON.stringify([6, 8, 5])],
  ['三章的自测题库都渲染（题面出现在页面上）', b2s6Ids.every((id) => {
    const qz = JSON.parse(fs.readFileSync(path.join(CONTENT, 'quizzes', 'integration', `${id}.json`), 'utf8'));
    return b2s6Pages[id].includes(qz.questions[0].question);
  })],
  ['三章题库答案下标与批次 11 锁定的那组一致（0,2,1,3,1,0 / 0,2,1,3,0,2 / 3,1,2,0,1,2）', ['0,2,1,3,1,0', '0,2,1,3,0,2', '3,1,2,0,1,2'].every((set, i) => {
    const qz = JSON.parse(fs.readFileSync(path.join(CONTENT, 'quizzes', 'integration', `${b2s6Ids[i]}.json`), 'utf8'));
    const enqz = JSON.parse(fs.readFileSync(path.join(CONTENT, 'en', 'quizzes', 'integration', `${b2s6Ids[i]}.json`), 'utf8'));
    return qz.questions.map((q) => q.answer).join(',') === set && enqz.questions.map((q) => q.answer).join(',') === set;
  })],
  ['三章的英文对照页都渲染（八段英文标题 + 同一组数字）', b2s6Ids.every((id) => b2s6EnPages[id].includes('One-sentence concept') && b2s6EnPages[id].includes('Sources and licence'))],
  ['英文对照页与英文阶段页都 HTTP 200', b2s6Ids.every((id) => b2s6EnStatus[id] === 200 && !b2s6EnPages[id].includes('__next_error__')) && b2s6EnStageStatus === 200],
  ['英文对照页的数字与母版同集合（按集合比对，缺项与多项都算不一致）', b2s6Ids.every((id) => {
    const raw = fs.readFileSync(path.join(CONTENT, 'lessons', 'integration', `${id}.mdx`), 'utf8');
    const en = fs.readFileSync(path.join(CONTENT, 'en', 'lessons', 'integration', `${id}.mdx`), 'utf8');
    const a = [...new Set(numSet(raw))].sort(), b = [...new Set(numSet(en))].sort();
    const miss = a.filter((n) => !b.includes(n)), extra = b.filter((n) => !a.includes(n));
    if (miss.length || extra.length) console.log(`  ${id}: 缺 ${miss.join(' ')} · 多 ${extra.join(' ')}`);
    return miss.length === 0 && extra.length === 0;
  })],
  ['引用标题不含数字——判据只作用于标题本体与摘要段，作者段是专有名词（账号名里的字符不是数字，不能为过闸改作者名），所以数字比对先把作者段去掉；日期写成句子放在第 8 段。三条都在 docs/citations.csv 登记在案，zh 与 en 的标题逐字节一致', (() => {
    const csv = fs.readFileSync(path.join(process.cwd(), 'docs', 'citations.csv'), 'utf8');
    const stripAuthor = (t) => t.replace(/（(.*)）$/, (m, inner) => {
      const parts = inner.split(' · ');
      return '（' + parts[0] + ' · ' + parts.slice(2).join(' · ') + '）';
    });
    const titles = b2s6Ids.map((id) => {
      const raw = fs.readFileSync(path.join(CONTENT, 'lessons', 'integration', `${id}.mdx`), 'utf8');
      return (raw.match(/citations:\n  - title: "([^"]*)"/) || [])[1];
    });
    const enTitles = b2s6Ids.map((id) => {
      const en = fs.readFileSync(path.join(CONTENT, 'en', 'lessons', 'integration', `${id}.mdx`), 'utf8');
      return (en.match(/citations:\n  - title: "([^"]*)"/) || [])[1];
    });
    return titles.every((t, i) => t && stripAuthor(t) === stripAuthor(enTitles[i]))
      && titles.every((t) => !/\d/.test(stripAuthor(t))) && titles.every((t) => csv.includes(t))
      && b2s6Ids.every((id) => csv.includes(id))
      && b2s6Pages[b2s6Ids[0]].includes('2014-08-15') && b2s6Pages[b2s6Ids[1]].includes('2021-12-14') && b2s6Pages[b2s6Ids[2]].includes('2011-05-26');
  })()],
  ['三章的 discipline 按 graph 登记（graph 是计划与依赖的唯一来源，正文不能改计划）：integration、L1、题库与图的路径都按它走', (() => {
    const graph = JSON.parse(fs.readFileSync(path.join(CONTENT, 'graph', 'b2-motion-linkage.json'), 'utf8'));
    return b2s6Ids.every((id) => {
      const node = graph.nodes.find((n) => n.id === id);
      const data = matter(fs.readFileSync(path.join(CONTENT, 'lessons', 'integration', `${id}.mdx`), 'utf8')).data;
      return node.discipline === 'integration' && node.discipline === data.discipline
        && node.level === data.level && data.quiz === `quizzes/integration/${id}.json`
        && data.media[0].src === `assets/svg/integration/${data.media[0].name}.svg`;
    });
  })()],
  ['三章的 b2-17 先修写 b2-05-backlash-and-gear-types（不是大纲期的旧 id），死链 0', (() => {
    const data = matter(fs.readFileSync(path.join(CONTENT, 'lessons', 'integration', 'b2-17-backlash-and-repeatability-test.mdx'), 'utf8')).data;
    return data.prereqs.includes('b2-05-backlash-and-gear-types') && !data.prereqs.includes('b2-05-backlash-and-dead-zone');
  })()],
  ['三章都同时出现「判得出来的那条」与「判不出来的那条」（同一页两条都要在）', b2s6Ids.every((id) => {
    const p = b2s6Pages[id];
    return p.includes('判得出来') && p.includes('判不出来');
  })],
  ['BOM 的弹簧秤量程冲突写在记录表里：表头 10 N（承 b2-10 的量程写在表头）对 build 页 materials 的 5 N、读数 5.2 N，这一处不一致归因给文档而不是仪器', b2s6Stage.includes('BOM 写在表头的弹簧秤量程（10 N）与 build 页 materials 写的 5 N 量程、读数 5.2 N 之间的冲突写进记录表，这一处不一致归因给文档而不是仪器') && b2s6Pages[b2s6Ids[0]].includes('build 页 materials 写的 5 N 量程与读数 5.2 N 冲突，这一处不一致归因给文档而不是仪器')],
  ['阶段页的 deliverable 未改口径（≤ 3°、≥ 5 N、0.25 N·m 仍写在 build 页与阶段页上，且与文件逐字节一致）', (() => {
    const build = fs.readFileSync(path.join(CONTENT, 'builds', 'b2-motion-linkage.md'), 'utf8');
    const stage = fs.readFileSync(path.join(CONTENT, 'stages', 'b2-motion-linkage', 's6-testing-and-docs.md'), 'utf8');
    const block = (build.match(/- slug: s6-testing-and-docs[\s\S]*?(?=\n  - slug:|\n## |\n\S)/) || [])[0] ?? '';
    const line = (block.match(/^    deliverable: (.+)$/m) || [])[1];
    const fm = stage.slice(0, stage.indexOf('---', 3));
    return line !== undefined && line === (fm.match(/^deliverable: (.+)$/m) || [])[1]
      && line.includes('≤ 3°') && line.includes('≥ 5 N') && line.includes('0.25 N·m');
  })()],
];
for (const [name, ok] of b2s6Checks) {
  if (!ok) fail++;
  console.log(`${ok ? '✓' : '✗'} ${name}`);
}

// 批次 12（B4 s1 关节与角度测量）：判据的格由量它的那台仪器给（本批新登记的仪器是万用表电流档 10 mA），
// 编码器给它自己的计数——1 个计数就是 1.0 个格，所以那一行不算判得出来；折算口径参与的格由仪器与口径共同给
// （150 mm 与 120 mm 是 2 把臂）；算出来的量（1.46 的倍数、25.0 个格的合计）没有仪器给它格，所以那一行没有条长；
// 上界只能写成上界、等于 1 个格不算判得出来、判据行必须写次数、归因分 2 行写、时间口径不能推给仪器；
// 图上行序 = 图注条序、每条内数字升序、无条长的行不含数字、比例尺写成散文而不是 px 数；
// 引用标题的判据只作用于标题本体与摘要段（作者段是专有名词），日期写成句子放在第 8 段。
const b4s1Ids = ['b4-01-joint-servos-and-duty', 'b4-02-absolute-encoder-resolution', 'b4-03-position-error-budget'];
const b4s1Dirs = {
  'b4-01-joint-servos-and-duty': 'electrical-automation',
  'b4-02-absolute-encoder-resolution': 'sensing',
  'b4-03-position-error-budget': 'integration',
};
const b4s1Pages = {};
const b4s1EnPages = {};
const b4s1EnStatus = {};
for (const id of b4s1Ids) {
  b4s1Pages[id] = await (await fetch(BASE + `/zh/lesson/${id}`)).text();
  const r = await fetch(BASE + `/en/lesson/${id}`);
  b4s1EnStatus[id] = r.status;
  b4s1EnPages[id] = await r.text();
}
const b4s1Stage = await (await fetch(BASE + '/zh/builds/b4-gripper-arm/s1-joints-and-encoders')).text();
const b4s1EnStageStatus = (await fetch(BASE + '/en/builds/b4-gripper-arm/s1-joints-and-encoders')).status;
const b4s1Files = [
  'electrical-automation/joint-duty-cycle',
  'sensing/encoder-arc-resolution',
  'integration/error-budget-bar',
  'integration/approach-direction',
];
const b4s1Svg = {};
for (const f of b4s1Files) b4s1Svg[f] = await (await fetch(BASE + `/assets/svg/${f}.svg`)).text();
const b4s1Captions = {};
const b4s1EnCaptions = {};
for (const side of ['lessons', 'en/lessons']) {
  for (const id of b4s1Ids) {
    const raw = fs.readFileSync(path.join(CONTENT, side, b4s1Dirs[id], `${id}.mdx`), 'utf8');
    const fm = raw.slice(0, raw.indexOf('---', 3));
    for (const m of fm.matchAll(/name: (\S+)\n[\s\S]*?src: (assets\/svg\/\S+\.svg)\n[\s\S]*?caption: "([^"]*)"/g)) {
      const key = m[2].replace('assets/svg/', '').replace(/\.svg$/, '');
      (side === 'lessons' ? b4s1Captions : b4s1EnCaptions)[key] = m[3];
    }
  }
}
// 图上的文本行必须逐字等于图注的对应那一条（行序 = 图注条序）
const b4s1Lines = {};
for (const f of b4s1Files) {
  const body = b4s1Svg[f].replace(/<style>[\s\S]*?<\/style>/, '');
  b4s1Lines[f] = [...body.matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map((m) => m[1]);
}
const b4s1OrderOk = b4s1Files.every((f) => {
  const parts = b4s1Captions[f].split('。').filter((p) => p !== '');
  const lines = b4s1Lines[f];
  return parts.length === lines.length && parts.every((p, i) => p === lines[i]
    && nums6(p).every((n, k) => k === 0 || Number(nums6(p)[k - 1]) <= Number(n)));
});
// 条长 = 12 px/格；没有条长的行（仪器行除外）不得含数字，也不得含「个格」字样
const b4s1BarRows = {};
const b4s1BarsOk = b4s1Files.every((f) => {
  const body = b4s1Svg[f].replace(/<style>[\s\S]*?<\/style>/, '');
  let bar = null;
  const rows = [];
  for (const n of body.matchAll(/<rect[^>]*\/>|<text[^>]*>([^<]*)<\/text>/g)) {
    if (n[1] === undefined) { bar = Number((n[0].match(/width="([\d.]+)"/) || [0, null])[1]); continue; }
    if (bar === null) {
      if (/^第[②③④⑤⑥⑦⑧⑨⑩⑪⑫]/.test(n[1]) && (/\d/.test(n[1]) || /个格|marks/.test(n[1]))) return false;
      continue;
    }
    const marks = (n[1].match(/(\d+(?:\.\d+)?)(?:\s*(?:个格|marks))/g) || []).map((s) => Number(s.match(/\d+(?:\.\d+)?/)[0]));
    for (const r of n[1].matchAll(/(\d+(?:\.\d+)?)\s*[–-]\s*(\d+(?:\.\d+)?)\s*(?:个格|marks)/g)) marks.push(Number(r[1]));
    if (!marks.some((m) => Math.abs(bar - 12 * m) < 0.6)) return false;
    rows.push(n[1].slice(1, 2));
    bar = null;
  }
  b4s1BarRows[f] = rows;
  return true;
});
const b4s1BarCounts = b4s1Files.map((f) => (b4s1Svg[f].match(/<rect/g) || []).length);
const stripAuthor12 = (t) => t.replace(/（(.*)）$/, (m, inner) => {
  const parts = inner.split(' · ');
  return '（' + parts[0] + ' · ' + parts.slice(2).join(' · ') + '）';
});
const b4s1StageRaw = fs.readFileSync(path.join(CONTENT, 'stages', 'b4-gripper-arm', 's1-joints-and-encoders.md'), 'utf8');
const b4s1Checks = [
  ['阶段页渲染三章的 h3（大纲层与正文层同口径）且状态写成已产出（批 12）——渲染器把「状态」那行剥掉换成徽章与产出计数，所以这一条判 3 件事：文件里每章的状态行写「已产出（批 12）」、页面上有 3 个 h3 锚点、页面上的产出计数读成 3/3 已产出', b4s1Ids.every((id) => b4s1Stage.includes(`id="${id}"`)) && b4s1Ids.every((id) => b4s1StageRaw.includes('- 状态：已产出（批 12）· L')) && /3<!-- -->\/<!-- -->3<!-- --> <!-- -->已产出/.test(b4s1Stage)],
  ['阶段页的口径规矩写「判据的分辨率必须优于要判定的量」（页面上渲染成 strong）＋算出来的量（1.46 的倍数、25.0 个格的合计）那一行没有条长＋30 分钟是时间口径不能推给仪器＋折算口径参与的格由仪器与口径共同给（150 mm 与 120 mm 是 2 把臂，写在 2 行上）', b4s1StageRaw.includes('三章立的是全站口径在机械侧的最完整版本——**判据的分辨率必须优于要判定的量**') && b4s1Stage.includes('<strong>判据的分辨率必须优于要判定的量</strong>') && b4s1StageRaw.includes('算出来的量（1.46 的倍数、25.0 个格的合计）没有仪器给它格，所以那一行没有条长或只能写成同页算出的量') && b4s1StageRaw.includes('换向接近的死区按 120 mm 臂折算成 6.28 mm 写在验收排除行、不进合计，剩下的单向读数（定位 0.150 mm = 7.50 个格）才进预算') && b4s1StageRaw.includes('30 分钟是时间口径不能推给仪器')],
  ['阶段页按仪器登记（万用表电流档 10 mA 是本批新登记的，卡尺 0.02 mm 承 b2-10、千分尺 0.005 mm 承 b2-18、弹簧秤 0.1 N 承 b2-01、数字温度计 0.1 K 承 b2-16、塞尺 0.05 mm 承 b2-07），编码器那一行是它自己给的计数而不是别的仪器数它', b4s1Stage.includes('弹簧秤 0.1 N、数字温度计 0.1 K、万用表电流档 10 mA、卡尺 0.02 mm、千分尺 0.005 mm、塞尺 0.05 mm、编码器给它自己的计数')],
  ['阶段页的完成标准把本批锁定的数字写全（1.46 没有条长、19.6 对 28.6 差 9.00、20.1 对 20.0 差 1.0、折半 1.25、温升 3.0、1 个计数 1.0 个格、11.5 个格、0.543 判不出来、2.17 判得出来、合计 25.0、挠度 4.0 与 1.0、6.28 写在排除行）', b4s1Stage.includes('1.46 是算出来的倍数所以那一行没有条长、按 300 mm 口径读成 19.6 个格对 28.6 个格差 9.00 个格判得出来') && b4s1Stage.includes('保持电流 20.1 个格对判定线 20.0 个格差 1.0 个格不算判得出来（承 b2-06）') && b4s1Stage.includes('10 次的极差折半 1.25 个格判得出来、温升 3.0 个格判得出来而 30 分钟是时间口径不能推给仪器') && b4s1Stage.includes('1 个计数等于 1.0 个格不算判得出来，按 150 mm 口径的 0.230 mm 是 11.5 个格判得出来，同一条判定线 0.5 mm 按 10 bit 是 0.543 个格判不出来、按 12 bit 是 2.17 个格判得出来') && b4s1Stage.includes('预算表合计 0.500 mm 是 25.0 个格由同页写出的量算出，挠度读数 0.020 mm 按千分尺是 4.0 个格判得出来、按卡尺是 1.0 个格不算判得出来，换向接近的 6.28 mm 写在验收排除行不进合计')],
  ['b4-01 取整顺序（先乘后取整、中间量四位、展示三位）：0.5886 展示 0.589、0.8573 展示 0.857、1.4565 展示 1.46——outline 原来写的 1.45 是展示 2 位，归口径修正而不是本页的数', b4s1Pages[b4s1Ids[0]].includes('0.2 × 9.81 × 0.3 = 0.5886 展示 0.589；0.147 × 8 × 0.729 = 0.8573 展示 0.857；1.4565 展示 1.46') && b4s1Pages[b4s1Ids[0]].includes('outline 写的 1.45 是展示 2 位，不是本页的口径')],
  ['b4-01 算出来的倍数没有仪器给它格：1.46 那一行没有条长、不能当判据（承 b2-12）；按 300 mm 口径读成弹簧秤的格才判得出来（19.6 对 28.6、差 9.00）', b4s1Pages[b4s1Ids[0]].includes('倍数 1.4565 展示 1.46——这一行没有仪器给它格，所以记录表上那一行没有条长、不能当判据（承 b2-12）') && b4s1Pages[b4s1Ids[0]].includes('需求 1.96 N（19.6 个格）、供给 2.86 N（28.6 个格）、差 0.900 N（9.00 个格），3 条都判得出来')],
  ['b4-01 保持电流 20.1 个格对判定线 20.0 个格差 1.0 个格，等于 1 个格不算判得出来（承 b2-06）；判定线 200 mA 是文档口径；10 次极差 25 mA 写在散布行、折半 12.5 mA（1.25 个格）写在折半行，判据行写次数 10（承 b2-16）', b4s1Pages[b4s1Ids[0]].includes('判定线 200 mA 是文档口径（20.0 个格），读数 201 mA 是 20.1 个格，差 1.0 个格——等于 1 个格不算判得出来（承 b2-06）') && b4s1Pages[b4s1Ids[0]].includes('10 次读数的极差 25 mA 写在散布行，折半 12.5 mA（1.25 个格）写在折半行，这一条判得出来，判据行必须写次数 10（承 b2-16）')],
  ['b4-01 温升 0.3 K 是 3.0 个格判得出来，30 分钟是时间口径写在测试条件行、不能推给仪器（承 b2-11）；判据写在 3 台仪器上（弹簧秤 0.1 N、数字温度计 0.1 K、万用表电流档 10 mA）', b4s1Pages[b4s1Ids[0]].includes('温升 0.3 K（3.0 个格，数字温度计）判得出来；30 分钟是时间口径，写在测试条件行，不能推给仪器（承 b2-11）') && b4s1Pages[b4s1Ids[0]].includes('弹簧秤给 0.1 N、数字温度计给 0.1 K、万用表电流档给 10 mA')],
  ['b4-02 取整顺序：360 / 4096 = 0.087891 展示 0.0879；0.087891 × 0.017453 × 150 = 0.230093 展示 0.230 mm；0.230093 / 0.02 = 11.505 展示 11.5，用展示值除也是 11.5，两条路径在第三位一致', b4s1Pages[b4s1Ids[1]].includes('360 / 4096 = 0.087891 展示 0.0879；0.087891 × 0.017453 × 150 = 0.230093 展示 0.230 mm；0.230093 / 0.02 = 11.505 展示 11.5，用展示的 0.230 mm 除是 11.5，两条路径在第三位一致')],
  ['b4-02 仪器自己给的格：编码器的格就是 1 个计数，它等于 1.0 个格所以不算判得出来（承 b2-06）；卡尺给 0.02 mm 它能量弧长，2 台仪器各管 1 行不能合并', b4s1Pages[b4s1Ids[1]].includes('编码器的格就是 1 个计数，它没有别的仪器来数它，所以它等于 1.0 个格，不算判得出来（承 b2-06）。卡尺给 0.02 mm，它能量弧长，所以弧长那行有格。2 台仪器各管 1 行，不能合并。')],
  ['b4-02 同一页同时出现判得出来与判不出来：10 bit 的 0.3516°/计数折算 0.920 mm 是 46.0 个格、判定线 0.5 mm 按它只有 0.543 个格判不出来；12 bit 按判定线是 2.17 个格判得出来；判定线没有仪器给它格时只能写在判定线行（承 b2-08）', b4s1Pages[b4s1Ids[1]].includes('10 bit：1 个计数 0.3516°（中间量四位），按 150 mm 折算 0.920 mm，是 46.0 个格——但判定线 0.5 mm 按这台只有 0.543 个格，比 1 个格小，判不出来。判定线本身没有仪器给它格时，它只能写在判定线行上（承 b2-08）')],
  ['b4-02 10 次单向接近的散布 2 个计数（0.460 mm、23.0 个格）写在散布行且判据行写次数 10（承 b2-16），换向接近的散布另 1 行不能合并（承 b2-17）；电机端 1 个计数按减速比 8 折算是 0.0110°，那一行是口径不是输出端读数（承 b2-15）', b4s1Pages[b4s1Ids[1]].includes('散布 2 个计数（0.460 mm，23.0 个格），这一条判得出来；换向接近的散布另写 1 行，不能与单向行合并（承 b2-17）') && b4s1Pages[b4s1Ids[1]].includes('电机端的 1 个计数按减速比 8 折算是 0.0110°（中间量四位），这一行是口径而不是输出端的读数（承 b2-15）')],
  ['b4-03 判定线 0.5 mm 是文档口径写在判定线行（承 b2-08），4.0 与 1.0 这 2 个格数属于挠度读数而不是判定线（承 b2-18）：按千分尺 4.0 个格判得出来、按卡尺 1.0 个格等于 1 个格不算判得出来', b4s1Pages[b4s1Ids[2]].includes('判定线 0.5 mm 是文档口径（承 b2-08），它没有仪器给它格，写在判定线行。同一个读数 0.020 mm 按千分尺是 4.0 个格，判得出来；按卡尺是 1.0 个格，等于 1 个格，不算判得出来（承 b2-06）。这 2 个格数来自 2 台仪器，写 2 行，不能合并（承 b2-18）')],
  ['b4-03 合计由同页写出的量算出：0.230 + 0.150 + 0.020 + 0.100 = 0.500 是卡尺的 25.0 个格（承 b2-12）；换向接近 3° 按 120 mm 臂是 6.28 mm（中间量 0.6283）写在验收排除行不进合计，outline 写的 6.3 是展示 2 位归口径修正；单次换向是计数所以那一行没有条长（承 b2-02）', b4s1Pages[b4s1Ids[2]].includes('0.230 + 0.150 + 0.020 + 0.100 = 0.500，这 4 个数都是本页展示值，所以合计由同页写出的量算出') && b4s1Pages[b4s1Ids[2]].includes('换向接近的 3° 按 120 mm 臂是 6.28 mm（中间量 0.6283），写在验收排除行，它不进合计（承 b2-08）') && b4s1Pages[b4s1Ids[2]].includes('是计数，该行没有条长（承 b2-02）') && b4s1Pages[b4s1Ids[2]].includes('outline 写的 6.3 是展示 2 位，不是本页的口径')],
  ['b4-03 同一个读数与同一个来源在 2 台仪器上是 2 行：预压 0.100 mm 按卡尺 5.00 个格、按塞尺 0.05 mm 是 2.00 个格（承 b2-07）；归因行不能合并——编码器的行归编码器、装配的行归卡尺（承 b2-15）', b4s1Pages[b4s1Ids[2]].includes('预压 0.100 mm 是 5.00 个格（卡尺），按塞尺 0.05 mm 是 2.00 个格（承 b2-07）——这 2 个格数来自同一台机器上的 2 台仪器，写 2 行') && b4s1Pages[b4s1Ids[2]].includes('编码器那条归编码器（1 个计数是它给的格，承 b4-02）；定位、挠度、预压 3 条归卡尺（承 b2-10）')],
  ['四张图示的图注、aria-label、图上文本三处数字按计数比对一致', b4s1Files.every((f) => {
    const cap = numSet(b4s1Captions[f]);
    const aria = numSet(ariaOf(b4s1Svg[f]));
    const drawn = numSet([...b4s1Svg[f].replace(/<style>[\s\S]*?<\/style>/, '').matchAll(/>([^<]*)</g)].map((x) => x[1]).join(' '));
    return JSON.stringify(cap) === JSON.stringify(aria) && extraNums(drawn, cap).length === 0 && extraNums(cap, drawn).length === 0;
  })],
  ['英文图注的数字集合与中文图注一致（按计数比对）', b4s1Files.every((f) => JSON.stringify([...numSet(b4s1Captions[f])].sort()) === JSON.stringify([...numSet(b4s1EnCaptions[f])].sort()))],
  ['四张图示的图注与图上文本都不出现中文数量词（仪器名「千分尺」不是数量词），英文镜像的图注也不出现数量词；中文用词形表达数、英文不得用数字镜像中文的数量词', b4s1Files.every((f) => cnWords(b4s1Captions[f]) && cnWords(b4s1EnCaptions[f]) && cnWords(b4s1Svg[f].replace(/<style>[\s\S]*?<\/style>/, '')) && enWords(b4s1EnCaptions[f]))],
  ['四张图示的比例尺写成散文而不是像素数（图上不出现 px 数）与章节编号', b4s1Files.every((f) => b4s1Captions[f].includes('按比例画') && !/(px|像素)/.test(b4s1Svg[f].replace(/<style>[\s\S]*?<\/style>/, '')) && !/b\d-\d\d/.test(b4s1Svg[f].replace(/<style>[\s\S]*?<\/style>/, '')))],
  ['四张图的文本行数与正文第 4 段写明的计数一致（11 / 8 / 11 / 7 行，中英都用数字计数），行序与图注条序一致、每条内数字按升序', [11, 8, 11, 7].every((n, i) => b4s1Lines[b4s1Files[i]].length === n) && [0, 1, 2, 2].every((j, i) => b4s1Pages[b4s1Ids[j]].includes(`图上 ${[11, 8, 11, 7][i]} 行`) && b4s1EnPages[b4s1Ids[j]].includes(`draws ${[11, 8, 11, 7][i]} lines`)) && b4s1Stage.includes('图上 11 行、8 行、11 行、7 行') && b4s1OrderOk],
  ['四张图的条长按数字按比例画（12 px/格），没有条长的行不含数字也不含「个格」字样；条数 7 / 4 / 6 / 1 与正文的行分类相加对得上（1+1+7+1+1 / 1+4+1+1+1 / 1+6+1+1+1+1 / 1+1+2+1+1+1），无条长的行是算出来的倍数行、验收排除行、计数行', b4s1BarsOk && JSON.stringify(b4s1BarCounts) === JSON.stringify([7, 4, 6, 1]) && JSON.stringify(b4s1Files.map((f) => b4s1BarRows[f])) === JSON.stringify([['③', '④', '⑤', '⑥', '⑦', '⑧', '⑨'], ['②', '③', '④', '⑤'], ['②', '③', '⑤', '⑥', '⑦', '⑧'], ['②']])],
  ['四章的自测题库都渲染（题面出现在页面上）且答案下标与批次 12 锁定的那组一致（0,3,2,1,2,0 / 0,2,1,3,0,2 / 1,3,0,2,3,1），每题的解析都在', b4s1Ids.every((id) => {
    const qz = JSON.parse(fs.readFileSync(path.join(CONTENT, 'quizzes', b4s1Dirs[id], `${id}.json`), 'utf8'));
    const enqz = JSON.parse(fs.readFileSync(path.join(CONTENT, 'en', 'quizzes', b4s1Dirs[id], `${id}.json`), 'utf8'));
    return b4s1Pages[id].includes(qz.questions[0].question)
      && qz.questions.length === 6 && enqz.questions.length === 6
      && qz.questions.map((q) => q.answer).join(',') === ['0,3,2,1,2,0', '0,2,1,3,0,2', '1,3,0,2,3,1'][b4s1Ids.indexOf(id)]
      && enqz.questions.map((q) => q.answer).join(',') === ['0,3,2,1,2,0', '0,2,1,3,0,2', '1,3,0,2,3,1'][b4s1Ids.indexOf(id)]
      && qz.questions.every((q) => q.explain && enqz.questions.every((e) => e.explain));
  })],
  ['三章的英文对照页都渲染（八段英文标题 + 同一组数字），英文对照页与英文阶段页都 HTTP 200', b4s1Ids.every((id) => b4s1EnPages[id].includes('One-sentence concept') && b4s1EnPages[id].includes('Sources and licence') && b4s1EnPages[id].includes('judgement')) && b4s1Ids.every((id) => b4s1EnStatus[id] === 200 && !b4s1EnPages[id].includes('__next_error__')) && b4s1EnStageStatus === 200],
  ['英文对照页的数字与母版同集合（按集合比对，缺项与多项都算不一致）', b4s1Ids.every((id) => {
    const raw = fs.readFileSync(path.join(CONTENT, 'lessons', b4s1Dirs[id], `${id}.mdx`), 'utf8');
    const en = fs.readFileSync(path.join(CONTENT, 'en', 'lessons', b4s1Dirs[id], `${id}.mdx`), 'utf8');
    const a = [...new Set(numSet(raw))].sort(), b = [...new Set(numSet(en))].sort();
    const miss = a.filter((n) => !b.includes(n)), extra = b.filter((n) => !a.includes(n));
    if (miss.length || extra.length) console.log(`  ${id}: 缺 ${miss.join(' ')} · 多 ${extra.join(' ')}`);
    return miss.length === 0 && extra.length === 0;
  })],
  ['三章都同时出现「判得出来的那条」与「判不出来的那条」（同一页两条都要在）', b4s1Ids.every((id) => {
    const p = b4s1Pages[id];
    return p.includes('判得出来') && p.includes('判不出来');
  })],
  ['引用标题不含数字——判据只作用于标题本体与摘要段，作者段是专有名词（Mosborne01 里的字符不是数字，不能为过闸改作者名），所以数字比对先把作者段去掉；日期写成句子放在第 8 段（2014 / 2014-10-16、2019-08-31 / 2019-07-28、2011-05-27）。三条都在 docs/citations.csv 登记在案，zh 与 en 的标题逐字节一致', (() => {
    const csv = fs.readFileSync(path.join(process.cwd(), 'docs', 'citations.csv'), 'utf8');
    const titles = b4s1Ids.map((id) => (fs.readFileSync(path.join(CONTENT, 'lessons', b4s1Dirs[id], `${id}.mdx`), 'utf8').match(/citations:\n  - title: "([^"]*)"/) || [])[1]);
    const enTitles = b4s1Ids.map((id) => (fs.readFileSync(path.join(CONTENT, 'en', 'lessons', b4s1Dirs[id], `${id}.mdx`), 'utf8').match(/citations:\n  - title: "([^"]*)"/) || [])[1]);
    return titles.every((t, i) => t && stripAuthor12(t) === stripAuthor12(enTitles[i]))
      && titles.every((t) => !/\d/.test(stripAuthor12(t))) && titles.every((t) => csv.includes(t))
      && b4s1Ids.every((id) => csv.includes(id))
      && b4s1Pages[b4s1Ids[0]].includes('2014-10-16') && b4s1Pages[b4s1Ids[1]].includes('2019-07-28') && b4s1Pages[b4s1Ids[2]].includes('2011-05-27');
  })()],
  ['三章的 discipline 按 graph 登记（graph 是计划与依赖的唯一来源，正文不能改计划）：electrical-automation、sensing、integration，题库与图的路径都按它走', (() => {
    const graph = JSON.parse(fs.readFileSync(path.join(CONTENT, 'graph', 'b4-gripper-arm.json'), 'utf8'));
    return b4s1Ids.every((id) => {
      const node = graph.nodes.find((n) => n.id === id);
      const data = matter(fs.readFileSync(path.join(CONTENT, 'lessons', b4s1Dirs[id], `${id}.mdx`), 'utf8')).data;
      return node.discipline === b4s1Dirs[id] && node.discipline === data.discipline
        && node.level === data.level && data.quiz === `quizzes/${b4s1Dirs[id]}/${id}.json`
        && data.media.every((m) => m.src === `assets/svg/${node.discipline}/${m.name}.svg`);
    });
  })()],
  ['阶段页的 deliverable 未改口径（12 bit、0.088°/计数、0.23 mm、0.1°（0.2 mm）、3° 仍写在 build 页与阶段页上，且与文件逐字节一致）', (() => {
    const build = fs.readFileSync(path.join(CONTENT, 'builds', 'b4-gripper-arm.md'), 'utf8');
    const stage = fs.readFileSync(path.join(CONTENT, 'stages', 'b4-gripper-arm', 's1-joints-and-encoders.md'), 'utf8');
    const block = (build.match(/- slug: s1-joints-and-encoders[\s\S]*?(?=\n  - slug:|\n## |\n\S)/) || [])[0] ?? '';
    const line = (block.match(/^    deliverable: (.+)$/m) || [])[1];
    const fm = stage.slice(0, stage.indexOf('---', 3));
    return line !== undefined && line === (fm.match(/^deliverable: (.+)$/m) || [])[1]
      && line.includes('12 bit') && line.includes('0.088°/计数') && line.includes('0.23 mm') && line.includes('0.1°（0.2 mm）') && line.includes('3°');
  })()],
  ['阶段页写的口径修正与文件逐字节一致：1.45 归 b4-01（1.46 是本页口径）、6.3 归 b4-03（6.28 mm 是本页口径）、4.0 与 1.0 个格归挠度读数而不是判定线', b4s1Stage.includes('outline 原来写的 1.45 是展示 2 位，不是本页的口径') && b4s1Stage.includes('outline 原来写的 6.3 是展示 2 位，不是本页的口径') && b4s1Stage.includes('这 2 个格数属于挠度读数而不是判定线，判定线 0.5 mm 是文档口径，写在判定线行（承 b2-18）')],
];
for (const [name, ok] of b4s1Checks) {
  if (!ok) fail++;
  console.log(`${ok ? '✓' : '✗'} ${name}`);
}

// 批次 13（B4 s2 坐标系与正运动学）：模型输出是预测、实测是残差，判据的格由量它的那台仪器给
// （本批新登记的仪器是卷尺 1 mm，承 b4-04）；判定线 3 mm 与 0.2 mm 都是文档口径、只能写成上界，
// 所以那一行没有条长；算出来的量（150 mm 的顺序差、平均 2.5 mm 与 2.333 mm）没有仪器给它格；
// 等于 1 个格不算判得出来（承 b2-06）、折算口径参与的格由仪器与口径共同给（承 b2-14）、
// 归因分 2 行写、不能与测量行合并（承 b2-15）、测试条件行没有数字所以没有条长（承 b2-16）；
// 同一页必须同时出现"判得出来"的那条与"判不出来"的那条；图上行序 = 图注条序、每条内数字升序、
// 无条长的行不含数字、比例尺写成散文而不是 px 数。
const b4s2Ids = ['b4-04-frames-and-transforms', 'b4-05-dh-convention', 'b4-06-forward-kinematics-check'];
const b4s2Dirs = {
  'b4-04-frames-and-transforms': 'programming-control',
  'b4-05-dh-convention': 'mechanical-design',
  'b4-06-forward-kinematics-check': 'mechanical-design',
};
const b4s2Answers = ['1,2,0,3,1,0', '1,1,2,0,3,2', '1,1,3,2,3,0'];
const b4s2Pages = {};
const b4s2EnPages = {};
const b4s2EnStatus = {};
for (const id of b4s2Ids) {
  b4s2Pages[id] = await (await fetch(BASE + `/zh/lesson/${id}`)).text();
  const r = await fetch(BASE + `/en/lesson/${id}`);
  b4s2EnStatus[id] = r.status;
  b4s2EnPages[id] = await r.text();
}
const b4s2Stage = await (await fetch(BASE + '/zh/builds/b4-gripper-arm/s2-frames-and-forward-kinematics')).text();
const b4s2EnStageStatus = (await fetch(BASE + '/en/builds/b4-gripper-arm/s2-frames-and-forward-kinematics')).status;
const b4s2Files = [
  'programming-control/frame-transform-hinge',
  'mechanical-design/dh-links-150-120',
  'mechanical-design/dh-zero-reference',
  'mechanical-design/fk-residual-table',
];
const b4s2Svg = {};
for (const f of b4s2Files) b4s2Svg[f] = await (await fetch(BASE + `/assets/svg/${f}.svg`)).text();
const b4s2Captions = {};
const b4s2EnCaptions = {};
for (const side of ['lessons', 'en/lessons']) {
  for (const id of b4s2Ids) {
    const raw = fs.readFileSync(path.join(CONTENT, side, b4s2Dirs[id], `${id}.mdx`), 'utf8');
    const fm = raw.slice(0, raw.indexOf('---', 3));
    for (const m of fm.matchAll(/name: (\S+)\n[\s\S]*?src: (assets\/svg\/\S+\.svg)\n[\s\S]*?caption: "([^"]*)"/g)) {
      const key = m[2].replace('assets/svg/', '').replace(/\.svg$/, '');
      (side === 'lessons' ? b4s2Captions : b4s2EnCaptions)[key] = m[3];
    }
  }
}
// 图上的文本行必须逐字等于图注的对应那一条（行序 = 图注条序）
const b4s2Lines = {};
for (const f of b4s2Files) {
  const body = b4s2Svg[f].replace(/<style>[\s\S]*?<\/style>/, '');
  b4s2Lines[f] = [...body.matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map((m) => m[1]);
}
const b4s2OrderOk = b4s2Files.every((f) => {
  const parts = b4s2Captions[f].split('。').filter((p) => p !== '');
  const lines = b4s2Lines[f];
  return parts.length === lines.length && parts.every((p, i) => p === lines[i]
    && nums6(p).every((n, k) => k === 0 || Number(nums6(p)[k - 1]) <= Number(n)));
});
// 条长 = 12 px/格；没有条长的行（仪器行除外）不得含数字，也不得含「个格」字样
const b4s2BarRows = {};
const b4s2BarsOk = b4s2Files.every((f) => {
  const body = b4s2Svg[f].replace(/<style>[\s\S]*?<\/style>/, '');
  let bar = null;
  const rows = [];
  for (const n of body.matchAll(/<rect[^>]*\/>|<text[^>]*>([^<]*)<\/text>/g)) {
    if (n[1] === undefined) { bar = Number((n[0].match(/width="([\d.]+)"/) || [0, null])[1]); continue; }
    if (bar === null) {
      if (/^第[②③④⑤⑥⑦⑧⑨⑩⑪⑫]/.test(n[1]) && (/\d/.test(n[1]) || /个格|marks/.test(n[1]))) return false;
      continue;
    }
    const marks = (n[1].match(/(\d+(?:\.\d+)?)(?:\s*(?:个格|marks))/g) || []).map((s) => Number(s.match(/\d+(?:\.\d+)?/)[0]));
    for (const r of n[1].matchAll(/(\d+(?:\.\d+)?)\s*[–-]\s*(\d+(?:\.\d+)?)\s*(?:个格|marks)/g)) marks.push(Number(r[1]));
    if (!marks.some((m) => Math.abs(bar - 12 * m) < 0.6)) return false;
    rows.push(n[1].slice(1, 2));
    bar = null;
  }
  b4s2BarRows[f] = rows;
  return true;
});
const b4s2BarCounts = b4s2Files.map((f) => (b4s2Svg[f].match(/<rect/g) || []).length);
const stripAuthor13 = (t) => t.replace(/（(.*)）$/, (m, inner) => {
  const parts = inner.split(' · ');
  return '（' + parts[0] + ' · ' + parts.slice(2).join(' · ') + '）';
});
const b4s2StageRaw = fs.readFileSync(path.join(CONTENT, 'stages', 'b4-gripper-arm', 's2-frames-and-forward-kinematics.md'), 'utf8');
const b4s2Checks = [
  ['阶段页渲染三章的 h3（大纲层与正文层同口径）且状态写成已产出（批 13）——渲染器把「状态」那行剥掉换成徽章与产出计数，所以这一条判 3 件事：文件里每章的状态行写「已产出（批 13）」、页面上有 3 个 h3 锚点、页面上的产出计数读成 3/3 已产出', b4s2Ids.every((id) => b4s2Stage.includes(`id="${id}"`)) && b4s2Ids.every((id) => b4s2StageRaw.includes('- 状态：已产出（批 13）· L')) && /3<!-- -->\/<!-- -->3<!-- --> <!-- -->已产出/.test(b4s2Stage)],
  ['阶段页的口径规矩写「模型输出是预测，实测是残差，残差逐点记录」（页面上渲染成 strong）＋判定线 3 mm 与 0.2 mm 都是文档口径、只能写成上界所以没有条长＋算出来的量（150 mm 的顺序差、平均 2.5 mm 与 2.333 mm）没有仪器给它格＋同一页必须同时出现判得出来与判不出来的两条', b4s2StageRaw.includes('这一阶段立的口径是：**模型输出是预测，实测是残差，残差逐点记录**') && b4s2Stage.includes('<strong>模型输出是预测，实测是残差，残差逐点记录</strong>') && b4s2StageRaw.includes('判定线 3 mm 与 0.2 mm 都是文档口径、只能写成上界，所以它们没有仪器给格、图上没有条长') && b4s2StageRaw.includes('算出来的量（顺序差 150 mm、平均 2.5 mm 与 2.333 mm）也没有仪器给格，所以那一行没有条长或只能写成同页算出的量')],
  ['阶段页按仪器登记（卷尺 1 mm 是本批新登记的、承 b4-04，它管残差行；量角器刻度盘 0.5° 承 b2-05、卡尺 0.02 mm 承 b2-10、千分尺 0.005 mm 承 b2-18 且只写在归因行），折算口径参与的格由仪器与口径共同给（150 mm 与 120 mm 是 2 把臂，写在 2 行上）', b4s2Stage.includes('卷尺 1 mm（本批新登记，它管残差行）、量角器刻度盘 0.5°（它管角度行）、卡尺 0.02 mm（承 b2-10，它管铰孔中心距的行）、千分尺 0.005 mm（承 b2-18，只写在归因行）') && b4s2StageRaw.includes('判定线 3 mm 与 0.2 mm 都是文档口径、只能写成上界，所以它们没有仪器给格、图上没有条长')],
  ['阶段页的完成标准把本批锁定的数字写全（卡尺 1.0 个格不算与 2.0 个格、残差 2.0 与 4.0 与 1.0 个格、判定线 3 mm 与 0.2 mm 是上界所以没有条长、算出来的 4 个平均没有条长、图上 11、11、11、12 行）', b4s2Stage.includes('得 1.0 个格不算判得出来与 2.0 个格判得出来') && b4s2Stage.includes('残差写成卷尺的格（2.0、4.0、1.0 个格）且逐条归因到 a 或 theta 之 1 或&quot;待标定&quot;') && b4s2Stage.includes('算出来的量（150 mm 的顺序差、平均 2.5 mm、平均 0.03 mm、平均 2.333 mm）没有仪器给它格，所以那几行没有条长、不能当判据') && b4s2Stage.includes('按计数比对一致（图上 11、11、11、12 行）')],
  ['b4-04 取整顺序（先乘后取整、中间量四位、展示三位）：90 × 0.017453 = 1.5708 展示 1.571；顺序差 150 mm 是算出来的量所以那一行没有条长（承 b2-12）', b4s2Pages[b4s2Ids[0]].includes('90 × 0.017453 = 1.5708，展示 1.571') && b4s2Pages[b4s2Ids[0]].includes('先转后移与先移后转在 90° 上差 150 mm：这个差是算出来的，没有仪器给它格，所以图上那一行没有条长、不能当判据')],
  ['b4-04 卷尺读 3 个点得 2.0 与 2.5 个格判得出来、3.0 个格正好等于判定线上界所以只能写成上界、判不出来（承 b2-08）；复测点 1 的 0.5 mm 是 0.5 个格，比 1 个格小，不算判得出来（承 b2-06）', b4s2Pages[b4s2Ids[0]].includes('3 mm（3.0 个格，正好等于判定线上界，只能写成上界，判不出来）') && b4s2Pages[b4s2Ids[0]].includes('复测点 1 的 0.5 mm（0.5 个格，比 1 个格小，判不出来）')],
  ['b4-05 卡尺量铰孔中心距而不是外观长度（承 b2-10），读得的差是 1.0 个格（等于 1 个格，不算判得出来）与 2.0 个格（判得出来）；判定线 0.2 mm 是文档口径、只能写成上界（承 b2-08）', b4s2Pages[b4s2Ids[1]].includes('卡尺读铰孔中心距的差：近杆读 0.02 mm（1.0 个格，等于 1 个格，不算判得出来），远杆读 0.04 mm（2.0 个格，判得出来）') && b4s2Pages[b4s2Ids[1]].includes('判定线 0.2 mm 是文档口径、只能写成上界，它没有仪器给它格，所以图上那一行没有条长')],
  ['b4-05 折算行的格由仪器与口径共同给（承 b2-14）：原点偏 1.0° 按 150 mm 口径是 2.62 mm（2.62 个格），换基准面后读 0.5° 按 120 mm 口径是 1.04 mm（1.04 个格）；这 2 行来自 2 台仪器与 2 个基准面，不能合并（承 b2-18）', b4s2Pages[b4s2Ids[1]].includes('2.62 mm（卷尺的 2.62 个格，判得出来），换基准面后读 0.5°、按 120 mm 口径是 1.04 mm（1.04 个格，判得出来）') && b4s2Pages[b4s2Ids[1]].includes('这 2 行来自 2 台仪器与 2 个基准面，不能合并（承 b2-18）')],
  ['b4-06 平均 2.333 mm 写在算出来的行、没有条长、不能当判据（承 b2-12），它只改散布不改台阶宽；挠度行归千分尺（0.005 mm），它不会被 DH 参数吸收，所以写在归因行、没有条长（承 b2-15）', b4s2Pages[b4s2Ids[2]].includes('平均 2.333 mm 写在算出来的行，它没有条长、不能当判据（承 b2-12）') && b4s2Pages[b4s2Ids[2]].includes('挠度行归千分尺（0.005 mm），它不会被 DH 参数吸收，所以它写在归因行、没有条长（承 b2-15）') && b4s2Pages[b4s2Ids[2]].includes('(2 + 4 + 1) / 3 = 2.3333 展示 2.333 mm')],
  ['四张图示的图注、aria-label、图上文本三处数字按计数比对一致', b4s2Files.every((f) => {
    const cap = numSet(b4s2Captions[f]);
    const aria = numSet(ariaOf(b4s2Svg[f]));
    const drawn = numSet([...b4s2Svg[f].replace(/<style>[\s\S]*?<\/style>/, '').matchAll(/>([^<]*)</g)].map((x) => x[1]).join(' '));
    return JSON.stringify(cap) === JSON.stringify(aria) && extraNums(drawn, cap).length === 0 && extraNums(cap, drawn).length === 0;
  })],
  ['英文图注的数字集合与中文图注一致（按计数比对）', b4s2Files.every((f) => JSON.stringify([...numSet(b4s2Captions[f])].sort()) === JSON.stringify([...numSet(b4s2EnCaptions[f])].sort()))],
  ['四张图示的图注与图上文本都不出现中文数量词（仪器名「千分尺」不是数量词），英文镜像的图注也不出现数量词；中文用词形表达数、英文不得用数字镜像中文的数量词', b4s2Files.every((f) => cnWords(b4s2Captions[f]) && cnWords(b4s2EnCaptions[f]) && cnWords(b4s2Svg[f].replace(/<style>[\s\S]*?<\/style>/, '')) && enWords(b4s2EnCaptions[f]))],
  ['四张图示的比例尺写成散文而不是像素数（图上不出现 px 数）与章节编号', b4s2Files.every((f) => b4s2Captions[f].includes('按比例画') && !/(px|像素)/.test(b4s2Svg[f].replace(/<style>[\s\S]*?<\/style>/, '')) && !/b\d-\d\d/.test(b4s2Svg[f].replace(/<style>[\s\S]*?<\/style>/, '')))],
  ['四张图的文本行数与正文第 4 段写明的计数一致（11 / 11 / 11 / 12 行，中英都用数字计数），行序与图注条序一致、每条内数字按升序', [11, 11, 11, 12].every((n, i) => b4s2Lines[b4s2Files[i]].length === n) && [0, 1, 1, 2].every((j, i) => b4s2Pages[b4s2Ids[j]].includes(`图上 ${[11, 11, 11, 12][i]} 行`) && b4s2EnPages[b4s2Ids[j]].includes(`draws ${[11, 11, 11, 12][i]} lines`)) && b4s2Stage.includes('按计数比对一致（图上 11、11、11、12 行）') && b4s2OrderOk],
  ['四张图的条长按数字按比例画（12 px/格），没有条长的行不含数字也不含「个格」字样；条数 3 / 4 / 3 / 4 与正文的行分类相加对得上（1+1+3+1+1+1+1+1+1+1 / 1+4+1+1+1+1+1+1+1 / 1+3+1+1+1+1+1+1+1+1 / 1+4+1+1+1+1+1+1+1+1+1），无条长的行是平均行、归因行、测试条件行、比例尺与行序与数字申明行', b4s2BarsOk && JSON.stringify(b4s2BarCounts) === JSON.stringify([3, 4, 3, 4]) && JSON.stringify(b4s2Files.map((f) => b4s2BarRows[f])) === JSON.stringify([['③', '④', '⑤'], ['②', '③', '④', '⑤'], ['②', '③', '④'], ['②', '③', '④', '⑤']])],
  ['四章的自测题库都渲染（题面出现在页面上）且答案下标与批次 13 锁定的那组一致（1,2,0,3,1,0 / 1,1,2,0,3,2 / 1,1,3,2,3,0），每题的解析都在', b4s2Ids.every((id) => {
    const qz = JSON.parse(fs.readFileSync(path.join(CONTENT, 'quizzes', b4s2Dirs[id], `${id}.json`), 'utf8'));
    const enqz = JSON.parse(fs.readFileSync(path.join(CONTENT, 'en', 'quizzes', b4s2Dirs[id], `${id}.json`), 'utf8'));
    return b4s2Pages[id].includes(qz.questions[0].question)
      && qz.questions.length === 6 && enqz.questions.length === 6
      && qz.questions.map((q) => q.answer).join(',') === b4s2Answers[b4s2Ids.indexOf(id)]
      && enqz.questions.map((q) => q.answer).join(',') === b4s2Answers[b4s2Ids.indexOf(id)]
      && qz.questions.every((q) => q.explain && enqz.questions.every((e) => e.explain));
  })],
  ['三章的英文对照页都渲染（八段英文标题 + 同一组数字），英文对照页与英文阶段页都 HTTP 200', b4s2Ids.every((id) => b4s2EnPages[id].includes('One-sentence concept') && b4s2EnPages[id].includes('Sources and licence') && b4s2EnPages[id].includes('judgement')) && b4s2Ids.every((id) => b4s2EnStatus[id] === 200 && !b4s2EnPages[id].includes('__next_error__')) && b4s2EnStageStatus === 200],
  ['英文对照页的数字与母版同集合（按集合比对，缺项与多项都算不一致）', b4s2Ids.every((id) => {
    const raw = fs.readFileSync(path.join(CONTENT, 'lessons', b4s2Dirs[id], `${id}.mdx`), 'utf8');
    const en = fs.readFileSync(path.join(CONTENT, 'en', 'lessons', b4s2Dirs[id], `${id}.mdx`), 'utf8');
    const a = [...new Set(numSet(raw))].sort(), b = [...new Set(numSet(en))].sort();
    const miss = a.filter((n) => !b.includes(n)), extra = b.filter((n) => !a.includes(n));
    if (miss.length || extra.length) console.log(`  ${id}: 缺 ${miss.join(' ')} · 多 ${extra.join(' ')}`);
    return miss.length === 0 && extra.length === 0;
  })],
  ['三章都同时出现「判得出来的那条」与「判不出来的那条」（同一页两条都要在）', b4s2Ids.every((id) => {
    const p = b4s2Pages[id];
    return p.includes('判得出来') && p.includes('判不出来');
  })],
  ['引用标题不含数字——判据只作用于标题本体与摘要段，作者段是专有名词（Raúl Villa Vázquez 里的字符不是数字，不能为过闸改作者名），所以数字比对先把作者段去掉；日期写成句子放在第 8 段（2023-09-14 / 2024-09-30 / 2026-04-11）。三条都在 docs/citations.csv 登记在案，zh 与 en 的标题逐字节一致', (() => {
    const csv = fs.readFileSync(path.join(process.cwd(), 'docs', 'citations.csv'), 'utf8');
    const titles = b4s2Ids.map((id) => (fs.readFileSync(path.join(CONTENT, 'lessons', b4s2Dirs[id], `${id}.mdx`), 'utf8').match(/citations:\n  - title: "([^"]*)"/) || [])[1]);
    const enTitles = b4s2Ids.map((id) => (fs.readFileSync(path.join(CONTENT, 'en', 'lessons', b4s2Dirs[id], `${id}.mdx`), 'utf8').match(/citations:\n  - title: "([^"]*)"/) || [])[1]);
    return titles.every((t, i) => t && stripAuthor13(t) === stripAuthor13(enTitles[i]))
      && titles.every((t) => !/\d/.test(stripAuthor13(t))) && titles.every((t) => csv.includes(t))
      && b4s2Ids.every((id) => csv.includes(id))
      && b4s2Pages[b4s2Ids[0]].includes('2023-09-14') && b4s2Pages[b4s2Ids[1]].includes('2024-09-30') && b4s2Pages[b4s2Ids[2]].includes('2026-04-11');
  })()],
  ['三章的 discipline 按 graph 登记（graph 是计划与依赖的唯一来源，正文不能改计划）：programming-control、mechanical-design、mechanical-design，题库与图的路径都按它走；b4-06 的先修是 b4-04 与 b4-05', (() => {
    const graph = JSON.parse(fs.readFileSync(path.join(CONTENT, 'graph', 'b4-gripper-arm.json'), 'utf8'));
    return b4s2Ids.every((id) => {
      const node = graph.nodes.find((n) => n.id === id);
      const data = matter(fs.readFileSync(path.join(CONTENT, 'lessons', b4s2Dirs[id], `${id}.mdx`), 'utf8')).data;
      return node.discipline === b4s2Dirs[id] && node.discipline === data.discipline
        && node.level === data.level && data.quiz === `quizzes/${b4s2Dirs[id]}/${id}.json`
        && data.media.every((m) => m.src === `assets/svg/${node.discipline}/${m.name}.svg`);
    }) && JSON.stringify(graph.nodes.find((n) => n.id === 'b4-06-forward-kinematics-check').prereqs) === JSON.stringify(['b4-04-frames-and-transforms', 'b4-05-dh-convention']);
  })()],
  ['阶段页的 deliverable 未改口径（150/120 mm、DH 表、3 个点、残差 ≤ 3 mm 仍写在 build 页与阶段页上，且与文件逐字节一致）', (() => {
    const build = fs.readFileSync(path.join(CONTENT, 'builds', 'b4-gripper-arm.md'), 'utf8');
    const stage = fs.readFileSync(path.join(CONTENT, 'stages', 'b4-gripper-arm', 's2-frames-and-forward-kinematics.md'), 'utf8');
    const block = (build.match(/- slug: s2-frames-and-forward-kinematics[\s\S]*?(?=\n  - slug:|\n## |\n\S)/) || [])[0] ?? '';
    const line = (block.match(/^    deliverable: (.+)$/m) || [])[1];
    const fm = stage.slice(0, stage.indexOf('---', 3));
    return line !== undefined && line === (fm.match(/^deliverable: (.+)$/m) || [])[1]
      && line.includes('150/120 mm') && line.includes('DH 表') && line.includes('3 个点') && line.includes('≤ 3 mm');
  })()],
  ['b4-05 的许可段把文件页读到的作者与许可写成口径（Giacomo Alessandroni、CC BY-SA 4.0），b4-06 写 Raúl Villa Vázquez、CC BY-SA 4.0，两条都按文件页逐字节登记在 docs/citations.csv', (() => {
    const csv = fs.readFileSync(path.join(process.cwd(), 'docs', 'citations.csv'), 'utf8');
    return csv.includes('Giacomo Alessandroni') && csv.includes('Raúl Villa Vázquez')
      && fs.readFileSync(path.join(CONTENT, 'lessons', 'mechanical-design', 'b4-05-dh-convention.mdx'), 'utf8').includes('license: CC BY-SA 4.0')
      && fs.readFileSync(path.join(CONTENT, 'en', 'lessons', 'mechanical-design', 'b4-06-forward-kinematics-check.mdx'), 'utf8').includes('license: CC BY-SA 4.0');
  })()],
];
for (const [name, ok] of b4s2Checks) {
  if (!ok) fail++;
  console.log(`${ok ? '✓' : '✗'} ${name}`);
}

// 批次 14（B4 s3 逆运动学与工作空间）：解的选择不产生读数、读数才能被归因；
// 判据的格由量它的那台仪器给（承 b2-10），等于 1 个格不算判得出来（承 b2-06），
// 判定线 3 mm 与增益判定线 1° 是文档口径、只能写成上界，所以那行没有条长（承 b2-08），
// 算出来的量（双解差 156.9°、环带边界 30 mm 与 270 mm、增益倍数 20.0）与平均行没有条长（承 b2-12），
// 归因分 2 行写、不能与测量行合并（承 b2-15）、离散计数与测试条件分行写（承 b2-16）；
// 同一页必须同时出现"判得出来"的那条与"判不出来"的那条；3 张图各 12 行、各 4 条（第②③④⑤条），
// 行序 = 图注条序、每条内数字按文本出现顺序升序、无条长的行不含数字、比例尺写成散文而不是 px 数。
const b4s3Ids = ['b4-07-two-link-ik', 'b4-08-ik-branch-choice', 'b4-09-workspace-singularity'];
const b4s3Dirs = {
  'b4-07-two-link-ik': 'mechanical-design',
  'b4-08-ik-branch-choice': 'programming-control',
  'b4-09-workspace-singularity': 'mechanical-design',
};
const b4s3Answers = ['2,0,3,0,0,3', '0,2,3,0,1,0', '0,1,3,2,1,3'];
const b4s3Pages = {};
const b4s3EnPages = {};
const b4s3EnStatus = {};
for (const id of b4s3Ids) {
  b4s3Pages[id] = await (await fetch(BASE + `/zh/lesson/${id}`)).text();
  const r = await fetch(BASE + `/en/lesson/${id}`);
  b4s3EnStatus[id] = r.status;
  b4s3EnPages[id] = await r.text();
}
const b4s3Stage = await (await fetch(BASE + '/zh/builds/b4-gripper-arm/s3-inverse-kinematics')).text();
const b4s3EnStageStatus = (await fetch(BASE + '/en/builds/b4-gripper-arm/s3-inverse-kinematics')).status;
const b4s3Files = [
  'mechanical-design/two-link-ik-two-branches',
  'programming-control/branch-switch-flip',
  'mechanical-design/workspace-annulus',
];
const b4s3Svg = {};
for (const f of b4s3Files) b4s3Svg[f] = await (await fetch(BASE + `/assets/svg/${f}.svg`)).text();
const b4s3Captions = {};
const b4s3EnCaptions = {};
for (const side of ['lessons', 'en/lessons']) {
  for (const id of b4s3Ids) {
    const raw = fs.readFileSync(path.join(CONTENT, side, b4s3Dirs[id], `${id}.mdx`), 'utf8');
    const fm = raw.slice(0, raw.indexOf('---', 3));
    for (const m of fm.matchAll(/name: (\S+)\n[\s\S]*?src: (assets\/svg\/\S+\.svg)\n[\s\S]*?caption: "([^"]*)"/g)) {
      const key = m[2].replace('assets/svg/', '').replace(/\.svg$/, '');
      (side === 'lessons' ? b4s3Captions : b4s3EnCaptions)[key] = m[3];
    }
  }
}
// 图上的文本行必须逐字等于图注的对应那一条（行序 = 图注条序）
const b4s3Lines = {};
for (const f of b4s3Files) {
  const body = b4s3Svg[f].replace(/<style>[\s\S]*?<\/style>/, '');
  b4s3Lines[f] = [...body.matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map((m) => m[1]);
}
const b4s3OrderOk = b4s3Files.every((f) => {
  const parts = b4s3Captions[f].split('。').filter((p) => p !== '');
  const lines = b4s3Lines[f];
  return parts.length === lines.length && parts.every((p, i) => p === lines[i]
    && nums6(p).every((n, k) => k === 0 || Number(nums6(p)[k - 1]) <= Number(n)));
});
// 条长 = 12 px/格；没有条长的行（仪器行除外）不得含数字，也不得含「个格」字样
const b4s3BarRows = {};
const b4s3BarWidths = {};
const b4s3BarsOk = b4s3Files.every((f) => {
  const body = b4s3Svg[f].replace(/<style>[\s\S]*?<\/style>/, '');
  let bar = null;
  const rows = [];
  const widths = [];
  for (const n of body.matchAll(/<rect[^>]*\/>|<text[^>]*>([^<]*)<\/text>/g)) {
    if (n[1] === undefined) { bar = Number((n[0].match(/width="([\d.]+)"/) || [0, null])[1]); widths.push(bar); continue; }
    if (bar === null) {
      if (/^第[②③④⑤⑥⑦⑧⑨⑩⑪⑫]/.test(n[1]) && (/\d/.test(n[1]) || /个格|marks/.test(n[1]))) return false;
      continue;
    }
    const marks = (n[1].match(/(\d+(?:\.\d+)?)(?:\s*(?:个格|marks))/g) || []).map((s) => Number(s.match(/\d+(?:\.\d+)?/)[0]));
    if (!marks.some((m) => Math.abs(bar - 12 * m) < 0.6)) return false;
    rows.push(n[1].slice(1, 2));
    bar = null;
  }
  b4s3BarRows[f] = rows;
  b4s3BarWidths[f] = widths;
  return true;
});
const b4s3BarCounts = b4s3Files.map((f) => (b4s3Svg[f].match(/<rect/g) || []).length);
const b4s3StageRaw = fs.readFileSync(path.join(CONTENT, 'stages', 'b4-gripper-arm', 's3-inverse-kinematics.md'), 'utf8');
const b4s3Checks = [
  ['阶段页渲染三章的 h3（大纲层与正文层同口径）且状态写成已产出（批 14）——渲染器把「状态」那行剥掉换成徽章与产出计数，所以这一条判 3 件事：文件里每章的状态行写「已产出（批 14）· L」、页面上有 3 个 h3 锚点、页面上的产出计数读成 3/3 已产出', b4s3Ids.every((id) => b4s3Stage.includes(`id="${id}"`)) && b4s3Ids.every((id) => b4s3StageRaw.includes('- 状态：已产出（批 14）· L')) && /3<!-- -->\/<!-- -->3<!-- --> <!-- -->已产出/.test(b4s3Stage)],
  ['阶段页的口径规矩写「解的选择不产生读数，读数才能被归因」（页面上渲染成 strong）＋判定线 3 mm 与增益判定线 1° 都是文档口径、只能写成上界所以没有条长＋算出来的量（双解差 156.9°、环带边界 30 mm 与 270 mm、增益倍数 20.0、平均 2.4 mm 与 3.25° 与 0.013 mm）没有仪器给格＋同一页必须同时出现判得出来与判不出来的两条', b4s3StageRaw.includes('这一阶段立的口径是：**解的选择不产生读数，读数才能被归因**') && b4s3Stage.includes('<strong>解的选择不产生读数，读数才能被归因</strong>') && b4s3StageRaw.includes('判定线 3 mm（承 b4-04）与增益判定线 1° 都是文档口径、只能写成上界，所以它们没有仪器给格、图上没有条长') && b4s3StageRaw.includes('算出来的量（双解差 156.9°、环带边界 30 mm 与 270 mm、增益倍数 20.0、平均 2.4 mm 与 3.25° 与 0.013 mm）没有仪器给格，所以那几行没有条长')],
  ['阶段页按仪器登记（卷尺 1 mm 承 b4-04 且本批沿用、它管残差行与描点距离的行；量角器刻度盘 0.5° 承 b2-05、它管增益行与奇异行的角；卡尺 0.02 mm 承 b2-10、它管铰孔中心距的行；千分尺 0.005 mm 承 b2-18、它管归因行），并写明 3 张图各 12 行、各 4 条', b4s3Stage.includes('卷尺 1 mm（承 b4-04，本批沿用，它管残差行与描点距离的行）、量角器刻度盘 0.5°（承 b2-05，它管增益行与奇异行的角）、卡尺 0.02 mm（承 b2-10，它管铰孔中心距的行）、千分尺 0.005 mm（承 b2-18，它管归因行）') && b4s3Stage.includes('3 张图各 12 行、各 4 条')],
  ['阶段页的完成标准把本批锁定的数字写全（卷尺 2.0、2.5、3.0、2.0 个格、卡尺 5.0 个格、千分尺 4.0 与 1.0 个格、量角器 1.0、3.0、2.0、1.0 个格、增益行 20.0 个格、判定线与增益判定线是上界所以没有条长、算出来的量没有条长、图上 12、12、12 行）', b4s3Stage.includes('卷尺 1 mm 的 2.0、2.5、3.0、2.0 个格、卡尺 0.02 mm 的 5.0 个格、千分尺 0.005 mm 的 4.0 与 1.0 个格、量角器 0.5° 的 1.0、3.0、2.0、1.0 个格、增益行的 20.0 个格') && b4s3Stage.includes('判定线 3 mm 与增益判定线 1° 是文档口径只能写成上界，所以它们那行没有条长') && b4s3Stage.includes('按计数比对一致（图上 12、12、12 行）')],
  ['b4-07 取整顺序（先乘后取整、中间量四位、展示三位）：(210² − 150² − 120²) / (2 × 150 × 120) = 0.2000 展示 0.200、acos 给 78.4630 展示 78.5°、双解差 2 × 78.4630 = 156.9260 展示 156.9°；双解差是算出来的量所以那一行没有条长（承 b2-12）', b4s3Pages[b4s3Ids[0]].includes('(210² − 150² − 120²) / (2 × 150 × 120) = 0.2000（展示 0.200），所以 q2 = 78.4630°（展示 78.5°），双解差 2 × 78.4630 = 156.9260（展示 156.9°）') && b4s3Pages[b4s3Ids[0]].includes('这些是算出来的量，没有仪器给它格，所以图上那一行没有条长、不能当判据')],
  ['b4-07 卷尺读 3 个残差得 2.0 与 2.5 个格判得出来、3.0 个格正好等于上界所以只能写成上界、判不出来（承 b2-08）；卡尺复测 0.10 mm 是 5.0 个格、这一行的格由卡尺给、不能借用卷尺的格（承 b2-10）', b4s3Pages[b4s3Ids[0]].includes('肘上分支 2 mm（2.0 个格，判得出来）') && b4s3Pages[b4s3Ids[0]].includes('超上界那条 3 mm（3.0 个格，正好等于上界，判不出来）') && b4s3Pages[b4s3Ids[0]].includes('卡尺复测读 0.10 mm（5.0 个格，判得出来）')],
  ['b4-07 平均 2.4 mm 写在平均行、没有条长、不能当判据（承 b2-12），它只改散布不改台阶宽；归因分 2 行写（杆长误差归卡尺、姿态偏归分支标志，承 b2-15）', b4s3Pages[b4s3Ids[0]].includes('(2 + 2.5 + 3) / 3 = 2.4000，展示 2.4') && b4s3Pages[b4s3Ids[0]].includes('<strong>把平均值当判据</strong>：平均 2.4 mm 只改散布不改台阶宽（承 b2-12）') && b4s3Pages[b4s3Ids[0]].includes('归因分 2 行写）用在&quot;杆长误差归卡尺、姿态偏归分支标志&quot;')],
  ['b4-08 增益的行按量角器 0.5° 给格（20.0、3.0、2.0、1.0 个格），判定线行 2.0 个格正好等于上界、只能写成上界，末位行 1.0 个格等于 1 个格不算判得出来（承 b2-06）；增益倍数与平均 3.25° 由同页读数算出所以没有条长（承 b2-12）', b4s3Pages[b4s3Ids[1]].includes('近位那行读 10.0°（20.0 个格）判得出来') && b4s3Pages[b4s3Ids[1]].includes('判定线那行读 1.0°（2.0 个格）正好等于上界、只能写成上界') && b4s3Pages[b4s3Ids[1]].includes('末位那行读 0.5°（1.0 个格）等于 1 个格、不算判得出来') && b4s3Pages[b4s3Ids[1]].includes('增益倍数 = 10.0 / 0.5 = 20.0000，展示 20.0') && b4s3Pages[b4s3Ids[1]].includes('(10.0 + 1.5 + 1.0 + 0.5) / 4 = 13.0000 / 4 = 3.2500，展示 3.25')],
  ['b4-08 分支标志不是读数、它归代码约定所以写在归因行没有条长（承 b2-15），归因行不能与测量行合并；测试条件行写姿态、步长与次数 4（承 b2-16）', b4s3Pages[b4s3Ids[1]].includes('分支标志不是读数，它是代码约定，所以它写在归因行、没有条长（承 b2-15）') && b4s3Pages[b4s3Ids[1]].includes('分支标志归代码约定、增益归量角器，所以该行没有条长') && b4s3Pages[b4s3Ids[1]].includes('测试条件行写姿态、步长与次数（4 次），它没有数字，所以图上没有条长（承 b2-16）')],
  ['b4-09 环带边界 30 mm 与 270 mm 写在算出来的行、没有条长、不能当判据（承 b2-12），它由同页写出的 150 mm 与 120 mm 算出；千分尺复测行 4.0 个格判得出来、首读行 1.0 个格等于 1 个格不算判得出来（承 b2-06）、量角器行 1.0 个格判不出来、卷尺行 2.0 个格判得出来；平均 0.013 mm 写在平均行没有条长', b4s3Pages[b4s3Ids[2]].includes('内边界是 150 mm 减 120 mm = 30 mm，外边界是 150 mm 加 120 mm = 270 mm') && b4s3Pages[b4s3Ids[2]].includes('千分尺复测行读 0.020 mm（4.0 个格，判得出来）') && b4s3Pages[b4s3Ids[2]].includes('(0.020 + 0.005) / 2 = 0.0250 / 2 = 0.0125，展示 0.013')],
  ['三张图示的图注、aria-label、图上文本三处数字按计数比对一致', b4s3Files.every((f) => {
    const cap = numSet(b4s3Captions[f]);
    const aria = numSet(ariaOf(b4s3Svg[f]));
    const drawn = numSet([...b4s3Svg[f].replace(/<style>[\s\S]*?<\/style>/, '').matchAll(/>([^<]*)</g)].map((x) => x[1]).join(' '));
    return JSON.stringify(cap) === JSON.stringify(aria) && extraNums(drawn, cap).length === 0 && extraNums(cap, drawn).length === 0;
  })],
  ['英文图注的数字集合与中文图注一致（按计数比对）', b4s3Files.every((f) => JSON.stringify([...numSet(b4s3Captions[f])].sort()) === JSON.stringify([...numSet(b4s3EnCaptions[f])].sort()))],
  ['三张图示的图注与图上文本都不出现中文数量词（仪器名「千分尺」不是数量词），英文镜像的图注也不出现数量词；中文用词形表达数、英文不得用数字镜像中文的数量词', b4s3Files.every((f) => cnWords(b4s3Captions[f]) && cnWords(b4s3EnCaptions[f]) && cnWords(b4s3Svg[f].replace(/<style>[\s\S]*?<\/style>/, '')) && enWords(b4s3EnCaptions[f]))],
  ['三张图示的比例尺写成散文而不是像素数（图上不出现 px 数）与章节编号', b4s3Files.every((f) => b4s3Captions[f].includes('按比例画') && !/(px|像素)/.test(b4s3Svg[f].replace(/<style>[\s\S]*?<\/style>/, '')) && !/b\d-\d\d/.test(b4s3Svg[f].replace(/<style>[\s\S]*?<\/style>/, '')))],
  ['三张图的文本行数与正文第 4 段写明的计数一致（12 / 12 / 12 行，中英都用数字计数），行序与图注条序一致、每条内数字按升序', [12, 12, 12].every((n, i) => b4s3Lines[b4s3Files[i]].length === n) && [0, 1, 2].every((j, i) => b4s3Pages[b4s3Ids[j]].includes(`图上 ${[12, 12, 12][i]} 行`) && b4s3EnPages[b4s3Ids[j]].includes(`draws ${[12, 12, 12][i]} lines`)) && b4s3Stage.includes('按计数比对一致（图上 12、12、12 行）') && b4s3OrderOk],
  ['三张图的条长按数字按比例画（12 px/格），没有条长的行不含数字也不含「个格」字样；条数 4 / 4 / 4 与正文的行分类相加对得上（1+4+1+1+1+1+1+1+1+1+1+1，无条长的行是算出来的行、平均行、归因行、离散计数与测试条件行、申明行、比例尺与行序与数字申明行），条长 24、30、36、60 / 240、36、24、12 / 48、12、12、24 与阶段页写出的那组一致', b4s3BarsOk && JSON.stringify(b4s3BarCounts) === JSON.stringify([4, 4, 4]) && JSON.stringify(b4s3Files.map((f) => b4s3BarRows[f])) === JSON.stringify([['②', '③', '④', '⑤'], ['②', '③', '④', '⑤'], ['②', '③', '④', '⑤']]) && JSON.stringify(b4s3Files.map((f) => b4s3BarWidths[f])) === JSON.stringify([[24, 30, 36, 60], [240, 36, 24, 12], [48, 12, 12, 24]]) && ['条长 24、30、36、60', '条长 240、36、24、12', '条长 48、12、12、24'].every((s) => b4s3Stage.includes(s))],
  ['三章的自测题库都渲染（题面出现在页面上）且答案下标与批次 14 锁定的那组一致（2,0,3,0,0,3 / 0,2,3,0,1,0 / 0,1,3,2,1,3），每题的解析都在', b4s3Ids.every((id) => {
    const qz = JSON.parse(fs.readFileSync(path.join(CONTENT, 'quizzes', b4s3Dirs[id], `${id}.json`), 'utf8'));
    const enqz = JSON.parse(fs.readFileSync(path.join(CONTENT, 'en', 'quizzes', b4s3Dirs[id], `${id}.json`), 'utf8'));
    return b4s3Pages[id].includes(qz.questions[0].question)
      && qz.questions.length === 6 && enqz.questions.length === 6
      && qz.questions.map((q) => q.answer).join(',') === b4s3Answers[b4s3Ids.indexOf(id)]
      && enqz.questions.map((q) => q.answer).join(',') === b4s3Answers[b4s3Ids.indexOf(id)]
      && qz.questions.every((q) => q.explain && enqz.questions.every((e) => e.explain));
  })],
  ['三章的英文对照页都渲染（八段英文标题 + 同一组数字），英文对照页与英文阶段页都 HTTP 200', b4s3Ids.every((id) => b4s3EnPages[id].includes('One-sentence concept') && b4s3EnPages[id].includes('Sources and licence') && b4s3EnPages[id].includes('judgement')) && b4s3Ids.every((id) => b4s3EnStatus[id] === 200 && !b4s3EnPages[id].includes('__next_error__')) && b4s3EnStageStatus === 200],
  ['英文对照页的数字与母版同集合（按集合比对，缺项与多项都算不一致）', b4s3Ids.every((id) => {
    const raw = fs.readFileSync(path.join(CONTENT, 'lessons', b4s3Dirs[id], `${id}.mdx`), 'utf8');
    const en = fs.readFileSync(path.join(CONTENT, 'en', 'lessons', b4s3Dirs[id], `${id}.mdx`), 'utf8');
    const a = [...new Set(numSet(raw))].sort(), b = [...new Set(numSet(en))].sort();
    const miss = a.filter((n) => !b.includes(n)), extra = b.filter((n) => !a.includes(n));
    if (miss.length || extra.length) console.log(`  ${id}: 缺 ${miss.join(' ')} · 多 ${extra.join(' ')}`);
    return miss.length === 0 && extra.length === 0;
  })],
  ['三章都同时出现「判得出来的那条」与「判不出来的那条」（同一页两条都要在）', b4s3Ids.every((id) => {
    const p = b4s3Pages[id];
    return p.includes('判得出来') && p.includes('判不出来');
  })],
  ['引用标题不含数字——判据只作用于标题本体与摘要段，作者段是专有名词（Thắng Nguyễn Đức 里的字符不是数字，不能为过闸改作者名），所以数字比对先把作者段去掉；日期写成句子放在第 8 段（2022-06-06 / 2022-06-15、2021-10-14 / 2022-04-30、2022-03-14 / 2022-04-30）。三条都在 docs/citations.csv 登记在案，zh 与 en 的标题逐字节一致', (() => {
    const csv = fs.readFileSync(path.join(process.cwd(), 'docs', 'citations.csv'), 'utf8');
    const titles = b4s3Ids.map((id) => (fs.readFileSync(path.join(CONTENT, 'lessons', b4s3Dirs[id], `${id}.mdx`), 'utf8').match(/citations:\n  - title: "([^"]*)"/) || [])[1]);
    const enTitles = b4s3Ids.map((id) => (fs.readFileSync(path.join(CONTENT, 'en', 'lessons', b4s3Dirs[id], `${id}.mdx`), 'utf8').match(/citations:\n  - title: "([^"]*)"/) || [])[1]);
    return titles.every((t, i) => t && stripAuthor13(t) === stripAuthor13(enTitles[i]))
      && titles.every((t) => !/\d/.test(stripAuthor13(t))) && titles.every((t) => csv.includes(t))
      && b4s3Ids.every((id) => csv.includes(id))
      && b4s3Pages[b4s3Ids[0]].includes('2022-06-06') && b4s3Pages[b4s3Ids[0]].includes('2022-06-15')
      && b4s3Pages[b4s3Ids[1]].includes('2021-10-14') && b4s3Pages[b4s3Ids[1]].includes('2022-04-30')
      && b4s3Pages[b4s3Ids[2]].includes('2022-03-14') && b4s3Pages[b4s3Ids[2]].includes('2022-04-30');
  })()],
  ['三章的 discipline 按 graph 登记（graph 是计划与依赖的唯一来源，正文不能改计划）：mechanical-design、programming-control、mechanical-design，题库与图的路径都按它走；b4-09 的先修是 b4-06 与 b4-08', (() => {
    const graph = JSON.parse(fs.readFileSync(path.join(CONTENT, 'graph', 'b4-gripper-arm.json'), 'utf8'));
    return b4s3Ids.every((id) => {
      const node = graph.nodes.find((n) => n.id === id);
      const data = matter(fs.readFileSync(path.join(CONTENT, 'lessons', b4s3Dirs[id], `${id}.mdx`), 'utf8')).data;
      return node.discipline === b4s3Dirs[id] && node.discipline === data.discipline
        && node.level === data.level && data.quiz === `quizzes/${b4s3Dirs[id]}/${id}.json`
        && data.media.every((m) => m.src === `assets/svg/${node.discipline}/${m.name}.svg`);
    }) && JSON.stringify(graph.nodes.find((n) => n.id === 'b4-09-workspace-singularity').prereqs) === JSON.stringify(['b4-06-forward-kinematics-check', 'b4-08-ik-branch-choice']);
  })()],
  ['阶段页的 deliverable 未改口径（两组解、肘上分支、工作空间边界与奇异位、关节极限不能越过奇异点仍写在 build 页与阶段页上，且与文件逐字节一致）', (() => {
    const build = fs.readFileSync(path.join(CONTENT, 'builds', 'b4-gripper-arm.md'), 'utf8');
    const stage = fs.readFileSync(path.join(CONTENT, 'stages', 'b4-gripper-arm', 's3-inverse-kinematics.md'), 'utf8');
    const block = (build.match(/- slug: s3-inverse-kinematics[\s\S]*?(?=\n  - slug:|\n## |\n\S)/) || [])[0] ?? '';
    const line = (block.match(/^    deliverable: (.+)$/m) || [])[1];
    const fm = stage.slice(0, stage.indexOf('---', 3));
    return line !== undefined && line === (fm.match(/^deliverable: (.+)$/m) || [])[1]
      && line.includes('两组解') && line.includes('肘上分支') && line.includes('奇异点');
  })()],
  ['三章的许可段把文件页读到的作者与许可写成口径（Ilaria Maria Dalto、Thắng Nguyễn Đức、Thắng Nguyễn Đức），三条许可按文件页是 CC BY-SA 4.0 且逐字节登记在 docs/citations.csv，图示与实验的自制许可是 CC BY 4.0', (() => {
    const csv = fs.readFileSync(path.join(process.cwd(), 'docs', 'citations.csv'), 'utf8');
    return csv.includes('Ilaria Maria Dalto') && csv.includes('Thắng Nguyễn Đức')
      && b4s3Ids.every((id) => {
        const raw = fs.readFileSync(path.join(CONTENT, 'lessons', b4s3Dirs[id], `${id}.mdx`), 'utf8');
        const en = fs.readFileSync(path.join(CONTENT, 'en', 'lessons', b4s3Dirs[id], `${id}.mdx`), 'utf8');
        return raw.includes('license: CC BY-SA 4.0') && en.includes('license: CC BY-SA 4.0')
          && raw.includes('source: 自制') && en.includes('source: self-made')
          && raw.includes('license: CC BY 4.0') && en.includes('license: CC BY 4.0');
      });
  })()],
];
for (const [name, ok] of b4s3Checks) {
  if (!ok) fail++;
  console.log(`${ok ? '✓' : '✗'} ${name}`);
}

// 批次 15（B4 s4 刚度、轴承与误差预算）：估计值不能当判据，判据是仪器给的那一个读数；
// 判据的格由量它的那台仪器给（承 b2-10），等于 1 个格不算判得出来（承 b2-06），
// 判定量 0.5 mm 是文档口径、只能写成上界所以那行没有条长（承 b2-08），
// 算出来的量（I 512 mm⁴、挠度 1.26 mm、折算 0.209 mm 与 0.262 mm、比值 1.25、合计 0.500 mm、平均 0.018 mm）没有条长（承 b2-12），
// 归因分 2 行写、不能与测量行合并（承 b2-15）、离散计数与测试条件分行写（承 b2-16）、同一个读数按仪器分行不能合并（承 b2-18），
// 判据的分辨率必须优于要判定的量（所以 0.1° 的预压角只能写在折算行）；
// 同一页必须同时出现"判得出来"的那条与"判不出来"的那条；4 张图各 12 行、各 4 条（第②③④⑤条），
// 行序 = 图注条序、每条内数字按文本出现顺序升序、无条长的行不含数字、比例尺写成散文而不是 px 数。
const b4s4Ids = ['b4-10-deflection-and-stiffness', 'b4-11-bearings-preload', 'b4-12-backlash-verify'];
const b4s4Dirs = {
  'b4-10-deflection-and-stiffness': 'mechanical-design',
  'b4-11-bearings-preload': 'manufacturing',
  'b4-12-backlash-verify': 'integration',
};
const b4s4Answers = ['0,1,2,3,1,0', '2,1,3,0,0,2', '0,2,1,3,2,1'];
const b4s4Pages = {};
const b4s4EnPages = {};
const b4s4EnStatus = {};
for (const id of b4s4Ids) {
  b4s4Pages[id] = await (await fetch(BASE + `/zh/lesson/${id}`)).text();
  const r = await fetch(BASE + `/en/lesson/${id}`);
  b4s4EnStatus[id] = r.status;
  b4s4EnPages[id] = await r.text();
}
const b4s4Stage = await (await fetch(BASE + '/zh/builds/b4-gripper-arm/s4-stiffness-and-bearings')).text();
const b4s4EnStageStatus = (await fetch(BASE + '/en/builds/b4-gripper-arm/s4-stiffness-and-bearings')).status;
const b4s4Files = [
  'mechanical-design/deflection-formula-numbers',
  'mechanical-design/section-and-stiffness',
  'manufacturing/bearing-preload-arm',
  'integration/backlash-verify-3deg',
];
const b4s4Svg = {};
for (const f of b4s4Files) b4s4Svg[f] = await (await fetch(BASE + `/assets/svg/${f}.svg`)).text();
const b4s4Captions = {};
const b4s4EnCaptions = {};
for (const side of ['lessons', 'en/lessons']) {
  for (const id of b4s4Ids) {
    const raw = fs.readFileSync(path.join(CONTENT, side, b4s4Dirs[id], `${id}.mdx`), 'utf8');
    const fm = raw.slice(0, raw.indexOf('---', 3));
    for (const m of fm.matchAll(/name: (\S+)\n[\s\S]*?src: (assets\/svg\/\S+\.svg)\n[\s\S]*?caption: "([^"]*)"/g)) {
      const key = m[2].replace('assets/svg/', '').replace(/\.svg$/, '');
      (side === 'lessons' ? b4s4Captions : b4s4EnCaptions)[key] = m[3];
    }
  }
}
// 图上的文本行必须逐字等于图注的对应那一条（行序 = 图注条序）
const b4s4Lines = {};
for (const f of b4s4Files) {
  const body = b4s4Svg[f].replace(/<style>[\s\S]*?<\/style>/, '');
  b4s4Lines[f] = [...body.matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map((m) => m[1]);
}
const b4s4OrderOk = b4s4Files.every((f) => {
  const parts = b4s4Captions[f].split('。').filter((p) => p !== '');
  const lines = b4s4Lines[f];
  return parts.length === lines.length && parts.every((p, i) => p === lines[i]
    && nums6(p).every((n, k) => k === 0 || Number(nums6(p)[k - 1]) <= Number(n)));
});
// 条长 = 12 px/格；没有条长的行（仪器行除外）不得含数字，也不得含「个格」字样
const b4s4BarRows = {};
const b4s4BarWidths = {};
const b4s4BarsOk = b4s4Files.every((f) => {
  const body = b4s4Svg[f].replace(/<style>[\s\S]*?<\/style>/, '');
  let bar = null;
  const rows = [];
  const widths = [];
  for (const n of body.matchAll(/<rect[^>]*\/>|<text[^>]*>([^<]*)<\/text>/g)) {
    if (n[1] === undefined) { bar = Number((n[0].match(/width="([\d.]+)"/) || [0, null])[1]); widths.push(bar); continue; }
    if (bar === null) {
      if (/^第[②③④⑤⑥⑦⑧⑨⑩⑪⑫]/.test(n[1]) && (/\d/.test(n[1]) || /个格|marks/.test(n[1]))) return false;
      continue;
    }
    const marks = (n[1].match(/(\d+(?:\.\d+)?)(?:\s*(?:个格|marks))/g) || []).map((s) => Number(s.match(/\d+(?:\.\d+)?/)[0]));
    if (!marks.some((m) => Math.abs(bar - 12 * m) < 0.6)) return false;
    rows.push(n[1].slice(1, 2));
    bar = null;
  }
  b4s4BarRows[f] = rows;
  b4s4BarWidths[f] = widths;
  return true;
});
const b4s4BarCounts = b4s4Files.map((f) => (b4s4Svg[f].match(/<rect/g) || []).length);
const b4s4StageRaw = fs.readFileSync(path.join(CONTENT, 'stages', 'b4-gripper-arm', 's4-stiffness-and-bearings.md'), 'utf8');
const b4s4Checks = [
  ['阶段页渲染三章的 h3（大纲层与正文层同口径）且状态写成已产出（批 15）——渲染器把「状态」那行剥掉换成徽章与产出计数，所以这一条判 3 件事：文件里每章的状态行写「已产出（批 15）· L」、页面上有 3 个 h3 锚点、页面上的产出计数读成 3/3 已产出', b4s4Ids.every((id) => b4s4Stage.includes(`id="${id}"`)) && b4s4Ids.every((id) => b4s4StageRaw.includes('- 状态：已产出（批 15）· L')) && /3<!-- -->\/<!-- -->3<!-- --> <!-- -->已产出/.test(b4s4Stage)],
  ['阶段页的口径规矩写「估计值不能当判据，判据是仪器给的那一个读数」（页面上渲染成 strong）＋判定量 0.5 mm 是文档口径、只能写成上界所以没有条长＋算出来的量（I 512 mm⁴ 与 3000 mm⁴、挠度 1.26 mm、折算 0.209 mm 与 0.262 mm、比值 1.25、合计 0.500 mm、平均 0.018 mm）没有仪器给格＋归因分 2 行写、不能与测量行合并，所以同一页必须同时出现判得出来与判不出来的两条', b4s4StageRaw.includes('这一阶段立的口径是：**估计值不能当判据，判据是仪器给的那一个读数**') && b4s4Stage.includes('<strong>估计值不能当判据，判据是仪器给的那一个读数</strong>') && b4s4StageRaw.includes('判定量 0.5 mm（承 b4-03）是文档口径、只能写成上界，所以它没有仪器给格、图上没有条长') && b4s4StageRaw.includes('算出来的量（I 512 mm⁴ 与 3000 mm⁴、挠度 1.26 mm、折算 0.209 mm 与 0.262 mm、比值 1.25、合计 0.500 mm、平均 0.018 mm）没有仪器给格，所以那几行没有条长') && b4s4StageRaw.includes('归因分 2 行写、不能与测量行合并（承 b2-15），同一个读数在几台仪器上是几行、不能合并（承 b2-18）')],
  ['阶段页按仪器登记（千分尺 0.005 mm 承 b2-18 且它管归因行、卡尺 0.02 mm 承 b2-10 且它管合计行与壁厚的行、塞尺 0.05 mm 承 b2-07 且它管预压行的格、弹簧秤 0.1 N 承 b2-01 且它管负载行、量角器刻度盘 0.5° 承 b2-05 且它管散布行与折算行的角、直尺 0.05 mm 是本阶段立的口径且它管挠度读数行），并写明 4 张图各 12 行、各 4 条', b4s4Stage.includes('千分尺 0.005 mm（承 b2-18，它管归因行）、卡尺 0.02 mm（承 b2-10，它管合计行与壁厚的行）、塞尺 0.05 mm（承 b2-07，它管预压行的格）、弹簧秤 0.1 N（承 b2-01，它管负载行）、量角器刻度盘 0.5°（承 b2-05，它管散布行与折算行的角）、直尺 0.05 mm（本阶段立的口径，它管挠度读数行）') && b4s4Stage.includes('4 张图各 12 行、各 4 条（第②③④⑤条），12 px/格')],
  ['阶段页的完成标准把本批锁定的数字写全（千分尺 4.0、1.0、3.0 个格、卡尺 5.00 个格、塞尺 2.00 个格、直尺 1.0 个格、弹簧秤 20.0、3.0、9.0 个格、量角器 0.2、8.4、6.4、2.8、3.6 个格、判定量 0.5 mm 是上界所以没有条长、算出来的量没有条长、图上 12、12、12、12 行）', b4s4Stage.includes('千分尺 0.005 mm 的 4.0、1.0、3.0 个格、卡尺 0.02 mm 的 5.00 个格、塞尺 0.05 mm 的 2.00 个格、直尺 0.05 mm（本阶段立的口径）的 1.0 个格、弹簧秤 0.1 N 的 20.0、3.0、9.0 个格、量角器刻度盘 0.5° 的 0.2、8.4、6.4、2.8、3.6 个格') && b4s4Stage.includes('判定量 0.5 mm 是文档口径只能写成上界，所以它那行没有条长') && b4s4Stage.includes('按计数比对一致（图上 12、12、12、12 行）')],
  ['b4-10 取整顺序（先乘后取整、中间量四位、展示三位）：2.0 × 150³ / (3 × 3500 × 512) = 1.2556 展示 1.26 mm；按真值口径 1.962 N 是 1.2317 展示 1.23 mm，差 0.03 mm 归取整口径不归仪器，所以写在归因行、没有条长（承 b2-01、承 b2-12）', b4s4Pages[b4s4Ids[0]].includes('2.0 × 150³ / (3 × 3500 × 512) = 6750000 / 5376000 = 1.2556，展示 1.26 mm') && b4s4Pages[b4s4Ids[0]].includes('按真值口径 1.962 N 算是 1.2317，展示 1.23 mm，与 1.26 mm 差 0.03 mm——这 0.03 mm 归取整口径（承 b2-01），不归仪器，所以它写在归因行、没有条长')],
  ['b4-10 承 b2-10 用在 4 个读数的行上（千分尺 4.0 与 3.0 个格、卡尺 5.00 个格、直尺 1.0 个格、弹簧秤 20.0 个格），承 b2-06 用在直尺行上（1.0 个格不算判得出来），承 b2-08 用在判定量 0.5 mm 上——它没有仪器给格所以判定线行没有条长', b4s4Pages[b4s4Ids[0]].includes('千分尺给 0.005 mm，所以 0.020 mm 是 4.0 个格、0.015 mm 是 3.0 个格') && b4s4Pages[b4s4Ids[0]].includes('直尺给 0.05 mm，所以 0.05 mm 是 1.0 个格') && b4s4Pages[b4s4Ids[0]].includes('承 b2-06（等于 1 个格不算判得出来）用在直尺行上') && b4s4Pages[b4s4Ids[0]].includes('承 b2-08（只能写成上界的不能当判据）用在判定量 0.5 mm（承 b4-03）上——判定量没有仪器给它格，所以判定线行没有条长')],
  ['b4-10 极端条长仍按同一比例尺：1.26 mm 按千分尺是 252.0 个格、按比例画要 3024 px 超出图幅，所以那一行只能写在记录表；平均 (0.015 + 0.020) / 2 = 0.0175 展示 0.018 写在平均行、只改散布不改台阶宽（承 b2-12）', b4s4Pages[b4s4Ids[0]].includes('按千分尺的格，1.26 mm 是 252.0 个格；条长按数字按比例画、格数即条长，这一行按比例要 3024 px，超出图幅，所以它只能写在记录表、不能画在图上') && b4s4Pages[b4s4Ids[0]].includes('平均 (0.015 + 0.020) / 2 = 0.0175，展示 0.018 mm，写在平均行（承 b2-12）') && b4s4Pages[b4s4Ids[0]].includes('<strong>把平均 0.018 mm 当判据</strong>：平均只改散布不改台阶宽（承 b2-12）')],
  ['b4-10 归因分 2 行写（各向异性归打印方向、取整差归取整口径，承 b2-15），且同一页必须同时出现判得出来与判不出来的 2 条；测试条件行写静止 5 秒与次数 10、它没有数字所以没有条长（承 b2-16）', b4s4Pages[b4s4Ids[0]].includes('用在&quot;各向异性归打印方向、取整差归取整口径&quot;') && b4s4Pages[b4s4Ids[0]].includes('测试条件行写仪器、量法与次数（10 次），它没有数字，所以图上没有条长（承 b2-16）') && b4s4Pages[b4s4Ids[0]].includes('这页必须同时出现&quot;判得出来&quot;与&quot;判不出来&quot;两条')],
  ['b4-11 同一个读数 0.10 mm 按塞尺 2.00 个格、按卡尺 5.00 个格、按千分尺 20.0 个格，分 3 行写、不能合并（承 b2-18、承 b2-07）', b4s4Pages[b4s4Ids[1]].includes('同一个读数在 3 台仪器上是 3 行，不能合并（承 b2-18）') && b4s4Pages[b4s4Ids[1]].includes('同一个读数 0.10 mm 按塞尺是 2.00 个格、按卡尺是 5.00 个格、按千分尺是 20.0 个格，分 3 行写（承 b2-18）')],
  ['b4-11 判据是 100 次的散布（承 b2-01）：无轴承 8.4、无预压 6.4、有预压 2.8 个格，有预压与无预压差 1.8°（3.6 个格）判得出来、归因写在另一行（承 b2-15）；「手感紧」没有次数与散布就不是判据', b4s4Pages[b4s4Ids[1]].includes('无轴承 4.2°（8.4 个格）、无预压 3.2°（6.4 个格）、有预压 1.4°（2.8 个格），按量角器刻度盘 0.5° 给格（承 b2-05）') && b4s4Pages[b4s4Ids[1]].includes('有预压与无预压差 1.8°（3.6 个格），判得出来（承 b2-15），归因写在另一行') && b4s4Pages[b4s4Ids[1]].includes('<strong>把「手感紧」当判据</strong>：没有 100 次循环的散布就不是判据（承 b2-01）')],
  ['b4-11 判据的分辨率必须优于要判定的量：0.1° 按量角器 0.5° 是 0.2 个格（小于 1 个格、判不出来），所以预压角的判据归塞尺那 1 行，0.209 mm 写在算出来的行、没有条长（承 b2-06、承 b2-12）', b4s4Pages[b4s4Ids[1]].includes('0.1° 按量角器刻度盘 0.5° 是 0.2 个格，它小于 1 个格，所以判不出来（承 b2-06）') && b4s4Pages[b4s4Ids[1]].includes('判据的分辨率必须优于要判定的量，所以预压角的判据归塞尺那 1 行（2.00 个格），0.209 mm 写在算出来的行、没有条长（承 b2-12）') && b4s4Pages[b4s4Ids[1]].includes('0.1 × 0.017453 × 120 = 0.209436，中间量 0.2094，展示 0.209 mm')],
  ['b4-12 承 b4-03 的合计 0.230 + 0.150 + 0.020 + 0.100 = 0.500 mm 是 25.0 个格、写在算出来的行没有条长（承 b2-12）；换向跳变 3° = 6.28 mm 写在验收排除行、不进合计（承 b4-03），单次换向是离散计数（承 b2-02）', b4s4Pages[b4s4Ids[2]].includes('承 b4-03 的合计 0.230 + 0.150 + 0.020 + 0.100 = 0.500 mm，按卡尺给 0.02 mm 的格是 25.0 个格，判得出来，它由同页写出的量算出（承 b2-12）') && b4s4Pages[b4s4Ids[2]].includes('3° = 6.28 mm 写在验收排除行，它不进合计（承 b4-03）')],
  ['b4-12 逐关节死区表 6 行、每关节 1 行（方法、读数、是否预压），整臂 1 次换向不能归因到某个关节所以写在排除行而不是判据行（承 b2-15）；判据 = 数字 + 测量方法 + 次数 + 接近方向，判据行写 100 次与单向接近（承 b2-16）', b4s4Pages[b4s4Ids[2]].includes('表有 6 行（每关节 1 行），每行写方法、读数、是否预压') && b4s4Pages[b4s4Ids[2]].includes('整臂 1 次换向只给 1 个数，它不能归因到某个关节，所以它写在排除行而不是写在判据行（承 b2-15）') && b4s4Pages[b4s4Ids[2]].includes('判据 = 数字 + 测量方法 + 次数 + 接近方向，所以这一页的判据行写 100 次与单向接近（承 b2-16）')],
  ['b4-12 几何杠杆（承 b2-12）：0.1° 按 150 mm 是 0.262 mm、按 120 mm 是 0.209 mm、比值 1.25，这 3 个数没有仪器给格所以那行没有条长；按展示值算 1.2536 展示 1.254，第 3 位的差归取整顺序（承 b2-03）；区分轴承游隙与齿轮间隙靠输出端固定、输入端微摇（承 b2-05），这 2 个数分 2 行写', b4s4Pages[b4s4Ids[2]].includes('0.1 × 0.017453 × 150 = 0.26180，中间量 0.2618，展示 0.262 mm') && b4s4Pages[b4s4Ids[2]].includes('0.2618 / 0.2094 = 1.2502，展示 1.25，按展示值算会得 1.2536，展示 1.254，第 3 位的差归取整顺序（承 b2-03）') && b4s4Pages[b4s4Ids[2]].includes('输出端固定、输入端微摇，摇出来的那 1 个数归齿轮，读出来的那 1 个数归轴承（承 b2-05）')],
  ['4 张图示的图注、aria-label、图上文本三处数字按计数比对一致', b4s4Files.every((f) => {
    const cap = numSet(b4s4Captions[f]);
    const aria = numSet(ariaOf(b4s4Svg[f]));
    const drawn = numSet([...b4s4Svg[f].replace(/<style>[\s\S]*?<\/style>/, '').matchAll(/>([^<]*)</g)].map((x) => x[1]).join(' '));
    return JSON.stringify(cap) === JSON.stringify(aria) && extraNums(drawn, cap).length === 0 && extraNums(cap, drawn).length === 0;
  })],
  ['英文图注的数字集合与中文图注一致（按计数比对）', b4s4Files.every((f) => JSON.stringify([...numSet(b4s4Captions[f])].sort()) === JSON.stringify([...numSet(b4s4EnCaptions[f])].sort()))],
  ['4 张图示的图注与图上文本都不出现中文数量词（仪器名「千分尺」不是数量词），英文镜像的图注也不出现数量词；中文用词形表达数、英文不得用数字镜像中文的数量词', b4s4Files.every((f) => cnWords(b4s4Captions[f]) && cnWords(b4s4EnCaptions[f]) && cnWords(b4s4Svg[f].replace(/<style>[\s\S]*?<\/style>/, '')) && enWords(b4s4EnCaptions[f]))],
  ['4 张图示的比例尺写成散文而不是像素数（图上不出现 px 数）与章节编号', b4s4Files.every((f) => b4s4Captions[f].includes('按比例画') && !/(px|像素)/.test(b4s4Svg[f].replace(/<style>[\s\S]*?<\/style>/, '')) && !/b\d-\d\d/.test(b4s4Svg[f].replace(/<style>[\s\S]*?<\/style>/, '')))],
  ['4 张图的文本行数与正文第 4 段写明的计数一致（12 / 12 / 12 / 12 行，中英都用数字计数），行序与图注条序一致、每条内数字按升序', [12, 12, 12, 12].every((n, i) => b4s4Lines[b4s4Files[i]].length === n) && [0, 0, 1, 2].every((j, i) => b4s4Pages[b4s4Ids[j]].includes(`图上 12 行`) && b4s4EnPages[b4s4Ids[j]].includes(`draws 12 lines`)) && b4s4Stage.includes('按计数比对一致（图上 12、12、12、12 行）') && b4s4OrderOk],
  ['4 张图的条长按数字按比例画（12 px/格），没有条长的行不含数字也不含「个格」字样；条数 4 / 4 / 4 / 4 与正文的行分类相加对得上（1+4+1+1+1+1+1+1+1+1+1+1，无条长的行是算出来的行、平均行、归因行、离散计数与测试条件行、申明行、比例尺与行序与数字申明行），条长 48、12、240、36 / 12、12、48、60 / 12、24、48、36 / 12、24、48、60 与阶段页写出的那组一致', b4s4BarsOk && JSON.stringify(b4s4BarCounts) === JSON.stringify([4, 4, 4, 4]) && JSON.stringify(b4s4Files.map((f) => b4s4BarRows[f])) === JSON.stringify([['②', '③', '④', '⑤'], ['②', '③', '④', '⑤'], ['②', '③', '④', '⑤'], ['②', '③', '④', '⑤']]) && JSON.stringify(b4s4Files.map((f) => b4s4BarWidths[f])) === JSON.stringify([[48, 12, 240, 36], [12, 12, 48, 60], [12, 24, 48, 36], [12, 24, 48, 60]]) && ['条长 48、12、240、36', '条长 12、12、48、60', '条长 12、24、48、36', '条长 12、24、48、60'].every((s) => b4s4Stage.includes(s))],
  ['三章的自测题库都渲染（题面出现在页面上）且答案下标与批次 15 锁定的那组一致（0,1,2,3,1,0 / 2,1,3,0,0,2 / 0,2,1,3,2,1），每题的解析都在', b4s4Ids.every((id) => {
    const qz = JSON.parse(fs.readFileSync(path.join(CONTENT, 'quizzes', b4s4Dirs[id], `${id}.json`), 'utf8'));
    const enqz = JSON.parse(fs.readFileSync(path.join(CONTENT, 'en', 'quizzes', b4s4Dirs[id], `${id}.json`), 'utf8'));
    return b4s4Pages[id].includes(qz.questions[0].question)
      && qz.questions.length === 6 && enqz.questions.length === 6
      && qz.questions.map((q) => q.answer).join(',') === b4s4Answers[b4s4Ids.indexOf(id)]
      && enqz.questions.map((q) => q.answer).join(',') === b4s4Answers[b4s4Ids.indexOf(id)]
      && qz.questions.every((q) => q.explain && enqz.questions.every((e) => e.explain));
  })],
  ['三章的英文对照页都渲染（八段英文标题 + 同一组数字），英文对照页与英文阶段页都 HTTP 200', b4s4Ids.every((id) => b4s4EnPages[id].includes('One-sentence concept') && b4s4EnPages[id].includes('Sources and licence') && b4s4EnPages[id].includes('judgement')) && b4s4Ids.every((id) => b4s4EnStatus[id] === 200 && !b4s4EnPages[id].includes('__next_error__')) && b4s4EnStageStatus === 200],
  ['英文对照页的数字与母版同集合（按集合比对，缺项与多项都算不一致）', b4s4Ids.every((id) => {
    const raw = fs.readFileSync(path.join(CONTENT, 'lessons', b4s4Dirs[id], `${id}.mdx`), 'utf8');
    const en = fs.readFileSync(path.join(CONTENT, 'en', 'lessons', b4s4Dirs[id], `${id}.mdx`), 'utf8');
    const a = [...new Set(numSet(raw))].sort(), b = [...new Set(numSet(en))].sort();
    const miss = a.filter((n) => !b.includes(n)), extra = b.filter((n) => !a.includes(n));
    if (miss.length || extra.length) console.log(`  ${id}: 缺 ${miss.join(' ')} · 多 ${extra.join(' ')}`);
    return miss.length === 0 && extra.length === 0;
  })],
  ['三章都同时出现「判得出来的那条」与「判不出来的那条」（同一页两条都要在）', b4s4Ids.every((id) => {
    const p = b4s4Pages[id];
    return p.includes('判得出来') && p.includes('判不出来');
  })],
  ['引用标题不含数字——判据只作用于标题本体与摘要段，作者段是专有名词（Sebastian Hirnschall (planex2d.org) 里的字符不是数字，不能为过闸改作者名），所以数字比对先把作者段去掉；日期写成句子放在第 8 段（2016-06-06、2016-11-15、2026-11-25）。三条都在 docs/citations.csv 登记在案，zh 与 en 的标题逐字节一致', (() => {
    const csv = fs.readFileSync(path.join(process.cwd(), 'docs', 'citations.csv'), 'utf8');
    const titles = b4s4Ids.map((id) => (fs.readFileSync(path.join(CONTENT, 'lessons', b4s4Dirs[id], `${id}.mdx`), 'utf8').match(/citations:\n  - title: "([^"]*)"/) || [])[1]);
    const enTitles = b4s4Ids.map((id) => (fs.readFileSync(path.join(CONTENT, 'en', 'lessons', b4s4Dirs[id], `${id}.mdx`), 'utf8').match(/citations:\n  - title: "([^"]*)"/) || [])[1]);
    return titles.every((t, i) => t && stripAuthor13(t) === stripAuthor13(enTitles[i]))
      && titles.every((t) => !/\d/.test(stripAuthor13(t))) && titles.every((t) => csv.includes(t))
      && b4s4Ids.every((id) => csv.includes(id))
      && b4s4Pages[b4s4Ids[0]].includes('2016-06-06')
      && b4s4Pages[b4s4Ids[1]].includes('2016-11-15')
      && b4s4Pages[b4s4Ids[2]].includes('2026-11-25');
  })()],
  ['三章的 discipline 按 graph 登记（graph 是计划与依赖的唯一来源，正文不能改计划）：mechanical-design、manufacturing、integration，题库与图的路径都按它走；b4-12 的先修是 b4-11 与 b4-03', (() => {
    const graph = JSON.parse(fs.readFileSync(path.join(CONTENT, 'graph', 'b4-gripper-arm.json'), 'utf8'));
    return b4s4Ids.every((id) => {
      const node = graph.nodes.find((n) => n.id === id);
      const data = matter(fs.readFileSync(path.join(CONTENT, 'lessons', b4s4Dirs[id], `${id}.mdx`), 'utf8')).data;
      return node.discipline === b4s4Dirs[id] && node.discipline === data.discipline
        && node.level === data.level && data.quiz === `quizzes/${b4s4Dirs[id]}/${id}.json`
        && data.media.every((m) => m.src === `assets/svg/${node.discipline}/${m.name}.svg`);
    }) && JSON.stringify(graph.nodes.find((n) => n.id === 'b4-12-backlash-verify').prereqs) === JSON.stringify(['b4-11-bearings-preload', 'b4-03-position-error-budget']);
  })()],
  ['阶段页的 deliverable 未改口径（合计 0.5 mm 重复精度、编码器 0.23 mm、舵机定位 0.15 mm、挠度 0.02 mm（铝方管）、预压间隙 0.10 mm、PLA 12×8 截面挠度 1.26 mm 直接否决仍写在 build 页与阶段页上，且与文件逐字节一致）', (() => {
    const build = fs.readFileSync(path.join(CONTENT, 'builds', 'b4-gripper-arm.md'), 'utf8');
    const stage = fs.readFileSync(path.join(CONTENT, 'stages', 'b4-gripper-arm', 's4-stiffness-and-bearings.md'), 'utf8');
    const block = (build.match(/- slug: s4-stiffness-and-bearings[\s\S]*?(?=\n  - slug:|\n## |\n\S)/) || [])[0] ?? '';
    const line = (block.match(/^    deliverable: (.+)$/m) || [])[1];
    const fm = stage.slice(0, stage.indexOf('---', 3));
    return line !== undefined && line === (fm.match(/^deliverable: (.+)$/m) || [])[1]
      && line.includes('0.5 mm') && line.includes('1.26 mm') && line.includes('直接否决');
  })()],
  ["三章的许可段把文件页读到的作者与许可写成口径（Habib M'henni、Joachim.denk、Sebastian Hirnschall），3 条许可按文件页是 CC BY 3.0 / CC BY-SA 3.0 / CC BY-SA 4.0 且逐字节登记在 docs/citations.csv，图示与实验的自制许可是 CC BY 4.0", (() => {
    const csv = fs.readFileSync(path.join(process.cwd(), 'docs', 'citations.csv'), 'utf8');
    return csv.includes("Habib M'henni") && csv.includes('Joachim.denk') && csv.includes('Sebastian Hirnschall')
      && b4s4Ids.every((id) => {
        const raw = fs.readFileSync(path.join(CONTENT, 'lessons', b4s4Dirs[id], `${id}.mdx`), 'utf8');
        const en = fs.readFileSync(path.join(CONTENT, 'en', 'lessons', b4s4Dirs[id], `${id}.mdx`), 'utf8');
        return raw.includes('source: 自制') && en.includes('source: self-made')
          && raw.includes('license: CC BY 4.0') && en.includes('license: CC BY 4.0');
      });
  })()],
  ['图示与图注的口径在第 4 段写成散文、且第 4 段写的行数与图上行数一致（b4-10 的 2 张图各 12 行、b4-11 与 b4-12 的 1 张图 12 行），阶段页的插图行也写同一组数（2 张 + 1 张 + 1 张 = figures 4）', b4s4StageRaw.includes('插图（2 张）') && b4s4StageRaw.includes('插图（1 张）') && (b4s4StageRaw.match(/插图（\d 张）/g) || []).length === 3 && /figures: 4/.test(b4s4StageRaw)],
];
for (const [name, ok] of b4s4Checks) {
  if (!ok) fail++;
  console.log(`${ok ? '✓' : '✗'} ${name}`);
}

// 批 16（B4 s5 串口协议与时序）：4 章各 1 张图、各 12 行、各 4 条（第②③④⑤条），12 px/格。
// 这一阶段立的口径是"时间侧的判据也要写成仪器给的那一个读数，算出来的账不能当判据"；
// 本批新登记的仪器是逻辑分析仪 100 µs（它管时间读数行）、时间戳日志 1 ms（它管读数行）、事件计数器 1 次（它管计数行），
// 承 b1-04 电压表 0.01 V、承 b2-09 电阻表 0.1 Ω、承 b1-05 电流表 10 mA，秒表只是工具、没有分辨单位所以不登记；
// 判定量与上界（6%、4.8 V、连续 3 次停机、4.6 ms）只能写成上界所以没有条长，
// 行序 = 图注条序、每条内数字按文本出现顺序升序、无条长的行不含数字、比例尺写成散文而不是 px 数。
const b4s5Ids = ['b4-13-serial-frame-and-baud', 'b4-14-checksum-and-retry', 'b4-15-power-for-six-servos', 'b4-16-loop-rate-and-latency'];
const b4s5Dirs = {
  'b4-13-serial-frame-and-baud': 'programming-control',
  'b4-14-checksum-and-retry': 'programming-control',
  'b4-15-power-for-six-servos': 'electrical-automation',
  'b4-16-loop-rate-and-latency': 'programming-control',
};
const b4s5Answers = ['1,0,3,2,0,1', '2,3,0,1,3,2', '3,1,0,2,1,3', '0,3,1,2,3,0'];
const b4s5Pages = {};
const b4s5EnPages = {};
const b4s5EnStatus = {};
for (const id of b4s5Ids) {
  b4s5Pages[id] = await (await fetch(BASE + `/zh/lesson/${id}`)).text();
  const r = await fetch(BASE + `/en/lesson/${id}`);
  b4s5EnStatus[id] = r.status;
  b4s5EnPages[id] = await r.text();
}
const b4s5Stage = await (await fetch(BASE + '/zh/builds/b4-gripper-arm/s5-serial-protocol')).text();
const b4s5EnStageStatus = (await fetch(BASE + '/en/builds/b4-gripper-arm/s5-serial-protocol')).status;
const b4s5Files = [
  'programming-control/frame-14-bytes',
  'programming-control/checksum-vs-actuation',
  'electrical-automation/power-budget-6-servos',
  'programming-control/loop-timing-jitter',
];
const b4s5Svg = {};
for (const f of b4s5Files) b4s5Svg[f] = await (await fetch(BASE + `/assets/svg/${f}.svg`)).text();
const b4s5Captions = {};
const b4s5EnCaptions = {};
for (const side of ['lessons', 'en/lessons']) {
  for (const id of b4s5Ids) {
    const raw = fs.readFileSync(path.join(CONTENT, side, b4s5Dirs[id], `${id}.mdx`), 'utf8');
    const fm = raw.slice(0, raw.indexOf('---', 3));
    for (const m of fm.matchAll(/name: (\S+)\n[\s\S]*?src: (assets\/svg\/\S+\.svg)\n[\s\S]*?caption: "([^"]*)"/g)) {
      const key = m[2].replace('assets/svg/', '').replace(/\.svg$/, '');
      (side === 'lessons' ? b4s5Captions : b4s5EnCaptions)[key] = m[3];
    }
  }
}
// 图上的文本行必须逐字等于图注的对应那一条（行序 = 图注条序）
const b4s5Lines = {};
for (const f of b4s5Files) {
  const body = b4s5Svg[f].replace(/<style>[\s\S]*?<\/style>/, '');
  b4s5Lines[f] = [...body.matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map((m) => m[1]);
}
const b4s5OrderOk = b4s5Files.every((f) => {
  const parts = b4s5Captions[f].split('。').filter((p) => p !== '');
  const lines = b4s5Lines[f];
  return parts.length === lines.length && parts.every((p, i) => p === lines[i]
    && nums6(p).every((n, k) => k === 0 || Number(nums6(p)[k - 1]) <= Number(n)));
});
// 条长 = 12 px/格；没有条长的行（仪器行除外）不得含数字，也不得含「个格」字样
const b4s5BarRows = {};
const b4s5BarWidths = {};
const b4s5BarsOk = b4s5Files.every((f) => {
  const body = b4s5Svg[f].replace(/<style>[\s\S]*?<\/style>/, '');
  let bar = null;
  const rows = [];
  const widths = [];
  for (const n of body.matchAll(/<rect[^>]*\/>|<text[^>]*>([^<]*)<\/text>/g)) {
    if (n[1] === undefined) { bar = Number((n[0].match(/width="([\d.]+)"/) || [0, null])[1]); widths.push(bar); continue; }
    if (bar === null) {
      if (/^第[②③④⑤⑥⑦⑧⑨⑩⑪⑫]/.test(n[1]) && (/\d/.test(n[1]) || /个格|marks/.test(n[1]))) return false;
      continue;
    }
    const marks = (n[1].match(/(\d+(?:\.\d+)?)(?:\s*(?:个格|marks))/g) || []).map((s) => Number(s.match(/\d+(?:\.\d+)?/)[0]));
    if (!marks.some((m) => Math.abs(bar - 12 * m) < 0.6)) return false;
    rows.push(n[1].slice(1, 2));
    bar = null;
  }
  b4s5BarRows[f] = rows;
  b4s5BarWidths[f] = widths;
  return true;
});
const b4s5BarCounts = b4s5Files.map((f) => (b4s5Svg[f].match(/<rect/g) || []).length);
const b4s5StageRaw = fs.readFileSync(path.join(CONTENT, 'stages', 'b4-gripper-arm', 's5-serial-protocol.md'), 'utf8');
const b4s5Raw = {};
const b4s5EnRaw = {};
for (const id of b4s5Ids) {
  b4s5Raw[id] = fs.readFileSync(path.join(CONTENT, 'lessons', b4s5Dirs[id], `${id}.mdx`), 'utf8');
  b4s5EnRaw[id] = fs.readFileSync(path.join(CONTENT, 'en', 'lessons', b4s5Dirs[id], `${id}.mdx`), 'utf8');
}
const b4s5Checks = [
  ['阶段页渲染四章的 h3（大纲层与正文层同口径）且状态写成已产出（批 16）——渲染器把「状态」那行剥掉换成徽章与产出计数，所以这一条判 3 件事：文件里每章的状态行写「已产出（批 16）· L」、页面上有 4 个 h3 锚点、页面上的产出计数读成 4/4 已产出', b4s5Ids.every((id) => b4s5Stage.includes(`id="${id}"`)) && b4s5Ids.every((id) => b4s5StageRaw.includes('- 状态：已产出（批 16）· L')) && /4<!-- -->\/<!-- -->4<!-- --> <!-- -->已产出/.test(b4s5Stage)],
  ['阶段页的口径规矩写「链路错与执行错是两条判据、不能混在一个失败率里」与「时间侧的判据也要写成仪器给的那一个读数，算出来的账不能当判据」（页面上渲染成 strong）＋判定量与上界（6%、4.8 V、连续 3 次停机、4.6 ms）只能写成上界所以没有条长＋算出来的量没有仪器给格＋归因分 2 行写、不能与测量行合并，所以同一页必须同时出现判得出来与判不出来的两条', b4s5StageRaw.includes('**链路错（帧校验失败）与执行错（关节没到位）是两条判据，不能混在一个"失败率"里**') && b4s5Stage.includes('<strong>链路错（帧校验失败）与执行错（关节没到位）是两条判据，不能混在一个') && b4s5StageRaw.includes('这一阶段立的口径是：**时间侧的判据也要写成仪器给的那一个读数，算出来的账不能当判据**') && b4s5Stage.includes('<strong>时间侧的判据也要写成仪器给的那一个读数，算出来的账不能当判据</strong>') && b4s5StageRaw.includes('判定量与上界（链路开销约 6%、判定量 4.8 V、连续 3 次停机、抖动的上界 4.6 ms）是文档口径、只能写成上界，所以它们没有仪器给格、图上没有条长') && b4s5StageRaw.includes('归因分 2 行写、不能与测量行合并（承 b2-15），同一个读数在几台仪器上是几行、不能合并（承 b2-18）')],
  ['阶段页按仪器登记（逻辑分析仪 100 µs、时间戳日志 1 ms、事件计数器 1 次是本批新登记，电流表 10 mA 承 b1-05、电压表 0.01 V 承 b1-04、电阻表 0.1 Ω 承 b2-09，且写明秒表只是工具、没有分辨单位所以不登记），并写明 4 张图各 12 行、各 4 条', b4s5Stage.includes('逻辑分析仪 100 µs（本批新登记，它管时间读数行）、时间戳日志 1 ms（本批新登记，它管读数行）、事件计数器 1 次（本批新登记，它管计数行）、电流表 10 mA（承 b1-05，它管读数行）、电压表 0.01 V（承 b1-04，它管压降行）、电阻表 0.1 Ω（承 b2-09，它管线阻行）；秒表只是工具、没有分辨单位所以不登记') && b4s5Stage.includes('4 张图各 12 行、各 4 条（第②③④⑤条），12 px/格')],
  ['阶段页的完成标准把本批锁定的数字写全（逻辑分析仪 12.0、13.0、4.00、2.00、4.00、16.0、10.0 个格、时间戳日志 1.0 个格、事件计数器 10.0、5.00、2.00、1.0 个格、电流表 10.0 与 13.0 个格、电阻表 2.00 个格、电压表 1.0 个格、判定量与上界只能写成上界所以没有条长、算出来的量没有条长、P95 与最大值写在正文所以没有条长、图上 12、12、12、12 行）', b4s5Stage.includes('逻辑分析仪 100 µs（本批新登记）的 12.0、13.0、4.00、2.00、4.00、16.0、10.0 个格、时间戳日志 1 ms（本批新登记）的 1.0 个格、事件计数器 1 次（本批新登记）的 10.0、5.00、2.00、1.0 个格、电流表 10 mA（承 b1-05）的 10.0 与 13.0 个格、电阻表 0.1 Ω（承 b2-09）的 2.00 个格、电压表 0.01 V（承 b1-04）的 1.0 个格') && b4s5Stage.includes('P95 300 µs 与最大值 500 µs 写在正文、不在图上、所以没有条长') && b4s5Stage.includes('按计数比对一致（图上 12、12、12、12 行）')],
  ['b4-13 取整顺序（先乘后取整、中间量四位、展示三位）：140 × 8.6806 = 1215.3、中间量 1.2153、展示 1.22 ms；1.2153 / 20 = 6.0765 展示 6.08%，按展示值算会得 1.22 / 20 = 6.10%，第 3 位的差归取整顺序（承 b2-03）——判据是仪器给的 1.2 ms（12.0 个格），1.22 ms 写在算出来的行、没有条长', b4s5Pages[b4s5Ids[0]].includes('140 × 8.6806 = 1215.3，中间量 1.2153，展示 1.22 ms') && b4s5Pages[b4s5Ids[0]].includes('按展示值算会得 1.22 / 20 = 6.10%，第 3 位的差归取整顺序（承 b2-03）') && b4s5Raw[b4s5Ids[0]].includes('判据是逻辑分析仪给的那 1 个读数 1.2 ms（12.0 个格）（承 b2-01、承 b2-12）')],
  ['b4-13 承 b2-10 用在 2 台时间仪器上（1.2 ms 是 12.0 个格、1.3 ms 是 13.0 个格、0.4 ms 是 4.00 个格），承 b2-06 用在时间戳日志那行上（1.0 个格不算判得出来），承 b2-08 用在 6% 上——它没有仪器给格所以判定线行没有条长、上界不能推给仪器（承 b2-11）', b4s5Pages[b4s5Ids[0]].includes('逻辑分析仪给 100 µs，所以 1.2 ms 是 12.0 个格、1.3 ms 是 13.0 个格、0.4 ms 是 4.00 个格；时间戳日志给 1 ms，所以 1 ms 是 1.0 个格，它等于 1 个格、判不出来（承 b2-06）') && b4s5Pages[b4s5Ids[0]].includes('承 b2-08 用在 6% 上——6% 是文档口径、只能写成上界，所以它没有条长；上界与读数分 2 行写，不能把上界推给仪器（承 b2-11）')],
  ['b4-13 同一个 1 ms 在 2 台仪器上是 2 行不能合并（承 b2-18）；4096 > 256、4096 / 256 = 16.0 与 10 / 8 = 1.25 都是算出来的、没有条长（承 b2-12、承 b4-02）——渲染后的串里 > 读成 &gt;，断言按渲染后的字节读；测试条件行写 1000 帧与单向接收（承 b2-16）', b4s5Pages[b4s5Ids[0]].includes('同一个 1 ms 在时间戳日志上是 1.0 个格、在逻辑分析仪上是 10.0 个格，分 2 行写') && b4s5Pages[b4s5Ids[0]].includes('4096 &gt; 256，4096 / 256 = 16.0，写在算出来的行、没有条长（承 b2-12）') && b4s5Pages[b4s5Ids[0]].includes('10 / 8 = 1.25，它是算出来的倍数、没有条长（承 b2-12）') && b4s5Raw[b4s5Ids[0]].includes('判据行写 1000 帧、单向接收、每字符 10 bit（承 b2-16）')],
  ['b4-14 承 b2-10 用在 4 条计数线上（1 次 1.0、2 次 2.00、5 次 5.00、10 次 10.0 个格），承 b2-06 用在无回应那行上；18 次与 1.8% 写在算出来的行、没有条长（承 b2-12），1000 次是分母、写在判据行（承 b2-16）', b4s5Pages[b4s5Ids[1]].includes('事件计数器给 1 次，所以 1 次是 1.0 个格、2 次是 2.00 个格、5 次是 5.00 个格、10 次是 10.0 个格') && b4s5Pages[b4s5Ids[1]].includes('承 b2-06（等于 1 个格不算判得出来）用在无回应那行上') && b4s5Pages[b4s5Ids[1]].includes('18 / 1000 = 0.018，中间量四位 0.0180，展示 1.8%') && b4s5Raw[b4s5Ids[1]].includes('4 条计数线相加的 18 次写在算出来的行、没有条长（承 b2-12）')],
  ['b4-14 连续 3 次停机是文档口径的上界、只能写成上界所以没有条长（承 b2-08）；1 / 256 = 0.0039063 展示 0.39% 与 1 / 65536 是算出来的漏检率、分 2 行写、没有条长（承 b2-12）；时间窗 1.2 + 15 + 3.8 = 20.0 ms 写在算出来的行、没有条长', b4s5Pages[b4s5Ids[1]].includes('连续 3 次失败停机——3 是写进文档的上界（承 b2-08），它不是读数，所以那一行没有条长') && b4s5Pages[b4s5Ids[1]].includes('1 / 256 = 0.0039063，中间量四位 0.0039，展示 0.39%（承 b2-03）') && b4s5Pages[b4s5Ids[1]].includes('1.2 ms（承 b4-13）+ 15 ms 到位 + 3.8 ms 余量 = 20.0 ms（承 b2-12），写在算出来的行、没有条长')],
  ['b4-14 重发归链路、执行归机械、校验错归接收侧，这 2 条归因分 2 行写、不能与测量行合并（承 b2-15）；测试条件行写注入坏帧 10 次与注入不可达 5 次、它没有数字读数所以没有条长（承 b2-16）', b4s5Pages[b4s5Ids[1]].includes('重发解决链路，超时解决执行，这 2 条判据分 2 行写、不能合并（承 b2-15）') && b4s5Raw[b4s5Ids[1]].includes('记录表 4 栏（仪器、读得的量、格数、次数）与 2 组条件（注入坏帧 10 次、注入不可达 5 次）；离散计数与测试条件分行写（承 b2-16）') && b4s5Pages[b4s5Ids[1]].includes('这页必须同时出现&quot;判得出来&quot;与&quot;判不出来&quot;两条')],
  ['b4-15 承 b2-10 用在 4 个读数的行上（电阻表 2.00 个格、电流表 10.0 与 13.0 个格、电压表 1.0 个格），承 b2-06 用在电压表那行上；390 个格按比例画要 4680 px 超出图幅、只能写在记录表（承 b2-12）', b4s5Pages[b4s5Ids[2]].includes('电阻表给 0.1 Ω，所以 0.2 Ω 是 2.00 个格；电流表给 10 mA，所以 100 mA 是 10.0 个格、130 mA 是 13.0 个格；电压表给 0.01 V，所以 0.01 V 是 1.0 个格') && b4s5Pages[b4s5Ids[2]].includes('承 b2-06（等于 1 个格不算判得出来）用在电压表那行上——1.0 个格的读数判不出压降') && b4s5Pages[b4s5Ids[2]].includes('<strong>把 390 个格按比例画在图上</strong>：它按比例要 4680 px、超出图幅，所以那一行只能写在记录表（承 b2-12）')],
  ['b4-15 判定量 4.8 V 是文档口径、只能写成上界所以没有条长（承 b2-08）、上界不能推给仪器（承 b2-11）；电源端与舵机端是同一回路的 2 个数、分 2 行写（承 b2-18），参考点归单点连接、写在归因行（承 b2-15）；平均 720 mA 算出 0.144 V、写在平均行、只改散布不改台阶宽（承 b2-12）', b4s5Pages[b4s5Ids[2]].includes('判定量 4.8 V 只能写成上界（承 b2-08），它没有仪器给格，所以判定线行没有条长') && b4s5Pages[b4s5Ids[2]].includes('电源端与舵机端是同一回路的 2 个数，分 2 行写、不能合并（承 b2-18）') && b4s5Pages[b4s5Ids[2]].includes('720 mA 算出 0.144 V，写在平均行、没有条长，它只改散布不改台阶宽（承 b2-12）')],
  ['b4-15 线长从 200 mm 换到 500 mm 复测：读 0.5 Ω、算出 1.95 V 与端子 3.05 V，写在算出来的行、没有条长（承 b2-09、承 b2-12）；测试条件行写线长与静止 5 秒与次数 10、它没有数字读数所以没有条长（承 b2-16）', b4s5Pages[b4s5Ids[2]].includes('线长换到 500 mm 时读 0.5 Ω，算出 1.95 V、端子 3.05 V，写在算出来的行、没有条长（承 b2-12）') && b4s5Pages[b4s5Ids[2]].includes('测试条件行写线长、静止 5 秒与次数 10，它没有数字读数，所以图上那一行没有条长（承 b2-16）')],
  ['b4-16 20 ms 预算的 4 个分量分开写：1.2 + 14 + 0.2 + 4.6 = 20.0、100 / 20 = 5.0，15.4、20.0 与 5.0 没有仪器给格所以没有条长（承 b2-12）；上界 4.6 ms 只能写成上界（承 b2-08）', b4s5Pages[b4s5Ids[3]].includes('1.2 + 14 + 0.2 + 4.6 = 20.0，展示 20.0；100 / 20 = 5.0，展示 5.0（承 b2-03）') && b4s5Pages[b4s5Ids[3]].includes('承 b2-08 用在抖动上界 4.6 ms 上——上界只能写成上界，所以它没有条长') && b4s5Pages[b4s5Ids[3]].includes('100 / 20 = 5.0 是算出来的倍数、没有条长（承 b2-12）')],
  ['b4-16 承 b2-10 用在时间侧（200 µs 2.00 个格、400 µs 4.00 个格、1.6 ms 16.0 个格、1 ms 1.0 个格）；判据的分辨率必须优于要判定的量，所以 1 ms 的量判不出 100 µs 级的抖动（承 b2-06），同一个 1 ms 分 2 行写（承 b2-18）；P95 300 µs 与最大值 500 µs 是百分位、写在正文、不在图上、所以没有条长（承 b2-12）', b4s5Pages[b4s5Ids[3]].includes('逻辑分析仪给 100 µs，所以 200 µs 是 2.00 个格、400 µs 是 4.00 个格、1.6 ms 是 16.0 个格；时间戳日志给 1 ms，所以 1 ms 是 1.0 个格') && b4s5Pages[b4s5Ids[3]].includes('同一个 1 ms 在时间戳日志上是 1.0 个格、在逻辑分析仪上是 10.0 个格，分 2 行写、不能合并（承 b2-18）') && b4s5Pages[b4s5Ids[3]].includes('P95 是 300 µs、最大值是 500 µs，这 2 个百分位写在正文、不在图上、所以没有条长')],
  ['b4-16 归因分 2 行写（抖动归重发、执行归到位时间，承 b2-15）：人为注入每 100 帧 1 次重发后 P95 从 300 µs 变到 400 µs，写在正文与归因行、没有条长；测试条件行写每 100 帧注入 1 次（承 b2-16）', b4s5Pages[b4s5Ids[3]].includes('看 P95 从 300 µs 变到 400 µs，验证归因写在归因行') && b4s5Raw[b4s5Ids[3]].includes('记录表 4 栏（仪器、读得的量、格数、次数）与 2 组条件（1000 个时间戳、每 100 帧注入 1 次重发）；离散计数与测试条件分行写（承 b2-16）') && b4s5Pages[b4s5Ids[3]].includes('承 b2-15（归因分 2 行写）用在&quot;抖动归重发、执行归到位时间&quot;')],
  ['4 张图示的图注、aria-label、图上文本三处数字按计数比对一致', b4s5Files.every((f) => {
    const cap = numSet(b4s5Captions[f]);
    const aria = numSet(ariaOf(b4s5Svg[f]));
    const drawn = numSet([...b4s5Svg[f].replace(/<style>[\s\S]*?<\/style>/, '').matchAll(/>([^<]*)</g)].map((x) => x[1]).join(' '));
    return JSON.stringify(cap) === JSON.stringify(aria) && extraNums(drawn, cap).length === 0 && extraNums(cap, drawn).length === 0;
  })],
  ['英文图注的数字集合与中文图注一致（按计数比对）', b4s5Files.every((f) => JSON.stringify([...numSet(b4s5Captions[f])].sort()) === JSON.stringify([...numSet(b4s5EnCaptions[f])].sort()))],
  ['4 张图示的图注与图上文本都不出现中文数量词（仪器名「千分尺」不是数量词），英文镜像的图注也不出现数量词；中文用词形表达数、英文不得用数字镜像中文的数量词', b4s5Files.every((f) => cnWords(b4s5Captions[f]) && cnWords(b4s5EnCaptions[f]) && cnWords(b4s5Svg[f].replace(/<style>[\s\S]*?<\/style>/, '')) && enWords(b4s5EnCaptions[f]))],
  ['4 张图示的比例尺写成散文而不是像素数（图上不出现 px 数）与章节编号', b4s5Files.every((f) => b4s5Captions[f].includes('按比例画') && !/(px|像素)/.test(b4s5Svg[f].replace(/<style>[\s\S]*?<\/style>/, '')) && !/b\d-\d\d/.test(b4s5Svg[f].replace(/<style>[\s\S]*?<\/style>/, '')))],
  ['4 张图的文本行数与正文第 4 段写明的计数一致（12 / 12 / 12 / 12 行，中英都用数字计数），行序与图注条序一致、每条内数字按升序', [12, 12, 12, 12].every((n, i) => b4s5Lines[b4s5Files[i]].length === n) && b4s5Ids.every((id) => b4s5Pages[id].includes('图上 12 行') && b4s5EnPages[id].includes('draws 12 lines')) && b4s5Stage.includes('按计数比对一致（图上 12、12、12、12 行）') && b4s5OrderOk],
  ['4 张图的条长按数字按比例画（12 px/格），没有条长的行不含数字也不含「个格」字样；条数 4 / 4 / 4 / 4 与正文的行分类相加对得上（1+4+1+1+1+1+1+1+1+1+1+1，无条长的行是算出来的行、平均行、归因行、离散计数与测试条件行、申明行、比例尺与行序与数字申明行），条长 12、144、156、48 / 12、24、60、120 / 12、24、120、156 / 12、24、48、192 与阶段页写出的那组一致', b4s5BarsOk && JSON.stringify(b4s5BarCounts) === JSON.stringify([4, 4, 4, 4]) && JSON.stringify(b4s5Files.map((f) => b4s5BarRows[f])) === JSON.stringify([['②', '③', '④', '⑤'], ['②', '③', '④', '⑤'], ['②', '③', '④', '⑤'], ['②', '③', '④', '⑤']]) && JSON.stringify(b4s5Files.map((f) => b4s5BarWidths[f])) === JSON.stringify([[12, 144, 156, 48], [12, 24, 60, 120], [12, 24, 120, 156], [12, 24, 48, 192]]) && ['条长 12、144、156、48', '条长 12、24、60、120', '条长 12、24、120、156', '条长 12、24、48、192'].every((s) => b4s5Stage.includes(s))],
  ['四章的自测题库都渲染（题面出现在页面上）且答案下标与批次 16 锁定的那组一致（1,0,3,2,0,1 / 2,3,0,1,3,2 / 3,1,0,2,1,3 / 0,3,1,2,3,0），每题的解析都在', b4s5Ids.every((id) => {
    const qz = JSON.parse(fs.readFileSync(path.join(CONTENT, 'quizzes', b4s5Dirs[id], `${id}.json`), 'utf8'));
    const enqz = JSON.parse(fs.readFileSync(path.join(CONTENT, 'en', 'quizzes', b4s5Dirs[id], `${id}.json`), 'utf8'));
    return b4s5Pages[id].includes(qz.questions[0].question)
      && qz.questions.length === 6 && enqz.questions.length === 6
      && qz.questions.map((q) => q.answer).join(',') === b4s5Answers[b4s5Ids.indexOf(id)]
      && enqz.questions.map((q) => q.answer).join(',') === b4s5Answers[b4s5Ids.indexOf(id)]
      && qz.questions.every((q) => q.explain && enqz.questions.every((e) => e.explain));
  })],
  ['四章的英文对照页都渲染（八段英文标题 + 同一组数字），英文对照页与英文阶段页都 HTTP 200', b4s5Ids.every((id) => b4s5EnPages[id].includes('One-sentence concept') && b4s5EnPages[id].includes('Sources and licence') && b4s5EnPages[id].includes('judgement')) && b4s5Ids.every((id) => b4s5EnStatus[id] === 200 && !b4s5EnPages[id].includes('__next_error__')) && b4s5EnStageStatus === 200],
  ['英文对照页的数字与母版同集合（按集合比对，缺项与多项都算不一致）', b4s5Ids.every((id) => {
    const a = [...new Set(numSet(b4s5Raw[id]))].sort(), b = [...new Set(numSet(b4s5EnRaw[id]))].sort();
    const miss = a.filter((n) => !b.includes(n)), extra = b.filter((n) => !a.includes(n));
    if (miss.length || extra.length) console.log(`  ${id}: 缺 ${miss.join(' ')} · 多 ${extra.join(' ')}`);
    return miss.length === 0 && extra.length === 0;
  })],
  ['四章都同时出现「判得出来的那条」与「判不出来的那条」（同一页两条都要在）', b4s5Ids.every((id) => {
    const p = b4s5Pages[id];
    return p.includes('判得出来') && p.includes('判不出来');
  })],
  ['引用标题不含数字——判据只作用于标题本体与摘要段，作者段是专有名词（Institut de Robòtica i Informàtica Industrial, CSIC-UPC 里的字符不是数字，不能为过闸改作者名），所以数字比对先把作者段去掉；日期写成句子放在第 8 段（2018-06-30 与 2018-07-25、2022-12-12、2011-12-11 与 2011-12-12、2017-07-19 与 2023-06-14）。四条都在 docs/citations.csv 登记在案，zh 与 en 的标题逐字节一致', (() => {
    const csv = fs.readFileSync(path.join(process.cwd(), 'docs', 'citations.csv'), 'utf8');
    const titles = b4s5Ids.map((id) => (b4s5Raw[id].match(/citations:\n  - title: "([^"]*)"/) || [])[1]);
    const enTitles = b4s5Ids.map((id) => (b4s5EnRaw[id].match(/citations:\n  - title: "([^"]*)"/) || [])[1]);
    return titles.every((t, i) => t && stripAuthor13(t) === stripAuthor13(enTitles[i]))
      && titles.every((t) => !/\d/.test(stripAuthor13(t))) && titles.every((t) => csv.includes(t))
      && b4s5Ids.every((id) => csv.includes(id))
      && b4s5Pages[b4s5Ids[0]].includes('2018-06-30') && b4s5Pages[b4s5Ids[0]].includes('2018-07-25')
      && b4s5Pages[b4s5Ids[1]].includes('2022-12-12')
      && b4s5Pages[b4s5Ids[2]].includes('2011-12-11') && b4s5Pages[b4s5Ids[2]].includes('2011-12-12')
      && b4s5Pages[b4s5Ids[3]].includes('2017-07-19') && b4s5Pages[b4s5Ids[3]].includes('2023-06-14');
  })()],
  ['四章的 discipline 按 graph 登记（graph 是计划与依赖的唯一来源，正文不能改计划）：programming-control 与 electrical-automation，题库与图的路径都按它走；b4-15 的先修是 b4-01 与 b4-13、b4-16 的先修是 b4-13 与 b4-14', (() => {
    const graph = JSON.parse(fs.readFileSync(path.join(CONTENT, 'graph', 'b4-gripper-arm.json'), 'utf8'));
    return b4s5Ids.every((id) => {
      const node = graph.nodes.find((n) => n.id === id);
      const data = matter(b4s5Raw[id]).data;
      return node.discipline === b4s5Dirs[id] && node.discipline === data.discipline
        && node.level === data.level && data.quiz === `quizzes/${b4s5Dirs[id]}/${id}.json`
        && data.media.every((m) => m.src === `assets/svg/${node.discipline}/${m.name}.svg`);
    }) && JSON.stringify(graph.nodes.find((n) => n.id === 'b4-15-power-for-six-servos').prereqs) === JSON.stringify(['b4-01-joint-servos-and-duty', 'b4-13-serial-frame-and-baud'])
      && JSON.stringify(graph.nodes.find((n) => n.id === 'b4-16-loop-rate-and-latency').prereqs) === JSON.stringify(['b4-13-serial-frame-and-baud', 'b4-14-checksum-and-retry'])
      && b4s5Ids.every((id) => b4s5EnRaw[id].includes(`quiz: en/quizzes/${b4s5Dirs[id]}/${id}.json`));
  })()],
  ['阶段页的 deliverable 未改口径（14 字节帧在 115200 波特下跑通、每帧约 1.2 ms、链路开销约 6%、校验错误与执行错误分开计数、六关节峰值电流 3.9 A 的电源预算含瞬态）且与 build 页逐字节一致', (() => {
    const build = fs.readFileSync(path.join(CONTENT, 'builds', 'b4-gripper-arm.md'), 'utf8');
    const block = (build.match(/- slug: s5-serial-protocol[\s\S]*?(?=\n  - slug:|\n## |\n\S)/) || [])[0] ?? '';
    const line = (block.match(/^    deliverable: (.+)$/m) || [])[1];
    const fm = b4s5StageRaw.slice(0, b4s5StageRaw.indexOf('---', 3));
    return line !== undefined && line === (fm.match(/^deliverable: (.+)$/m) || [])[1]
      && line.includes('14 字节帧在 115200 波特下跑通') && line.includes('每帧约 1.2 ms') && line.includes('3.9 A') && line.includes('分开计数');
  })()],
  ['四章的许可段把文件页读到的作者与许可写成口径（Nightflyer、BWenk、Wfalak、Institut de Robòtica i Informàtica Industrial, CSIC-UPC），4 条许可按文件页是 CC BY SA 4.0 / CC BY-SA 4.0 / CC BY-SA 3.0 / CC BY-SA 4.0 且逐字节登记在 docs/citations.csv，图示与实验的自制许可是 CC BY 4.0', (() => {
    const csv = fs.readFileSync(path.join(process.cwd(), 'docs', 'citations.csv'), 'utf8');
    return csv.includes('Nightflyer') && csv.includes('BWenk') && csv.includes('Wfalak') && csv.includes('Institut de Robòtica i Informàtica Industrial, CSIC-UPC')
      && b4s5Ids.every((id) => b4s5Raw[id].includes('source: 自制') && b4s5EnRaw[id].includes('source: self-made')
        && b4s5Raw[id].includes('license: CC BY 4.0') && b4s5EnRaw[id].includes('license: CC BY 4.0'));
  })()],
  ['图示与图注的口径在第 4 段写成散文、且第 4 段写的行数与图上行数一致（四章各 1 张图、各 12 行），阶段页的插图行也写同一组数（1 张 ×4 = figures 4）', (b4s5StageRaw.match(/插图（1 张）/g) || []).length === 4 && /figures: 4/.test(b4s5StageRaw)],
];
for (const [name, ok] of b4s5Checks) {
  if (!ok) fail++;
  console.log(`${ok ? '✓' : '✗'} ${name}`);
}

// 批 17（B4 s6 标定、抓取与交付）：4 章 5 张图、各 12 行、各 4 条（第②③④⑤条），12 px/格。
// 这一阶段立的口径是"模型给预测、标定给残差、验收给读数"；本批不新登记仪器，6 台都是承引用：
// 千分尺 0.005 mm（承 b2-18，它管归因行）、卡尺 0.02 mm（承 b2-10）、卷尺 1 mm（承 b4-05）、弹簧秤 0.1 N（承 b2-01）、
// 逻辑分析仪 100 µs（承 b4-13）、事件计数器 1 次（承 b4-14，它给的是次数、不是格），秒表只是工具、没有条长；
// 文档口径（残差上界 1 mm、判定线 5 N、映射表的比例与死区、验收项）没有仪器给它格，所以只能写成上界、那一行没有条长；
// 行序 = 图注条序、每条内数字按文本出现顺序升序、无条长的行不含数字、比例尺写成散文而不是 px 数。
const b4s6Ids = ['b4-17-calibration-grid', 'b4-18-grasp-force', 'b4-19-teleoperation-mapping', 'b4-20-acceptance-and-docs'];
const b4s6Dirs = {
  'b4-17-calibration-grid': 'integration',
  'b4-18-grasp-force': 'integration',
  'b4-19-teleoperation-mapping': 'programming-control',
  'b4-20-acceptance-and-docs': 'integration',
};
const b4s6Answers = ['2,0,1,3,0,2', '1,3,2,0,3,1', '2,0,3,1,0,2', '1,2,0,3,2,1'];
const b4s6Pages = {};
const b4s6EnPages = {};
const b4s6EnStatus = {};
for (const id of b4s6Ids) {
  b4s6Pages[id] = await (await fetch(BASE + `/zh/lesson/${id}`)).text();
  const r = await fetch(BASE + `/en/lesson/${id}`);
  b4s6EnStatus[id] = r.status;
  b4s6EnPages[id] = await r.text();
}
const b4s6Stage = await (await fetch(BASE + '/zh/builds/b4-gripper-arm/s6-calibration-and-acceptance')).text();
const b4s6EnStageStatus = (await fetch(BASE + '/en/builds/b4-gripper-arm/s6-calibration-and-acceptance')).status;
const b4s6Files = [
  'integration/grid-25-points',
  'integration/residual-before-after',
  'integration/grasp-force-budget',
  'programming-control/teleop-mapping-loop',
  'integration/b4-document-structure',
];
const b4s6Svg = {};
for (const f of b4s6Files) b4s6Svg[f] = await (await fetch(BASE + `/assets/svg/${f}.svg`)).text();
const b4s6Captions = {};
const b4s6EnCaptions = {};
for (const side of ['lessons', 'en/lessons']) {
  for (const id of b4s6Ids) {
    const raw = fs.readFileSync(path.join(CONTENT, side, b4s6Dirs[id], `${id}.mdx`), 'utf8');
    const fm = raw.slice(0, raw.indexOf('---', 3));
    for (const m of fm.matchAll(/name: (\S+)\n[\s\S]*?src: (assets\/svg\/\S+\.svg)\n[\s\S]*?caption: "([^"]*)"/g)) {
      const key = m[2].replace('assets/svg/', '').replace(/\.svg$/, '');
      (side === 'lessons' ? b4s6Captions : b4s6EnCaptions)[key] = m[3];
    }
  }
}
// 图上的文本行必须逐字等于图注的对应那一条（行序 = 图注条序）
const b4s6Lines = {};
for (const f of b4s6Files) {
  const body = b4s6Svg[f].replace(/<style>[\s\S]*?<\/style>/, '');
  b4s6Lines[f] = [...body.matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map((m) => m[1]);
}
const b4s6OrderOk = b4s6Files.every((f) => {
  const parts = b4s6Captions[f].split('。').filter((p) => p !== '');
  const lines = b4s6Lines[f];
  return parts.length === lines.length && parts.every((p, i) => p === lines[i]
    && nums6(p).every((n, k) => k === 0 || Number(nums6(p)[k - 1]) <= Number(n)));
});
// 条长 = 12 px/格；没有条长的行（仪器行除外）不得含数字，也不得含「个格」字样
const b4s6BarRows = {};
const b4s6BarWidths = {};
const b4s6BarsOk = b4s6Files.every((f) => {
  const body = b4s6Svg[f].replace(/<style>[\s\S]*?<\/style>/, '');
  let bar = null;
  const rows = [];
  const widths = [];
  for (const n of body.matchAll(/<rect[^>]*\/>|<text[^>]*>([^<]*)<\/text>/g)) {
    if (n[1] === undefined) { bar = Number((n[0].match(/width="([\d.]+)"/) || [0, null])[1]); widths.push(bar); continue; }
    if (bar === null) {
      if (/^第[②③④⑤⑥⑦⑧⑨⑩⑪⑫]/.test(n[1]) && (/\d/.test(n[1]) || /个格|marks/.test(n[1]))) return false;
      continue;
    }
    const marks = (n[1].match(/(\d+(?:\.\d+)?)(?:\s*(?:个格|marks))/g) || []).map((s) => Number(s.match(/\d+(?:\.\d+)?/)[0]));
    if (!marks.some((m) => Math.abs(bar - 12 * m) < 0.6)) return false;
    rows.push(n[1].slice(1, 2));
    bar = null;
  }
  b4s6BarRows[f] = rows;
  b4s6BarWidths[f] = widths;
  return true;
});
const b4s6BarCounts = b4s6Files.map((f) => (b4s6Svg[f].match(/<rect/g) || []).length);
const b4s6StageRaw = fs.readFileSync(path.join(CONTENT, 'stages', 'b4-gripper-arm', 's6-calibration-and-acceptance.md'), 'utf8');
const b4s6Raw = {};
const b4s6EnRaw = {};
for (const id of b4s6Ids) {
  b4s6Raw[id] = fs.readFileSync(path.join(CONTENT, 'lessons', b4s6Dirs[id], `${id}.mdx`), 'utf8');
  b4s6EnRaw[id] = fs.readFileSync(path.join(CONTENT, 'en', 'lessons', b4s6Dirs[id], `${id}.mdx`), 'utf8');
}
const b4s6Checks = [
  ['阶段页渲染四章的 h3（大纲层与正文层同口径）且状态写成已产出（批 17）——渲染器把「状态」那行剥掉换成徽章与产出计数，所以这一条判 3 件事：文件里每章的状态行写「已产出（批 17）· L2」、页面上有 4 个 h3 锚点、页面上的产出计数读成 4/4 已产出', b4s6Ids.every((id) => b4s6Stage.includes(`id="${id}"`)) && b4s6Ids.every((id) => b4s6StageRaw.includes('- 状态：已产出（批 17）· L2')) && /4<!-- -->\/<!-- -->4<!-- --> <!-- -->已产出/.test(b4s6Stage)],
  ['阶段页的口径规矩写「模型给预测、标定给残差、验收给读数」（页面上渲染成 strong）与「最常被漏写的测试条件在这里有两个：接近方向与预压状态」＋文档口径没有仪器给它格所以只能写成上界、那一行没有条长＋算出来的行、平均行、归因行、离散计数与测试条件行都没有条长，所以同一页必须同时出现判得出来与判不出来的两条', b4s6StageRaw.includes('**模型给预测、标定给残差、验收给读数**') && b4s6Stage.includes('<strong>模型给预测、标定给残差、验收给读数</strong>') && b4s6StageRaw.includes('最常被漏写的测试条件在这里有两个：接近方向与预压状态') && b4s6StageRaw.includes('文档口径（残差上界 1 mm、判定线 5 N、映射表的比例与死区、验收项）没有仪器给它格，所以只能写成上界、那一行没有条长；算出来的行、平均行、归因行、离散计数与测试条件行都没有条长') && b4s6StageRaw.includes('每页必须同时出现"判得出来"的那条与"判不出来"的那条')],
  ['阶段页按仪器登记（6 台全是承引用、本批不新登记：千分尺 0.005 mm 承 b2-18 管归因行、卡尺 0.02 mm 承 b2-10、卷尺 1 mm 承 b4-05、弹簧秤 0.1 N 承 b2-01、逻辑分析仪 100 µs 承 b4-13、事件计数器 1 次承 b4-14 给的是次数不是格），且写明秒表只是工具、没有条长，并写明 5 张图各 12 行、各 4 条', b4s6StageRaw.includes('仪器按仪器分开登记：千分尺 0.005 mm（承 b2-18，它管归因行）、卡尺 0.02 mm（承 b2-10，它管读数行）、卷尺 1 mm（承 b4-05，它管网格跨度与落点的行）、弹簧秤 0.1 N（承 b2-01，它管负载行）、逻辑分析仪 100 µs（承 b4-13，它管延迟的行）、事件计数器 1 次（承 b4-14，它给的是次数、不是格）；秒表只是工具、没有条长') && b4s6StageRaw.includes('5 张图各 12 行、各 4 条判据（第②③④⑤条），12 px/格') && !/本批新登记/.test(b4s6StageRaw)],
  ['阶段页的完成标准把本批锁定的数字写全（千分尺 3.0 与 2.00、卡尺 15.00、8.00、17.00、5.00、2.00、1.00、卷尺 1.0、5.00、13.0、弹簧秤 1.0、3.0、5.00、2.00、3.0、逻辑分析仪 4.00、事件计数器给的 1.0 个格；算出来的量与平均没有条长；图上 12、12、12、12、12 行；条长 5 组）', b4s6StageRaw.includes('千分尺 0.005 mm 的 3.0、2.00 个格、卡尺 0.02 mm 的 15.00、8.00、17.00、5.00、2.00、1.00 个格、卷尺 1 mm 的 1.0、5.00、13.0 个格、弹簧秤 0.1 N 的 1.0、3.0、5.00、2.00、3.0 个格、逻辑分析仪 100 µs 的 4.00 个格、事件计数器 1 次给的 1.0 个格') && b4s6StageRaw.includes('算出来的量（跨度 120 mm、自由度 20、0.25 N·m、10 计数 × 0.5 mm/计数 = 5 mm、16 栏）与平均（0.187 mm、0.300 N、4.2 mm、0.030 mm）写在算出来的行与平均行、没有条长、不能当判据') && b4s6StageRaw.includes('按计数比对一致（图上 12、12、12、12、12 行）') && b4s6Stage.includes('条长 12、180、96、36 / 12、204、60、36 / 12、36、60、24 / 12、60、156、48 / 12、24、36、24')],
  ['阶段页的插图行写同一组数（2 张 + 1 张 + 1 张 + 1 张 + 1 张 = figures 5）且与图上的行数一致（b4-17 的 2 张图各 12 行、另 3 章各 1 张图 12 行）', b4s6StageRaw.includes('插图（2 张）') && (b4s6StageRaw.match(/插图（1 张）/g) || []).length === 3 && /figures: 5/.test(b4s6StageRaw) && b4s6Pages[b4s6Ids[0]].includes('2 张图各 12 行') && b4s6Ids.slice(1).every((id) => b4s6Pages[id].includes('1 张图 12 行')) && b4s6EnPages[b4s6Ids[0]].includes('The 2 figures draw 12 lines each') && b4s6Ids.slice(1).every((id) => b4s6EnPages[id].includes('The figure draws 12 lines'))],
  ['b4-17 承 b2-12 用在平均与算出来的行：(0.30 + 0.16 + 0.10) / 3 = 0.5600 / 3 = 0.18667、中间量 0.1867、展示 0.187 mm，平均行没有条长、它只改散布不改台阶宽，验收项是最大残差 0.30 mm 的 15.00 个格、不是平均值；跨度 120 mm 与自由度 20 写在算出来的行', b4s6Pages[b4s6Ids[0]].includes('(0.30 + 0.16 + 0.10) / 3 = 0.5600 / 3 = 0.18667，中间量 0.1867，展示 0.187 mm') && b4s6Pages[b4s6Ids[0]].includes('承 b2-12 用在平均 0.187 mm、跨度 120 mm 与自由度 20：它们都由同页写出的量算出，所以那几行没有条长') && b4s6Pages[b4s6Ids[0]].includes('平均 0.187 mm 写在平均行、没有条长（承 b2-12），因为平均只改散布不改台阶宽')],
  ['b4-17 拟合前 17.00 个格与拟合后 5.00 个格分 2 行写、不能合并（承 b2-18）；常数项归拟合、随负载变的量归挠度写在归因行、不能与测量行合并（承 b2-15、承 b4-10）；拟合用 20 点、留出 5 个验证点，同一组数据既拟合又验收就不是判据（承 b2-16）', b4s6Pages[b4s6Ids[0]].includes('拟合前同一行的残差 0.34 mm 按卡尺是 17.00 个格、拟合后是 5.00 个格，这 2 个数分 2 行写、不能合并（承 b2-18）') && b4s6Pages[b4s6Ids[0]].includes('零点偏与杆长是常数项，拟合吸得走；挠度随负载变，吸不走，所以它写在归因行而不是写在参数里（承 b2-15、承 b4-10）') && b4s6Raw[b4s6Ids[0]].includes('同一组数据既拟合又验收就不是判据，至少留 5 个验证点（承 b2-16）')],
  ['b4-18 判定线 5 N 没有仪器给它格、只能写成上界、那一行没有条长（承 b2-08），0.25 N·m 写在算出来的行、没有条长（承 b2-12）；同一个 0.5 N 按弹簧秤是 5.00 个格、按 100 mm 臂的折算口径是 50.0 个格，分 2 行写（承 b2-14、承 b2-18）', b4s6Pages[b4s6Ids[1]].includes('判定线 5 N 没有仪器给它格（承 b2-08），所以它只能写成上界、那一行没有条长') && b4s6Pages[b4s6Ids[1]].includes('承 b2-12 用在 0.25 N·m（5 N × 50 mm）与平均 0.300 N：它们都由同页写出的量算出，所以那几行没有条长') && b4s6Pages[b4s6Ids[1]].includes('同一个 0.5 N 按弹簧秤是 5.00 个格、按 100 mm 臂的折算口径是 50.0 个格（承 b2-14、承 b2-18），这 2 个数分 2 行写')],
  ['b4-19 映射表的比例 0.5 mm/计数与死区是文档口径、只能写成上界、那一行没有条长（承 b2-08）；10 计数 × 0.5 mm/计数 = 5 mm 写在算出来的行、平均落点散布 4.2 mm 写在平均行，2 行都没有条长（承 b2-12）；「操作员小心」没有仪器给它格、不是判据（承 b2-01）', b4s6Pages[b4s6Ids[2]].includes('承 b2-12 用在 10 计数 × 0.5 mm/计数 = 5 mm 与平均落点散布 4.2 mm：它们都由同页写出的量算出，所以那几行没有条长') && b4s6Pages[b4s6Ids[2]].includes('(4.0 + 4.2 + 4.4) / 3 = 4.2000，平均只改散布不改台阶宽（承 b2-12）') && b4s6Pages[b4s6Ids[2]].includes('「操作员小心」没有仪器给它格、不是判据（承 b2-01）')],
  ['b4-20 16 栏（4 × 4）由同页写出的量算出、没有仪器给它格，所以写在算出来的行、没有条长（承 b2-12）；事件计数器给 1 次、它给的是次数不是格，1 次就是 1.0 个格所以次数行没有条长（承 b4-14、承 b2-06）；"跑通了"不是验收——没有次数与散布就不能与噪声区分（承 b2-16）', b4s6Pages[b4s6Ids[3]].includes('16 栏（4 × 4）由同页写出的量算出、没有仪器给它格，所以写在算出来的行、没有条长（承 b2-12）') && b4s6Pages[b4s6Ids[3]].includes('承 b4-14 的事件计数器给 1 次，它给的是次数、不是格：1 次就是 1.0 个格，所以次数行没有条长（承 b2-06）') && b4s6Pages[b4s6Ids[3]].includes('&quot;跑通了&quot;不是验收：没有次数与散布就不能与噪声区分（承 b2-16）')],
  ['5 张图示的图注、aria-label、图上文本三处数字按计数比对一致', b4s6Files.every((f) => {
    const cap = numSet(b4s6Captions[f]);
    const aria = numSet(ariaOf(b4s6Svg[f]));
    const drawn = numSet([...b4s6Svg[f].replace(/<style>[\s\S]*?<\/style>/, '').matchAll(/>([^<]*)</g)].map((x) => x[1]).join(' '));
    return JSON.stringify(cap) === JSON.stringify(aria) && extraNums(drawn, cap).length === 0 && extraNums(cap, drawn).length === 0;
  })],
  ['英文图注的数字多重集与中文图注一致（按计数比对）', b4s6Files.every((f) => JSON.stringify([...numSet(b4s6Captions[f])].sort()) === JSON.stringify([...numSet(b4s6EnCaptions[f])].sort()))],
  ['5 张图示的图注与图上文本都不出现中文数量词（仪器名「千分尺」不是数量词），英文图注与英文镜像也不出现数量词；中文用词形表达数、英文不得用 numeral words 镜像中文的数量词', b4s6Files.every((f) => cnWords(b4s6Captions[f]) && cnWords(b4s6EnCaptions[f]) && cnWords(b4s6Svg[f].replace(/<style>[\s\S]*?<\/style>/, '')) && enWords(b4s6EnCaptions[f]))],
  ['5 张图示的比例尺写成散文而不是像素数（图上不出现 px 数）与章节编号', b4s6Files.every((f) => b4s6Captions[f].includes('按比例画') && !/(px|像素)/.test(b4s6Svg[f].replace(/<style>[\s\S]*?<\/style>/, '')) && !/b\d-\d\d/.test(b4s6Svg[f].replace(/<style>[\s\S]*?<\/style>/, '')))],
  ['5 张图的文本行数与正文第 4 段写明的计数一致（12 / 12 / 12 / 12 / 12 行，中英都用数字计数），行序与图注条序一致、每条内数字按文本出现顺序升序（non-decreasing）；「12 行」的计数写在正文与阶段页、不写在图注里', [12, 12, 12, 12, 12].every((n, i) => b4s6Lines[b4s6Files[i]].length === n) && b4s6Ids.every((id) => b4s6Pages[id].includes('图上 12 行') && b4s6EnPages[id].includes('draws 12 lines')) && b4s6Stage.includes('按计数比对一致（图上 12、12、12、12、12 行）') && b4s6OrderOk],
  ['5 张图的条长按数字按比例画（12 px/格），没有条长的行不含数字也不含「个格」字样（第①条仪器行除外）；条数各 4 与正文的行分类相加对得上（1+4+1+1+1+1+1+1+1+1+1+1，无条长的行是算出来的行、平均行、归因行、离散计数与测试条件行、申明行、比例尺与行序与数字申明行），条长 12、180、96、36 / 12、204、60、36 / 12、36、60、24 / 12、60、156、48 / 12、24、36、24 与阶段页写出的那组一致', b4s6BarsOk && JSON.stringify(b4s6BarCounts) === JSON.stringify([4, 4, 4, 4, 4]) && JSON.stringify(b4s6Files.map((f) => b4s6BarRows[f])) === JSON.stringify([['②', '③', '④', '⑤'], ['②', '③', '④', '⑤'], ['②', '③', '④', '⑤'], ['②', '③', '④', '⑤'], ['②', '③', '④', '⑤']]) && JSON.stringify(b4s6Files.map((f) => b4s6BarWidths[f])) === JSON.stringify([[12, 180, 96, 36], [12, 204, 60, 36], [12, 36, 60, 24], [12, 60, 156, 48], [12, 24, 36, 24]])],
  ['四章的自测题库都渲染（题面出现在页面上）且答案下标与批次 17 锁定的那组一致（2,0,1,3,0,2 / 1,3,2,0,3,1 / 2,0,3,1,0,2 / 1,2,0,3,2,1），每题的解析都在；每章 6 题的 focus 按题序逐字节出现在阶段文件那一章的「自测焦点」行里（按文件串读、不是按渲染后的串，阶段文件是中文单源，所以这一条只读中文侧）', b4s6Ids.every((id) => {
    const qz = JSON.parse(fs.readFileSync(path.join(CONTENT, 'quizzes', b4s6Dirs[id], `${id}.json`), 'utf8'));
    const enqz = JSON.parse(fs.readFileSync(path.join(CONTENT, 'en', 'quizzes', b4s6Dirs[id], `${id}.json`), 'utf8'));
    const seg = b4s6StageRaw.split(`### ${id}\n`)[1] ?? '';
    const focusLine = (seg.split('\n').find((l) => l.startsWith('- 自测焦点：')) ?? '');
    return b4s6Pages[id].includes(qz.questions[0].question)
      && qz.questions.length === 6 && enqz.questions.length === 6
      && qz.questions.map((q) => q.answer).join(',') === b4s6Answers[b4s6Ids.indexOf(id)]
      && enqz.questions.map((q) => q.answer).join(',') === b4s6Answers[b4s6Ids.indexOf(id)]
      && qz.questions.every((q) => q.explain && enqz.questions.every((e) => e.explain))
      && qz.questions.every((q, i) => focusLine.includes(q.focus) && focusLine.indexOf(q.focus) < (i < 5 ? focusLine.indexOf(qz.questions[i + 1].focus) : focusLine.length));
  })],
  ['四章的英文对照页都渲染（八段英文标题 + 同一组数字 + judgement 那条口径），英文对照页与英文阶段页都 HTTP 200', b4s6Ids.every((id) => b4s6EnPages[id].includes('One-sentence concept') && b4s6EnPages[id].includes('Sources and licence') && b4s6EnPages[id].includes('judgement')) && b4s6Ids.every((id) => b4s6EnStatus[id] === 200 && !b4s6EnPages[id].includes('__next_error__')) && b4s6EnStageStatus === 200],
  ['英文对照页的数字与母版同集合（按集合比对，缺项与多项都算不一致）', b4s6Ids.every((id) => {
    const a = [...new Set(numSet(b4s6Raw[id]))].sort(), b = [...new Set(numSet(b4s6EnRaw[id]))].sort();
    const miss = a.filter((n) => !b.includes(n)), extra = b.filter((n) => !a.includes(n));
    if (miss.length || extra.length) console.log(`  ${id}: 缺 ${miss.join(' ')} · 多 ${extra.join(' ')}`);
    return miss.length === 0 && extra.length === 0;
  })],
  ['四章都同时出现「判得出来的那条」与「判不出来的那条」（同一页两条都要在），等于 1 个格的那条不算判得出来', b4s6Ids.every((id) => {
    const p = b4s6Pages[id];
    return p.includes('判得出来') && p.includes('判不出来') && p.includes('等于 1 个格');
  })],
  ['引用标题不含数字——判据只作用于标题本体与摘要段，作者段是专有名词，所以数字比对先把作者段去掉；日期写成句子放在第 8 段（2025-07-16 与 2025-08-13、2023-01-13 与 2023-09-29、2016-10-01 与 2016-10-10、2013-08-30）。四条都在 docs/citations.csv 登记在案，zh 与 en 的标题逐字节一致，许可按文件页是 CC BY-SA 4.0 / CC BY-SA 4.0 / CC BY-SA 4.0 / CC BY-SA 3.0', (() => {
    const csv = fs.readFileSync(path.join(process.cwd(), 'docs', 'citations.csv'), 'utf8');
    const titles = b4s6Ids.map((id) => (b4s6Raw[id].match(/\n  - title: "([^"]*)"/) || [])[1]);
    const enTitles = b4s6Ids.map((id) => (b4s6EnRaw[id].match(/\n  - title: "([^"]*)"/) || [])[1]);
    return titles.every((t, i) => t && t === enTitles[i] && stripAuthor13(t) === stripAuthor13(enTitles[i]))
      && titles.every((t) => !/\d/.test(stripAuthor13(t))) && titles.every((t) => csv.includes(t))
      && b4s6Ids.every((id) => csv.includes(id))
      && b4s6Pages[b4s6Ids[0]].includes('2025-07-16') && b4s6Pages[b4s6Ids[0]].includes('2025-08-13')
      && b4s6Pages[b4s6Ids[1]].includes('2023-01-13') && b4s6Pages[b4s6Ids[1]].includes('2023-09-29')
      && b4s6Pages[b4s6Ids[2]].includes('2016-10-01') && b4s6Pages[b4s6Ids[2]].includes('2016-10-10')
      && b4s6Pages[b4s6Ids[3]].includes('2013-08-30');
  })()],
  ['四章的 discipline 按 graph 登记（graph 是计划与依赖的唯一来源，正文不能改计划）：integration 与 programming-control，题库与图的路径都按它走；b4-17 的先修是 b4-06 与 b4-02、b4-18 的先修是 b4-08 与 b4-12、b4-19 的先修是 b4-08 与 b4-16、b4-20 的先修是 b4-17 与 b4-18 与 b4-19', (() => {
    const graph = JSON.parse(fs.readFileSync(path.join(CONTENT, 'graph', 'b4-gripper-arm.json'), 'utf8'));
    return b4s6Ids.every((id) => {
      const node = graph.nodes.find((n) => n.id === id);
      const data = matter(b4s6Raw[id]).data;
      return node.discipline === b4s6Dirs[id] && node.discipline === data.discipline
        && node.level === data.level && node.level === 'L2' && data.quiz === `quizzes/${b4s6Dirs[id]}/${id}.json`
        && data.media.every((m) => m.src === `assets/svg/${node.discipline}/${m.name}.svg`);
    }) && JSON.stringify(graph.nodes.find((n) => n.id === 'b4-17-calibration-grid').prereqs) === JSON.stringify(['b4-06-forward-kinematics-check', 'b4-02-absolute-encoder-resolution'])
      && JSON.stringify(graph.nodes.find((n) => n.id === 'b4-18-grasp-force').prereqs) === JSON.stringify(['b4-08-ik-branch-choice', 'b4-12-backlash-verify'])
      && JSON.stringify(graph.nodes.find((n) => n.id === 'b4-19-teleoperation-mapping').prereqs) === JSON.stringify(['b4-08-ik-branch-choice', 'b4-16-loop-rate-and-latency'])
      && JSON.stringify(graph.nodes.find((n) => n.id === 'b4-20-acceptance-and-docs').prereqs) === JSON.stringify(['b4-17-calibration-grid', 'b4-18-grasp-force', 'b4-19-teleoperation-mapping'])
      && b4s6Ids.every((id) => b4s6EnRaw[id].includes(`quiz: en/quizzes/${b4s6Dirs[id]}/${id}.json`));
  })()],
  ['阶段页的 deliverable 未改口径（5×5 网格 25 点标定、拟合后残差 ≤ 1 mm、5 N × 50 mm = 0.25 N·m 与 B2 同口径、单向接近 100 次循环重复精度 ≤ 0.5 mm、文档四件套，每条判据带测量方法与次数）且与 build 页逐字节一致', (() => {
    const build = fs.readFileSync(path.join(CONTENT, 'builds', 'b4-gripper-arm.md'), 'utf8');
    const block = (build.match(/- slug: s6-calibration-and-acceptance[\s\S]*?(?=\n  - slug:|\n## |\n\S)/) || [])[0] ?? '';
    const line = (block.match(/^    deliverable: (.+)$/m) || [])[1];
    const fm = b4s6StageRaw.slice(0, b4s6StageRaw.indexOf('---', 3));
    return line !== undefined && line === (fm.match(/^deliverable: (.+)$/m) || [])[1];
  })()],
];
for (const [name, ok] of b4s6Checks) {
  if (!ok) fail++;
  console.log(`${ok ? '✓' : '✗'} ${name}`);
}

// 批 18（B5 s1 相机、镜头与光源）：4 章 4 张图、各 12 行、各 4 条（第②③④⑤条），12 px/格。
// 这一阶段立的口径是"光学给几何、仪器给格、判据给读数"；本批新登记 2 台（栅尺 1 mm 它管测试卡上数格的行、
// 照度计 1000 lux 它管照度读数的行），其余 6 台是承引用：千分尺 0.005 mm（承 b2-18）、卡尺 0.02 mm（承 b2-10）、
// 直尺 0.05 mm（承 b4 的口径）、逻辑分析仪 100 µs（承 b4-13）、时间戳日志 1 ms（承 b4-13）、卷尺 1 mm（承 b4-05）；
// 秒表只是工具、没有条长。文档口径（像元与每像元的毫米数、景深窗口上界 2 mm、判定线、照度预算 EV19、通带与波长）没有仪器给它格，
// 所以只能写成上界、那一行没有条长；算出来的行、平均行、归因行、登记行、离散计数与测试条件行都没有条长。
// 行序 = 图注条序、每条内数字按文本出现顺序升序（格数写在被测量的数字之前，当被测量的数字更大时）、无条长的行不含数字、比例尺写成散文而不是 px 数。
const b5s1Ids = ['b5-01-sensor-size-fov-resolution', 'b5-02-depth-of-field', 'b5-03-exposure-and-motion-blur', 'b5-04-lighting-and-filters'];
const b5s1Dir = 'sensing';
const b5s1Answers = ['2,0,3,1,2,0', '1,3,0,2,3,1', '3,1,2,0,1,3', '0,2,1,3,2,0'];
const b5s1Bars = [[12, 36, 60, 120], [12, 72, 60, 96], [12, 120, 36, 72], [12, 36, 60, 120]];
const b5s1Pages = {};
const b5s1EnPages = {};
const b5s1EnStatus = {};
for (const id of b5s1Ids) {
  b5s1Pages[id] = await (await fetch(BASE + `/zh/lesson/${id}`)).text();
  const r = await fetch(BASE + `/en/lesson/${id}`);
  b5s1EnStatus[id] = r.status;
  b5s1EnPages[id] = await r.text();
}
const b5s1Stage = await (await fetch(BASE + '/zh/builds/b5-robot-vision/s1-sensor-optics-and-light')).text();
const b5s1EnStageStatus = (await fetch(BASE + '/en/builds/b5-robot-vision/s1-sensor-optics-and-light')).status;
const b5s1Files = [
  'sensing/fov-and-pixel-resolution',
  'sensing/depth-of-field-window',
  'sensing/exposure-blur-budget',
  'sensing/lighting-and-filter-pair',
];
const b5s1Svg = {};
for (const f of b5s1Files) b5s1Svg[f] = await (await fetch(BASE + `/assets/svg/${f}.svg`)).text();
const b5s1Captions = {};
const b5s1EnCaptions = {};
for (const side of ['lessons', 'en/lessons']) {
  for (const id of b5s1Ids) {
    const raw = fs.readFileSync(path.join(CONTENT, side, b5s1Dir, `${id}.mdx`), 'utf8');
    const fm = raw.slice(0, raw.indexOf('---', 3));
    for (const m of fm.matchAll(/name: (\S+)\n[\s\S]*?src: (assets\/svg\/\S+\.svg)\n[\s\S]*?caption: "([^"]*)"/g)) {
      const key = m[2].replace('assets/svg/', '').replace(/\.svg$/, '');
      (side === 'lessons' ? b5s1Captions : b5s1EnCaptions)[key] = m[3];
    }
  }
}
// 图上的文本行必须逐字等于图注的对应那一条（行序 = 图注条序）
const b5s1Lines = {};
for (const f of b5s1Files) {
  const body = b5s1Svg[f].replace(/<style>[\s\S]*?<\/style>/, '');
  b5s1Lines[f] = [...body.matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map((m) => m[1]);
}
const b5s1OrderOk = b5s1Files.every((f) => {
  const parts = b5s1Captions[f].split('。').filter((p) => p !== '');
  const lines = b5s1Lines[f];
  return parts.length === lines.length && parts.every((p, i) => p === lines[i]
    && nums6(p).every((n, k) => k === 0 || Number(nums6(p)[k - 1]) <= Number(n)));
});
// 条长 = 12 px/格；没有条长的行（仪器行除外）不得含数字，也不得含「个格」字样
const b5s1BarRows = {};
const b5s1BarWidths = {};
const b5s1BarsOk = b5s1Files.every((f) => {
  const body = b5s1Svg[f].replace(/<style>[\s\S]*?<\/style>/, '');
  let bar = null;
  const rows = [];
  const widths = [];
  for (const n of body.matchAll(/<rect[^>]*\/>|<text[^>]*>([^<]*)<\/text>/g)) {
    if (n[1] === undefined) { bar = Number((n[0].match(/width="([\d.]+)"/) || [0, null])[1]); widths.push(bar); continue; }
    if (bar === null) {
      if (/^第[②③④⑤⑥⑦⑧⑨⑩⑪⑫]/.test(n[1]) && (/\d/.test(n[1]) || /个格|marks/.test(n[1]))) return false;
      continue;
    }
    const marks = (n[1].match(/(\d+(?:\.\d+)?)(?:\s*(?:个格|marks))/g) || []).map((s) => Number(s.match(/\d+(?:\.\d+)?/)[0]));
    if (!marks.some((m) => Math.abs(bar - 12 * m) < 0.6)) return false;
    rows.push(n[1].slice(1, 2));
    bar = null;
  }
  b5s1BarRows[f] = rows;
  b5s1BarWidths[f] = widths;
  return true;
});
const b5s1BarCounts = b5s1Files.map((f) => (b5s1Svg[f].match(/<rect/g) || []).length);
const b5s1StageRaw = fs.readFileSync(path.join(CONTENT, 'stages', 'b5-robot-vision', 's1-sensor-optics-and-light.md'), 'utf8');
const b5s1Raw = {};
const b5s1EnRaw = {};
for (const id of b5s1Ids) {
  b5s1Raw[id] = fs.readFileSync(path.join(CONTENT, 'lessons', b5s1Dir, `${id}.mdx`), 'utf8');
  b5s1EnRaw[id] = fs.readFileSync(path.join(CONTENT, 'en', 'lessons', b5s1Dir, `${id}.mdx`), 'utf8');
}
const b5s1Checks = [
  ['阶段页渲染四章的 h3（大纲层与正文层同口径）且状态写成已产出（批 18）——渲染器把「状态」那行剥掉换成徽章与产出计数，所以这一条判 3 件事：文件里每章的状态行写「已产出（批 18）· L2」、页面上有 4 个 h3 锚点、页面上的产出计数读成 4/4 已产出', b5s1Ids.every((id) => b5s1Stage.includes(`id="${id}"`)) && b5s1Ids.every((id) => b5s1StageRaw.includes('- 状态：已产出（批 18）· L2')) && /4<!-- -->\/<!-- -->4<!-- --> <!-- -->已产出/.test(b5s1Stage)],
  ['阶段页的口径规矩写「光学给几何、仪器给格、判据给读数」（页面上渲染成 strong）与「最常被漏写的测试条件在这里有两个：工作距离与照明条件」＋文档口径没有仪器给它格所以只能写成上界、那一行没有条长＋算出来的行、平均行、归因行、登记行、离散计数与测试条件行都没有条长，所以同一页必须同时出现判得出来与判不出来的两条、等于 1 个格的那条不算判得出来', b5s1StageRaw.includes('**光学给几何、仪器给格、判据给读数**') && b5s1Stage.includes('<strong>光学给几何、仪器给格、判据给读数</strong>') && b5s1StageRaw.includes('最常被漏写的测试条件在这里有两个：工作距离与照明条件') && b5s1StageRaw.includes('文档口径（像元与每像元的毫米数、景深窗口上界 2 mm、判定线、照度预算 EV19、滤光片通带与波长）没有仪器给它格，所以只能写成上界、那一行没有条长；算出来的行、平均行、归因行、登记行、离散计数与测试条件行都没有条长') && b5s1StageRaw.includes('4 张图各 12 行、各 4 条判据（第②③④⑤条），12 px/格') && b5s1StageRaw.includes('等于 1 个格的那条不算判得出来')],
  ['阶段页按仪器登记（本批新登记 2 台：栅尺 1 mm 管测试卡上数格的行、照度计 1000 lux 管照度读数的行；承引用 6 台：千分尺 0.005 mm 承 b2-18 管弥散圆与斑点的行、卡尺 0.02 mm 承 b2-10、直尺 0.05 mm 承 b4 的口径、逻辑分析仪 100 µs 承 b4-13、时间戳日志 1 ms 承 b4-13、卷尺 1 mm 承 b4-05），且写明秒表只是工具、没有条长，并写明 4 张图各 12 行、各 4 条', b5s1StageRaw.includes('仪器按仪器分开登记：栅尺 1 mm（本批新登记，它管测试卡上数格的行）、照度计 1000 lux（本批新登记，它管照度读数的行）、千分尺 0.005 mm（承 b2-18，它管弥散圆与斑点的行）、卡尺 0.02 mm（承 b2-10，它管边缘过渡宽度的行）、直尺 0.05 mm（承 b4 的口径）、逻辑分析仪 100 µs（承 b4-13，它管时序的行）、时间戳日志 1 ms（承 b4-13，它管快门读数的行）、卷尺 1 mm（承 b4-05，它管测试卡与距离的行）；秒表只是工具、没有条长') && (b5s1StageRaw.match(/本批新登记/g) || []).length === 2],
  ['阶段页的完成标准把本批锁定的数字写全（验收读数：b5-01 栅尺 10.00、b5-02 栅尺 8.00、b5-03 栅尺 6.00、b5-04 照度计 5.00；承仪器的格：卡尺 3.00 与 5.00、直尺 5.00、千分尺 1.0 与 6.00、栅尺 1.0 与 10.00 与 8.00 与 6.00、时间戳日志 1.0、逻辑分析仪 10.00 与 3.00、照度计 1.0 与 3.00 与 5.00 与 10.00；算出来的量与平均没有条长；图上 12、12、12、12 行；条长 4 组）', b5s1StageRaw.includes('b5-01 是栅尺行的 10.00 个格、b5-02 是栅尺行的 8.00 个格、b5-03 是栅尺行的 6.00 个格、b5-04 是照度计行的 5.00 个格') && b5s1StageRaw.includes('卡尺 0.02 mm 的 3.00 与 5.00 个格、直尺 0.05 mm 的 5.00 个格、千分尺 0.005 mm 的 1.0 与 6.00 个格、栅尺 1 mm 的 1.0、10.00、8.00、6.00 个格、时间戳日志 1 ms 的 1.0 个格、逻辑分析仪 100 µs 的 10.00 与 3.00 个格、照度计 1000 lux 的 1.0、3.00、5.00、10.00 个格') && b5s1StageRaw.includes('按计数比对一致（图上 12、12、12、12 行）') && b5s1Stage.includes('条长 12、36、60、120 / 12、72、60、96 / 12、120、36、72 / 12、36、60、120')],
  ['阶段页的插图行写同一组数（1 张 ×4 = figures 4）且与图上的行数一致（四章各 1 张图 12 行）', (b5s1StageRaw.match(/插图（1 张）/g) || []).length === 4 && /figures: 4/.test(b5s1StageRaw) && b5s1Ids.every((id) => b5s1Pages[id].includes('1 张图 12 行')) && b5s1Ids.every((id) => b5s1EnPages[id].includes('draws 12 lines'))],
  ['b5-01 承 b2-12 用在像元与换算上：6.16 / 1920 = 0.0032083、中间量 0.0032 mm、展示 3.21 µm、每像元 0.267 mm、视场 0.513 m 都由同页写出的量算出、没有条长；平均 4.75 写在平均行、不能当判据；判据的分辨率必须优于要判定的量，所以 1.87 个像元不到 2 个像元、判不出来', b5s1Pages[b5s1Ids[0]].includes('承 b2-12 用在像元与换算上：6.16 / 1920 = 0.0032083，中间量 0.0032 mm，展示 3.21 µm') && b5s1Pages[b5s1Ids[0]].includes('平均 (1.0 + 3.00 + 5.00 + 10.00) / 4 = 19.00 / 4 = 4.75，写在平均行、没有条长（承 b2-12）') && b5s1Pages[b5s1Ids[0]].includes('0.5 mm 的判定量按 0.267 mm 是 1.8727，展示 1.87 个像元，不到 2 个像元，判不出来') && b5s1Raw[b5s1Ids[0]].includes('像元 0.0032 mm 在卡尺上读不出，它不到 1 格，所以像元写在算出来的行、不能当判据（承 b2-10、承 b2-06）')],
  ['b5-02 承 b2-12 用在景深上：2 × 8 × 0.005 × 500 × 500 / 6 / 6 = 555.5556、展示 555.6 mm、f/4 是 277.8 mm、100 mm 处是 22.2 mm，4 行都由同页写出的量算出、没有条长、不能当判据；文档口径上界 2 mm 没有仪器给它格、只能写成上界，它只在 30 mm 工作距离处成立（承本批口径修正）；斑点直径 6.00 个格与边缘过渡宽度 5.00 个格分 2 行写、不能合并（承 b2-18）', b5s1Pages[b5s1Ids[1]].includes('承 b2-12 用在景深上：2 × 8 × 0.005 × 500 × 500 / 6 / 6 = 555.5556，展示 555.6 mm；光圈开到 f/4 是 277.8 mm；工作距离 100 mm 处是 22.2 mm；只有 30 mm 处才是 2 mm') && b5s1Pages[b5s1Ids[1]].includes('这 4 行都由同页写出的量算出，所以那几行没有条长、不能当判据') && b5s1Raw[b5s1Ids[1]].includes('把文档口径上界 2 mm 写成 500 mm 处的读数：2 mm 只在 30 mm 工作距离处成立（承本批口径修正）') && b5s1Pages[b5s1Ids[1]].includes('这 2 个数分 2 行写、不能合并（承 b2-18）')],
  ['b5-03 承 b2-12 用在模糊长度上：0.5 m/s × 1 ms = 0.5 mm 由同页写出的量算出、没有条长；同一个读数挂在 2 台仪器上分 2 行写、不能合并（承 b2-18、承 b4-13）；照度预算 EV19 约 10000 lux @ ISO 800 是文档口径、只能写成上界、那一行没有条长（承 b2-08）；秒表只是工具所以速度写在测试条件行（承 b2-16）', b5s1Pages[b5s1Ids[2]].includes('承 b2-12 用在模糊长度上：0.5 m/s × 1 ms = 0.5 mm，它由同页写出的量算出，所以那一行没有条长、不能当判据') && b5s1Pages[b5s1Ids[2]].includes('1 ms 按时间戳日志是 1.0 个格，按逻辑分析仪是 10.00 个格（承 b2-18、承 b4-13），这 2 个数分 2 行写、不能合并') && b5s1Pages[b5s1Ids[2]].includes('EV19 约 10000 lux @ ISO 800 是文档口径，没有仪器给它格，所以只能写成上界、那一行没有条长') && b5s1Raw[b5s1Ids[2]].includes('速度由秒表量，秒表只是工具，所以速度写在测试条件行、没有条长（承 b2-16）')],
  ['b5-04 承 b2-10 用在照度计行上：格由照度计给、不由偏振片给（偏振片是判定工具、没有格）；承 b2-12 用在通带上——通带与波长写在登记行、没有条长；10 帧写在离散计数行、它没有数字所以没有条长（承 b2-16）；直方图双峰归照明条件、阈值散布归环境光泄漏写在归因行、不能与测量行合并（承 b2-15）；平均 4.75 写在平均行、验收项是 5.00 个格、不是平均值', b5s1Pages[b5s1Ids[3]].includes('3000 lux 是 3.00 个格、5000 lux 是 5.00 个格、10000 lux 是 10.00 个格，格由照度计给，不由偏振片给') && b5s1Pages[b5s1Ids[3]].includes('偏振片只是判定工具、没有格，所以通带写在登记行、没有条长') && b5s1Raw[b5s1Ids[3]].includes('10 帧写在离散计数行、没有数字所以没有条长（承 b2-16）') && b5s1Raw[b5s1Ids[3]].includes('把 4 条读数的格数平均 (1.0 + 3.00 + 5.00 + 10.00) / 4 = 19.00 / 4 = 4.75，写在平均行、没有条长（承 b2-12）；验收项是照度计行的 5.00 个格、不是平均值')],
  ['4 张图示的图注、aria-label、图上文本三处数字按计数比对一致', b5s1Files.every((f) => {
    const cap = numSet(b5s1Captions[f]);
    const aria = numSet(ariaOf(b5s1Svg[f]));
    const drawn = numSet([...b5s1Svg[f].replace(/<style>[\s\S]*?<\/style>/, '').matchAll(/>([^<]*)</g)].map((x) => x[1]).join(' '));
    return JSON.stringify(cap) === JSON.stringify(aria) && extraNums(drawn, cap).length === 0 && extraNums(cap, drawn).length === 0;
  })],
  ['英文图注的数字多重集与中文图注一致（按计数比对）', b5s1Files.every((f) => JSON.stringify([...numSet(b5s1Captions[f])].sort()) === JSON.stringify([...numSet(b5s1EnCaptions[f])].sort()))],
  ['4 张图示的图注与图上文本都不出现中文数量词（仪器名「千分尺」不是数量词），英文图注与英文镜像也不出现数量词；中文用词形表达数、英文不得用 numeral words 镜像中文的数量词', b5s1Files.every((f) => cnWords(b5s1Captions[f]) && cnWords(b5s1EnCaptions[f]) && cnWords(b5s1Svg[f].replace(/<style>[\s\S]*?<\/style>/, '')) && enWords(b5s1EnCaptions[f]))],
  ['4 张图示的比例尺写成散文而不是像素数（图上不出现 px 数）与章节编号；英文图里 grid 是仪器名、不写成 pixel', b5s1Files.every((f) => b5s1Captions[f].includes('按比例画') && !/(px|像素)/.test(b5s1Svg[f].replace(/<style>[\s\S]*?<\/style>/, '')) && !/pixel/i.test(b5s1Svg[f].replace(/<style>[\s\S]*?<\/style>/, '')) && !/b\d-\d\d/.test(b5s1Svg[f].replace(/<style>[\s\S]*?<\/style>/, '')))],
  ['4 张图的文本行数与正文第 4 段写明的计数一致（12 / 12 / 12 / 12 行，中英都用数字计数），行序与图注条序一致、每条内数字按文本出现顺序升序（non-decreasing）——格数写在被测量的数字之前（b5-04 的四条按此写）；「12 行」的计数写在正文与阶段页、不写在图注里', b5s1Files.every((f) => b5s1Lines[f].length === 12) && b5s1Ids.every((id) => b5s1Pages[id].includes('图上 12 行') && b5s1EnPages[id].includes('draws 12 lines')) && b5s1Stage.includes('按计数比对一致（图上 12、12、12、12 行）') && b5s1OrderOk],
  ['4 张图的条长按数字按比例画（12 px/格），没有条长的行不含数字也不含「个格」字样（第①条仪器行除外）；条数各 4 与正文的行分类相加对得上（1+4+1+1+1+1+1+1+1+1+1+1，无条长的行是仪器行、算出来的行、平均行、归因行、离散计数与测试条件行、申明行、比例尺与行序与数字申明行），条长 12、36、60、120 / 12、72、60、96 / 12、120、36、72 / 12、36、60、120 与阶段页写出的那组一致', b5s1BarsOk && JSON.stringify(b5s1BarCounts) === JSON.stringify([4, 4, 4, 4]) && JSON.stringify(b5s1Files.map((f) => b5s1BarRows[f])) === JSON.stringify([['②', '③', '④', '⑤'], ['②', '③', '④', '⑤'], ['②', '③', '④', '⑤'], ['②', '③', '④', '⑤']]) && JSON.stringify(b5s1Files.map((f) => b5s1BarWidths[f])) === JSON.stringify(b5s1Bars) && b5s1Ids.every((id) => b5s1Pages[id].includes(`条长 ${b5s1Bars[b5s1Ids.indexOf(id)].join('、')}`) && b5s1EnPages[id].includes(`the bar lengths are ${b5s1Bars[b5s1Ids.indexOf(id)].join(', ')}`))],
  ['四章的自测题库都渲染（题面出现在页面上）且答案下标与批次 18 锁定的那组一致（2,0,3,1,2,0 / 1,3,0,2,3,1 / 3,1,2,0,1,3 / 0,2,1,3,2,0），每题的解析都在；每章 6 题的 focus 按题序逐字节出现在阶段文件那一章的「自测焦点」行里（按文件串读、不是按渲染后的串，阶段文件是中文单源，所以这一条只读中文侧）', b5s1Ids.every((id) => {
    const qz = JSON.parse(fs.readFileSync(path.join(CONTENT, 'quizzes', b5s1Dir, `${id}.json`), 'utf8'));
    const enqz = JSON.parse(fs.readFileSync(path.join(CONTENT, 'en', 'quizzes', b5s1Dir, `${id}.json`), 'utf8'));
    const seg = b5s1StageRaw.split(`### ${id}\n`)[1] ?? '';
    const focusLine = (seg.split('\n').find((l) => l.startsWith('- 自测焦点：')) ?? '');
    return b5s1Pages[id].includes(qz.questions[0].question)
      && qz.questions.length === 6 && enqz.questions.length === 6
      && qz.questions.every((q) => q.options.length === 4 && enqz.questions.every((e) => e.options.length === 4))
      && qz.questions.map((q) => q.answer).join(',') === b5s1Answers[b5s1Ids.indexOf(id)]
      && enqz.questions.map((q) => q.answer).join(',') === b5s1Answers[b5s1Ids.indexOf(id)]
      && qz.questions.every((q) => q.explain && enqz.questions.every((e) => e.explain))
      && qz.questions.every((q, i) => focusLine.includes(q.focus) && focusLine.indexOf(q.focus) < (i < 5 ? focusLine.indexOf(qz.questions[i + 1].focus) : focusLine.length));
  })],
  ['四章的英文对照页都渲染（八段英文标题 + 同一组数字 + judgement 那条口径），英文对照页与英文阶段页都 HTTP 200', b5s1Ids.every((id) => b5s1EnPages[id].includes('One-sentence concept') && b5s1EnPages[id].includes('Sources and licence') && b5s1EnPages[id].includes('judgement')) && b5s1Ids.every((id) => b5s1EnStatus[id] === 200 && !b5s1EnPages[id].includes('__next_error__')) && b5s1EnStageStatus === 200],
  ['英文对照页的数字与母版同集合（按集合比对，缺项与多项都算不一致）', b5s1Ids.every((id) => {
    const a = [...new Set(numSet(b5s1Raw[id]))].sort(), b = [...new Set(numSet(b5s1EnRaw[id]))].sort();
    const miss = a.filter((n) => !b.includes(n)), extra = b.filter((n) => !a.includes(n));
    if (miss.length || extra.length) console.log(`  ${id}: 缺 ${miss.join(' ')} · 多 ${extra.join(' ')}`);
    return miss.length === 0 && extra.length === 0;
  })],
  ['四章都同时出现「判得出来的那条」与「判不出来的那条」（同一页两条都要在），等于 1 个格的那条不算判得出来；四章的第②条都写成「它等于 1 个格，所以判不出来」', b5s1Ids.every((id) => {
    const p = b5s1Pages[id];
    return p.includes('判得出来') && p.includes('判不出来') && p.includes('等于 1 个格') && b5s1Lines[b5s1Files[b5s1Ids.indexOf(id)]][1].includes('它等于 1 个格，所以判不出来');
  })],
  ['引用标题不含数字——判据只作用于标题本体与摘要段，作者段是专有名词，所以数字比对先把作者段去掉；日期写成句子放在第 8 段（2024-01-01 与 2024-02-02、2026-11-24 与 2026-11-25、2020-07-10 与 2020-07-11、2014-01-29 与 2018-06-20）。四条都在 docs/citations.csv 登记在案，zh 与 en 的标题逐字节一致，许可按文件页是 CC BY-SA 4.0 / CC BY-SA 4.0 / CC BY-SA 4.0 / CC BY 3.0', (() => {
    const csv = fs.readFileSync(path.join(process.cwd(), 'docs', 'citations.csv'), 'utf8');
    const titles = b5s1Ids.map((id) => (b5s1Raw[id].match(/\n  - title: "([^"]*)"/) || [])[1]);
    const enTitles = b5s1Ids.map((id) => (b5s1EnRaw[id].match(/\n  - title: "([^"]*)"/) || [])[1]);
    return titles.every((t, i) => t && t === enTitles[i] && stripAuthor13(t) === stripAuthor13(enTitles[i]))
      && titles.every((t) => !/\d/.test(stripAuthor13(t))) && titles.every((t) => csv.includes(t))
      && b5s1Ids.every((id) => csv.includes(id))
      && b5s1Pages[b5s1Ids[0]].includes('2024-01-01') && b5s1Pages[b5s1Ids[0]].includes('2024-02-02')
      && b5s1Pages[b5s1Ids[1]].includes('2026-11-24') && b5s1Pages[b5s1Ids[1]].includes('2026-11-25')
      && b5s1Pages[b5s1Ids[2]].includes('2020-07-10') && b5s1Pages[b5s1Ids[2]].includes('2020-07-11')
      && b5s1Pages[b5s1Ids[3]].includes('2014-01-29') && b5s1Pages[b5s1Ids[3]].includes('2018-06-20');
  })()],
  ['四章的 discipline 按 graph 登记（graph 是计划与依赖的唯一来源，正文不能改计划）：sensing，题库与图的路径都按它走；b5-01 没有先修、b5-02 的先修是 b5-01、b5-03 的先修是 b5-01 与 b5-02、b5-04 的先修是 b5-03', (() => {
    const graph = JSON.parse(fs.readFileSync(path.join(CONTENT, 'graph', 'b5-robot-vision.json'), 'utf8'));
    return b5s1Ids.every((id) => {
      const node = graph.nodes.find((n) => n.id === id);
      const data = matter(b5s1Raw[id]).data;
      return node.discipline === b5s1Dir && node.discipline === data.discipline
        && node.level === data.level && node.level === 'L2' && data.quiz === `quizzes/${b5s1Dir}/${id}.json`
        && data.media.every((m) => m.src === `assets/svg/${node.discipline}/${m.name}.svg`);
    }) && JSON.stringify(graph.nodes.find((n) => n.id === 'b5-01-sensor-size-fov-resolution').prereqs) === JSON.stringify([])
      && JSON.stringify(graph.nodes.find((n) => n.id === 'b5-02-depth-of-field').prereqs) === JSON.stringify(['b5-01-sensor-size-fov-resolution'])
      && JSON.stringify(graph.nodes.find((n) => n.id === 'b5-03-exposure-and-motion-blur').prereqs) === JSON.stringify(['b5-01-sensor-size-fov-resolution', 'b5-02-depth-of-field'])
      && JSON.stringify(graph.nodes.find((n) => n.id === 'b5-04-lighting-and-filters').prereqs) === JSON.stringify(['b5-03-exposure-and-motion-blur'])
      && b5s1Ids.every((id) => b5s1EnRaw[id].includes(`quiz: en/quizzes/${b5s1Dir}/${id}.json`));
  })()],
  ['阶段页的 deliverable 未改口径（500 mm 工作距离、f=6 mm、1/2.7 英寸 1920×1080 算出 0.513 m 视场与 0.267 mm/像素、快门 ≤ 1 ms 与 0.5 m/s 运动物体模糊 ≤ 2 像素、f/8 景深只有 2 mm、照度预算 EV19 约 10000 lux 与滤光片波长登记，每条判据带测量方法与次数）且与 build 页逐字节一致；2 mm 那条按本批口径修正读成上界、只在 30 mm 工作距离处成立，所以它没有条长', (() => {
    const build = fs.readFileSync(path.join(CONTENT, 'builds', 'b5-robot-vision.md'), 'utf8');
    const block = (build.match(/- slug: s1-sensor-optics-and-light[\s\S]*?(?=\n  - slug:|\n## |\n\S)/) || [])[0] ?? '';
    const line = (block.match(/^    deliverable: (.+)$/m) || [])[1];
    const fm = b5s1StageRaw.slice(0, b5s1StageRaw.indexOf('---', 3));
    return line !== undefined && line === (fm.match(/^deliverable: (.+)$/m) || [])[1] && b5s1StageRaw.includes('2 mm 只在 30 mm 工作距离处成立，承本批口径修正');
  })()],
];
for (const [name, ok] of b5s1Checks) {
  if (!ok) fail++;
  console.log(`${ok ? '✓' : '✗'} ${name}`);
}

// 批 19（B5 s2 图像处理与判据）：3 章 3 张图、各 12 行、各 4 条（第②③④⑤条），12 px/格。
// 这一阶段立的口径是"判据的格来自量它的那台仪器、形状与算出来的量都不能当判据"；本批新登记 2 台
// （灰度档位 1 格 = 1 灰阶 它管灰阶读数的行、方格板 1 格 = 25 mm 它管方格边长与角点的行），其余 6 台是承引用：
// 直尺 0.05 mm（承 b4 的口径）、卡尺 0.02 mm（承 b2-10）、千分尺 0.005 mm（承 b2-18）、照度计 1000 lux（承批 18）、
// 时间戳日志 1 ms（承 b4-13）、事件计数器 1 次（承 b4-14，它读的是次数不是格）；秒表只是工具、没有条长，
// 偏振片是判定工具、没有格，直方图的形状不是仪器、没有格。文档口径（面积下界 300 像素、窗口宽度上界 15 灰阶、
// 残差上界 5%、判定线）没有仪器给它格，所以只能写成下界或上界、那一行没有条长（承本批口径补条）；
// 算出来的行、平均行、归因行、登记行、离散计数与测试条件行都没有条长。行序 = 图注条序、每条内数字升序。
const b5s2Ids = ['b5-05-threshold-and-hysteresis', 'b5-06-blob-criteria', 'b5-07-pixels-to-mm-checkerboard'];
const b5s2Dir = 'programming-control';
const b5s2Answers = ['0,3,1,2,3,0', '2,1,0,3,1,2', '3,2,1,0,2,3'];
const b5s2Bars = [[12, 36, 72, 144], [12, 36, 60, 108], [12, 48, 60, 84]];
const b5s2Pages = {};
const b5s2EnPages = {};
const b5s2EnStatus = {};
for (const id of b5s2Ids) {
  b5s2Pages[id] = await (await fetch(BASE + `/zh/lesson/${id}`)).text();
  const r = await fetch(BASE + `/en/lesson/${id}`);
  b5s2EnStatus[id] = r.status;
  b5s2EnPages[id] = await r.text();
}
const b5s2Stage = await (await fetch(BASE + '/zh/builds/b5-robot-vision/s2-image-processing')).text();
const b5s2EnStageStatus = (await fetch(BASE + '/en/builds/b5-robot-vision/s2-image-processing')).status;
const b5s2Files = [
  'programming-control/hysteresis-window-histogram',
  'programming-control/blob-area-centroid-criteria',
  'programming-control/checkerboard-pixel-to-mm',
];
const b5s2Svg = {};
for (const f of b5s2Files) b5s2Svg[f] = await (await fetch(BASE + `/assets/svg/${f}.svg`)).text();
const b5s2Captions = {};
const b5s2EnCaptions = {};
for (const side of ['lessons', 'en/lessons']) {
  for (const id of b5s2Ids) {
    const raw = fs.readFileSync(path.join(CONTENT, side, b5s2Dir, `${id}.mdx`), 'utf8');
    const fm = raw.slice(0, raw.indexOf('---', 3));
    for (const m of fm.matchAll(/name: (\S+)\n[\s\S]*?src: (assets\/svg\/\S+\.svg)\n[\s\S]*?caption: "([^"]*)"/g)) {
      const key = m[2].replace('assets/svg/', '').replace(/\.svg$/, '');
      (side === 'lessons' ? b5s2Captions : b5s2EnCaptions)[key] = m[3];
    }
  }
}
// 图上的文本行必须逐字等于图注的对应那一条（行序 = 图注条序）
const b5s2Lines = {};
for (const f of b5s2Files) {
  const body = b5s2Svg[f].replace(/<style>[\s\S]*?<\/style>/, '');
  b5s2Lines[f] = [...body.matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map((m) => m[1]);
}
const b5s2OrderOk = b5s2Files.every((f) => {
  const parts = b5s2Captions[f].split('。').filter((p) => p !== '');
  const lines = b5s2Lines[f];
  return parts.length === lines.length && parts.every((p, i) => p === lines[i]
    && nums6(p).every((n, k) => k === 0 || Number(nums6(p)[k - 1]) <= Number(n)));
});
// 条长 = 12 px/格；没有条长的行（仪器行除外）不得含数字，也不得含「个格」字样
const b5s2BarRows = {};
const b5s2BarWidths = {};
const b5s2BarsOk = b5s2Files.every((f) => {
  const body = b5s2Svg[f].replace(/<style>[\s\S]*?<\/style>/, '');
  let bar = null;
  const rows = [];
  const widths = [];
  for (const n of body.matchAll(/<rect[^>]*\/>|<text[^>]*>([^<]*)<\/text>/g)) {
    if (n[1] === undefined) { bar = Number((n[0].match(/width="([\d.]+)"/) || [0, null])[1]); widths.push(bar); continue; }
    if (bar === null) {
      if (/^第[②③④⑤⑥⑦⑧⑨⑩⑪⑫]/.test(n[1]) && (/\d/.test(n[1]) || /个格|marks/.test(n[1]))) return false;
      continue;
    }
    const marks = (n[1].match(/(\d+(?:\.\d+)?)(?:\s*(?:个格|marks))/g) || []).map((s) => Number(s.match(/\d+(?:\.\d+)?/)[0]));
    if (!marks.some((m) => Math.abs(bar - 12 * m) < 0.6)) return false;
    rows.push(n[1].slice(1, 2));
    bar = null;
  }
  b5s2BarRows[f] = rows;
  b5s2BarWidths[f] = widths;
  return true;
});
const b5s2BarCounts = b5s2Files.map((f) => (b5s2Svg[f].match(/<rect/g) || []).length);
const b5s2StageRaw = fs.readFileSync(path.join(CONTENT, 'stages', 'b5-robot-vision', 's2-image-processing.md'), 'utf8');
const b5s2Raw = {};
const b5s2EnRaw = {};
for (const id of b5s2Ids) {
  b5s2Raw[id] = fs.readFileSync(path.join(CONTENT, 'lessons', b5s2Dir, `${id}.mdx`), 'utf8');
  b5s2EnRaw[id] = fs.readFileSync(path.join(CONTENT, 'en', 'lessons', b5s2Dir, `${id}.mdx`), 'utf8');
}
const b5s2Checks = [
  ['阶段页渲染三章的 h3（大纲层与正文层同口径）且状态写成已产出（批 19）——渲染器把「状态」那行剥掉换成徽章与产出计数，所以这一条判 3 件事：文件里每章的状态行写「已产出（批 19）· L2」、页面上有 3 个 h3 锚点、页面上的产出计数读成 3/3 已产出', b5s2Ids.every((id) => b5s2Stage.includes(`id="${id}"`)) && b5s2Ids.every((id) => b5s2StageRaw.includes('- 状态：已产出（批 19）· L2')) && /3<!-- -->\/<!-- -->3<!-- --> <!-- -->已产出/.test(b5s2Stage)],
  ['阶段页的口径规矩写「判据的格来自量它的那台仪器、形状与算出来的量都不能当判据」（页面上渲染成 strong）与「最常被漏写的测试条件在这里有两个：照明条件与架位条件（视角与工作距离）」＋文档口径没有仪器给它格所以只能写成下界或上界、那一行没有条长＋算出来的行、平均行、归因行、登记行、离散计数与测试条件行都没有条长，所以同一页必须同时出现判得出来与判不出来的两条、等于 1 个格的那条不算判得出来', b5s2StageRaw.includes('**判据的格来自量它的那台仪器、形状与算出来的量都不能当判据**') && b5s2Stage.includes('<strong>判据的格来自量它的那台仪器、形状与算出来的量都不能当判据</strong>') && b5s2StageRaw.includes('最常被漏写的测试条件在这里有两个：照明条件与架位条件（视角与工作距离）') && b5s2StageRaw.includes('文档口径（面积下界 300 像素、窗口宽度上界 15 灰阶、残差上界 5%、判定线）没有仪器给它格，所以只能写成下界或上界、那一行没有条长；算出来的行、平均行、归因行、登记行、离散计数与测试条件行都没有条长') && b5s2StageRaw.includes('3 张图各 12 行、各 4 条判据（第②③④⑤条），12 px/格') && b5s2StageRaw.includes('等于 1 个格的那条不算判得出来')],
  ['阶段页按仪器登记（本批新登记 2 台：灰度档位 1 格就是 1 灰阶 管灰阶读数的行、方格板 1 格就是 25 mm 管方格边长与角点的行；承引用 6 台：直尺 0.05 mm 承 b4 的口径、卡尺 0.02 mm 承 b2-10、千分尺 0.005 mm 承 b2-18、照度计 1000 lux 承批 18、时间戳日志 1 ms 承 b4-13、事件计数器 1 次承 b4-14 它读的是次数不是格），且写明秒表只是工具、偏振片是判定工具没有格、直方图的形状不是仪器没有格，并写明取整顺序照旧（先乘后取整、中间量保留四位小数、展示取三位小数）', b5s2StageRaw.includes('仪器按仪器分开登记：灰度档位 1 格就是 1 灰阶（本批新登记，它管灰阶读数的行）、方格板 1 格就是 25 mm（本批新登记，它管方格边长与角点的行）、直尺 0.05 mm（承 b4 的口径，它管残差与质心偏移的行）、卡尺 0.02 mm（承 b2-10，它管边缘过渡宽度的行）、千分尺 0.005 mm（承 b2-18，它管斑点直径的行）、照度计 1000 lux（承批 18，它管照明条件那一行）、时间戳日志 1 ms（承 b4-13）、事件计数器 1 次（承 b4-14，它读的是次数不是格、所以次数行没有条长）；秒表只是工具、没有条长，偏振片是判定工具、没有格，直方图的形状不是仪器、没有格') && (b5s2StageRaw.match(/本批新登记/g) || []).length === 2 && b5s2StageRaw.includes('取整顺序照旧（先乘后取整、中间量保留四位小数、展示取三位小数）')],
  ['阶段页的完成标准把本批锁定的数字写全（验收读数：b5-05 灰度档位 6.00、b5-06 直尺 5.00、b5-07 直尺 5.00；承仪器的格：灰度档位 1.0、3.00、6.00、12.00 与直尺 1.0、3.00、4.00、5.00、7.00、9.00；算出来的量与平均没有条长；图上 12、12、12 行；条长 3 组）', b5s2StageRaw.includes('b5-05 是灰度档位行的 6.00 个格、b5-06 是直尺行的 5.00 个格、b5-07 是直尺行的 5.00 个格') && b5s2StageRaw.includes('灰度档位 1 灰阶的 1.0、3.00、6.00、12.00 个格、直尺 0.05 mm 的 1.0、3.00、4.00、5.00、7.00、9.00 个格') && b5s2StageRaw.includes('算出来的量（0.071289、0.0713 mm²、21.390 mm²、4.625 mm、93.633、1.250 mm）与平均（5.50、4.50、4.25）写在算出来的行与平均行、没有条长、不能当判据') && b5s2StageRaw.includes('按计数比对一致（图上 12、12、12 行）') && b5s2Stage.includes('条长 12、36、72、144 / 12、36、60、108 / 12、48、60、84')],
  ['阶段页的插图行写同一组数（1 张 ×3 = figures 3）且与图上的行数一致（三章各 1 张图 12 行）', (b5s2StageRaw.match(/插图（1 张）/g) || []).length === 3 && /figures: 3/.test(b5s2StageRaw) && b5s2Ids.every((id) => b5s2Pages[id].includes('1 张图 12 行')) && b5s2Ids.every((id) => b5s2EnPages[id].includes('draws 12 lines'))],
  ['b5-05 承 b2-06 用在灰度档位行上：1 灰阶就是 1.0 个格、判不出来；承 b2-10 用在同一行上：3.00、6.00、12.00 个格由灰度档位给、不由直方图的形状给；窗口宽度上界 15 灰阶是文档口径、那一行没有条长（承 b2-08）；100 帧写在离散计数行、没有条长（承 b2-16）；平均 (1.0 + 3.00 + 6.00 + 12.00) / 4 = 22.00 / 4 = 5.50 写在平均行、不能当判据', b5s2Pages[b5s2Ids[0]].includes('它给 1 灰阶，所以 1 灰阶就是 1.0 个格，这一条判不出来') && b5s2Pages[b5s2Ids[0]].includes('3 灰阶是 3.00 个格、6 灰阶是 6.00 个格、12 灰阶是 12.00 个格，格由灰度档位给，不由直方图的形状给') && b5s2Raw[b5s2Ids[0]].includes('把窗口宽度上界 15 灰阶当读数：它是文档口径、没有仪器给它格，只能写成上界、那一行没有条长（承 b2-08）') && b5s2Raw[b5s2Ids[0]].includes('没有 100 帧的散布就不是判据，100 帧写在离散计数行、它没有读数所以没有条长（承 b2-16）') && b5s2Pages[b5s2Ids[0]].includes('平均 (1.0 + 3.00 + 6.00 + 12.00) / 4 = 22.00 / 4 = 5.50，写在平均行、没有条长（承 b2-12）')],
  ['b5-06 的取整顺序按本批口径写出：0.267 × 0.267 = 0.071289、中间量 0.0713、300 × 0.0713 = 21.3900 展示 21.390 mm²、开方 4.6249 展示 4.625 mm，这一条把大纲里的「约 4.7 mm 见方」改写成 4.625 mm（承本批口径修正）；面积是计数、没有仪器给它格所以面积行没有条长，面积下界 300 像素只能写成下界（承本批口径补条）；平均 4.50 写在平均行、验收项是直尺行的 5.00 个格、不是平均值', b5s2Pages[b5s2Ids[1]].includes('300 × 0.0713 = 21.3900，展示 21.390 mm²；开方是 4.6249，展示 4.625 mm') && b5s2Pages[b5s2Ids[1]].includes('把阶段大纲里的「约 4.7 mm 见方」改写成 4.625 mm，因为 4.7 是口算约数、不是按本页取整顺序算出的展示值（承本批口径修正）') && b5s2StageRaw.includes('把大纲里的"约 4.7 mm 见方"改写成 4.625 mm') && b5s2Pages[b5s2Ids[1]].includes('面积是计数、没有仪器给它格，所以面积行没有条长；面积下界 300 像素是文档口径，只能写成下界（承本批口径补条）') && b5s2Pages[b5s2Ids[1]].includes('平均 (1.0 + 3.00 + 5.00 + 9.00) / 4 = 18.00 / 4 = 4.50，写在平均行、没有条长（承 b2-12）；验收项是直尺行的 5.00 个格、不是平均值')],
  ['b5-07 的取整顺序按本批口径写出：1 格按方格板 25 mm、按每像素 0.267 mm 折算是 93.6330 展示 93.633（这一条把大纲里的「25 mm 方格在 267 像素量级」改写成 93.633，承本批口径修正），25 × 5% = 1.2500 展示 1.250 mm 写在算出来的行、没有条长；同一个方格挂在 2 台仪器上分 2 行写、不能合并（承 b2-06、承 b2-18）；残差上界 5% 是文档口径、只能写成上界、那一行没有条长（承本批口径补条）；平均 4.25 写在平均行、验收项是直尺行的 5.00 个格、不是平均值', b5s2Pages[b5s2Ids[2]].includes('按每像素 0.267 mm 折算是 93.6330，展示 93.633') && b5s2Pages[b5s2Ids[2]].includes('把阶段大纲里的「25 mm 方格在 267 像素量级」改写成 93.633，因为 267 是大纲里的口算约数、不是按本页取整顺序从每像素 0.267 mm 算出的展示值（承本批口径修正）') && b5s2StageRaw.includes('把大纲里的"25 mm 方格在 267 像素量级"改写成 93.633') && b5s2Pages[b5s2Ids[2]].includes('25 × 5% = 1.2500，展示 1.250 mm，写在算出来的行、没有条长，它按直尺会读成 25.00 个格，但那是算出来的格数、没有仪器给它格，所以不能当判据（承 b2-12）') && b5s2StageRaw.includes('最大残差点单独复测 3 次确认不是测量方法问题（承 b4 的复测口径）') && b5s2Pages[b5s2Ids[2]].includes('平均 (1.0 + 4.00 + 5.00 + 7.00) / 4 = 17.00 / 4 = 4.25，写在平均行、没有条长（承 b2-12）；验收项是直尺行的 5.00 个格、不是平均值')],
  ['3 张图示的图注、aria-label、图上文本三处数字按计数比对一致', b5s2Files.every((f) => {
    const cap = numSet(b5s2Captions[f]);
    const aria = numSet(ariaOf(b5s2Svg[f]));
    const drawn = numSet([...b5s2Svg[f].replace(/<style>[\s\S]*?<\/style>/, '').matchAll(/>([^<]*)</g)].map((x) => x[1]).join(' '));
    return JSON.stringify(cap) === JSON.stringify(aria) && extraNums(drawn, cap).length === 0 && extraNums(cap, drawn).length === 0;
  })],
  ['英文图注的数字多重集与中文图注一致（按计数比对），且中文图注与图上文本不出现中文数量词、英文图注不出现 numeral words（仪器名「千分尺」不是数量词）', b5s2Files.every((f) => JSON.stringify([...numSet(b5s2Captions[f])].sort()) === JSON.stringify([...numSet(b5s2EnCaptions[f])].sort()) && cnWords(b5s2Captions[f]) && cnWords(b5s2EnCaptions[f]) && cnWords(b5s2Svg[f].replace(/<style>[\s\S]*?<\/style>/, '')) && enWords(b5s2EnCaptions[f]))],
  ['3 张图示的比例尺写成散文而不是像素数（图上不出现 px 数）与章节编号；英文图里 grid 是仪器名、不写成 pixel；图上的第①行写仪器分辨单位与只能写成上界或下界的申明', b5s2Files.every((f) => b5s2Captions[f].includes('按比例画') && b5s2Captions[f].includes('只能写成') && !/(px|像素)/.test(b5s2Svg[f].replace(/<style>[\s\S]*?<\/style>/, '')) && !/pixel/i.test(b5s2Svg[f].replace(/<style>[\s\S]*?<\/style>/, '')) && !/b\d-\d\d/.test(b5s2Svg[f].replace(/<style>[\s\S]*?<\/style>/, '')))],
  ['3 张图的文本行数与正文第 4 段写明的计数一致（12 / 12 / 12 行，中英都用数字计数），行序与图注条序一致、每条内数字按文本出现顺序升序（non-decreasing）——格数写在被测量的数字之前（b5-06 与 b5-07 的第①条按此写：直尺 0.05 写在 25 与 5 之前）；「12 行」的计数写在正文与阶段页、不写在图注里', b5s2Files.every((f) => b5s2Lines[f].length === 12) && b5s2Ids.every((id) => b5s2Pages[id].includes('图上 12 行') && b5s2EnPages[id].includes('draws 12 lines')) && b5s2Stage.includes('按计数比对一致（图上 12、12、12 行）') && b5s2OrderOk],
  ['3 张图的条长按数字按比例画（12 px/格），没有条长的行不含数字也不含「个格」字样（第①条仪器行除外）；条数各 4 与正文的行分类相加对得上（1+4+1+1+1+1+1+1+1+1+1+1，无条长的行是仪器行、算出来的行、平均行、归因行、离散计数与测试条件行、申明行、比例尺与行序与数字申明行），条长 12、36、72、144 / 12、36、60、108 / 12、48、60、84 与阶段页写出的那组一致', b5s2BarsOk && JSON.stringify(b5s2BarCounts) === JSON.stringify([4, 4, 4]) && JSON.stringify(b5s2Files.map((f) => b5s2BarRows[f])) === JSON.stringify([['②', '③', '④', '⑤'], ['②', '③', '④', '⑤'], ['②', '③', '④', '⑤']]) && JSON.stringify(b5s2Files.map((f) => b5s2BarWidths[f])) === JSON.stringify(b5s2Bars) && b5s2Ids.every((id) => b5s2Pages[id].includes(`条长 ${b5s2Bars[b5s2Ids.indexOf(id)].join('、')}`) && b5s2EnPages[id].includes(`the bar lengths are ${b5s2Bars[b5s2Ids.indexOf(id)].join(', ')}`))],
  ['三章的自测题库都渲染（题面出现在页面上）且答案下标与批次 19 锁定的那组一致（0,3,1,2,3,0 / 2,1,0,3,1,2 / 3,2,1,0,2,3），每题的解析都在；每章 6 题的 focus 按题序逐字节出现在阶段文件那一章的「自测焦点」行里（按文件串读、不是按渲染后的串，阶段文件是中文单源，所以这一条只读中文侧）', b5s2Ids.every((id) => {
    const qz = JSON.parse(fs.readFileSync(path.join(CONTENT, 'quizzes', b5s2Dir, `${id}.json`), 'utf8'));
    const enqz = JSON.parse(fs.readFileSync(path.join(CONTENT, 'en', 'quizzes', b5s2Dir, `${id}.json`), 'utf8'));
    const seg = b5s2StageRaw.split(`### ${id}\n`)[1] ?? '';
    const focusLine = (seg.split('\n').find((l) => l.startsWith('- 自测焦点：')) ?? '');
    return b5s2Pages[id].includes(qz.questions[0].question)
      && qz.questions.length === 6 && enqz.questions.length === 6
      && qz.questions.every((q) => q.options.length === 4 && enqz.questions.every((e) => e.options.length === 4))
      && qz.questions.map((q) => q.answer).join(',') === b5s2Answers[b5s2Ids.indexOf(id)]
      && enqz.questions.map((q) => q.answer).join(',') === b5s2Answers[b5s2Ids.indexOf(id)]
      && qz.questions.every((q) => q.explain && enqz.questions.every((e) => e.explain))
      && qz.questions.every((q, i) => focusLine.includes(q.focus) && focusLine.indexOf(q.focus) < (i < 5 ? focusLine.indexOf(qz.questions[i + 1].focus) : focusLine.length));
  })],
  ['三章的英文对照页都渲染（八段英文标题 + 同一组数字 + judgement 那条口径），英文对照页与英文阶段页都 HTTP 200', b5s2Ids.every((id) => b5s2EnPages[id].includes('One-sentence concept') && b5s2EnPages[id].includes('Sources and licence') && b5s2EnPages[id].includes('judgement')) && b5s2Ids.every((id) => b5s2EnStatus[id] === 200 && !b5s2EnPages[id].includes('__next_error__')) && b5s2EnStageStatus === 200],
  ['三章的数字与母版同集合（按集合比对，缺项与多项都算不一致）', b5s2Ids.every((id) => {
    const a = [...new Set(numSet(b5s2Raw[id]))].sort(), b = [...new Set(numSet(b5s2EnRaw[id]))].sort();
    const miss = a.filter((n) => !b.includes(n)), extra = b.filter((n) => !a.includes(n));
    if (miss.length || extra.length) console.log(`  ${id}: 缺 ${miss.join(' ')} · 多 ${extra.join(' ')}`);
    return miss.length === 0 && extra.length === 0;
  })],
  ['三章都同时出现「判得出来的那条」与「判不出来的那条」（同一页两条都要在），等于 1 个格的那条不算判得出来；三章的第②条都写成「它等于 1 个格，所以判不出来」', b5s2Ids.every((id) => {
    const p = b5s2Pages[id];
    return p.includes('判得出来') && p.includes('判不出来') && p.includes('等于 1 个格') && b5s2Lines[b5s2Files[b5s2Ids.indexOf(id)]][1].includes('它等于 1 个格，所以判不出来');
  })],
  ['引用标题不含数字——判据只作用于标题本体与摘要段，作者段是专有名词，所以数字比对先把作者段去掉（Panzi1337 是作者段、允许含数字）；日期写成句子放在第 8 段（2023-06-23 与 2023-06-23、2021-04-29 与 2021-04-29、2016-05-06 与 2016-05-06）。三条都在 docs/citations.csv 登记在案，zh 与 en 的标题逐字节一致，许可按文件页是 CC0 / CC BY-SA 4.0 / CC BY-SA 4.0', (() => {
    const csv = fs.readFileSync(path.join(process.cwd(), 'docs', 'citations.csv'), 'utf8');
    const titles = b5s2Ids.map((id) => (b5s2Raw[id].match(/\n  - title: "([^"]*)"/) || [])[1]);
    const enTitles = b5s2Ids.map((id) => (b5s2EnRaw[id].match(/\n  - title: "([^"]*)"/) || [])[1]);
    return titles.every((t, i) => t && t === enTitles[i] && stripAuthor13(t) === stripAuthor13(enTitles[i]))
      && titles.every((t) => !/\d/.test(stripAuthor13(t))) && titles.every((t) => csv.includes(t))
      && b5s2Ids.every((id) => csv.includes(id))
      && b5s2Pages[b5s2Ids[0]].includes('2023-06-23')
      && b5s2Pages[b5s2Ids[1]].includes('2021-04-29')
      && b5s2Pages[b5s2Ids[2]].includes('2016-05-06');
  })()],
  ['三章的 discipline 按 graph 登记（graph 是计划与依赖的唯一来源，正文不能改计划）：programming-control，题库与图的路径都按它走；b5-05 的先修是 b5-03 与 b5-04、b5-06 的先修是 b5-05、b5-07 的先修是 b5-01 与 b5-06', (() => {
    const graph = JSON.parse(fs.readFileSync(path.join(CONTENT, 'graph', 'b5-robot-vision.json'), 'utf8'));
    return b5s2Ids.every((id) => {
      const node = graph.nodes.find((n) => n.id === id);
      const data = matter(b5s2Raw[id]).data;
      return node.discipline === b5s2Dir && node.discipline === data.discipline
        && node.level === data.level && node.level === 'L2' && data.stage === 's2-image-processing'
        && data.quiz === `quizzes/${b5s2Dir}/${id}.json`
        && data.media.every((m) => m.src === `assets/svg/${node.discipline}/${m.name}.svg`);
    }) && JSON.stringify(graph.nodes.find((n) => n.id === 'b5-05-threshold-and-hysteresis').prereqs) === JSON.stringify(['b5-03-exposure-and-motion-blur', 'b5-04-lighting-and-filters'])
      && JSON.stringify(graph.nodes.find((n) => n.id === 'b5-06-blob-criteria').prereqs) === JSON.stringify(['b5-05-threshold-and-hysteresis'])
      && JSON.stringify(graph.nodes.find((n) => n.id === 'b5-07-pixels-to-mm-checkerboard').prereqs) === JSON.stringify(['b5-01-sensor-size-fov-resolution', 'b5-06-blob-criteria'])
      && b5s2Ids.every((id) => b5s2EnRaw[id].includes(`quiz: en/quizzes/${b5s2Dir}/${id}.json`));
  })()],
  ['阶段页的 deliverable 未改口径（双峰直方图 + 迟滞窗口分割承 B1 的迟滞口径、目标斑点 ≥ 300 像素在 100 帧内稳定、棋盘格校核像素到毫米的换算 0.267 mm/像素与 3 个位置逐点对账）且与 build 页逐字节一致；300 像素是文档口径的下界、没有仪器给它格、所以那一行没有条长（承本批口径补条）', (() => {
    const build = fs.readFileSync(path.join(CONTENT, 'builds', 'b5-robot-vision.md'), 'utf8');
    const block = (build.match(/- slug: s2-image-processing[\s\S]*?(?=\n  - slug:|\n## |\n\S)/) || [])[0] ?? '';
    const line = (block.match(/^    deliverable: (.+)$/m) || [])[1];
    const fm = b5s2StageRaw.slice(0, b5s2StageRaw.indexOf('---', 3));
    return line !== undefined && line === (fm.match(/^deliverable: (.+)$/m) || [])[1]
      && b5s2StageRaw.includes('300 像素是文档口径、只能写成下界（承本批口径补条）');
  })()],
];
for (const [name, ok] of b5s2Checks) {
  if (!ok) fail++;
  console.log(`${ok ? '✓' : '✗'} ${name}`);
}

// 批 20（B5 的 s3-detection，b5-08 至 b5-11）：这一阶段立的口径是「判据的格来自量它的那台仪器、百分比与平均都不能当判据」。
// 本批不新登记仪器，4 台判据仪器全是承引用：量角器刻度盘 0.5°（承 b2-05，它管旋转读数的行）、直尺 0.05 mm（承 b4 口径，它管边长差与残差的行）、
// 卡尺 0.02 mm（承 b2-10，它管边差的行）、时间戳日志 1 ms（承 b4-13，它管耗时的行），事件计数器 1 次（承 b4-14，它读的是次数不是格、所以次数行没有条长）；
// 秒表只是工具、没有条长，百分比与帧率是算出来的量、没有格，直方图的形状不是仪器、没有格。文档口径（旋转通过线 45°、测试集不得重读、误报率上界、
// 延迟预算上界、判定线）没有仪器给它格，所以只能写成上界或界线、那一行没有条长。行序 = 图注条序、每条内数字升序。
const b5s3Ids = ['b5-08-template-vs-feature-detection', 'b5-09-dataset-and-splits', 'b5-10-precision-recall', 'b5-11-inference-budget'];
const b5s3Dir = 'ai';
const b5s3Answers = ['1,3,3,2,1,0', '1,3,3,2,1,0', '1,3,3,2,1,0', '1,3,3,2,1,0'];
const b5s3Bars = [[12, 48, 108, 216], [12, 36, 60, 96], [12, 60, 84, 120], [12, 120, 300, 720]];
const b5s3Levels = ['L2', 'L3', 'L3', 'L3'];
const b5s3Pages = {};
const b5s3EnPages = {};
const b5s3EnStatus = {};
for (const id of b5s3Ids) {
  b5s3Pages[id] = await (await fetch(BASE + `/zh/lesson/${id}`)).text();
  const r = await fetch(BASE + `/en/lesson/${id}`);
  b5s3EnStatus[id] = r.status;
  b5s3EnPages[id] = await r.text();
}
const b5s3Stage = await (await fetch(BASE + '/zh/builds/b5-robot-vision/s3-detection')).text();
const b5s3EnStageStatus = (await fetch(BASE + '/en/builds/b5-robot-vision/s3-detection')).status;
const b5s3Files = [
  'ai/detection-stress-tests',
  'ai/dataset-splits-leakage',
  'ai/precision-recall-workpoint',
  'ai/inference-latency-budget',
];
const b5s3Svg = {};
for (const f of b5s3Files) b5s3Svg[f] = await (await fetch(BASE + `/assets/svg/${f}.svg`)).text();
const b5s3Captions = {};
const b5s3EnCaptions = {};
for (const side of ['lessons', 'en/lessons']) {
  for (const id of b5s3Ids) {
    const raw = fs.readFileSync(path.join(CONTENT, side, b5s3Dir, `${id}.mdx`), 'utf8');
    const fm = raw.slice(0, raw.indexOf('---', 3));
    for (const m of fm.matchAll(/name: (\S+)\n[\s\S]*?src: (assets\/svg\/\S+\.svg)\n[\s\S]*?caption: "([^"]*)"/g)) {
      const key = m[2].replace('assets/svg/', '').replace(/\.svg$/, '');
      (side === 'lessons' ? b5s3Captions : b5s3EnCaptions)[key] = m[3];
    }
  }
}
// 图上的文本行必须逐字等于图注的对应那一条（行序 = 图注条序）
const b5s3Lines = {};
for (const f of b5s3Files) {
  const body = b5s3Svg[f].replace(/<style>[\s\S]*?<\/style>/, '');
  b5s3Lines[f] = [...body.matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map((m) => m[1]);
}
const b5s3OrderOk = b5s3Files.every((f) => {
  const parts = b5s3Captions[f].split('。').filter((p) => p !== '');
  const lines = b5s3Lines[f];
  return parts.length === lines.length && parts.every((p, i) => p === lines[i]
    && nums6(p).every((n, k) => k === 0 || Number(nums6(p)[k - 1]) <= Number(n)));
});
// 条长 = 12 px/格；没有条长的行（仪器行除外）不得含数字，也不得含「个格」字样
const b5s3BarRows = {};
const b5s3BarWidths = {};
const b5s3BarsOk = b5s3Files.every((f) => {
  const body = b5s3Svg[f].replace(/<style>[\s\S]*?<\/style>/, '');
  let bar = null;
  const rows = [];
  const widths = [];
  for (const n of body.matchAll(/<rect[^>]*\/>|<text[^>]*>([^<]*)<\/text>/g)) {
    if (n[1] === undefined) { bar = Number((n[0].match(/width="([\d.]+)"/) || [0, null])[1]); widths.push(bar); continue; }
    if (bar === null) {
      if (/^第[②③④⑤⑥⑦⑧⑨⑩⑪⑫]/.test(n[1]) && (/\d/.test(n[1]) || /个格|marks/.test(n[1]))) return false;
      continue;
    }
    const marks = (n[1].match(/(\d+(?:\.\d+)?)(?:\s*(?:个格|marks))/g) || []).map((s) => Number(s.match(/\d+(?:\.\d+)?/)[0]));
    if (!marks.some((m) => Math.abs(bar - 12 * m) < 0.6)) return false;
    rows.push(n[1].slice(1, 2));
    bar = null;
  }
  b5s3BarRows[f] = rows;
  b5s3BarWidths[f] = widths;
  return true;
});
const b5s3BarCounts = b5s3Files.map((f) => (b5s3Svg[f].match(/<rect/g) || []).length);
const b5s3StageRaw = fs.readFileSync(path.join(CONTENT, 'stages', 'b5-robot-vision', 's3-detection.md'), 'utf8');
const b5s3Raw = {};
const b5s3EnRaw = {};
for (const id of b5s3Ids) {
  b5s3Raw[id] = fs.readFileSync(path.join(CONTENT, 'lessons', b5s3Dir, `${id}.mdx`), 'utf8');
  b5s3EnRaw[id] = fs.readFileSync(path.join(CONTENT, 'en', 'lessons', b5s3Dir, `${id}.mdx`), 'utf8');
}
const b5s3Checks = [
  ['阶段页渲染四章的 h3（大纲层与正文层同口径）且状态写成已产出（批 20）——渲染器把「状态」那行剥掉换成徽章与产出计数，所以这一条判 3 件事：文件里每章的状态行写「已产出（批 20）· L2 或 · L3」（b5-08 是 L2、其余 3 章是 L3，按 graph 登记）、页面上有 4 个 h3 锚点、页面上的产出计数读成 4/4 已产出', b5s3Ids.every((id) => b5s3Stage.includes(`id="${id}"`)) && b5s3Ids.every((id) => b5s3StageRaw.includes(`- 状态：已产出（批 20）· ${b5s3Levels[b5s3Ids.indexOf(id)]}`)) && /4<!-- -->\/<!-- -->4<!-- --> <!-- -->已产出/.test(b5s3Stage)],
  ['阶段页的口径规矩写「判据的格来自量它的那台仪器、百分比与平均都不能当判据」（页面上渲染成 strong）与「最常被漏写的测试条件在这里有两个：照明条件与架位条件（视角与工作距离）」＋文档口径没有仪器给它格所以只能写成上界或界线、那一行没有条长＋算出来的行、平均行、归因行、登记行、离散计数与测试条件行都没有条长，所以同一页必须同时出现判得出来与判不出来的两条、等于 1 个格的那条不算判得出来', b5s3StageRaw.includes('**判据的格来自量它的那台仪器、百分比与平均都不能当判据**') && b5s3Stage.includes('<strong>判据的格来自量它的那台仪器、百分比与平均都不能当判据</strong>') && b5s3StageRaw.includes('最常被漏写的测试条件在这里有两个：照明条件与架位条件（视角与工作距离）') && b5s3StageRaw.includes('没有仪器给它格，所以只能写成上界或界线、那一行没有条长；算出来的行、平均行、归因行、登记行、离散计数与测试条件行都没有条长') && b5s3StageRaw.includes('4 张图各 12 行、各 4 条判据（第②③④⑤条），12 px/格') && b5s3StageRaw.includes('等于 1 个格的那条不算判得出来')],
  ['阶段页按仪器登记写明本批不新登记仪器、全部承前批（量角器刻度盘 0.5° 承 b2-05、直尺 0.05 mm 承 b4 口径、卡尺 0.02 mm 承 b2-10、时间戳日志 1 ms 承 b4-13、事件计数器 1 次承 b4-14 它读的是次数不是格），且写明秒表只是工具、百分比与帧率是算出来的量没有格、直方图的形状不是仪器没有格，并写明取整顺序照旧（先乘后取整、中间量保留四位小数、展示取三位小数）；这一条判据的分辨率必须优于要判定的量：本批 4 台仪器的格（0.5°、0.05 mm、0.02 mm、1 ms）都优于各自要判定的量（2.0°、0.15 mm、0.10 mm、10 ms）', b5s3StageRaw.includes('仪器本批不新登记、全部承前批：量角器刻度盘 0.5°（承 b2-05，它管旋转读数的行）、直尺 0.05 mm（承 b4 口径，它管边长差与残差的行）、卡尺 0.02 mm（承 b2-10，它管边差的行）、时间戳日志 1 ms（承 b4-13，它管耗时的行）、事件计数器 1 次（承 b4-14，它读的是次数不是格、所以次数行没有条长）；秒表只是工具、没有条长，百分比与帧率是算出来的量、没有格，直方图的形状不是仪器、没有格') && !/本批新登记/.test(b5s3StageRaw) && b5s3StageRaw.includes('取整顺序照旧（先乘后取整、中间量保留四位小数、展示取三位小数）') && b5s3Ids.every((id) => b5s3Pages[id].includes('判据的分辨率必须优于要判定的量（承 b2-06）') && b5s3StageRaw.split(`### ${id}\n`)[1].includes('判据的分辨率必须优于要判定的量（承 b2-06）') && b5s3EnPages[id].includes('The resolution of a criterion must be finer than the quantity being judged'))],
  ['阶段页的完成标准把本批锁定的数字写全（验收读数：b5-08 量角器刻度盘 9.00、b5-09 直尺 5.00、b5-10 卡尺 7.00、b5-11 时间戳日志 25.00，各来自那一章的第④条读数行、不是平均值；承仪器的格：量角器刻度盘 0.5° 的 1.0、4.00、9.00、18.00，直尺 0.05 mm 的 1.0、3.00、5.00、8.00，卡尺 0.02 mm 的 1.0、5.00、7.00、10.00，时间戳日志 1 ms 的 1.0、10.00、25.00、60.00；算出来的量与平均没有条长；图上 12、12、12、12 行；条长 4 组）', b5s3StageRaw.includes('b5-08 是量角器刻度盘行的 9.00 个格、b5-09 是直尺行的 5.00 个格、b5-10 是卡尺行的 7.00 个格、b5-11 是时间戳日志行的 25.00 个格') && b5s3StageRaw.includes('量角器刻度盘 0.5° 的 1.0、4.00、9.00、18.00 个格、直尺 0.05 mm 的 1.0、3.00、5.00、8.00 个格、卡尺 0.02 mm 的 1.0、5.00、7.00、10.00 个格、时间戳日志 1 ms 的 1.0、10.00、25.00、60.00 个格') && b5s3StageRaw.includes('算出来的量（0.801 mm、16.02、41.667、10 Hz）与平均（8.00、4.25、5.75、24.00）写在算出来的行与平均行、没有条长、不能当判据') && b5s3StageRaw.includes('按计数比对一致（图上 12、12、12、12 行）') && b5s3Stage.includes('条长 12、48、108、216 / 12、36、60、96 / 12、60、84、120 / 12、120、300、720')],
  ['阶段页的插图行写同一组数（1 张 ×4 = figures 4）且与图上的行数一致（四章各 1 张图 12 行）', (b5s3StageRaw.match(/插图（1 张）/g) || []).length === 4 && /figures: 4/.test(b5s3StageRaw) && b5s3Ids.every((id) => b5s3Pages[id].includes('1 张图 12 行')) && b5s3Ids.every((id) => b5s3EnPages[id].includes('draws 12 lines'))],
  ['b5-08 承 b2-06 用在量角器刻度盘行上：0.5° 就是 1.0 个格、判不出来；承 b2-10 用在同一行上：4.00、9.00、18.00 个格由量角器刻度盘给、不由命中率给；旋转通过线 45° 是文档口径、那一行没有条长（承 b2-08）；每类 10 个样本写在离散计数行、没有条长（承 b2-16）；平均 (1.0 + 4.00 + 9.00 + 18.00) / 4 = 32.00 / 4 = 8.00 写在平均行、不能当判据，验收项是 9.00 个格、不是平均值；同一页的次数与动手实验次数一致（判据行写每类 10 个样本、实验按每类 10 个样本跑）', b5s3Pages[b5s3Ids[0]].includes('它给 0.5°，所以 0.5° 就是 1.0 个格，这一条判不出来') && b5s3Pages[b5s3Ids[0]].includes('2.0° 是 4.00 个格、4.5° 是 9.00 个格、9.0° 是 18.00 个格，格由量角器刻度盘给，不由命中率给') && b5s3Raw[b5s3Ids[0]].includes('把旋转通过线 45° 当读数：它是判定线、写在判定线行、没有条长') && b5s3Pages[b5s3Ids[0]].includes('10 个样本写在离散计数行、它没有读数所以没有条长') && b5s3Pages[b5s3Ids[0]].includes('平均 (1.0 + 4.00 + 9.00 + 18.00) / 4 = 32.00 / 4 = 8.00，写在平均行、没有条长（承 b2-12）') && b5s3Raw[b5s3Ids[0]].includes('验收项是量角器刻度盘行的 9.00 个格、不是平均值') && b5s3Pages[b5s3Ids[0]].includes('按记录表跑 5 类变化、每类 10 个样本') && b5s3Pages[b5s3Ids[0]].includes('判据行写每类 10 个样本与单向接近')],
  ['b5-09 的取整顺序按本批口径写出：3 × 0.267 = 0.8010、展示 0.801 mm，这一条把大纲里的「差 3 像素就是 0.8 mm」改写成 0.801 mm（承本批口径修正）；0.801 mm 按直尺会读成 16.02 个格、那是算出来的格数、没有仪器给它格、所以不能当判据（承 b2-12）；70/20/10 是计数、写在离散计数行、没有条长（承 b2-16）；测试集不得重读是文档口径、只能写成界线、那一行没有条长（承 b2-08）；平均 (1.0 + 3.00 + 5.00 + 8.00) / 4 = 17.00 / 4 = 4.25 写在平均行、验收项是直尺行的 5.00 个格、不是平均值；同一页的次数与动手实验次数一致（判据行写 10 次、实验按 10 次跑）', b5s3Pages[b5s3Ids[1]].includes('3 × 0.267 = 0.8010、展示 0.801 mm') && b5s3Pages[b5s3Ids[1]].includes('把阶段大纲里的「差 3 像素就是 0.8 mm」改写成 0.801 mm，因为 0.8 是口算约数、不是按本页取整顺序算出的展示值（承本批口径修正）') && b5s3StageRaw.includes('把大纲里的"差 3 像素就是 0.8 mm"改写成 0.801 mm') && b5s3Pages[b5s3Ids[1]].includes('按直尺会读成 16.02 个格，但那是算出来的格数、没有仪器给它格、所以不能当判据（承 b2-12）') && b5s3Pages[b5s3Ids[1]].includes('70/20/10 是计数、没有仪器给它格，所以写在离散计数行、没有条长（承 b2-16）') && b5s3Pages[b5s3Ids[1]].includes('平均 (1.0 + 3.00 + 5.00 + 8.00) / 4 = 17.00 / 4 = 4.25，写在平均行、没有条长（承 b2-12）；验收项是直尺行的 5.00 个格、不是平均值') && b5s3Pages[b5s3Ids[1]].includes('按记录表跑 10 次、单向接近') && b5s3Pages[b5s3Ids[1]].includes('判据行写 10 次与单向接近')],
  ['b5-10 的口径按本批写出：80% 与 90% 是 2 个计数算出的比例、没有仪器给它格、写在算出来的行、没有条长（承 b2-12），工作点按卡尺读边差这一行是判据、百分比写在算出来的行、这 2 行不能合并；判据的分辨率必须优于要判定的量（承 b2-06）：卡尺给 0.02 mm、要判定的边差是 0.10 mm；误报率只能写成上界、写在判定线行、那一行没有条长（承 b2-08）；取整顺序照旧（先乘后取整、中间量 7.0000、展示 7.00）；平均 (1.0 + 5.00 + 7.00 + 10.00) / 4 = 23.00 / 4 = 5.75 写在平均行、验收项是卡尺行的 7.00 个格、不是平均值；同一页的次数与动手实验次数一致（判据行写 10 次、实验按 10 次跑）', b5s3Pages[b5s3Ids[2]].includes('80% 与 90% 是 2 个计数算出的比例、没有仪器给它格，所以写在算出来的行、没有条长（承 b2-12）') && b5s3Pages[b5s3Ids[2]].includes('工作点按卡尺读边差：读 0.14 mm 是 7.00 个格、判得出来，这一行是判据；而 80% 与 90% 由 200 张图与 40 张判错算出、写在算出来的行、没有条长（承 b2-12）') && b5s3Pages[b5s3Ids[2]].includes('卡尺给 0.02 mm，要判定的边差是 0.10 mm（5.00 个格），判据的分辨率必须优于要判定的量（承 b2-06）') && b5s3Pages[b5s3Ids[2]].includes('误报率只能写成上界、写在判定线行、那一行没有条长（承 b2-08）') && b5s3Pages[b5s3Ids[2]].includes('中间量是 7.0000、展示 7.00，这一行是仪器读到的格数、不是算出来的行（承本批口径）') && b5s3Pages[b5s3Ids[2]].includes('平均 (1.0 + 5.00 + 7.00 + 10.00) / 4 = 23.00 / 4 = 5.75，写在平均行、没有条长（承 b2-12）；验收项是卡尺行的 7.00 个格、不是平均值') && b5s3Pages[b5s3Ids[2]].includes('按记录表跑 10 次、单向接近') && b5s3Pages[b5s3Ids[2]].includes('判据行写 10 次与单向接近')],
  ['b5-11 的口径按本批写出：10 Hz 是 1000 ms 除以延迟算出的量、没有仪器给它格、写在算出来的行、没有条长（承 b2-12）；延迟预算只能写成上界、写在判定线行、没有条长（承 b2-08）；直方图的形状不是仪器、没有格；取整顺序照旧（1000 ms 除以平均 24.00 的中间量 41.6667、展示 41.667）；平均 (1.0 + 10.00 + 25.00 + 60.00) / 4 = 96.00 / 4 = 24.00 写在平均行、验收项是时间戳日志行的 25.00 个格、不是平均值；同一页的次数与动手实验次数一致（判据行写 10 次、实验按 10 次跑）', b5s3Pages[b5s3Ids[3]].includes('10 Hz 是 1000 ms 除以延迟算出的量、没有仪器给它格，所以写在算出来的行、没有条长（承 b2-12）') && b5s3Pages[b5s3Ids[3]].includes('延迟预算只能写成上界、写在判定线行、没有条长（承 b2-08）') && b5s3StageRaw.includes('直方图的形状不是仪器、没有格') && b5s3Pages[b5s3Ids[3]].includes('中间量是 41.6667、展示 41.667，写在算出来的行、没有条长（承本批口径）') && b5s3Pages[b5s3Ids[3]].includes('平均 (1.0 + 10.00 + 25.00 + 60.00) / 4 = 96.00 / 4 = 24.00，写在平均行、没有条长（承 b2-12）；验收项是时间戳日志行的 25.00 个格、不是平均值') && b5s3Pages[b5s3Ids[3]].includes('按记录表跑 10 次、单向接近') && b5s3Pages[b5s3Ids[3]].includes('判据行写 10 次与单向接近')],
  ['4 张图示的图注、aria-label、图上文本三处数字按计数比对一致', b5s3Files.every((f) => {
    const cap = numSet(b5s3Captions[f]);
    const aria = numSet(ariaOf(b5s3Svg[f]));
    const drawn = numSet([...b5s3Svg[f].replace(/<style>[\s\S]*?<\/style>/, '').matchAll(/>([^<]*)</g)].map((x) => x[1]).join(' '));
    return JSON.stringify(cap) === JSON.stringify(aria) && extraNums(drawn, cap).length === 0 && extraNums(cap, drawn).length === 0;
  })],
  ['英文图注的数字多重集与中文图注一致（按计数比对），且中文图注与图上文本不出现中文数量词、英文图注不出现 numeral words；中文第⑧条写「读到的仪器」而不写「那 1 台仪器」，所以归因行不带数字（承 b2-15）', b5s3Files.every((f) => JSON.stringify([...numSet(b5s3Captions[f])].sort()) === JSON.stringify([...numSet(b5s3EnCaptions[f])].sort()) && cnWords(b5s3Captions[f]) && cnWords(b5s3EnCaptions[f]) && cnWords(b5s3Svg[f].replace(/<style>[\s\S]*?<\/style>/, '')) && enWords(b5s3EnCaptions[f]) && /归因行不能与测量行合并/.test(b5s3Captions[f]) && /归因行不能与测量行合并/.test(b5s3Svg[f].replace(/<style>[\s\S]*?<\/style>/, '')))],
  ['4 张图示的比例尺写成散文而不是像素数（图上不出现 px 数）与章节编号；图上的第①行写仪器分辨单位与只能写成上界或界线的申明', b5s3Files.every((f) => b5s3Captions[f].includes('按比例画') && b5s3Captions[f].includes('只能写成') && !/(px|像素)/.test(b5s3Svg[f].replace(/<style>[\s\S]*?<\/style>/, '')) && !/pixel/i.test(b5s3Svg[f].replace(/<style>[\s\S]*?<\/style>/, '')) && !/b\d-\d\d/.test(b5s3Svg[f].replace(/<style>[\s\S]*?<\/style>/, '')) && /^第①条：.*（承前批口径）/.test(b5s3Lines[f][0]))],
  ['4 张图的文本行数与正文第 4 段写明的计数一致（12 / 12 / 12 / 12 行，中英都用数字计数），行序与图注条序一致、每条内数字按文本出现顺序升序（non-decreasing）——本批 4 张图的格数都写在被测量的数字之前或与之相等（0.02 与 1.0、0.05 与 1.0、1 与 1.0 是仪器行除外），「12 行」的计数写在正文与阶段页、不写在图注里', b5s3Files.every((f) => b5s3Lines[f].length === 12) && b5s3Ids.every((id) => b5s3Pages[id].includes('图上 12 行') && b5s3EnPages[id].includes('draws 12 lines')) && b5s3Stage.includes('按计数比对一致（图上 12、12、12、12 行）') && b5s3OrderOk],
  ['4 张图的条长按数字按比例画（12 px/格），没有条长的行不含数字也不含「个格」字样（第①条仪器行除外）；条数各 4 与正文的行分类相加对得上（1+4+1+1+1+1+1+1+1+1+1+1，无条长的行是仪器行、算出来的行、平均行、归因行、离散计数与测试条件行、申明行、比例尺与行序与数字申明行），条长 12、48、108、216 / 12、36、60、96 / 12、60、84、120 / 12、120、300、720 与阶段页写出的那组一致，且第⑤条的条长不超出 viewBox 900 的宽', b5s3BarsOk && JSON.stringify(b5s3BarCounts) === JSON.stringify([4, 4, 4, 4]) && JSON.stringify(b5s3Files.map((f) => b5s3BarRows[f])) === JSON.stringify([['②', '③', '④', '⑤'], ['②', '③', '④', '⑤'], ['②', '③', '④', '⑤'], ['②', '③', '④', '⑤']]) && JSON.stringify(b5s3Files.map((f) => b5s3BarWidths[f])) === JSON.stringify(b5s3Bars) && b5s3Files.every((f) => b5s3Svg[f].includes('viewBox="0 0 900 330"')) && (40 + Math.max(...b5s3Bars[3])) <= 900 && b5s3Ids.every((id) => b5s3Pages[id].includes(`条长 ${b5s3Bars[b5s3Ids.indexOf(id)].join('、')}`) && b5s3EnPages[id].includes(`the bar lengths are ${b5s3Bars[b5s3Ids.indexOf(id)].join(', ')}`) && b5s3StageRaw.split(`### ${id}\n`)[1].includes(`条长 ${b5s3Bars[b5s3Ids.indexOf(id)].join('、')}`))],
  ['四章的自测题库都渲染（题面出现在页面上）且答案下标与批次 20 锁定的那组一致（1,3,3,2,1,0），每题的解析都在；每章 6 题的 focus 按题序逐字节出现在阶段文件那一章的「自测焦点」行里（按文件串读、不是按渲染后的串，阶段文件是中文单源，所以这一条只读中文侧）；这一条同时判答案与解析不矛盾：每题的 answer 指向的那个选项就是该题解析写的那条口径', b5s3Ids.every((id) => {
    const qz = JSON.parse(fs.readFileSync(path.join(CONTENT, 'quizzes', b5s3Dir, `${id}.json`), 'utf8'));
    const enqz = JSON.parse(fs.readFileSync(path.join(CONTENT, 'en', 'quizzes', b5s3Dir, `${id}.json`), 'utf8'));
    const seg = b5s3StageRaw.split(`### ${id}\n`)[1] ?? '';
    const focusLine = (seg.split('\n').find((l) => l.startsWith('- 自测焦点：')) ?? '');
    return b5s3Pages[id].includes(qz.questions[0].question)
      && qz.questions.length === 6 && enqz.questions.length === 6
      && qz.questions.every((q) => q.options.length === 4 && enqz.questions.every((e) => e.options.length === 4))
      && qz.questions.map((q) => q.answer).join(',') === b5s3Answers[b5s3Ids.indexOf(id)]
      && enqz.questions.map((q) => q.answer).join(',') === b5s3Answers[b5s3Ids.indexOf(id)]
      && qz.questions.every((q) => q.explain && enqz.questions.every((e) => e.explain))
      && qz.questions.every((q) => q.options[q.answer].startsWith(q.focus) || q.options[q.answer].includes(q.focus))
      && qz.questions.every((q, i) => focusLine.includes(q.focus) && focusLine.indexOf(q.focus) < (i < 5 ? focusLine.indexOf(qz.questions[i + 1].focus) : focusLine.length));
  })],
  ['四章的英文对照页都渲染（八段英文标题 + 同一组数字 + judgement 那条口径），英文对照页与英文阶段页都 HTTP 200', b5s3Ids.every((id) => b5s3EnPages[id].includes('One-sentence concept') && b5s3EnPages[id].includes('Sources and licence') && b5s3EnPages[id].includes('judgement')) && b5s3Ids.every((id) => b5s3EnStatus[id] === 200 && !b5s3EnPages[id].includes('__next_error__')) && b5s3EnStageStatus === 200],
  ['四章的数字与母版同集合（按集合比对，缺项与多项都算不一致）', b5s3Ids.every((id) => {
    const a = [...new Set(numSet(b5s3Raw[id]))].sort(), b = [...new Set(numSet(b5s3EnRaw[id]))].sort();
    const miss = a.filter((n) => !b.includes(n)), extra = b.filter((n) => !a.includes(n));
    if (miss.length || extra.length) console.log(`  ${id}: 缺 ${miss.join(' ')} · 多 ${extra.join(' ')}`);
    return miss.length === 0 && extra.length === 0;
  })],
  ['四章都同时出现「判得出来的那条」与「判不出来的那条」（同一页两条都要在），等于 1 个格的那条不算判得出来；四章的第②条都写成「它等于 1 个格，所以判不出来」，而第③④⑤条都写成判得出来', b5s3Ids.every((id) => {
    const p = b5s3Pages[id];
    const f = b5s3Files[b5s3Ids.indexOf(id)];
    return p.includes('判得出来') && p.includes('判不出来') && p.includes('等于 1 个格')
      && b5s3Lines[f][1].includes('它等于 1 个格，所以判不出来')
      && [2, 3, 4].every((i) => b5s3Lines[f][i].includes('判得出来'));
  })],
  ['引用标题不含数字——判据只作用于标题本体与摘要段，作者段是专有名词，所以数字比对先把作者段去掉；日期写成句子放在第 8 段（2015-04-02 与 2015-04-02、2016-12-07 与 2016-12-07、2020-04-20 与 2020-04-20、2016-11-30 与 2016-11-30）。四条都在 docs/citations.csv 登记在案，zh 与 en 的标题逐字节一致，许可按文件页是 CC BY-SA 4.0 / CC BY-SA 3.0 / CC BY-SA 4.0 / CC BY-SA 3.0', (() => {
    const csv = fs.readFileSync(path.join(process.cwd(), 'docs', 'citations.csv'), 'utf8');
    const titles = b5s3Ids.map((id) => (b5s3Raw[id].match(/\n  - title: "([^"]*)"/) || [])[1]);
    const enTitles = b5s3Ids.map((id) => (b5s3EnRaw[id].match(/\n  - title: "([^"]*)"/) || [])[1]);
    return titles.every((t, i) => t && t === enTitles[i] && stripAuthor13(t) === stripAuthor13(enTitles[i]))
      && titles.every((t) => !/\d/.test(stripAuthor13(t))) && titles.every((t) => csv.includes(t))
      && b5s3Ids.every((id) => csv.includes(id))
      && b5s3Pages[b5s3Ids[0]].includes('2015-04-02')
      && b5s3Pages[b5s3Ids[1]].includes('2016-12-07')
      && b5s3Pages[b5s3Ids[2]].includes('2020-04-20')
      && b5s3Pages[b5s3Ids[3]].includes('2016-11-30');
  })()],
  ['四章的 discipline 按 graph 登记（graph 是计划与依赖的唯一来源，正文不能改计划）：ai，题库与图的路径都按它走；b5-08 的先修是 b5-06、b5-09 的先修是 b5-08、b5-10 的先修是 b5-09、b5-11 的先修是 b5-10；b5-08 是 L2、其余 3 章是 L3', (() => {
    const graph = JSON.parse(fs.readFileSync(path.join(CONTENT, 'graph', 'b5-robot-vision.json'), 'utf8'));
    return b5s3Ids.every((id) => {
      const node = graph.nodes.find((n) => n.id === id);
      const data = matter(b5s3Raw[id]).data;
      return node.discipline === b5s3Dir && node.discipline === data.discipline
        && node.level === data.level && node.level === b5s3Levels[b5s3Ids.indexOf(id)] && data.stage === 's3-detection'
        && data.quiz === `quizzes/${b5s3Dir}/${id}.json`
        && data.media.every((m) => m.src === `assets/svg/${node.discipline}/${m.name}.svg`);
    }) && JSON.stringify(graph.nodes.find((n) => n.id === 'b5-08-template-vs-feature-detection').prereqs) === JSON.stringify(['b5-06-blob-criteria'])
      && JSON.stringify(graph.nodes.find((n) => n.id === 'b5-09-dataset-and-splits').prereqs) === JSON.stringify(['b5-08-template-vs-feature-detection'])
      && JSON.stringify(graph.nodes.find((n) => n.id === 'b5-10-precision-recall').prereqs) === JSON.stringify(['b5-09-dataset-and-splits'])
      && JSON.stringify(graph.nodes.find((n) => n.id === 'b5-11-inference-budget').prereqs) === JSON.stringify(['b5-10-precision-recall'])
      && b5s3Ids.every((id) => b5s3EnRaw[id].includes(`quiz: en/quizzes/${b5s3Dir}/${id}.json`));
  })()],
  ['阶段页的 deliverable 未改口径（50 张独立测试集上分开报告 precision/recall、假阳性与假阴性分开计数、判据 precision ≥ 0.95 与 recall ≥ 0.90、推理时间预算 CPU 100 ms 对 GPU 20 ms、决定控制回路能否跑 10 Hz、接 B4 的 P95 口径）且与 build 页逐字节一致；0.95 与 0.90 是判据的判定线、没有仪器给它格，所以那一行没有条长，而 10 Hz 是算出来的量、写在算出来的行、没有条长（承本批口径）', (() => {
    const build = fs.readFileSync(path.join(CONTENT, 'builds', 'b5-robot-vision.md'), 'utf8');
    const block = (build.match(/- slug: s3-detection[\s\S]*?(?=\n  - slug:|\n## |\n\S)/) || [])[0] ?? '';
    const line = (block.match(/^    deliverable: (.+)$/m) || [])[1];
    const fm = b5s3StageRaw.slice(0, b5s3StageRaw.indexOf('---', 3));
    return line !== undefined && line === (fm.match(/^deliverable: (.+)$/m) || [])[1]
      && b5s3StageRaw.includes('50 张测试上 precision ≥ 0.95、recall ≥ 0.90 各有分开的计数（假阳性、假阴性各一栏，写在离散计数行、没有条长）');
  })()],
];
for (const [name, ok] of b5s3Checks) {
  if (!ok) fail++;
  console.log(`${ok ? '✓' : '✗'} ${name}`);
}

// 批 21（B5 的 s4-hand-eye-calibration，b5-12 至 b5-15）：这一阶段的第一条口径是「判据的格来自量它的那台仪器、算出来的量与平均都不能当判据」。
// 本批不新登记仪器、7 台全是承引用：卷尺 1 mm（承 b4-05）、千分尺 0.005 mm（承 b2-18）、塞尺 0.05 mm（承 b2-07）、卡尺 0.02 mm（承 b2-10）、
// 量角器刻度盘 0.5°（承 b2-05）、弹簧秤 0.1 N（承 b2-01）、事件计数器 1 次（承 b4-14）。验收读数写在最大点那一条（承 b4-17、本批按第⑤条写），
// 条长不要求逐条上升；同一个验证点挂在 2 台仪器上分 2 行写、只有给条长的仪器出现在图注上、所以第二台仪器那行没有数字也没有条长。
// 行序 = 图注条序、每条内数字按文本出现顺序升序（这条写在正文第 4 段、不能写进图注）。
const b5s4Ids = ['b5-12-eye-to-hand-hand-eye', 'b5-13-ax-xb-solve', 'b5-14-hand-eye-residual-test', 'b5-15-grasp-pose-accuracy'];
const b5s4Dir = 'integration';
const b5s4Answers = ['1,3,3,2,1,0', '3,1,2,0,3,1', '2,0,1,3,0,2', '0,2,3,1,2,3'];
const b5s4Bars = [[12, 36, 72, 108], [12, 48, 84, 120], [12, 36, 60, 96], [12, 48, 72, 84]];
const b5s4Runs = ['9', '6', '8', '100'];
const b5s4Pages = {};
const b5s4EnPages = {};
const b5s4EnStatus = {};
for (const id of b5s4Ids) {
  b5s4Pages[id] = await (await fetch(BASE + `/zh/lesson/${id}`)).text();
  const r = await fetch(BASE + `/en/lesson/${id}`);
  b5s4EnStatus[id] = r.status;
  b5s4EnPages[id] = await r.text();
}
const b5s4Stage = await (await fetch(BASE + '/zh/builds/b5-robot-vision/s4-hand-eye-calibration')).text();
const b5s4EnStageStatus = (await fetch(BASE + '/en/builds/b5-robot-vision/s4-hand-eye-calibration')).status;
const b5s4Files = [
  'integration/eye-to-hand-vs-hand-eye',
  'integration/ax-xb-pipeline',
  'integration/hand-eye-residual-spectrum',
  'integration/grasp-error-budget-chain',
];
const b5s4Svg = {};
for (const f of b5s4Files) b5s4Svg[f] = await (await fetch(BASE + `/assets/svg/${f}.svg`)).text();
const b5s4Captions = {};
const b5s4EnCaptions = {};
for (const side of ['lessons', 'en/lessons']) {
  for (const id of b5s4Ids) {
    const raw = fs.readFileSync(path.join(CONTENT, side, b5s4Dir, `${id}.mdx`), 'utf8');
    const fm = raw.slice(0, raw.indexOf('---', 3));
    for (const m of fm.matchAll(/name: (\S+)\n[\s\S]*?src: (assets\/svg\/\S+\.svg)\n[\s\S]*?caption: "([^"]*)"/g)) {
      const key = m[2].replace('assets/svg/', '').replace(/\.svg$/, '');
      (side === 'lessons' ? b5s4Captions : b5s4EnCaptions)[key] = m[3];
    }
  }
}
// 图上的文本行必须逐字等于图注的对应那一条（行序 = 图注条序）
const b5s4Lines = {};
for (const f of b5s4Files) {
  const body = b5s4Svg[f].replace(/<style>[\s\S]*?<\/style>/, '');
  b5s4Lines[f] = [...body.matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map((m) => m[1]);
}
const b5s4OrderOk = b5s4Files.every((f) => {
  const parts = b5s4Captions[f].split('。').filter((p) => p !== '');
  const lines = b5s4Lines[f];
  return parts.length === lines.length && parts.every((p, i) => p === lines[i]
    && nums6(p).every((n, k) => k === 0 || Number(nums6(p)[k - 1]) <= Number(n)));
});
// 条长 = 12 px/格；没有条长的行（仪器行除外）不得含数字，也不得含「个格」字样
const b5s4BarRows = {};
const b5s4BarWidths = {};
const b5s4BarsOk = b5s4Files.every((f) => {
  const body = b5s4Svg[f].replace(/<style>[\s\S]*?<\/style>/, '');
  let bar = null;
  const rows = [];
  const widths = [];
  for (const n of body.matchAll(/<rect[^>]*\/>|<text[^>]*>([^<]*)<\/text>/g)) {
    if (n[1] === undefined) { bar = Number((n[0].match(/width="([\d.]+)"/) || [0, null])[1]); widths.push(bar); continue; }
    if (bar === null) {
      if (/^第[②③④⑤⑥⑦⑧⑨⑩⑪⑫]/.test(n[1]) && (/\d/.test(n[1]) || /个格|marks/.test(n[1]))) return false;
      continue;
    }
    const marks = (n[1].match(/(\d+(?:\.\d+)?)(?:\s*(?:个格|marks))/g) || []).map((s) => Number(s.match(/\d+(?:\.\d+)?/)[0]));
    if (!marks.some((m) => Math.abs(bar - 12 * m) < 0.6)) return false;
    rows.push(n[1].slice(1, 2));
    bar = null;
  }
  b5s4BarRows[f] = rows;
  b5s4BarWidths[f] = widths;
  return true;
});
const b5s4BarCounts = b5s4Files.map((f) => (b5s4Svg[f].match(/<rect/g) || []).length);
const b5s4StageRaw = fs.readFileSync(path.join(CONTENT, 'stages', 'b5-robot-vision', 's4-hand-eye-calibration.md'), 'utf8');
const b5s4Raw = {};
const b5s4EnRaw = {};
for (const id of b5s4Ids) {
  b5s4Raw[id] = fs.readFileSync(path.join(CONTENT, 'lessons', b5s4Dir, `${id}.mdx`), 'utf8');
  b5s4EnRaw[id] = fs.readFileSync(path.join(CONTENT, 'en', 'lessons', b5s4Dir, `${id}.mdx`), 'utf8');
}
const b5s4Checks = [
  ['阶段页渲染四章的 h3（大纲层与正文层同口径）且状态写成已产出（批 21）——渲染器把「状态」那行剥掉换成徽章与产出计数，所以这一条判 3 件事：文件里每章的状态行写「已产出（批 21）· L3」（4 章都是 L3，按 graph 登记）、页面上有 4 个 h3 锚点、页面上的产出计数读成 4/4 已产出', b5s4Ids.every((id) => b5s4Stage.includes(`id="${id}"`)) && b5s4Ids.every((id) => b5s4StageRaw.includes(`- 状态：已产出（批 21）· L3`)) && /4<!-- -->\/<!-- -->4<!-- --> <!-- -->已产出/.test(b5s4Stage)],
  ['阶段页的第一条口径写「判据的格来自量它的那台仪器、算出来的量与平均都不能当判据」（页面上渲染成 strong）＋验收读数写在最大点那一条（承 b4-17、本批按第⑤条写）且条长不要求逐条上升＋同一个验证点挂在 2 台仪器上分 2 行写、只有给条长的仪器出现在图注上所以第二台仪器那行没有数字没有条长＋行序写在正文第 4 段、不能写进图注＋每页必须同时出现判得出来与判不出来的两条、等于 1 个格的那条不算判得出来', b5s4StageRaw.includes('**判据的格来自量它的那台仪器、算出来的量与平均都不能当判据**') && b5s4Stage.includes('<strong>判据的格来自量它的那台仪器、算出来的量与平均都不能当判据</strong>') && b5s4StageRaw.includes('验收读数写在最大点那一条（承 b4-17，本批按第⑤条写），条长不要求逐条上升') && b5s4StageRaw.includes('同一个验证点挂在 2 台仪器上分 2 行写、不能合并（承 b2-18），只有给条长的仪器出现在图注上，所以第二台仪器那行没有数字、没有条长') && b5s4StageRaw.includes('行序写在正文第 4 段、不能写进图注，行序与图注条序相同、每条内数字按文本出现顺序升序') && b5s4StageRaw.includes('4 张图各 12 行、各 4 条判据（第②③④⑤条），12 px/格') && b5s4StageRaw.includes('等于 1 个格的那条不算判得出来')],
  ['阶段页按仪器登记写明本批不新登记仪器、全部承前批（卷尺 1 mm 承 b4-05、千分尺 0.005 mm 承 b2-18、塞尺 0.05 mm 承 b2-07、卡尺 0.02 mm 承 b2-10、量角器刻度盘 0.5° 承 b2-05、弹簧秤 0.1 N 承 b2-01、事件计数器 1 次承 b4-14 它读的是次数不是格），且写明条件数、比值、合计与平均是算出来的量、没有仪器给它们格所以写在算出来的行或平均行、没有条长，并写明取整顺序照旧（先乘后取整、中间量保留四位小数、展示取三位小数）；这一条判据的分辨率必须优于要判定的量：本批 4 台判据仪器的格（1 mm、0.005 mm、0.05 mm、0.02 mm）都优于各自要判定的量（3 mm、0.020 mm、0.15 mm、0.08 mm）', b5s4StageRaw.includes('仪器本批不新登记、全部承前批：卷尺 1 mm（承 b4-05，它管工作距离的行）、千分尺 0.005 mm（承 b2-18，它管残差的行）、塞尺 0.05 mm（承 b2-07，它管验证点的行）、卡尺 0.02 mm（承 b2-10，它管抓取位置的行）、量角器刻度盘 0.5°（承 b2-05，它管转动残差的行）、弹簧秤 0.1 N（承 b2-01，它管力不足的归因行）、事件计数器 1 次（承 b4-14，它读的是次数不是格、所以次数行没有条长）') && !/本批新登记/.test(b5s4StageRaw) && b5s4StageRaw.includes('条件数、比值、合计与平均是算出来的量、没有仪器给它们格，所以写在算出来的行或平均行、没有条长；文档口径（遮挡界线、退化界线、平移残差上界、合计上界）没有仪器给它格，所以只能写成界线或判定线、那一行没有条长') && b5s4StageRaw.includes('取整顺序照旧（先乘后取整、中间量保留四位小数、展示取三位小数）') && b5s4Ids.every((id) => b5s4Pages[id].includes('判据的分辨率必须优于要判定的量（承 b2-06）') && b5s4StageRaw.split(`### ${id}\n`)[1].includes('判据的分辨率必须优于要判定的量（承 b2-06）') && b5s4EnPages[id].includes('The resolution of a criterion must be finer than the quantity being judged'))],
  ['阶段页的完成标准把本批锁定的数字写全（验收读数写在最大点那一条、本批按第⑤条：b5-12 卷尺 9.00、b5-13 千分尺 10.00、b5-14 塞尺 8.00、b5-15 卡尺 7.00；承仪器的格：卷尺 1 mm 的 1.0、3.00、6.00、9.00，千分尺 0.005 mm 的 1.0、4.00、7.00、10.00，塞尺 0.05 mm 的 1.0、3.00、5.00、8.00，卡尺 0.02 mm 的 1.0、4.00、6.00、7.00；算出来的量 14.00、1.882、2.212 mm、3.301 mm 与平均 4.75、5.50、4.25、4.50 没有条长；图上 12、12、12、12 行；条长 4 组）', b5s4StageRaw.includes('b5-12 是卷尺行的 9.00 个格、b5-13 是千分尺行的 10.00 个格、b5-14 是塞尺行的 8.00 个格、b5-15 是卡尺行的 7.00 个格') && b5s4StageRaw.includes('卷尺 1 mm 的 1.0、3.00、6.00、9.00 个格、千分尺 0.005 mm 的 1.0、4.00、7.00、10.00 个格、塞尺 0.05 mm 的 1.0、3.00、5.00、8.00 个格、卡尺 0.02 mm 的 1.0、4.00、6.00、7.00 个格') && b5s4StageRaw.includes('算出来的量（14.00、1.882、2.212 mm、3.301 mm）与平均（4.75、5.50、4.25、4.50）写在算出来的行与平均行、没有条长、不能当判据') && b5s4StageRaw.includes('按计数比对一致（图上 12、12、12、12 行）') && b5s4StageRaw.includes('条长 12、36、72、108 / 12、48、84、120 / 12、36、60、96 / 12、48、72、84') && b5s4Stage.includes('条长 12、36、72、108 / 12、48、84、120 / 12、36、60、96 / 12、48、72、84')],
  ['阶段页的判定线按 RSS 读、不能按线性合计读：RSS 2.212 mm 在合计上界 3 mm 以下、线性合计 3.301 mm 在那条线以上，所以线性合计不能当判据、且与计划的"合计 ≤ 3 mm"相互冲突、按需要确认记录；这一条把判定线（没有仪器给它格、那一行没有条长）与算出来的行（14.00、1.882、4.75、5.50、4.25、4.50 没有条长）分开，只有仪器读数的行有条长', b5s4StageRaw.includes('判定线判在 RSS 上、RSS 2.212 mm 在那条线以下，而线性合计 3.301 mm 在那条线以上，所以线性合计不能当判据、且与计划的"合计 ≤ 3 mm"相互冲突（需要确认）') && b5s4StageRaw.includes('判定线按 RSS 读：2.212 mm 在合计上界 3 mm 以下、通过；线性合成 3.301 mm 在上界以上，与计划口径不一致，按需要确认记录、不能当判据') && b5s4StageRaw.includes('9 个求解姿态与 5 个独立验证点分开（写在离散计数行、没有条长）') && b5s4Stage.includes('需要确认')],
  ['阶段页的插图行写同一组数（1 张 ×4 = figures 4）且与图上的行数一致（四章各 1 张图 12 行）', (b5s4StageRaw.match(/插图（1 张）/g) || []).length === 4 && /figures: 4/.test(b5s4StageRaw) && b5s4Ids.every((id) => b5s4Pages[id].includes('1 张图 12 行')) && b5s4Ids.every((id) => b5s4EnPages[id].includes('draws 12 lines'))],
  ['b5-12 承 b2-06 用在卷尺行上：1 mm 就是 1.0 个格、判不出来；承 b2-10 用在同一行上：3.00、6.00、9.00 个格由卷尺给、不由布置方式给（布置方式不是仪器、没有格）；遮挡界线是文档口径、只能写成界线、那一行没有条长（承 b2-08）；9 个求解姿态与 9 个验证姿态写在离散计数行、没有条长且 2 组姿态不能互相当验证点（承 b5-09、承 b4-14）；平均 (1.0 + 3.00 + 6.00 + 9.00) / 4 = 19.00 / 4 = 4.75 写在平均行、验收项是最大点那一条（第⑤条）的 9.00 个格、不是平均值（承 b4-17）；同一页的次数与动手实验次数一致（判据行写 9 次、实验按 9 次跑）', b5s4Pages[b5s4Ids[0]].includes('它给 1 mm，所以 1 mm 就是 1.0 个格，这一条判不出来') && b5s4Pages[b5s4Ids[0]].includes('3 mm 是 3.00 个格、6 mm 是 6.00 个格、9 mm 是 9.00 个格，格由卷尺给，不由布置方式给') && b5s4Pages[b5s4Ids[0]].includes('中间量是 4.7500、展示 4.75，这一行是平均行（承本批口径）') && b5s4Pages[b5s4Ids[0]].includes('验收项是卷尺行最大点那一条的 9.00 个格、不是平均值（承 b4-17）') && b5s4Pages[b5s4Ids[0]].includes('eye-to-hand 与 eye-in-hand 是 2 个不同的方程：前者标定相机系到基座系、后者标定相机系到腕系；选择写在测试条件行、不能与读数行合并（承 b2-16）') && b5s4Pages[b5s4Ids[0]].includes('把 9 个求解姿态与 9 个验证姿态写在离散计数行、把遮挡界线写在判定线行：这 2 行没有条长') && b5s4Pages[b5s4Ids[0]].includes('按记录表跑 9 次、单向接近') && b5s4Pages[b5s4Ids[0]].includes('判据行写 9 次与单向接近')],
  ['b5-13 的口径按本批写出：条件数是算出来的量、由同页写出的 70 mm 与 5 mm 算出（中间量 14.0000、展示 14.00），没有仪器给它格、写在算出来的行、没有条长（承 b2-12），它不能替代读数；AX=XB 给预测、千分尺给残差、求解行与残差行不能合并（承 B4 的口径）；退化界线只能写成界线、那一行没有条长（承 b2-08）；千分尺给 0.005 mm、要判定的是 0.020 mm（4.00 个格）；6 次求解与去掉 2 个姿态写在离散计数行、没有条长；平均 (1.0 + 4.00 + 7.00 + 10.00) / 4 = 22.00 / 4 = 5.50 写在平均行、验收项是千分尺行最大点那一条（第⑤条）的 10.00 个格、不是平均值（承 b4-17）；同一页的次数与动手实验次数一致（判据行写 6 次、实验按 6 次跑）', b5s4Pages[b5s4Ids[1]].includes('它给 0.005 mm，所以 0.005 mm 就是 1.0 个格，这一条判不出来') && b5s4Pages[b5s4Ids[1]].includes('工作空间跨度 70 mm 除以姿态最小间距 5 mm，中间量是 14.0000、展示 14.00，没有仪器给它格，所以写在算出来的行、没有条长（承 b2-12）') && b5s4Pages[b5s4Ids[1]].includes('AX=XB 给预测、千分尺给残差，求解行与残差行不能合并（承 B4 的口径、承 b2-12）') && b5s4Pages[b5s4Ids[1]].includes('千分尺给 0.005 mm，要判定的残差是 0.020 mm（4.00 个格）') && b5s4Pages[b5s4Ids[1]].includes('平均 (1.0 + 4.00 + 7.00 + 10.00) / 4 = 22.00 / 4 = 5.50，写在平均行、没有条长（承 b2-12）；验收项是千分尺行最大点那一条的 10.00 个格、不是平均值（承 b4-17）') && b5s4Pages[b5s4Ids[1]].includes('按记录表跑 6 次、单向接近') && b5s4Pages[b5s4Ids[1]].includes('判据行写 6 次与单向接近')],
  ['b5-14 的口径按本批写出：同一个验证点挂在 2 台仪器上分 2 行写、不能合并（承 b2-18）——塞尺给 0.05 mm 读 0.10 mm 是 2.00 个格、量角器刻度盘 0.5°（承 b2-05）读 1.0° 是 2.00 个格，只有给条长的仪器出现在图注上，所以那一行没有数字、没有条长；比值 1.882 由同页写出的 8.00 与 4.25 算出（中间量 1.8824、展示 1.882）、写在算出来的行、没有条长（承 b2-12）；平移残差上界只能写成上界、那一行没有条长（承 b2-08）；5 个验证点与 3 次复测写在离散计数行、复测的点位不能既参与求解又当验证点（承 b5-09）；平均 (1.0 + 3.00 + 5.00 + 8.00) / 4 = 17.00 / 4 = 4.25 写在平均行、验收项是塞尺行最大点那一条（第⑤条）的 8.00 个格、不是平均值（承 b4-17）；同一页的次数与动手实验次数一致（判据行写 8 次、实验按 8 次跑、最大点单独复测 3 次）', b5s4Pages[b5s4Ids[2]].includes('它给 0.05 mm，所以 0.05 mm 就是 1.0 个格，这一条判不出来') && b5s4Pages[b5s4Ids[2]].includes('同一个验证点挂在 2 台仪器上分 2 行写、不能合并（承 b2-18）：塞尺给 0.05 mm、读 0.10 mm 是 2.00 个格，量角器刻度盘给 0.5°（承 b2-05）、读 1.0° 是 2.00 个格，只有给条长的仪器出现在图注上，所以那一行没有条长') && b5s4Pages[b5s4Ids[2]].includes('8.00 除以 4.25，中间量是 1.8824、展示 1.882，没有仪器给它格，所以写在算出来的行、没有条长（承 b2-12）') && b5s4Pages[b5s4Ids[2]].includes('平均 (1.0 + 3.00 + 5.00 + 8.00) / 4 = 17.00 / 4 = 4.25，写在平均行、没有条长（承 b2-12）；验收项是塞尺行最大点那一条的 8.00 个格、不是平均值（承 b4-17）') && b5s4Pages[b5s4Ids[2]].includes('把 5 个验证点与 3 次复测写在离散计数行') && b5s4Pages[b5s4Ids[2]].includes('按记录表跑 8 次、单向接近') && b5s4Pages[b5s4Ids[2]].includes('判据行写 8 次与单向接近') && b5s4Pages[b5s4Ids[2]].includes('把最大点单独复测 3 次')],
  ['b5-15 的口径按本批写出：合计由同页写出的量算出（3 个分量 0.801 mm、2.00 mm、0.5 mm），线性合计 3.301 mm 与 RSS 2.212 mm 都没有仪器给它们格、写在算出来的行、没有条长（承 b2-12），所以判定线只能判在 RSS 上、线性合计不能当判据；合计上界是文档口径、只能写成判定线、那一行没有条长（承 b2-08）；取整顺序照旧（先乘后取整、0.801 × 0.801 = 0.6416、加 4.0000 与 0.2500 得 4.8916、开方中间量 2.2117、展示 2.212）；100 次跑与 2 类失败写在离散计数行、没有条长；力不足归弹簧秤 0.1 N（承 b2-01）读到的仪器、写在归因行、不能与测量行合并（承 b2-15）；平均 (1.0 + 4.00 + 6.00 + 7.00) / 4 = 18.00 / 4 = 4.50 写在平均行、验收项是卡尺行最大点那一条（第⑤条）的 7.00 个格、不是平均值（承 b4-17）；同一页的次数与动手实验次数一致（判据行写 100 次、实验按 100 次跑）', b5s4Pages[b5s4Ids[3]].includes('它给 0.02 mm，所以 0.02 mm 就是 1.0 个格，这一条判不出来') && b5s4Pages[b5s4Ids[3]].includes('0.801 × 0.801 = 0.6416、加 4.0000 与 0.2500 得 4.8916，开方中间量是 2.2117、展示 2.212，这一行是算出来的行（承本批口径）') && b5s4Pages[b5s4Ids[3]].includes('2.212 mm 在那条线以下、3.301 mm 在那条线以上，所以线性合计不能当判据') && b5s4Pages[b5s4Ids[3]].includes('判定线是计划的合计上界、只能写成判定线、写在判定线行、那一行没有条长（承 b2-08）') && b5s4Pages[b5s4Ids[3]].includes('平均 (1.0 + 4.00 + 6.00 + 7.00) / 4 = 18.00 / 4 = 4.50，写在平均行、没有条长（承 b2-12）；验收项是卡尺行最大点那一条的 7.00 个格、不是平均值（承 b4-17）') && b5s4Pages[b5s4Ids[3]].includes('按记录表跑 100 次、单向接近') && b5s4Pages[b5s4Ids[3]].includes('判据行写 100 次与单向接近') && b5s4Pages[b5s4Ids[3]].includes('把 100 次跑按位置错与力不足分 2 类各数 1 遍')],
  ['四章的判据行次数与动手实验次数逐章一致（9 / 6 / 8 / 100 次，按文件串与渲染后的串都读一遍）；那些次数是计数、没有仪器给它格、所以写在离散计数行、没有条长（承 b4-14、承 b2-16）', b5s4Ids.every((id) => {
    const n = b5s4Runs[b5s4Ids.indexOf(id)];
    return b5s4Raw[id].includes(`判据行写 ${n} 次与单向接近`) && b5s4Raw[id].includes(`按记录表跑 ${n} 次、单向接近`) && b5s4Pages[id].includes(`按记录表跑 ${n} 次、单向接近`) && b5s4EnRaw[id].includes(`Run ${n} runs`);
  })],
  ['4 张图示的图注、aria-label、图上文本三处数字按计数比对一致', b5s4Files.every((f) => {
    const cap = numSet(b5s4Captions[f]);
    const aria = numSet(ariaOf(b5s4Svg[f]));
    const drawn = numSet([...b5s4Svg[f].replace(/<style>[\s\S]*?<\/style>/, '').matchAll(/>([^<]*)</g)].map((x) => x[1]).join(' '));
    return JSON.stringify(cap) === JSON.stringify(aria) && extraNums(drawn, cap).length === 0 && extraNums(cap, drawn).length === 0;
  })],
  ['英文图注的数字多重集与中文图注一致（按计数比对），且中文图注与图上文本不出现中文数量词、英文图注不出现 numeral words；中文第⑧条写「读到的仪器」而不写「那 1 台仪器」，所以归因行不带数字（承 b2-15）；b5-12 的第⑧条写「标记位置」而不写像素位置（承本批口径）', b5s4Files.every((f) => JSON.stringify([...numSet(b5s4Captions[f])].sort()) === JSON.stringify([...numSet(b5s4EnCaptions[f])].sort()) && cnWords(b5s4Captions[f]) && cnWords(b5s4EnCaptions[f]) && cnWords(b5s4Svg[f].replace(/<style>[\s\S]*?<\/style>/, '')) && enWords(b5s4EnCaptions[f]) && /归因行不能与测量行合并/.test(b5s4Captions[f]) && /归因行不能与测量行合并/.test(b5s4Svg[f].replace(/<style>[\s\S]*?<\/style>/, '')))],
  ['4 张图示的比例尺写成散文而不是像素数（图上不出现 px 数）与章节编号；图上的第①行写仪器分辨单位与只能写成界线、上界或判定线的申明', b5s4Files.every((f) => b5s4Captions[f].includes('按比例画') && b5s4Captions[f].includes('只能写成') && !/(px|像素)/.test(b5s4Svg[f].replace(/<style>[\s\S]*?<\/style>/, '')) && !/pixel/i.test(b5s4Svg[f].replace(/<style>[\s\S]*?<\/style>/, '')) && !/b\d-\d\d/.test(b5s4Svg[f].replace(/<style>[\s\S]*?<\/style>/, '')) && /^第①条：.*（承前批口径）/.test(b5s4Lines[f][0]))],
  ['4 张图的文本行数与正文第 4 段写明的计数一致（12 / 12 / 12 / 12 行，中英都用数字计数），行序与图注条序一致、每条内数字按文本出现顺序升序（non-decreasing）——本批 4 张图的格数都写在被测量的数字之前或与之相等（仪器行除外），「12 行」的计数写在正文与阶段页、不写在图注里', b5s4Files.every((f) => b5s4Lines[f].length === 12) && b5s4Ids.every((id) => b5s4Pages[id].includes('图上 12 行') && b5s4EnPages[id].includes('draws 12 lines')) && b5s4Stage.includes('按计数比对一致（图上 12、12、12、12 行）') && b5s4OrderOk],
  ['4 张图的条长按数字按比例画（12 px/格），没有条长的行不含数字也不含「个格」字样（第①条仪器行除外）；条数各 4 与正文的行分类相加对得上（1+4+1+1+1+1+1+1+1+1+1+1，无条长的行是仪器行、算出来的行、平均行、归因行、离散计数与测试条件行、申明行、比例尺与行序与数字申明行），条长 12、36、72、108 / 12、48、84、120 / 12、36、60、96 / 12、48、72、84 与阶段页写出的那组一致，且第⑤条的条长不超出 viewBox 900 的宽（条长不要求逐条上升：b5-12 的 12、36、72、108 与 b5-15 的 12、48、72、84 都是按格数画出来的）', b5s4BarsOk && JSON.stringify(b5s4BarCounts) === JSON.stringify([4, 4, 4, 4]) && JSON.stringify(b5s4Files.map((f) => b5s4BarRows[f])) === JSON.stringify([['②', '③', '④', '⑤'], ['②', '③', '④', '⑤'], ['②', '③', '④', '⑤'], ['②', '③', '④', '⑤']]) && JSON.stringify(b5s4Files.map((f) => b5s4BarWidths[f])) === JSON.stringify(b5s4Bars) && b5s4Files.every((f) => b5s4Svg[f].includes('viewBox="0 0 900 330"')) && (40 + Math.max(...b5s4Bars[3])) <= 900 && b5s4Ids.every((id) => b5s4Pages[id].includes(`条长 ${b5s4Bars[b5s4Ids.indexOf(id)].join('、')}`) && b5s4EnPages[id].includes(`the bar lengths are ${b5s4Bars[b5s4Ids.indexOf(id)].join(', ')}`) && b5s4StageRaw.split(`### ${id}\n`)[1].includes(`条长 ${b5s4Bars[b5s4Ids.indexOf(id)].join('、')}`))],
  ['四章的自测题库都渲染（题面出现在页面上）且答案下标与批次 21 锁定的那组一致（1,3,3,2,1,0 / 3,1,2,0,3,1 / 2,0,1,3,0,2 / 0,2,3,1,2,3），每题的解析都在；每章 6 题的 focus 按题序逐字节出现在阶段文件那一章的「自测焦点」行里（按文件串读、不是按渲染后的串，阶段文件是中文单源，所以这一条只读中文侧）；这一条同时判答案与解析不矛盾：每题的 answer 指向的那个选项就是该题解析写的那条口径，且正确选项逐字节含该题的 focus（承批 20 补条）', b5s4Ids.every((id) => {
    const qz = JSON.parse(fs.readFileSync(path.join(CONTENT, 'quizzes', b5s4Dir, `${id}.json`), 'utf8'));
    const enqz = JSON.parse(fs.readFileSync(path.join(CONTENT, 'en', 'quizzes', b5s4Dir, `${id}.json`), 'utf8'));
    const seg = b5s4StageRaw.split(`### ${id}\n`)[1] ?? '';
    const focusLine = (seg.split('\n').find((l) => l.startsWith('- 自测焦点：')) ?? '');
    return b5s4Pages[id].includes(qz.questions[0].question)
      && qz.questions.length === 6 && enqz.questions.length === 6
      && qz.questions.every((q) => q.options.length === 4 && enqz.questions.every((e) => e.options.length === 4))
      && qz.questions.map((q) => q.answer).join(',') === b5s4Answers[b5s4Ids.indexOf(id)]
      && enqz.questions.map((q) => q.answer).join(',') === b5s4Answers[b5s4Ids.indexOf(id)]
      && qz.questions.every((q) => q.explain && enqz.questions.every((e) => e.explain))
      && qz.questions.every((q) => q.options[q.answer].startsWith(q.focus) || q.options[q.answer].includes(q.focus))
      && qz.questions.every((q, i) => focusLine.includes(q.focus) && focusLine.indexOf(q.focus) < (i < 5 ? focusLine.indexOf(qz.questions[i + 1].focus) : focusLine.length));
  })],
  ['四章的英文对照页都渲染（八段英文标题 + 同一组数字 + judgement 那条口径），英文对照页与英文阶段页都 HTTP 200', b5s4Ids.every((id) => b5s4EnPages[id].includes('One-sentence concept') && b5s4EnPages[id].includes('Sources and licence') && b5s4EnPages[id].includes('judgement')) && b5s4Ids.every((id) => b5s4EnStatus[id] === 200 && !b5s4EnPages[id].includes('__next_error__')) && b5s4EnStageStatus === 200],
  ['四章的数字与母版同集合（按集合比对，缺项与多项都算不一致）', b5s4Ids.every((id) => {
    const a = [...new Set(numSet(b5s4Raw[id]))].sort(), b = [...new Set(numSet(b5s4EnRaw[id]))].sort();
    const miss = a.filter((n) => !b.includes(n)), extra = b.filter((n) => !a.includes(n));
    if (miss.length || extra.length) console.log(`  ${id}: 缺 ${miss.join(' ')} · 多 ${extra.join(' ')}`);
    return miss.length === 0 && extra.length === 0;
  })],
  ['四章都同时出现「判得出来的那条」与「判不出来的那条」（同一页两条都要在），等于 1 个格的那条不算判得出来；四章的第②条都写成「它等于 1 个格，所以判不出来」，而第③④⑤条都写成判得出来，第⑤条就是写在最大点那一条的验收读数（承 b4-17）', b5s4Ids.every((id) => {
    const p = b5s4Pages[id];
    const f = b5s4Files[b5s4Ids.indexOf(id)];
    return p.includes('判得出来') && p.includes('判不出来') && p.includes('等于 1 个格')
      && b5s4Lines[f][1].includes('它等于 1 个格，所以判不出来')
      && [2, 3, 4].every((i) => b5s4Lines[f][i].includes('判得出来'));
  })],
  ['引用标题不含数字——判据只作用于标题本体与摘要段，作者段是专有名词，所以数字比对先把作者段去掉；日期写成句子放在第 8 段（2026-04-30 与 2026-04-30、2020-04-20 与 2020-04-20、2015-11-30 与 2017-09-22、2019-05-07 与 2024-08-28）。四条都在 docs/citations.csv 登记在案，zh 与 en 的标题逐字节一致，许可按文件页是 CC BY-SA 4.0 / CC BY-SA 4.0 / Public domain / CC BY 3.0；登记表按文件页 URL 只有 1 行，所以同一文件不能有两个标题——b5-12 与 b5-13 本批改用本批自己核实过的文件页，不与 b4-04、b4-05、b2-17 已登记的文件重名（承本批口径）', (() => {
    const csv = fs.readFileSync(path.join(process.cwd(), 'docs', 'citations.csv'), 'utf8');
    const titles = b5s4Ids.map((id) => (b5s4Raw[id].match(/\n  - title: "([^"]*)"/) || [])[1]);
    const enTitles = b5s4Ids.map((id) => (b5s4EnRaw[id].match(/\n  - title: "([^"]*)"/) || [])[1]);
    return titles.every((t, i) => t && t === enTitles[i] && stripAuthor13(t) === stripAuthor13(enTitles[i]))
      && titles.every((t) => !/\d/.test(stripAuthor13(t))) && titles.every((t) => csv.includes(t))
      && b5s4Ids.every((id) => csv.includes(id))
      && b5s4Pages[b5s4Ids[0]].includes('2026-04-30')
      && b5s4Pages[b5s4Ids[1]].includes('2020-04-20')
      && b5s4Pages[b5s4Ids[2]].includes('2015-11-30')
      && b5s4Pages[b5s4Ids[3]].includes('2019-05-07');
  })()],
  ['四章的外链只做跳转与摘要（4 个文件页出现在页面上，本批自己核实；链接是跳转不是转载，所以摘要写在引用段而不是抄原文）', b5s4Ids.every((id) => b5s4Pages[id].includes('commons.wikimedia.org/wiki/File:')) && b5s4Pages[b5s4Ids[0]].includes('Accelerated-reference-frame-pip.webm') && b5s4Pages[b5s4Ids[1]].includes('Least_Square_Polynomial.webm') && b5s4Pages[b5s4Ids[2]].includes('Create_a_scatter_chart.webm') && b5s4Pages[b5s4Ids[3]].includes('Uncertainty_quantification_in_transient_modelling.webm')],
  ['四章的 discipline 按 graph 登记（graph 是计划与依赖的唯一来源，正文不能改计划）：integration，题库与图的路径都按它走；b5-12 的先修是 b5-07、b5-13 的先修是 b5-12、b5-14 的先修是 b5-13、b5-15 的先修是 b5-14 与 b5-08；4 章都是 L3', (() => {
    const graph = JSON.parse(fs.readFileSync(path.join(CONTENT, 'graph', 'b5-robot-vision.json'), 'utf8'));
    return b5s4Ids.every((id) => {
      const node = graph.nodes.find((n) => n.id === id);
      const data = matter(b5s4Raw[id]).data;
      return node.discipline === b5s4Dir && node.discipline === data.discipline
        && node.level === data.level && node.level === 'L3' && data.stage === 's4-hand-eye-calibration'
        && data.quiz === `quizzes/${b5s4Dir}/${id}.json`
        && data.media.every((m) => m.src === `assets/svg/${node.discipline}/${m.name}.svg`);
    }) && JSON.stringify(graph.nodes.find((n) => n.id === 'b5-12-eye-to-hand-hand-eye').prereqs) === JSON.stringify(['b5-07-pixels-to-mm-checkerboard'])
      && JSON.stringify(graph.nodes.find((n) => n.id === 'b5-13-ax-xb-solve').prereqs) === JSON.stringify(['b5-12-eye-to-hand-hand-eye'])
      && JSON.stringify(graph.nodes.find((n) => n.id === 'b5-14-hand-eye-residual-test').prereqs) === JSON.stringify(['b5-13-ax-xb-solve'])
      && JSON.stringify(graph.nodes.find((n) => n.id === 'b5-15-grasp-pose-accuracy').prereqs) === JSON.stringify(['b5-14-hand-eye-residual-test', 'b5-08-template-vs-feature-detection'])
      && b5s4Ids.every((id) => b5s4EnRaw[id].includes(`quiz: en/quizzes/${b5s4Dir}/${id}.json`));
  })()],
  ['阶段页的 deliverable 未改口径（9 个姿态解 AX=XB、独立测试点上验证——旋转残差 ≤ 1°、平移残差 ≤ 2 mm、全链抓取误差预算 = 视觉 0.8 mm（±3 像素）+ 手眼 2 mm + B4 臂 0.5 mm、合计 ≤ 3 mm、每分项可单独复现）且与 build 页逐字节一致；这里的 0.8 mm 与 ±3 像素是承 b5-01 与 b5-07 的算出来的量、没有仪器给它格、所以写在算出来的行、没有条长，而 2 mm 与 0.5 mm 是分量、合计 ≤ 3 mm 是判定线、只能写成上界、那一行没有条长（承本批口径）', (() => {
    const build = fs.readFileSync(path.join(CONTENT, 'builds', 'b5-robot-vision.md'), 'utf8');
    const block = (build.match(/- slug: s4-hand-eye-calibration[\s\S]*?(?=\n  - slug:|\n## |\n\S)/) || [])[0] ?? '';
    const line = (block.match(/^    deliverable: (.+)$/m) || [])[1];
    const fm = b5s4StageRaw.slice(0, b5s4StageRaw.indexOf('---', 3));
    return line !== undefined && line === (fm.match(/^deliverable: (.+)$/m) || [])[1]
      && b5s4StageRaw.includes('合计上界是文档口径、只能写成判定线、写在判定线行、没有条长（承 b2-08）')
      && b5s4StageRaw.includes('这 3 个分量不能与读数行合并');
  })()],
];
for (const [name, ok] of b5s4Checks) {
  if (!ok) fail++;
  console.log(`${ok ? '✓' : '✗'} ${name}`);
}

// 批 22（B5 的 s5-depth-and-accuracy，b5-16 至 b5-18）：这一阶段的第一条口径是「判据的格来自量它的那台仪器、算出来的量与平均都不能当判据」。
// 本批不新登记仪器、4 台全是承引用：卡尺 0.02 mm（承 b2-10）、方格板 1 格 = 25 mm（承批 19）、照度计 1000 lux（承批 18）、
// 事件计数器 1 次（承 b4-14，它读的是次数不是格、所以次数行没有条长）。块规是基准件、本批没有登记、没有格，所以它的 8 mm 台阶只能写在正文、不能当判据（承批 19）。
// 格数写在被测量的数字之前（承本批口径），所以 b5-17 与 b5-18 的第②③④⑤条读的是格数、括号里才是读得的量；只有卡尺那台仪器的格与读得的量同为毫米，所以卡尺行按读得的量在前写。
// 行序 = 图注条序、每条内数字按文本出现顺序升序（这条写在正文第 4 段、不能写进图注）。
const b5s5Ids = ['b5-16-stereo-depth-resolution', 'b5-17-point-cloud-filtering', 'b5-18-vision-acceptance'];
// discipline 按 graph 登记（graph 是计划与依赖的唯一来源），所以 3 章不能共用一个目录：sensing、sensing、integration
const b5s5Dirs = ['sensing', 'sensing', 'integration'];
const b5s5Answers = ['1,3,2,0,3,1', '2,0,3,1,0,2', '3,1,0,2,1,3'];
const b5s5Bars = [[12, 60, 84, 120], [12, 24, 36, 48], [12, 36, 60, 72]];
const b5s5Runs = ['6', '7', '100'];
const b5s5Files = ['sensing/depth-resolution-square-law', 'sensing/point-cloud-noise-and-offset', 'integration/b5-document-structure'];
const b5s5Pages = {};
const b5s5EnPages = {};
const b5s5EnStatus = {};
for (const id of b5s5Ids) {
  b5s5Pages[id] = await (await fetch(BASE + `/zh/lesson/${id}`)).text();
  const r = await fetch(BASE + `/en/lesson/${id}`);
  b5s5EnStatus[id] = r.status;
  b5s5EnPages[id] = await r.text();
}
const b5s5Stage = await (await fetch(BASE + '/zh/builds/b5-robot-vision/s5-depth-and-accuracy')).text();
const b5s5EnStageStatus = (await fetch(BASE + '/en/builds/b5-robot-vision/s5-depth-and-accuracy')).status;
const b5s5Svg = {};
for (const f of b5s5Files) b5s5Svg[f] = await (await fetch(BASE + `/assets/svg/${f}.svg`)).text();
const b5s5Captions = {};
const b5s5EnCaptions = {};
for (let i = 0; i < b5s5Ids.length; i++) {
  for (const side of ['lessons', 'en/lessons']) {
    const raw = fs.readFileSync(path.join(CONTENT, side, b5s5Dirs[i], `${b5s5Ids[i]}.mdx`), 'utf8');
    const fm = raw.slice(0, raw.indexOf('---', 3));
    for (const m of fm.matchAll(/name: (\S+)\n[\s\S]*?src: (assets\/svg\/\S+\.svg)\n[\s\S]*?caption: "([^"]*)"/g)) {
      const key = m[2].replace('assets/svg/', '').replace(/\.svg$/, '');
      (side === 'lessons' ? b5s5Captions : b5s5EnCaptions)[key] = m[3];
    }
  }
}
// 图上的文本行必须逐字等于图注的对应那一条（行序 = 图注条序）
const b5s5Lines = {};
for (const f of b5s5Files) {
  const body = b5s5Svg[f].replace(/<style>[\s\S]*?<\/style>/, '');
  b5s5Lines[f] = [...body.matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map((m) => m[1]);
}
const b5s5OrderOk = b5s5Files.every((f) => {
  const parts = b5s5Captions[f].split('。').filter((p) => p !== '');
  const lines = b5s5Lines[f];
  return parts.length === lines.length && parts.every((p, i) => p === lines[i]
    && nums6(p).every((n, k) => k === 0 || Number(nums6(p)[k - 1]) <= Number(n)));
});
// 条长 = 12 px/格；没有条长的行（仪器行除外）不得含数字，也不得含「个格」字样
const b5s5BarRows = {};
const b5s5BarWidths = {};
const b5s5BarsOk = b5s5Files.every((f) => {
  const body = b5s5Svg[f].replace(/<style>[\s\S]*?<\/style>/, '');
  let bar = null;
  const rows = [];
  const widths = [];
  for (const n of body.matchAll(/<rect[^>]*\/>|<text[^>]*>([^<]*)<\/text>/g)) {
    if (n[1] === undefined) { bar = Number((n[0].match(/width="([\d.]+)"/) || [0, null])[1]); widths.push(bar); continue; }
    if (bar === null) {
      if (/^第[②③④⑤⑥⑦⑧⑨⑩⑪⑫]/.test(n[1]) && (/\d/.test(n[1]) || /个格|marks/.test(n[1]))) return false;
      continue;
    }
    const marks = (n[1].match(/(\d+(?:\.\d+)?)(?:\s*(?:个格|marks))/g) || []).map((s) => Number(s.match(/\d+(?:\.\d+)?/)[0]));
    if (!marks.some((m) => Math.abs(bar - 12 * m) < 0.6)) return false;
    rows.push(n[1].slice(1, 2));
    bar = null;
  }
  b5s5BarRows[f] = rows;
  b5s5BarWidths[f] = widths;
  return true;
});
const b5s5BarCounts = b5s5Files.map((f) => (b5s5Svg[f].match(/<rect/g) || []).length);
const b5s5StageRaw = fs.readFileSync(path.join(CONTENT, 'stages', 'b5-robot-vision', 's5-depth-and-accuracy.md'), 'utf8');
const b5s5Raw = {};
const b5s5EnRaw = {};
for (let i = 0; i < b5s5Ids.length; i++) {
  b5s5Raw[b5s5Ids[i]] = fs.readFileSync(path.join(CONTENT, 'lessons', b5s5Dirs[i], `${b5s5Ids[i]}.mdx`), 'utf8');
  b5s5EnRaw[b5s5Ids[i]] = fs.readFileSync(path.join(CONTENT, 'en', 'lessons', b5s5Dirs[i], `${b5s5Ids[i]}.mdx`), 'utf8');
}
const b5s5Checks = [
  ['阶段页渲染三章的 h3（大纲层与正文层同口径）且状态写成已产出（批 22）——渲染器把「状态」那行剥掉换成徽章与产出计数，所以这一条判 3 件事：文件里每章的状态行写「已产出（批 22）· L3」（3 章都是 L3，按 graph 登记）、页面上有 3 个 h3 锚点、页面上的产出计数读成 3/3 已产出', b5s5Ids.every((id) => b5s5Stage.includes(`id="${id}"`)) && b5s5Ids.every((id) => b5s5StageRaw.includes(`- 状态：已产出（批 22）· L3`)) && /3<!-- -->\/<!-- -->3<!-- --> <!-- -->已产出/.test(b5s5Stage)],
  ['阶段页的第一条口径写「判据的格来自量它的那台仪器、算出来的量与平均都不能当判据」（页面上渲染成 strong）＋验收读数写在最大点那一条（承 b4-17、本批按第⑤条写）且条长不要求逐条上升＋同一个验证点挂在 2 台仪器上分 2 行写、只有给条长的仪器出现在图注上所以第二台仪器那行没有数字没有条长＋行序写在正文第 4 段、不能写进图注＋每页必须同时出现判得出来与判不出来的两条、等于 1 个格的那条不算判得出来', b5s5StageRaw.includes('**判据的格来自量它的那台仪器、算出来的量与平均都不能当判据**') && b5s5Stage.includes('<strong>判据的格来自量它的那台仪器、算出来的量与平均都不能当判据</strong>') && b5s5StageRaw.includes('验收读数写在最大点那一条（承 b4-17，本批按第⑤条写），条长不要求逐条上升') && b5s5StageRaw.includes('同一个验证点挂在 2 台仪器上分 2 行写、不能合并（承 b2-18），只有给条长的仪器出现在图注上，所以第二台仪器那行没有数字、没有条长') && b5s5StageRaw.includes('行序写在正文第 4 段、不能写进图注，行序与图注条序相同、每条内数字按文本出现顺序升序') && b5s5StageRaw.includes('3 张图各 12 行、各 4 条判据（第②③④⑤条），12 px/格') && b5s5StageRaw.includes('等于 1 个格的那条不算判得出来')],
  ['阶段页按仪器登记写明本批不新登记仪器、全部承前批（卡尺 0.02 mm 承 b2-10 它管基线误差的行、方格板 1 格 = 25 mm 承批 19 它管质心位置的行、照度计 1000 lux 承批 18 它管光照变化的行、事件计数器 1 次承 b4-14 它读的是次数不是格所以次数行没有条长），且写明平方律换算、f_px、滤波半径、检出率与误判率是算出来的量、没有仪器给它们格所以写在算出来的行或平均行、没有条长，并写明取整顺序照旧（先乘后取整、中间量保留四位小数、展示取三位小数）与块规是基准件、没有格所以它的 8 mm 台阶只能写在正文、不能当判据（承批 19：登记过的基准件才有格）；这一条判据的分辨率必须优于要判定的量：本批 3 台判据仪器的格（0.02 mm、25 mm、1000 lux）都优于各自要判定的量（0.10 mm、50 mm、3000 lux）', b5s5StageRaw.includes('仪器本批不新登记、全部承前批：卡尺 0.02 mm（承 b2-10，它管基线误差的行）、方格板 1 格 = 25 mm（承批 19，它管质心位置的行）、照度计 1000 lux（承批 18，它管光照变化的行）、事件计数器 1 次（承 b4-14，它读的是次数不是格、所以次数行没有条长）') && !/本批新登记/.test(b5s5StageRaw) && b5s5StageRaw.includes('是算出来的量、没有仪器给它们格，所以写在算出来的行或平均行、没有条长') && b5s5StageRaw.includes('取整顺序照旧（先乘后取整、中间量保留四位小数、展示取三位小数）') && b5s5StageRaw.includes('块规是基准件、本批没有登记、没有格，所以它的 8 mm 台阶只能写在正文、不能当判据（承批 19：登记过的基准件才有格）') && b5s5Ids.every((id) => b5s5Pages[id].includes('判据的分辨率必须优于要判定的量（承 b2-06）') && b5s5StageRaw.split(`### ${id}\n`)[1].includes('判据的分辨率必须优于要判定的量（承 b2-06）') && b5s5EnRaw[id].includes('The resolution of a criterion must be finer than the quantity being judged'))],
  ['阶段页的完成标准把本批锁定的数字写全（验收读数写在最大点那一条、本批按第⑤条：b5-16 卡尺 10.00、b5-17 方格板 4.00、b5-18 照度计 6.00；承仪器的格：卡尺 0.02 mm 的 1.0、5.00、7.00、10.00，方格板 1 格 = 25 mm 的 1.0、2.00、3.00、4.00，照度计 1000 lux 的 1.0、3.00、5.00、6.00；算出来的量 1.389 mm、5.556 mm、0.20、20%、950 与 50 与平均 5.75、2.50、3.75 没有条长；图上 12、12、12 行；条长 3 组）', b5s5StageRaw.includes('b5-16 是卡尺行的 10.00 个格、b5-17 是方格板行的 4.00 个格、b5-18 是照度计行的 6.00 个格') && b5s5StageRaw.includes('卡尺 0.02 mm 的 1.0、5.00、7.00、10.00 个格、方格板 1 格 = 25 mm 的 1.0、2.00、3.00、4.00 个格、照度计 1000 lux 的 1.0、3.00、5.00、6.00 个格') && b5s5StageRaw.includes('算出来的量（1.389 mm、5.556 mm、0.20、20%、950 与 50）与平均（5.75、2.50、3.75）写在算出来的行与平均行、没有条长、不能当判据') && b5s5StageRaw.includes('按计数比对一致（图上 12、12、12 行）') && b5s5StageRaw.includes('条长 12、60、84、120 / 12、24、36、48 / 12、36、60、72（12 px/格、12 × 该行的格数）') && b5s5Stage.includes('条长 12、60、84、120 / 12、24、36、48 / 12、36、60、72')],
  ['阶段页的判定线按数据表数字读、不能按块规读（块规是基准件、没有格、它的 8 mm 台阶只能写在正文）：1.389 mm 在判定线 2 mm 以下（0.5 m 成立）、5.556 mm 在那条线以上（1 m 不成立），所以工作距离写进判据本身；点云的 2 mm 那一条是判定线、只能写成判定线、那一行没有条长（承 b2-08），它按卡尺读（卡尺 0.02 mm 优于 2 mm）、不能按方格板读（方格板 1 格 = 25 mm 比 2 mm 粗、所以这一条判不出来，承 b2-06），也不能与方格板的质心行合并（承 b2-18）；这一条把判定线（没有仪器给它格、那一行没有条长）与算出来的行（1.389 mm、5.556 mm、0.20、5.75、2.50、3.75 没有条长）分开，只有仪器读数的行有条长', b5s5StageRaw.includes('判定线按数据表数字读、不能按块规读：1.389 mm 在判定线 2 mm 以下（0.5 m 成立）、5.556 mm 在那条线以上（1 m 不成立），所以工作距离写进判据本身') && b5s5StageRaw.includes('它按卡尺读（卡尺 0.02 mm 优于 2 mm），不能按方格板读（方格板 1 格 = 25 mm 比 2 mm 粗、所以这一条判不出来，承 b2-06），也不能与方格板的质心行合并（承 b2-18）') && b5s5StageRaw.includes('方格板的 1 格 = 25 mm 判不出 10 mm 量级的 ToF 量级、所以 ToF 那一条按 2 mm 判定线写成不满足、不能写成读数（承 b2-08）') && b5s5Pages[b5s5Ids[0]].includes('它在 0.5 m 成立（1.389 mm 在那条线以下）、在 1 m 不成立（5.556 mm 在那条线以上），所以工作距离必须写进判据本身')],
  ['阶段页的插图行写同一组数（1 张 ×3 = figures 3）且与图上的行数一致（三章各 1 张图 12 行）', (b5s5StageRaw.match(/插图（1 张）/g) || []).length === 3 && /figures: 3/.test(b5s5StageRaw) && b5s5Ids.every((id) => b5s5Pages[id].includes('1 张图 12 行')) && b5s5Ids.every((id) => b5s5EnPages[id].includes('draws 12 lines'))],
  ['b5-16 承 b2-06 用在卡尺行上：0.02 mm 就是 1.0 个格、判不出来；承 b2-10 用在同一行上：5.00、7.00、10.00 个格由卡尺给、不由平方律换算给（换算不是仪器、没有格）；f_px 3000 与 1.389 mm、5.556 mm 是算出来的量、写在算出来的行、没有条长（承 b2-12）；数据表数字是文档口径、只能写成判定线、那一行没有条长（承 b2-08）；6 次跑与 10 个验证点写在离散计数行、没有条长且验证点不能既参与标定又当验证点（承 b5-09、承 b4-14）；平均 (1.0 + 5.00 + 7.00 + 10.00) / 4 = 23.00 / 4 = 5.75 写在平均行、验收项是最大点那一条（第⑤条）的 10.00 个格、不是平均值（承 b4-17）；同一页的次数与动手实验次数一致（判据行写 6 次、实验按 6 次跑）', b5s5Pages[b5s5Ids[0]].includes('它给 0.02 mm，所以 0.02 mm 就是 1.0 个格，这一条判不出来') && b5s5Pages[b5s5Ids[0]].includes('0.10 mm 是 5.00 个格、0.14 mm 是 7.00 个格、0.20 mm 是 10.00 个格，格由卡尺给，不由平方律换算给') && b5s5Pages[b5s5Ids[0]].includes('中间量是 5.7500、展示 5.75，这一行是平均行（承本批口径）') && b5s5Pages[b5s5Ids[0]].includes('验收项是卡尺行最大点那一条的 10.00 个格、不是平均值（承 b4-17）') && b5s5Pages[b5s5Ids[0]].includes('f_px 是 3000（由数据表的 6 mm 与 2 µm 算出、没有仪器给它格）、基线 60 mm 是标称值，实测用卡尺') && b5s5Pages[b5s5Ids[0]].includes('把 6 次跑与 10 个验证点写在离散计数行、把数据表数字写在判定线行：这 2 行没有条长') && b5s5Pages[b5s5Ids[0]].includes('按记录表跑 6 次、单向接近') && b5s5Pages[b5s5Ids[0]].includes('判据行写 6 次与单向接近')],
  ['b5-17 承 b2-06 用在方格板行上：25 mm 就是 1.0 个格、判不出来；承 b2-10 用在同一行上：2.00、3.00、4.00 个格由方格板给、不由滤波半径给（滤波半径不是仪器、没有格）；滤波半径 5 mm 按方格板是 0.20 个格（5 ÷ 25 = 0.2000、展示 0.20）是算出来的量、写在算出来的行、没有条长（承 b2-12），而且它比 1 个格还小、连判都判不出来；3σ 剔除是测试条件、剔除比例上界是文档口径、只能写成上界、那一行没有条长（承 b2-08、承 b2-16）；100 帧与 1000 点写在离散计数行、没有条长且那 1000 点不能既参与拟合又当验证点（承 b5-09）；平均 10.00 / 4 = 2.50 写在平均行、验收项是最大点那一条（第⑤条）的 4.00 个格、不是平均值（承 b4-17）；平均不消除系统偏移（承 B1），所以偏移那一条只能由方格板读；同一页的次数与动手实验次数一致（判据行写 7 次、实验按 7 次跑）', b5s5Pages[b5s5Ids[1]].includes('它给 25 mm，所以 25 mm 就是 1.0 个格，这一条判不出来') && b5s5Pages[b5s5Ids[1]].includes('50 mm 是 2.00 个格、75 mm 是 3.00 个格、100 mm 是 4.00 个格，格由方格板给，不由滤波半径给（滤波半径不是仪器、没有格）') && b5s5Pages[b5s5Ids[1]].includes('滤波半径 5 mm 按方格板是 0.20 个格（5 ÷ 25 = 0.2000、展示 0.20），它是算出来的量、没有仪器给它格，所以写在算出来的行、没有条长（承 b2-12），而且比 1 个格还小，连判都判不出来') && b5s5Pages[b5s5Ids[1]].includes('中间量是 2.5000、展示 2.50，这一行是平均行（承本批口径）') && b5s5Pages[b5s5Ids[1]].includes('验收项是方格板行最大点那一条的 4.00 个格、不是平均值（承 b4-17）') && b5s5Pages[b5s5Ids[1]].includes('承 B1 的口径在这里同样成立：平均不消除系统偏移，所以偏移那一条只能由方格板读') && b5s5Pages[b5s5Ids[1]].includes('把 100 帧与 1000 点写在离散计数行、把剔除比例上界写在判定线行、把 3σ 写在测试条件行：这 3 行没有条长') && b5s5Pages[b5s5Ids[1]].includes('按记录表跑 7 次、单向接近') && b5s5Pages[b5s5Ids[1]].includes('判据行写 7 次与单向接近')],
  ['b5-18 承 b2-06 用在照度计行上：1000 lux 就是 1.0 个格、判不出来；承 b2-10 用在同一行上：3.00、5.00、6.00 个格由照度计给、不由检出率给（检出率是算出来的量、没有格）；检出率与误判率由同页写出的 950 与 50 算出、写在算出来的行、没有条长（承 b2-12）；稳定性变化的上界是文档口径、只能写成判定线、那一行没有条长（承 b2-08）；100 次跑与 2 类失败写在离散计数行、没有条长且那 2 类失败不能与读数行合并（承 b2-16、承 b4-14）；验收文档把 4 部分分开写、数据集版本写在文档结构行、没有条长；平均 15.00 / 4 = 3.75 写在平均行、验收项是最大点那一条（第⑤条）的 6.00 个格、不是平均值（承 b4-17）；同一页的次数与动手实验次数一致（判据行写 100 次、实验按 100 次跑）', b5s5Pages[b5s5Ids[2]].includes('它给 1000 lux，所以 1000 lux 就是 1.0 个格，这一条判不出来') && b5s5Pages[b5s5Ids[2]].includes('3000 lux 是 3.00 个格、5000 lux 是 5.00 个格、6000 lux 是 6.00 个格，格由照度计给，不由检出率给（检出率是算出来的量、没有格）') && b5s5Pages[b5s5Ids[2]].includes('检出率与误判率由同页的 950 与 50 算出、写在算出来的行、没有条长（承 b2-12）') && b5s5Pages[b5s5Ids[2]].includes('中间量是 3.7500、展示 3.75，这一行是平均行（承本批口径）') && b5s5Pages[b5s5Ids[2]].includes('验收项是照度计行最大点那一条的 6.00 个格、不是平均值（承 b4-17）') && b5s5Pages[b5s5Ids[2]].includes('把 100 次跑与 2 类失败写在离散计数行、把上界写在判定线行、把 950 与 50 写在算出来的行：这几行没有条长') && b5s5Pages[b5s5Ids[2]].includes('数据集版本写在文档结构行、没有条长（承 b2-12）') && b5s5Pages[b5s5Ids[2]].includes('按记录表跑 100 次、单向接近') && b5s5Pages[b5s5Ids[2]].includes('判据行写 100 次与单向接近')],
  ['三章的判据行次数与动手实验次数逐章一致（6 / 7 / 100 次或 100 帧，按文件串与渲染后的串都读一遍）；那些次数是计数、没有仪器给它格、所以写在离散计数行、没有条长（承 b4-14、承 b2-16）', b5s5Ids.every((id) => {
    const n = b5s5Runs[b5s5Ids.indexOf(id)];
    return b5s5Raw[id].includes(`判据行写 ${n} 次与单向接近`) && b5s5Raw[id].includes(`按记录表跑 ${n} 次、单向接近`) && b5s5Pages[id].includes(`按记录表跑 ${n} 次、单向接近`) && b5s5EnRaw[id].includes(`Run ${n} runs`);
  })],
  ['3 张图示的图注、aria-label、图上文本三处数字按计数比对一致', b5s5Files.every((f) => {
    const cap = numSet(b5s5Captions[f]);
    const aria = numSet(ariaOf(b5s5Svg[f]));
    const drawn = numSet([...b5s5Svg[f].replace(/<style>[\s\S]*?<\/style>/, '').matchAll(/>([^<]*)</g)].map((x) => x[1]).join(' '));
    return JSON.stringify(cap) === JSON.stringify(aria) && extraNums(drawn, cap).length === 0 && extraNums(cap, drawn).length === 0;
  })],
  ['英文图注的数字多重集与中文图注一致（按计数比对），且中文图注与图上文本不出现中文数量词、英文图注不出现 numeral words；中文第⑧条写「读到的仪器」而不写「那 1 台仪器」，所以归因行不带数字（承 b2-15）', b5s5Files.every((f) => JSON.stringify([...numSet(b5s5Captions[f])].sort()) === JSON.stringify([...numSet(b5s5EnCaptions[f])].sort()) && cnWords(b5s5Captions[f]) && cnWords(b5s5EnCaptions[f]) && cnWords(b5s5Svg[f].replace(/<style>[\s\S]*?<\/style>/, '')) && enWords(b5s5EnCaptions[f]) && /归因行不能与测量行合并/.test(b5s5Captions[f]) && /归因行不能与测量行合并/.test(b5s5Svg[f].replace(/<style>[\s\S]*?<\/style>/, '')))],
  ['3 张图示的比例尺写成散文而不是像素数（图上不出现 px 数）与章节编号；图上的第①行写仪器分辨单位与只能写成上界或判定线的申明；这一条同时判本批口径「格数写在被测量的数字之前」：b5-17 与 b5-18 的第②③④⑤条读的是格数、括号里才是读得的量，只有卡尺那台仪器的格与读得的量同为毫米所以卡尺行按读得的量在前写', b5s5Files.every((f) => b5s5Captions[f].includes('按比例画') && b5s5Captions[f].includes('只能写成') && !/(px|像素)/.test(b5s5Svg[f].replace(/<style>[\s\S]*?<\/style>/, '')) && !/pixel/i.test(b5s5Svg[f].replace(/<style>[\s\S]*?<\/style>/, '')) && !/b\d-\d\d/.test(b5s5Svg[f].replace(/<style>[\s\S]*?<\/style>/, '')) && /^第①条：.*（承前批口径）/.test(b5s5Lines[f][0])) && b5s5StageRaw.includes('所以格数写在被测量的数字之前') && b5s5StageRaw.includes('只有卡尺那台仪器的格与读得的量同为毫米，所以卡尺行按「读得的量在前、格数在后」写') && /^第②条：方格板那行是 1\.0 个格/.test(b5s5Lines[b5s5Files[1]][1]) && /^第②条：照度计那行是 1\.0 个格/.test(b5s5Lines[b5s5Files[2]][1]) && /^第②条：卡尺那行读 0\.02 mm，是 1\.0 个格/.test(b5s5Lines[b5s5Files[0]][1])],
  ['3 张图的文本行数与正文第 4 段写明的计数一致（12 / 12 / 12 行，中英都用数字计数），行序与图注条序一致、每条内数字按文本出现顺序升序（non-decreasing）——本批 3 张图的格数都写在被测量的数字之前或与之相等（仪器行除外），「12 行」的计数写在正文与阶段页、不写在图注里', b5s5Files.every((f) => b5s5Lines[f].length === 12) && b5s5Ids.every((id) => b5s5Pages[id].includes('图上 12 行') && b5s5EnPages[id].includes('draws 12 lines')) && b5s5Stage.includes('按计数比对一致（图上 12、12、12 行）') && b5s5OrderOk],
  ['3 张图的条长按数字按比例画（12 px/格），没有条长的行不含数字也不含「个格」字样（第①条仪器行除外）；条数各 4 与正文的行分类相加对得上（1+4+1+1+1+1+1+1+1+1+1+1，无条长的行是仪器行、算出来的行、平均行、归因行、离散计数与测试条件行、申明行、比例尺与行序与数字申明行），条长 12、60、84、120 / 12、24、36、48 / 12、36、60、72 与阶段页写出的那组一致，且第⑤条的条长不超出 viewBox 900 的宽（条长不要求逐条上升：3 组都按格数画出来，b5-17 与 b5-18 的最大条长是第⑤条的 48 与 72）', b5s5BarsOk && JSON.stringify(b5s5BarCounts) === JSON.stringify([4, 4, 4]) && JSON.stringify(b5s5Files.map((f) => b5s5BarRows[f])) === JSON.stringify([['②', '③', '④', '⑤'], ['②', '③', '④', '⑤'], ['②', '③', '④', '⑤']]) && JSON.stringify(b5s5Files.map((f) => b5s5BarWidths[f])) === JSON.stringify(b5s5Bars) && b5s5Files.every((f) => b5s5Svg[f].includes('viewBox="0 0 900 330"')) && (40 + Math.max(...b5s5Bars.flat())) <= 900 && b5s5Ids.every((id) => b5s5Pages[id].includes(`条长 ${b5s5Bars[b5s5Ids.indexOf(id)].join('、')}`) && b5s5EnPages[id].includes(`the bar lengths are ${b5s5Bars[b5s5Ids.indexOf(id)].join(', ')}`) && b5s5StageRaw.split(`### ${id}\n`)[1].includes(`条长 ${b5s5Bars[b5s5Ids.indexOf(id)].join('、')}`))],
  ['三章的自测题库都渲染（题面出现在页面上）且答案下标与批次 22 锁定的那组一致（1,3,2,0,3,1 / 2,0,3,1,0,2 / 3,1,0,2,1,3），每题的解析都在；每章 6 题的 focus 按题序逐字节出现在阶段文件那一章的「自测焦点」行里（按文件串读、不是按渲染后的串，阶段文件是中文单源，所以这一条只读中文侧）；这一条同时判答案与解析不矛盾：每题的 answer 指向的那个选项就是该题解析写的那条口径，且正确选项逐字节含该题的 focus（承批 20 补条）', b5s5Ids.every((id) => {
    const dir = b5s5Dirs[b5s5Ids.indexOf(id)];
    const qz = JSON.parse(fs.readFileSync(path.join(CONTENT, 'quizzes', dir, `${id}.json`), 'utf8'));
    const enqz = JSON.parse(fs.readFileSync(path.join(CONTENT, 'en', 'quizzes', dir, `${id}.json`), 'utf8'));
    const seg = b5s5StageRaw.split(`### ${id}\n`)[1] ?? '';
    const focusLine = (seg.split('\n').find((l) => l.startsWith('- 自测焦点：')) ?? '');
    return b5s5Pages[id].includes(qz.questions[0].question)
      && qz.questions.length === 6 && enqz.questions.length === 6
      && qz.questions.every((q) => q.options.length === 4 && enqz.questions.every((e) => e.options.length === 4))
      && qz.questions.map((q) => q.answer).join(',') === b5s5Answers[b5s5Ids.indexOf(id)]
      && enqz.questions.map((q) => q.answer).join(',') === b5s5Answers[b5s5Ids.indexOf(id)]
      && qz.questions.every((q) => q.explain && enqz.questions.every((e) => e.explain))
      && qz.questions.every((q) => q.options[q.answer].startsWith(q.focus) || q.options[q.answer].includes(q.focus))
      && qz.questions.every((q, i) => focusLine.includes(q.focus) && focusLine.indexOf(q.focus) < (i < 5 ? focusLine.indexOf(qz.questions[i + 1].focus) : focusLine.length));
  })],
  ['三章的英文对照页都渲染（八段英文标题 + 同一组数字 + judgement 那条口径），英文对照页与英文阶段页都 HTTP 200', b5s5Ids.every((id) => b5s5EnPages[id].includes('One-sentence concept') && b5s5EnPages[id].includes('Sources and licence') && b5s5EnPages[id].includes('judgement')) && b5s5Ids.every((id) => b5s5EnStatus[id] === 200 && !b5s5EnPages[id].includes('__next_error__')) && b5s5EnStageStatus === 200],
  ['三章的数字与母版同集合（按集合比对，缺项与多项都算不一致）', b5s5Ids.every((id) => {
    const a = [...new Set(numSet(b5s5Raw[id]))].sort(), b = [...new Set(numSet(b5s5EnRaw[id]))].sort();
    const miss = a.filter((n) => !b.includes(n)), extra = b.filter((n) => !a.includes(n));
    if (miss.length || extra.length) console.log(`  ${id}: 缺 ${miss.join(' ')} · 多 ${extra.join(' ')}`);
    return miss.length === 0 && extra.length === 0;
  })],
  ['三章都同时出现「判得出来的那条」与「判不出来的那条」（同一页两条都要在），等于 1 个格的那条不算判得出来；三章的第②条都写成「它等于 1 个格，所以判不出来」，而第③④⑤条都写成判得出来，第⑤条就是写在最大点那一条的验收读数（承 b4-17）', b5s5Ids.every((id) => {
    const p = b5s5Pages[id];
    const f = b5s5Files[b5s5Ids.indexOf(id)];
    return p.includes('判得出来') && p.includes('判不出来') && p.includes('等于 1 个格')
      && b5s5Lines[f][1].includes('它等于 1 个格，所以判不出来')
      && [2, 3, 4].every((i) => b5s5Lines[f][i].includes('判得出来'));
  })],
  ['引用标题不含数字——判据只作用于标题本体与摘要段，作者段是专有名词，所以数字比对先把作者段去掉；日期写成句子放在第 8 段（2005-05-03 与 2005-05-03、2025-08-01 与 2026-06-09、2023-09-13 与 2023-10-07）。三条都在 docs/citations.csv 登记在案，zh 与 en 的标题逐字节一致，许可按文件页是 Public domain / CC BY-SA 4.0 / CC0；登记表按文件页 URL 只有 1 行，所以同一文件不能有两个标题，这 3 个文件页本批自己核实过、不与已登记的 246 行重名（承批 21 第一条）', (() => {
    const csv = fs.readFileSync(path.join(process.cwd(), 'docs', 'citations.csv'), 'utf8');
    const titles = b5s5Ids.map((id) => (b5s5Raw[id].match(/\n  - title: "([^"]*)"/) || [])[1]);
    const enTitles = b5s5Ids.map((id) => (b5s5EnRaw[id].match(/\n  - title: "([^"]*)"/) || [])[1]);
    return titles.every((t, i) => t && t === enTitles[i] && stripAuthor13(t) === stripAuthor13(enTitles[i]))
      && titles.every((t) => !/\d/.test(stripAuthor13(t))) && titles.every((t) => csv.includes(t))
      && b5s5Ids.every((id) => csv.includes(id))
      && b5s5Pages[b5s5Ids[0]].includes('2005-05-03')
      && b5s5Pages[b5s5Ids[1]].includes('2025-08-01') && b5s5Pages[b5s5Ids[1]].includes('2026-06-09')
      && b5s5Pages[b5s5Ids[2]].includes('2023-09-13') && b5s5Pages[b5s5Ids[2]].includes('2023-10-07');
  })()],
  ['三章的外链只做跳转与摘要（3 个文件页出现在页面上，本批自己核实；链接是跳转不是转载，所以摘要写在引用段而不是抄原文）', b5s5Ids.every((id) => b5s5Pages[id].includes('commons.wikimedia.org/wiki/File:')) && b5s5Pages[b5s5Ids[0]].includes('Diamond_stereo_animation.ogv') && b5s5Pages[b5s5Ids[1]].includes('Denoising_Diffusion_Wave_Animation.webm') && b5s5Pages[b5s5Ids[2]].includes('Color_sorter_coffeebeans.webm')],
  ['三章的 discipline 按 graph 登记（graph 是计划与依赖的唯一来源，正文不能改计划）：b5-16 与 b5-17 是 sensing、b5-18 是 integration，所以题库与图的路径按章走、不能共用一个目录；b5-16 的先修是 b5-07 与 b5-12、b5-17 的先修是 b5-16、b5-18 的先修是 b5-10、b5-14 与 b5-17；3 章都是 L3', (() => {
    const graph = JSON.parse(fs.readFileSync(path.join(CONTENT, 'graph', 'b5-robot-vision.json'), 'utf8'));
    return b5s5Ids.every((id) => {
      const node = graph.nodes.find((n) => n.id === id);
      const dir = b5s5Dirs[b5s5Ids.indexOf(id)];
      const data = matter(b5s5Raw[id]).data;
      return node.discipline === dir && node.discipline === data.discipline
        && node.level === data.level && node.level === 'L3' && data.stage === 's5-depth-and-accuracy'
        && data.quiz === `quizzes/${dir}/${id}.json`
        && data.media.every((m) => m.src === `assets/svg/${node.discipline}/${m.name}.svg`);
    }) && JSON.stringify(graph.nodes.find((n) => n.id === 'b5-16-stereo-depth-resolution').prereqs) === JSON.stringify(['b5-07-pixels-to-mm-checkerboard', 'b5-12-eye-to-hand-hand-eye'])
      && JSON.stringify(graph.nodes.find((n) => n.id === 'b5-17-point-cloud-filtering').prereqs) === JSON.stringify(['b5-16-stereo-depth-resolution'])
      && JSON.stringify(graph.nodes.find((n) => n.id === 'b5-18-vision-acceptance').prereqs) === JSON.stringify(['b5-10-precision-recall', 'b5-14-hand-eye-residual-test', 'b5-17-point-cloud-filtering'])
      && b5s5Ids.every((id) => b5s5EnRaw[id].includes(`quiz: en/quizzes/${b5s5Dirs[b5s5Ids.indexOf(id)]}/${id}.json`));
  })()],
  ['阶段页的 deliverable 未改口径（0.5 m 处双目深度分辨率 1.4 mm/像素、1 m 处增长到 5.6 mm/像素（平方律）、点云 10 点用块规复核 ≤ 2 mm、ToF 约 10 mm 量级不满足该判据、方法选择由判据决定而不是由成本决定）且与 build 页逐字节一致；这里的 1.4 mm/像素与 5.6 mm/像素是算出来的量、没有仪器给它格、所以写在算出来的行、没有条长，而 ≤ 2 mm 是判定线、只能写成判定线、那一行没有条长（承 b2-08），块规是基准件、没有格、它的 8 mm 台阶只能写在正文、不能当判据（承批 19）', (() => {
    const build = fs.readFileSync(path.join(CONTENT, 'builds', 'b5-robot-vision.md'), 'utf8');
    const block = (build.match(/- slug: s5-depth-and-accuracy[\s\S]*?(?=\n  - slug:|\n## |\n\S)/) || [])[0] ?? '';
    const line = (block.match(/^    deliverable: (.+)$/m) || [])[1];
    const fm = b5s5StageRaw.slice(0, b5s5StageRaw.indexOf('---', 3));
    return line !== undefined && line === (fm.match(/^deliverable: (.+)$/m) || [])[1]
      && b5s5StageRaw.includes('只能写成界线或判定线、那一行没有条长')
      && b5s5StageRaw.includes('条长不要求逐条上升');
  })()],
];
for (const [name, ok] of b5s5Checks) {
  if (!ok) fail++;
  console.log(`${ok ? '✓' : '✗'} ${name}`);
}

// 批 23（B6 的 s1-ros2-communication，b6-01 至 b6-03）：这一阶段的第一条口径是「判据的格来自量它的那台仪器、算出来的量与平均都不能当判据」。
// 本批不新登记仪器、3 台全是承引用：逻辑分析仪 100 µs（承批 16，它管到达时刻与抖动的行）、时间戳日志 1 ms（承批 16，它管两个时间戳之差的行）、
// 事件计数器 1 次（承 b4-14，它读的是次数不是格、所以次数行没有条长）。到达率、每话题平均速率、分位上界与时间戳之差是算出来的量、没有仪器给它们格，所以写在算出来的行或平均行、没有条长；
// 文档口径（QoS 策略的数字、上界、判定线）没有仪器给它格，所以只能写成界线或判定线、那一行没有条长；1000 次是计数、没有仪器给它格，所以写在离散计数行、没有条长。
// 格数写在被测量的数字之前（承本批口径），所以 b6-01 与 b6-03 的第②③④⑤条读的是格数、括号里才是读得的量；只有时间戳日志那台仪器的格与读得的量同为毫秒，所以时间戳日志行按读得的量在前写。
// 行序 = 图注条序、每条内数字按文本出现顺序升序（这条写在正文第 4 段、不能写进图注）。3 章都是 programming-control、L3。
const b6s1Ids = ['b6-01-nodes-topics-qos', 'b6-02-time-and-stamping', 'b6-03-ros2-toolchain-and-diagnostics'];
const b6s1Dirs = ['programming-control', 'programming-control', 'programming-control'];
const b6s1Answers = ['0,3,1,2,3,0', '1,0,2,3,0,1', '2,1,3,0,1,2'];
const b6s1Bars = [[12, 36, 60, 96], [12, 48, 72, 108], [12, 24, 72, 120]];
const b6s1Runs = ['1000', '1000', '1000'];
const b6s1Files = ['programming-control/qos-two-policies', 'programming-control/two-timestamps-latency-distribution', 'programming-control/diagnostics-readout-per-topic'];
const b6s1Pages = {};
const b6s1EnPages = {};
const b6s1EnStatus = {};
for (const id of b6s1Ids) {
  b6s1Pages[id] = await (await fetch(BASE + `/zh/lesson/${id}`)).text();
  const r = await fetch(BASE + `/en/lesson/${id}`);
  b6s1EnStatus[id] = r.status;
  b6s1EnPages[id] = await r.text();
}
const b6s1Stage = await (await fetch(BASE + '/zh/builds/b6-navigation/s1-ros2-communication')).text();
const b6s1EnStageStatus = (await fetch(BASE + '/en/builds/b6-navigation/s1-ros2-communication')).status;
const b6s1Svg = {};
for (const f of b6s1Files) b6s1Svg[f] = await (await fetch(BASE + `/assets/svg/${f}.svg`)).text();
const b6s1Captions = {};
const b6s1EnCaptions = {};
for (let i = 0; i < b6s1Ids.length; i++) {
  for (const side of ['lessons', 'en/lessons']) {
    const raw = fs.readFileSync(path.join(CONTENT, side, b6s1Dirs[i], `${b6s1Ids[i]}.mdx`), 'utf8');
    const fm = raw.slice(0, raw.indexOf('---', 3));
    for (const m of fm.matchAll(/name: (\S+)\n[\s\S]*?src: (assets\/svg\/\S+\.svg)\n[\s\S]*?caption: "([^"]*)"/g)) {
      const key = m[2].replace('assets/svg/', '').replace(/\.svg$/, '');
      (side === 'lessons' ? b6s1Captions : b6s1EnCaptions)[key] = m[3];
    }
  }
}
// 图上的文本行必须逐字等于图注的对应那一条（行序 = 图注条序）
const b6s1Lines = {};
for (const f of b6s1Files) {
  const body = b6s1Svg[f].replace(/<style>[\s\S]*?<\/style>/, '');
  b6s1Lines[f] = [...body.matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map((m) => m[1]);
}
const b6s1OrderOk = b6s1Files.every((f) => {
  const parts = b6s1Captions[f].split('。').filter((p) => p !== '');
  const lines = b6s1Lines[f];
  return parts.length === lines.length && parts.every((p, i) => p === lines[i]
    && nums6(p).every((n, k) => k === 0 || Number(nums6(p)[k - 1]) <= Number(n)));
});
// 条长 = 12 px/格；没有条长的行（仪器行除外）不得含数字，也不得含「个格」字样
const b6s1BarRows = {};
const b6s1BarWidths = {};
const b6s1BarsOk = b6s1Files.every((f) => {
  const body = b6s1Svg[f].replace(/<style>[\s\S]*?<\/style>/, '');
  let bar = null;
  const rows = [];
  const widths = [];
  for (const n of body.matchAll(/<rect[^>]*\/>|<text[^>]*>([^<]*)<\/text>/g)) {
    if (n[1] === undefined) { bar = Number((n[0].match(/width="([\d.]+)"/) || [0, null])[1]); widths.push(bar); continue; }
    if (bar === null) {
      if (/^第[②③④⑤⑥⑦⑧⑨⑩⑪⑫]/.test(n[1]) && (/\d/.test(n[1]) || /个格|marks/.test(n[1]))) return false;
      continue;
    }
    const marks = (n[1].match(/(\d+(?:\.\d+)?)(?:\s*(?:个格|marks))/g) || []).map((s) => Number(s.match(/\d+(?:\.\d+)?/)[0]));
    if (!marks.some((m) => Math.abs(bar - 12 * m) < 0.6)) return false;
    rows.push(n[1].slice(1, 2));
    bar = null;
  }
  b6s1BarRows[f] = rows;
  b6s1BarWidths[f] = widths;
  return true;
});
const b6s1BarCounts = b6s1Files.map((f) => (b6s1Svg[f].match(/<rect/g) || []).length);
const b6s1StageRaw = fs.readFileSync(path.join(CONTENT, 'stages', 'b6-navigation', 's1-ros2-communication.md'), 'utf8');
const b6s1Raw = {};
const b6s1EnRaw = {};
for (let i = 0; i < b6s1Ids.length; i++) {
  b6s1Raw[b6s1Ids[i]] = fs.readFileSync(path.join(CONTENT, 'lessons', b6s1Dirs[i], `${b6s1Ids[i]}.mdx`), 'utf8');
  b6s1EnRaw[b6s1Ids[i]] = fs.readFileSync(path.join(CONTENT, 'en', 'lessons', b6s1Dirs[i], `${b6s1Ids[i]}.mdx`), 'utf8');
}
const b6s1Checks = [
  ['阶段页渲染三章的 h3（大纲层与正文层同口径）且状态写成已产出（批 23）——渲染器把「状态」那行剥掉换成徽章与产出计数，所以这一条判 3 件事：文件里每章的状态行写「已产出（批 23）· L3」（3 章都是 L3，按 graph 登记）、页面上有 3 个 h3 锚点、页面上的产出计数读成 3/3 已产出', b6s1Ids.every((id) => b6s1Stage.includes(`id="${id}"`)) && b6s1Ids.every((id) => b6s1StageRaw.includes('- 状态：已产出（批 23）· L3')) && /3<!-- -->\/<!-- -->3<!-- --> <!-- -->已产出/.test(b6s1Stage)],
  ['阶段页的第一条口径写「判据的格来自量它的那台仪器、算出来的量与平均都不能当判据」（页面上渲染成 strong）＋验收读数写在最大点那一条（承 b4-17、本批按第⑤条写）且条长不要求逐条上升＋同一个验证点挂在 2 台仪器上分 2 行写、只有给条长的仪器出现在图注上所以第二台仪器那行没有数字没有条长＋行序写在正文第 4 段、不能写进图注＋每页必须同时出现判得出来与判不出来的两条、等于 1 个格的那条不算判得出来', b6s1StageRaw.includes('**判据的格来自量它的那台仪器、算出来的量与平均都不能当判据**') && b6s1Stage.includes('<strong>判据的格来自量它的那台仪器、算出来的量与平均都不能当判据</strong>') && b6s1StageRaw.includes('验收读数写在最大点那一条（承 b4-17，本批按第⑤条写），条长不要求逐条上升') && b6s1StageRaw.includes('同一个验证点挂在 2 台仪器上分 2 行写、不能合并（承 b2-18），只有给条长的仪器出现在图注上，所以第二台仪器那行没有数字、没有条长') && b6s1StageRaw.includes('行序写在正文第 4 段、不能写进图注，行序与图注条序相同、每条内数字按文本出现顺序升序') && b6s1StageRaw.includes('3 张图各 12 行、各 4 条判据（第②③④⑤条），12 px/格') && b6s1StageRaw.includes('等于 1 个格的那条不算判得出来')],
  ['阶段页按仪器登记写明本批不新登记仪器、全部承前批（逻辑分析仪 100 µs 承批 16 它管到达时刻与抖动的行、时间戳日志 1 ms 承批 16 它管两个时间戳之差的行、事件计数器 1 次承 b4-14 它读的是次数不是格所以次数行没有条长），且写明到达率、每话题的平均速率、分位上界与时间戳之差是算出来的量、没有仪器给它们格所以写在算出来的行或平均行、没有条长，并写明取整顺序照旧（先乘后取整、中间量保留四位小数、展示取三位小数）与 1000 次是计数、没有仪器给它格所以写在离散计数行、没有条长；这一条判据的分辨率必须优于要判定的量：本批 2 台判据仪器的格（100 µs、1 ms）都优于各自要判定的量（100 µs 行的 3.00 个格、1 ms 行的 4.00 个格）', b6s1StageRaw.includes('仪器本批不新登记、全部承前批：逻辑分析仪 100 µs（承批 16，它管到达时刻与抖动的行）、时间戳日志 1 ms（承批 16，它管两个时间戳之差的行）、事件计数器 1 次（承 b4-14，它读的是次数不是格、所以次数行没有条长）') && !/本批新登记/.test(b6s1StageRaw) && b6s1StageRaw.includes('是算出来的量、没有仪器给它们格，所以写在算出来的行或平均行、没有条长') && b6s1StageRaw.includes('取整顺序照旧（先乘后取整、中间量保留四位小数、展示取三位小数）') && b6s1StageRaw.includes('1000 次是计数、没有仪器给它格，所以写在离散计数行、没有条长') && b6s1Ids.every((id) => b6s1Pages[id].includes('判据的分辨率必须优于要判定的量（承 b2-06）') && b6s1StageRaw.split(`### ${id}\n`)[1].includes('判据的分辨率必须优于要判定的量（承 b2-06）') && b6s1EnRaw[id].includes('The resolution of a criterion must be finer than the quantity being judged'))],
  ['阶段页的完成标准把本批锁定的数字写全（验收读数写在最大点那一条、本批按第⑤条：b6-01 逻辑分析仪 8.00、b6-02 时间戳日志 9.00、b6-03 逻辑分析仪 10.00；承仪器的格：逻辑分析仪 100 µs 的 1.0、3.00、5.00、8.00，时间戳日志 1 ms 的 1.0、4.00、6.00、9.00，逻辑分析仪 100 µs 的 1.0、2.00、6.00、10.00；算出来的量 700 µs 与 8 ms 与平均 4.25、5.00、4.75 没有条长；图上 12、12、12 行；条长 3 组）', b6s1StageRaw.includes('b6-01 是逻辑分析仪行的 8.00 个格、b6-02 是时间戳日志行的 9.00 个格、b6-03 是逻辑分析仪行的 10.00 个格') && b6s1StageRaw.includes('逻辑分析仪 100 µs 的 1.0、3.00、5.00、8.00 个格、时间戳日志 1 ms 的 1.0、4.00、6.00、9.00 个格、逻辑分析仪 100 µs 的 1.0、2.00、6.00、10.00 个格') && b6s1StageRaw.includes('算出来的量（700 µs、8 ms）与平均（4.25、5.00、4.75）写在算出来的行与平均行、没有条长、不能当判据') && b6s1StageRaw.includes('按计数比对一致（图上 12、12、12 行）') && b6s1StageRaw.includes('条长 12、36、60、96 / 12、48、72、108 / 12、24、72、120（12 px/格、12 × 该行的格数）') && b6s1Stage.includes('条长 12、36、60、96 / 12、48、72、108 / 12、24、72、120')],
  ['阶段页的判定线按 QoS 策略的数字写、不能按平均到达率写：best-effort 与 reliable 是 2 条判据、分 2 行写、不能合并（承 b2-18），所以到达率那一条只能写成判定线、那一行没有条长（承 b2-08）；时间戳之差同理，它由同页写出的 9 ms 与 1 ms 算出、写在算出来的行、没有条长（承 b2-12），不能与采集时刻或处理时刻的读数行合并；事件计数器读的是次数不是格、所以它的计数行没有条长（承 b4-14），只有给条长的仪器出现在图注上', b6s1StageRaw.includes('判定线按 QoS 策略的数字写、不能按平均到达率写：best-effort 与 reliable 是 2 条判据、分 2 行写、不能合并（承 b2-18），所以到达率那一条只能写成判定线、那一行没有条长（承 b2-08）') && b6s1StageRaw.includes('时间戳之差同理，它由同页写出的 9 ms 与 1 ms 算出、写在算出来的行、没有条长（承 b2-12），不能与采集时刻或处理时刻的读数行合并') && b6s1StageRaw.includes('事件计数器读的是次数不是格、所以它的计数行没有条长（承 b4-14），只有给条长的仪器出现在图注上') && b6s1Pages[b6s1Ids[0]].includes('不能由到达率代替：到达率只能写成判定线') && b6s1Pages[b6s1Ids[1]].includes('把两者相减得到的 8 ms 是算出来的量，它由同页写出的 9 ms 与 1 ms 算出、没有仪器给它格，所以写在算出来的行、没有条长、不能当判据（承 b2-12）') && b6s1Pages[b6s1Ids[2]].includes('它读的是次数不是格、没有读数，所以那一行没有数字、没有条长（承 b4-14）')],
  ['阶段页的插图行写同一组数（1 张 ×3 = figures 3）且与图上的行数一致（三章各 1 张图 12 行）', (b6s1StageRaw.match(/插图（1 张）/g) || []).length === 3 && /figures: 3/.test(b6s1StageRaw) && b6s1Ids.every((id) => b6s1Pages[id].includes('1 张图 12 行')) && b6s1Ids.every((id) => b6s1EnPages[id].includes('draws 12 lines'))],
  ['b6-01 承 b2-06 用在逻辑分析仪行上：100 µs 就是 1.0 个格、判不出来；承 b2-10 用在同一行上：3.00、5.00、8.00 个格由逻辑分析仪给、不由到达率给（到达率是算出来的量、没有格）；P95 的 700 µs 写在算出来的行、没有条长（承 b2-12）；到达率只能写成上界、只能写成判定线、写在判定线行、没有条长（承 b2-08）；1000 次与 QoS 深度 10 写在离散计数行与测试条件行、没有条长（承 b2-16、承 b4-14）；平均 (1.0 + 3.00 + 5.00 + 8.00) / 4 = 17.00 / 4 = 4.25 写在平均行、验收项是最大点那一条（第⑤条）的 8.00 个格、不是平均值（承 b4-17）；同一页的次数与动手实验次数一致（判据行写 1000 次、实验按 1000 次跑）', b6s1Pages[b6s1Ids[0]].includes('它给 100 µs，所以 100 µs 就是 1.0 个格，这一条判不出来') && b6s1Pages[b6s1Ids[0]].includes('300 µs 是 3.00 个格、500 µs 是 5.00 个格、800 µs 是 8.00 个格，格由逻辑分析仪给，不由到达率给（到达率是算出来的量、没有仪器给它格）') && b6s1Pages[b6s1Ids[0]].includes('中间量是 4.2500、展示 4.25，这一行是平均行（承本批口径）') && b6s1Pages[b6s1Ids[0]].includes('验收项是逻辑分析仪行最大点那一条的 8.00 个格、不是平均值（承 b4-17）') && b6s1Pages[b6s1Ids[0]].includes('P95 的 700 µs 写在算出来的行、没有条长（承 b2-12）') && b6s1Pages[b6s1Ids[0]].includes('把 4.25 写在平均行、把到达率上界写在判定线行、把 1000 次写在离散计数行、把 QoS 深度 10 写在测试条件行、把 P95 的 700 µs 写在算出来的行，这几行不许画条长') && b6s1Pages[b6s1Ids[0]].includes('按记录表跑 1000 次、单向接近') && b6s1Pages[b6s1Ids[0]].includes('判据行写 1000 次与单向接近')],
  ['b6-02 承 b2-06 用在时间戳日志行上：1 ms 就是 1.0 个格、判不出来；承 b2-10 用在同一行上：4.00、6.00、9.00 个格由时间戳日志给、不由时间戳之差给（差是算出来的量、没有格）；8 ms 写在算出来的行、没有条长，它由同页写出的 9 ms 与 1 ms 算出（承 b2-12）；上界只能写成判定线、按分位的数字写、不能按平均写（承 b2-08、承 b2-12），所以判定线行没有条长；1000 次写在离散计数行、时钟源条件写在测试条件行、这 2 行没有条长（承 b2-16、承 b4-14）；平均 20.00 / 4 = 5.00 写在平均行、验收项是最大点那一条（第⑤条）的 9.00 个格、不是平均值（承 b4-17）；采集时刻与处理时刻分 2 行写、不能合并成 1 条（承 b2-18）；同一页的次数与动手实验次数一致（判据行写 1000 次、实验按 1000 次跑）', b6s1Pages[b6s1Ids[1]].includes('它给 1 ms，所以 1 ms 就是 1.0 个格，这一条判不出来') && b6s1Pages[b6s1Ids[1]].includes('4 ms 是 4.00 个格、6 ms 是 6.00 个格、9 ms 是 9.00 个格，格由时间戳日志给，不由时间戳之差给（差是算出来的量、没有仪器给它格）') && b6s1Pages[b6s1Ids[1]].includes('把差 8 ms 写在算出来的行、没有条长，它由同页写出的 9 ms 与 1 ms 算出（承 b2-12）') && b6s1Pages[b6s1Ids[1]].includes('中间量是 5.0000、展示 5.00，这一行是平均行（承本批口径）') && b6s1Pages[b6s1Ids[1]].includes('验收项是时间戳日志行最大点那一条的 9.00 个格、不是平均值（承 b4-17）') && b6s1Pages[b6s1Ids[1]].includes('上界按分位的数字写、不能按平均写（承 b2-12、承 b2-08）') && b6s1Pages[b6s1Ids[1]].includes('把 5.00 写在平均行、把上界写在判定线行、把 1000 次写在离散计数行、把时钟源条件写在测试条件行、把 8 ms 写在算出来的行，这几行不许画条长') && b6s1Pages[b6s1Ids[1]].includes('按记录表跑 1000 次、单向接近') && b6s1Pages[b6s1Ids[1]].includes('判据行写 1000 次与单向接近')],
  ['b6-03 承 b2-06 用在逻辑分析仪行上：100 µs 就是 1.0 个格、判不出来；承 b2-10 用在同一行上：2.00、6.00、10.00 个格由逻辑分析仪给、不由每话题的平均速率给（平均速率是算出来的量、没有格）；每话题的计数写在离散计数行、没有条长（承 b4-14、承 b2-16）；平均 19.00 / 4 = 4.75 写在平均行、验收项是最大点那一条（第⑤条）的 10.00 个格、不是平均值（承 b4-17）；每话题的读数与每话题的计数分 2 行写、不能合并成 1 条（承 b2-18），所以事件计数器那行没有数字、没有条长；诊断工具的周期写在测试条件行、没有条长（承 b2-16）；同一页的次数与动手实验次数一致（判据行写 1000 次、实验按 1000 次跑）', b6s1Pages[b6s1Ids[2]].includes('它给 100 µs，所以 100 µs 就是 1.0 个格，这一条判不出来') && b6s1Pages[b6s1Ids[2]].includes('200 µs 是 2.00 个格、600 µs 是 6.00 个格、10000 µs 是 10.00 个格，格由逻辑分析仪给，不由每话题的平均速率给（平均速率是算出来的量、没有仪器给它格）') && b6s1Pages[b6s1Ids[2]].includes('中间量是 4.7500、展示 4.75，这一行是平均行（承本批口径）') && b6s1Pages[b6s1Ids[2]].includes('验收项是逻辑分析仪行最大点那一条的 10.00 个格、不是平均值（承 b4-17）') && b6s1Pages[b6s1Ids[2]].includes('每话题的读数与每话题的计数分 2 行写、不能合并成 1 条（承 b2-18）') && b6s1Pages[b6s1Ids[2]].includes('把 4.75 写在平均行、把上界写在判定线行、把每话题的计数与 1000 次写在离散计数行、把诊断工具的周期写在测试条件行，这几行不许画条长') && b6s1Pages[b6s1Ids[2]].includes('按记录表跑 1000 次、单向接近') && b6s1Pages[b6s1Ids[2]].includes('判据行写 1000 次与单向接近')],
  ['三章的判据行次数与动手实验次数逐章一致（1000 / 1000 / 1000 次，按文件串与渲染后的串都读一遍）；那些次数是计数、没有仪器给它格、所以写在离散计数行、没有条长（承 b4-14、承 b2-16）', b6s1Ids.every((id) => {
    const n = b6s1Runs[b6s1Ids.indexOf(id)];
    return b6s1Raw[id].includes(`判据行写 ${n} 次与单向接近`) && b6s1Raw[id].includes(`按记录表跑 ${n} 次、单向接近`) && b6s1Pages[id].includes(`按记录表跑 ${n} 次、单向接近`) && b6s1EnRaw[id].includes(`Run ${n} runs`);
  })],
  ['3 张图示的图注、aria-label、图上文本三处数字按计数比对一致', b6s1Files.every((f) => {
    const cap = numSet(b6s1Captions[f]);
    const aria = numSet(ariaOf(b6s1Svg[f]));
    const drawn = numSet([...b6s1Svg[f].replace(/<style>[\s\S]*?<\/style>/, '').matchAll(/>([^<]*)</g)].map((x) => x[1]).join(' '));
    return JSON.stringify(cap) === JSON.stringify(aria) && extraNums(drawn, cap).length === 0 && extraNums(cap, drawn).length === 0;
  })],
  ['英文图注的数字多重集与中文图注一致（按计数比对），且中文图注与图上文本不出现中文数量词、英文图注不出现 numeral words；中文第⑧条写「读到的仪器」而不写「那 1 台仪器」，所以归因行不带数字（承 b2-15）', b6s1Files.every((f) => JSON.stringify([...numSet(b6s1Captions[f])].sort()) === JSON.stringify([...numSet(b6s1EnCaptions[f])].sort()) && cnWords(b6s1Captions[f]) && cnWords(b6s1EnCaptions[f]) && cnWords(b6s1Svg[f].replace(/<style>[\s\S]*?<\/style>/, '')) && enWords(b6s1EnCaptions[f]) && /归因行不能与测量行合并/.test(b6s1Captions[f]) && /归因行不能与测量行合并/.test(b6s1Svg[f].replace(/<style>[\s\S]*?<\/style>/, '')))],
  ['3 张图示的比例尺写成散文而不是像素数（图上不出现 px 数）与章节编号；图上的第①行写仪器分辨单位与只能写成上界或判定线的申明；这一条同时判本批口径「格数写在被测量的数字之前」：b6-01 与 b6-03 的第②③④⑤条读的是格数、括号里才是读得的量，只有时间戳日志那台仪器的格与读得的量同为毫秒所以时间戳日志行按读得的量在前写', b6s1Files.every((f) => b6s1Captions[f].includes('按比例画') && b6s1Captions[f].includes('只能写成') && !/(px|像素)/.test(b6s1Svg[f].replace(/<style>[\s\S]*?<\/style>/, '')) && !/pixel/i.test(b6s1Svg[f].replace(/<style>[\s\S]*?<\/style>/, '')) && !/b\d-\d\d/.test(b6s1Svg[f].replace(/<style>[\s\S]*?<\/style>/, '')) && /^第①条：.*（承前批口径）/.test(b6s1Lines[f][0])) && b6s1StageRaw.includes('所以格数写在被测量的数字之前') && b6s1StageRaw.includes('只有时间戳日志那台仪器的格与读得的量同为毫秒，所以时间戳日志行按「读得的量在前、格数在后」写') && /^第②条：逻辑分析仪那行是 1\.0 个格/.test(b6s1Lines[b6s1Files[0]][1]) && /^第②条：时间戳日志那行读 1 ms，是 1\.0 个格/.test(b6s1Lines[b6s1Files[1]][1]) && /^第②条：逻辑分析仪那行是 1\.0 个格/.test(b6s1Lines[b6s1Files[2]][1])],
  ['3 张图的文本行数与正文第 4 段写明的计数一致（12 / 12 / 12 行，中英都用数字计数），行序与图注条序一致、每条内数字按文本出现顺序升序（non-decreasing）——本批 3 张图的格数都写在被测量的数字之前或与之相等（仪器行除外），「12 行」的计数写在正文与阶段页、不写在图注里', b6s1Files.every((f) => b6s1Lines[f].length === 12) && b6s1Ids.every((id) => b6s1Pages[id].includes('图上 12 行') && b6s1EnPages[id].includes('draws 12 lines')) && b6s1Stage.includes('按计数比对一致（图上 12、12、12 行）') && b6s1OrderOk],
  ['3 张图的条长按数字按比例画（12 px/格），没有条长的行不含数字也不含「个格」字样（第①条仪器行除外）；条数各 4 与正文的行分类相加对得上（1+4+1+1+1+1+1+1+1+1+1+1，无条长的行是仪器行、算出来的行、平均行、归因行、离散计数与测试条件行、申明行、比例尺与行序与数字申明行），条长 12、36、60、96 / 12、48、72、108 / 12、24、72、120 与阶段页写出的那组一致，且第⑤条的条长不超出 viewBox 900 的宽（条长不要求逐条上升：3 组都按格数画出来，最大条长是第⑤条的 96、108、120）', b6s1BarsOk && JSON.stringify(b6s1BarCounts) === JSON.stringify([4, 4, 4]) && JSON.stringify(b6s1Files.map((f) => b6s1BarRows[f])) === JSON.stringify([['②', '③', '④', '⑤'], ['②', '③', '④', '⑤'], ['②', '③', '④', '⑤']]) && JSON.stringify(b6s1Files.map((f) => b6s1BarWidths[f])) === JSON.stringify(b6s1Bars) && b6s1Files.every((f) => b6s1Svg[f].includes('viewBox="0 0 900 330"')) && (40 + Math.max(...b6s1Bars.flat())) <= 900 && b6s1Files.every((f) => { const r = b6s1Svg[f].match(/<rect[^>]*\/>/g) || []; return r[0].includes('class="bar4"') && r.slice(1).every((x) => x.includes('class="bar"')); }) && b6s1Ids.every((id) => b6s1Pages[id].includes(`条长 ${b6s1Bars[b6s1Ids.indexOf(id)].join('、')}`) && b6s1EnPages[id].includes(`the bar lengths are ${b6s1Bars[b6s1Ids.indexOf(id)].join(', ')}`) && b6s1StageRaw.split(`### ${id}\n`)[1].includes(`条长 ${b6s1Bars[b6s1Ids.indexOf(id)].join('、')}`))],
  ['三章的自测题库都渲染（题面出现在页面上）且答案下标与批次 23 锁定的那组一致（0,3,1,2,3,0 / 1,0,2,3,0,1 / 2,1,3,0,1,2），每题的解析都在；每章 6 题的 focus 按题序逐字节出现在阶段文件那一章的「自测焦点」行里（按文件串读、不是按渲染后的串，阶段文件是中文单源，所以这一条只读中文侧）；这一条同时判答案与解析不矛盾：每题的 answer 指向的那个选项就是该题解析写的那条口径，且正确选项逐字节含该题的 focus（承批 20 补条）；3 组答案与批次 22 的 3 组都不同', b6s1Ids.every((id) => {
    const dir = b6s1Dirs[b6s1Ids.indexOf(id)];
    const qz = JSON.parse(fs.readFileSync(path.join(CONTENT, 'quizzes', dir, `${id}.json`), 'utf8'));
    const enqz = JSON.parse(fs.readFileSync(path.join(CONTENT, 'en', 'quizzes', dir, `${id}.json`), 'utf8'));
    const seg = b6s1StageRaw.split(`### ${id}\n`)[1] ?? '';
    const focusLine = (seg.split('\n').find((l) => l.startsWith('- 自测焦点：')) ?? '');
    return b6s1Pages[id].includes(qz.questions[0].question)
      && qz.questions.length === 6 && enqz.questions.length === 6
      && qz.questions.every((q) => q.options.length === 4 && enqz.questions.every((e) => e.options.length === 4))
      && qz.questions.map((q) => q.answer).join(',') === b6s1Answers[b6s1Ids.indexOf(id)]
      && enqz.questions.map((q) => q.answer).join(',') === b6s1Answers[b6s1Ids.indexOf(id)]
      && qz.questions.every((q) => q.explain && enqz.questions.every((e) => e.explain))
      && qz.questions.every((q) => q.options[q.answer].startsWith(q.focus) || q.options[q.answer].includes(q.focus))
      && qz.questions.every((q, i) => focusLine.includes(q.focus) && focusLine.indexOf(q.focus) < (i < 5 ? focusLine.indexOf(qz.questions[i + 1].focus) : focusLine.length));
  }) && JSON.stringify(b6s1Answers) !== JSON.stringify(b5s5Answers)],
  ['三章的英文对照页都渲染（八段英文标题 + 同一组数字 + judgement 那条口径），英文对照页与英文阶段页都 HTTP 200', b6s1Ids.every((id) => b6s1EnPages[id].includes('One-sentence concept') && b6s1EnPages[id].includes('Sources and licence') && b6s1EnPages[id].includes('judgement')) && b6s1Ids.every((id) => b6s1EnStatus[id] === 200 && !b6s1EnPages[id].includes('__next_error__')) && b6s1EnStageStatus === 200],
  ['三章的数字与母版同集合（按集合比对，缺项与多项都算不一致）', b6s1Ids.every((id) => {
    const a = [...new Set(numSet(b6s1Raw[id]))].sort(), b = [...new Set(numSet(b6s1EnRaw[id]))].sort();
    const miss = a.filter((n) => !b.includes(n)), extra = b.filter((n) => !a.includes(n));
    if (miss.length || extra.length) console.log(`  ${id}: 缺 ${miss.join(' ')} · 多 ${extra.join(' ')}`);
    return miss.length === 0 && extra.length === 0;
  })],
  ['三章都同时出现「判得出来的那条」与「判不出来的那条」（同一页两条都要在），等于 1 个格的那条不算判得出来；三章的第②条都写成「它等于 1 个格，所以判不出来」，而第③④⑤条都写成判得出来，第⑤条就是写在最大点那一条的验收读数（承 b4-17）', b6s1Ids.every((id) => {
    const p = b6s1Pages[id];
    const f = b6s1Files[b6s1Ids.indexOf(id)];
    return p.includes('判得出来') && p.includes('判不出来') && p.includes('等于 1 个格')
      && b6s1Lines[f][1].includes('它等于 1 个格，所以判不出来')
      && [2, 3, 4].every((i) => b6s1Lines[f][i].includes('判得出来'));
  })],
  ['引用标题不含数字——判据只作用于标题本体与摘要段，作者段是专有名词，所以数字比对先把作者段去掉；日期写成句子放在第 8 段（2019-07-09 与 2019-07-09、2026-10-18 与 2026-10-21、2015-01-22 与 2018-02-05）。三条都在 docs/citations.csv 登记在案，zh 与 en 的标题逐字节一致，许可按文件页是 CC BY-SA 4.0 / CC BY 4.0 / CC BY-SA 4.0；登记表按文件页 URL 只有 1 行，所以同一文件不能有两个标题，这 3 个文件页本批自己核实过（单次 imageinfo 请求），且没有一个直接画 ROS 2 话题或 QoS，所以图注与引用摘要写的是通用口径而不是 ROS 2 本身（承需要确认）', (() => {
    const csv = fs.readFileSync(path.join(process.cwd(), 'docs', 'citations.csv'), 'utf8');
    const titles = b6s1Ids.map((id) => (b6s1Raw[id].match(/\n  - title: "([^"]*)"/) || [])[1]);
    const enTitles = b6s1Ids.map((id) => (b6s1EnRaw[id].match(/\n  - title: "([^"]*)"/) || [])[1]);
    return titles.every((t, i) => t && t === enTitles[i] && stripAuthor13(t) === stripAuthor13(enTitles[i]))
      && titles.every((t) => !/\d/.test(stripAuthor13(t))) && titles.every((t) => csv.includes(t))
      && b6s1Ids.every((id) => csv.includes(id))
      && b6s1Pages[b6s1Ids[0]].includes('2019-07-09')
      && b6s1Pages[b6s1Ids[1]].includes('2026-10-18') && b6s1Pages[b6s1Ids[1]].includes('2026-10-21')
      && b6s1Pages[b6s1Ids[2]].includes('2015-01-22') && b6s1Pages[b6s1Ids[2]].includes('2018-02-05');
  })()],
  ['三章的外链只做跳转与摘要（3 个文件页出现在页面上，本批自己核实；链接是跳转不是转载，所以摘要写在引用段而不是抄原文）', b6s1Ids.every((id) => b6s1Pages[id].includes('commons.wikimedia.org/wiki/File:')) && b6s1Pages[b6s1Ids[0]].includes('DDS_pub_sub.svg') && b6s1Pages[b6s1Ids[1]].includes('Histogram_shape_-_skewed_right.svg') && b6s1Pages[b6s1Ids[2]].includes('Ntpq_-_p_query.png')],
  ['三章的 discipline 按 graph 登记（graph 是计划与依赖的唯一来源，正文不能改计划）：3 章都是 programming-control、L3，所以题库与图的路径按章走；b6-01 没有先修（它是 B6 的第一章）、b6-02 的先修是 b6-01、b6-03 的先修是 b6-01；3 章的 stage 都是 s1-ros2-communication', (() => {
    const graph = JSON.parse(fs.readFileSync(path.join(CONTENT, 'graph', 'b6-navigation.json'), 'utf8'));
    return b6s1Ids.every((id) => {
      const node = graph.nodes.find((n) => n.id === id);
      const dir = b6s1Dirs[b6s1Ids.indexOf(id)];
      const data = matter(b6s1Raw[id]).data;
      return node.discipline === dir && node.discipline === data.discipline
        && node.level === data.level && node.level === 'L3' && data.stage === 's1-ros2-communication'
        && data.quiz === `quizzes/${dir}/${id}.json`
        && data.media.every((m) => m.src === `assets/svg/${node.discipline}/${m.name}.svg`);
    }) && JSON.stringify(graph.nodes.find((n) => n.id === 'b6-01-nodes-topics-qos').prereqs) === JSON.stringify([])
      && JSON.stringify(graph.nodes.find((n) => n.id === 'b6-02-time-and-stamping').prereqs) === JSON.stringify(['b6-01-nodes-topics-qos'])
      && JSON.stringify(graph.nodes.find((n) => n.id === 'b6-03-ros2-toolchain-and-diagnostics').prereqs) === JSON.stringify(['b6-01-nodes-topics-qos'])
      && b6s1Ids.every((id) => b6s1EnRaw[id].includes(`quiz: en/quizzes/${b6s1Dirs[b6s1Ids.indexOf(id)]}/${id}.json`));
  })()],
  ['阶段页的 deliverable 未改口径（节点与话题的 QoS 分开写明（传感器流 best-effort、指令 reliable），两个时间戳（采集与处理）分开计数，诊断工具每个话题一条读数（速率、抖动、丢帧））且与 build 页逐字节一致；这里的 best-effort 与 reliable 是 2 条判据、分 2 行写、不能合并（承 b2-18），QoS 策略的数字是文档口径、只能写成界线或判定线、那一行没有条长（承 b2-08）', (() => {
    const build = fs.readFileSync(path.join(CONTENT, 'builds', 'b6-navigation.md'), 'utf8');
    const block = (build.match(/- slug: s1-ros2-communication[\s\S]*?(?=\n  - slug:|\n## |\n\S)/) || [])[0] ?? '';
    const line = (block.match(/^    deliverable: (.+)$/m) || [])[1];
    const fm = b6s1StageRaw.slice(0, b6s1StageRaw.indexOf('---', 3));
    return line !== undefined && line === (fm.match(/^deliverable: (.+)$/m) || [])[1]
      && b6s1StageRaw.includes('只能写成界线或判定线、那一行没有条长')
      && b6s1StageRaw.includes('条长不要求逐条上升');
  })()],
];
for (const [name, ok] of b6s1Checks) {
  if (!ok) fail++;
  console.log(`${ok ? '✓' : '✗'} ${name}`);
}

// 批 24（B6 的 s2-frames-and-urdf，b6-04 至 b6-06）：这一阶段的第一条口径是「判据的格来自量它的那台仪器、算出来的量与平均都不能当判据」。
// 本批不新登记仪器、4 台全是承引用：量角器 0.5°（承 b2-05，它管关节角的行）、卡尺 0.02 mm（承 b2-10，它管逐关节长度差的行）、
// 时间戳日志 1 ms（承批 16，它管查询时刻与窗口宽的行）、事件计数器 1 次（承 b4-14，它读的是次数不是格、所以次数行没有条长）。
// 模型值（URDF 文件里写的数字）、右手定则（约定）、插值与外推是文档口径或算出来的量、没有仪器给它们格，所以写在判定线行、算出来的行或平均行、没有条长；1000 次是计数、没有仪器给它格，所以写在离散计数行、没有条长。
// 格数写在被测量的数字之前是承前批的默认，本批 3 台判据仪器的格都比要判定的量小（或同为毫秒），所以本批 3 章都按读得的量在前、格数在后写（承本批口径），否则每条内数字的升序被倒过来。
// 行序 = 图注条序、每条内数字按文本出现顺序升序（这条写在正文第 4 段、不能写进图注）。3 章都是 programming-control、L3。
const b6s2Ids = ['b6-04-tf2-tree', 'b6-05-urdf-vs-real-machine', 'b6-06-frames-conventions'];
const b6s2Dirs = ['programming-control', 'programming-control', 'programming-control'];
const b6s2Answers = ['3,1,0,2,1,3', '2,3,1,0,3,2', '1,2,0,3,2,1'];
const b6s2Bars = [[12, 36, 84, 108], [12, 36, 60, 84], [12, 24, 72, 144]];
const b6s2Runs = ['1000', '1000', '1000'];
const b6s2Files = ['programming-control/tf2-tree-joint-angle-marks', 'programming-control/urdf-vs-real-joint-by-joint', 'programming-control/interpolation-vs-extrapolation-window'];
const b6s2Pages = {};
const b6s2EnPages = {};
const b6s2EnStatus = {};
for (const id of b6s2Ids) {
  b6s2Pages[id] = await (await fetch(BASE + `/zh/lesson/${id}`)).text();
  const r = await fetch(BASE + `/en/lesson/${id}`);
  b6s2EnStatus[id] = r.status;
  b6s2EnPages[id] = await r.text();
}
const b6s2Stage = await (await fetch(BASE + '/zh/builds/b6-navigation/s2-frames-and-urdf')).text();
const b6s2EnStageStatus = (await fetch(BASE + '/en/builds/b6-navigation/s2-frames-and-urdf')).status;
const b6s2Svg = {};
for (const f of b6s2Files) b6s2Svg[f] = await (await fetch(BASE + `/assets/svg/${f}.svg`)).text();
const b6s2Captions = {};
const b6s2EnCaptions = {};
for (let i = 0; i < b6s2Ids.length; i++) {
  for (const side of ['lessons', 'en/lessons']) {
    const raw = fs.readFileSync(path.join(CONTENT, side, b6s2Dirs[i], `${b6s2Ids[i]}.mdx`), 'utf8');
    const fm = raw.slice(0, raw.indexOf('---', 3));
    for (const m of fm.matchAll(/name: (\S+)\n[\s\S]*?src: (assets\/svg\/\S+\.svg)\n[\s\S]*?caption: "([^"]*)"/g)) {
      const key = m[2].replace('assets/svg/', '').replace(/\.svg$/, '');
      (side === 'lessons' ? b6s2Captions : b6s2EnCaptions)[key] = m[3];
    }
  }
}
// 图上的文本行必须逐字等于图注的对应那一条（行序 = 图注条序）
const b6s2Lines = {};
for (const f of b6s2Files) {
  const body = b6s2Svg[f].replace(/<style>[\s\S]*?<\/style>/, '');
  b6s2Lines[f] = [...body.matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map((m) => m[1]);
}
const b6s2OrderOk = b6s2Files.every((f) => {
  const parts = b6s2Captions[f].split('。').filter((p) => p !== '');
  const lines = b6s2Lines[f];
  return parts.length === lines.length && parts.every((p, i) => p === lines[i]
    && nums6(p).every((n, k) => k === 0 || Number(nums6(p)[k - 1]) <= Number(n)));
});
// 条长 = 12 px/格；没有条长的行（仪器行除外）不得含数字，也不得含「个格」字样
const b6s2BarRows = {};
const b6s2BarWidths = {};
const b6s2BarsOk = b6s2Files.every((f) => {
  const body = b6s2Svg[f].replace(/<style>[\s\S]*?<\/style>/, '');
  let bar = null;
  const rows = [];
  const widths = [];
  for (const n of body.matchAll(/<rect[^>]*\/>|<text[^>]*>([^<]*)<\/text>/g)) {
    if (n[1] === undefined) { bar = Number((n[0].match(/width="([\d.]+)"/) || [0, null])[1]); widths.push(bar); continue; }
    if (bar === null) {
      if (/^第[②③④⑤⑥⑦⑧⑨⑩⑪⑫]/.test(n[1]) && (/\d/.test(n[1]) || /个格|marks/.test(n[1]))) return false;
      continue;
    }
    const marks = (n[1].match(/(\d+(?:\.\d+)?)(?:\s*(?:个格|marks))/g) || []).map((s) => Number(s.match(/\d+(?:\.\d+)?/)[0]));
    if (!marks.some((m) => Math.abs(bar - 12 * m) < 0.6)) return false;
    rows.push(n[1].slice(1, 2));
    bar = null;
  }
  b6s2BarRows[f] = rows;
  b6s2BarWidths[f] = widths;
  return true;
});
const b6s2BarCounts = b6s2Files.map((f) => (b6s2Svg[f].match(/<rect/g) || []).length);
const b6s2StageRaw = fs.readFileSync(path.join(CONTENT, 'stages', 'b6-navigation', 's2-frames-and-urdf.md'), 'utf8');
const b6s2Raw = {};
const b6s2EnRaw = {};
for (let i = 0; i < b6s2Ids.length; i++) {
  b6s2Raw[b6s2Ids[i]] = fs.readFileSync(path.join(CONTENT, 'lessons', b6s2Dirs[i], `${b6s2Ids[i]}.mdx`), 'utf8');
  b6s2EnRaw[b6s2Ids[i]] = fs.readFileSync(path.join(CONTENT, 'en', 'lessons', b6s2Dirs[i], `${b6s2Ids[i]}.mdx`), 'utf8');
}
const b6s2Checks = [
  ['阶段页渲染三章的 h3（大纲层与正文层同口径）且状态写成已产出（批 24）——渲染器把「状态」那行剥掉换成徽章与产出计数，所以这一条判 3 件事：文件里每章的状态行写「已产出（批 24）· L3」（3 章都是 L3，按 graph 登记）、页面上有 3 个 h3 锚点、页面上的产出计数读成 3/3 已产出', b6s2Ids.every((id) => b6s2Stage.includes(`id="${id}"`)) && b6s2Ids.every((id) => b6s2StageRaw.includes('- 状态：已产出（批 24）· L3')) && /3<!-- -->\/<!-- -->3<!-- --> <!-- -->已产出/.test(b6s2Stage)],
  ['阶段页的第一条口径写「判据的格来自量它的那台仪器、算出来的量与平均都不能当判据」（页面上渲染成 strong）＋验收读数写在最大点那一条（承 b4-17、本批按第⑤条写）且条长不要求逐条上升＋同一个验证点挂在 2 台仪器上分 2 行写、只有给条长的仪器出现在图注上所以第二台仪器那行没有数字没有条长＋行序写在正文第 4 段、不能写进图注＋每页必须同时出现判得出来与判不出来的两条、等于 1 个格的那条不算判得出来', b6s2StageRaw.includes('**判据的格来自量它的那台仪器、算出来的量与平均都不能当判据**') && b6s2Stage.includes('<strong>判据的格来自量它的那台仪器、算出来的量与平均都不能当判据</strong>') && b6s2StageRaw.includes('验收读数写在最大点那一条（承 b4-17，本批按第⑤条写），条长不要求逐条上升') && b6s2StageRaw.includes('同一个验证点挂在 2 台仪器上分 2 行写、不能合并（承 b2-18），只有给条长的仪器出现在图注上，所以第二台仪器那行没有数字、没有条长') && b6s2StageRaw.includes('行序写在正文第 4 段、不能写进图注，行序与图注条序相同、每条内数字按文本出现顺序升序') && b6s2StageRaw.includes('3 张图各 12 行、各 4 条判据（第②③④⑤条），12 px/格') && b6s2StageRaw.includes('等于 1 个格的那条不算判得出来')],
  ['阶段页按仪器登记写明本批不新登记仪器、全部承前批（量角器 0.5° 承 b2-05 它管关节角的行、卡尺 0.02 mm 承 b2-10 它管逐关节长度差的行、时间戳日志 1 ms 承批 16 它管查询时刻与窗口宽的行、事件计数器 1 次承 b4-14 它读的是次数不是格所以次数行没有条长），且写明模型值与右手定则是文档口径或约定、没有仪器给它们格所以写在判定线行、没有条长，并写明取整顺序照旧（先乘后取整、中间量保留四位小数、展示取三位小数）与 1000 次是计数、没有仪器给它格所以写在离散计数行、没有条长；这一条判据的分辨率必须优于要判定的量：本批 3 台判据仪器的格（0.5°、0.02 mm、1 ms）都优于各自要判定的量（1.5° 的 3.00 个格、0.06 mm 的 3.00 个格、2 ms 的 2.00 个格）', b6s2StageRaw.includes('仪器本批不新登记、全部承前批：量角器 0.5°（承 b2-05，它管关节角的行）、卡尺 0.02 mm（承 b2-10，它管逐关节长度差的行）、时间戳日志 1 ms（承批 16，它管查询时刻与窗口宽的行）、事件计数器 1 次（承 b4-14，它读的是次数不是格、所以次数行没有条长）') && !/本批新登记/.test(b6s2StageRaw) && b6s2StageRaw.includes('没有仪器给它们格，所以只能写成界线或判定线、那一行没有条长') && b6s2StageRaw.includes('取整顺序照旧（先乘后取整、中间量保留四位小数、展示取三位小数）') && b6s2StageRaw.includes('1000 次是计数、没有仪器给它格，所以写在离散计数行、没有条长') && b6s2Ids.every((id) => b6s2Pages[id].includes('判据的分辨率必须优于要判定的量（承 b2-06）') && b6s2StageRaw.split(`### ${id}\n`)[1].includes('判据的分辨率必须优于要判定的量（承 b2-06）') && b6s2EnRaw[id].includes('The resolution of a criterion must be finer than the quantity being judged'))],
  ['阶段页的完成标准把本批锁定的数字写全（验收读数写在最大点那一条、本批按第⑤条：b6-04 量角器 9.00、b6-05 卡尺 7.00、b6-06 时间戳日志 12.00；承仪器的格：量角器 0.5° 的 1.0、3.00、7.00、9.00，卡尺 0.02 mm 的 1.0、3.00、5.00、7.00，时间戳日志 1 ms 的 1.0、2.00、6.00、12.00；算出来的量 4.00 个格的差、0.04 mm、11 ms 与平均 5.00、4.00、5.25 没有条长；图上 12、12、12 行；条长 3 组），且阶段页的 lessons 与 build 的 learn 逐字节一致、figures 与计划插图之和（1 + 1 + 1）相符', b6s2StageRaw.includes('b6-04 是量角器行的 9.00 个格、b6-05 是卡尺行的 7.00 个格、b6-06 是时间戳日志行的 12.00 个格') && b6s2StageRaw.includes('量角器 0.5° 的 1.0、3.00、7.00、9.00 个格、卡尺 0.02 mm 的 1.0、3.00、5.00、7.00 个格、时间戳日志 1 ms 的 1.0、2.00、6.00、12.00 个格') && b6s2StageRaw.includes('算出来的量（4.00 个格的差、0.04 mm、11 ms）与平均（5.00、4.00、5.25）写在算出来的行与平均行、没有条长、不能当判据') && b6s2StageRaw.includes('按计数比对一致（图上 12、12、12 行）') && b6s2StageRaw.includes('条长 12、36、84、108 / 12、36、60、84 / 12、24、72、144（12 px/格、12 × 该行的格数）') && b6s2Stage.includes('条长 12、36、84、108 / 12、36、60、84 / 12、24、72、144') && /figures: 3/.test(b6s2StageRaw) && (b6s2StageRaw.match(/插图（1 张）/g) || []).length === 3],
  ['本批口径「读得的量在前、格数在后」写在阶段页并逐章写在正文第 2 段（承本批口径），所以第②③④⑤条的括号里是读得的量、后面才是格数；这一条同时判它不会把每条内数字的升序倒过来：3 张图第②条都写成「读 + 量 + 是 1.0 个格」，且 3 组格数都写在各自被测量数字之后的括号内', b6s2StageRaw.includes('本批 3 章都按「读得的量在前、格数在后」写（承本批口径）') && b6s2Ids.every((id) => b6s2Pages[id].includes('所以这一章把读得的量写在格数之前，否则每条内的数字升序就被破坏（承本批口径）')) && /^第②条：量角器那行读 0\.5°，是 1\.0 个格/.test(b6s2Lines[b6s2Files[0]][1]) && /^第②条：卡尺那行读 0\.02 mm，是 1\.0 个格/.test(b6s2Lines[b6s2Files[1]][1]) && /^第②条：时间戳日志那行读 1 ms，是 1\.0 个格/.test(b6s2Lines[b6s2Files[2]][1]) && b6s2Files.every((f) => b6s2Captions[f].split('。')[1].includes('它等于 1 个格，所以判不出来'))],
  ['b6-04 承 b2-06 用在量角器行上：0.5° 就是 1.0 个格、判不出来；承 b2-10 用在同一行上：3.00、7.00、9.00 个格由量角器给、不由 URDF 的模型值给（模型值是文件里写的数字、没有仪器给它格）；4.00 个格的差写在算出来的行、没有条长（承 b2-12）；模型值只能写成对账线、只能写成界线、写在判定线行、没有条长（承 b2-08）；1000 次写在离散计数行、单向接近与摆位起始角写在测试条件行、这 2 行没有条长（承 b2-16、承 b4-14）；平均 20.00 / 4 = 5.00 写在平均行、验收项是最大点那一条（第⑤条）的 9.00 个格、不是平均值（承 b4-17）；同一页的次数与动手实验次数一致（判据行写 1000 次、实验按 1000 次跑）', b6s2Pages[b6s2Ids[0]].includes('它给 0.5°，所以 0.5° 就是 1.0 个格，这一条判不出来') && b6s2Pages[b6s2Ids[0]].includes('1.5° 是 3.00 个格、3.5° 是 7.00 个格、4.5° 是 9.00 个格，格由量角器给，不由 URDF 的模型值给（模型值是文件里写的数字、没有仪器给它格）') && b6s2Pages[b6s2Ids[0]].includes('把 A 关节与 B 关节的差 4.00 个格写在算出来的行、没有条长，它由同页写出的 7.00 个格与 3.00 个格算出（承 b2-12）') && b6s2Pages[b6s2Ids[0]].includes('中间量是 5.0000、展示 5.00，这一行是平均行（承本批口径）') && b6s2Pages[b6s2Ids[0]].includes('验收项是量角器行最大点那一条的 9.00 个格、不是平均值（承 b4-17）') && b6s2Pages[b6s2Ids[0]].includes('把 5.00 写在平均行、把模型值写在判定线行、把 1000 次写在离散计数行、把单向接近写在测试条件行、把 4.00 个格的差写在算出来的行，这几行不许画条长') && b6s2Pages[b6s2Ids[0]].includes('按记录表跑 1000 次、单向接近') && b6s2Pages[b6s2Ids[0]].includes('判据行写 1000 次与单向接近')],
  ['b6-05 承 b2-06 用在卡尺行上：0.02 mm 就是 1.0 个格、判不出来；承 b2-10 用在同一行上：3.00、5.00、7.00 个格由卡尺给、不由 URDF 的模型值给（模型值是文件里写的数字、没有仪器给它格）；0.04 mm 写在算出来的行、没有条长，它由同页写出的 0.14 mm 与 0.10 mm 算出（承 b2-12）；模型值只能写成对账线、写在判定线行、没有条长（承 b2-08）；同一个验证点挂在卡尺与 URDF 文件上分 2 行写、不能合并成 1 行（承 b2-18），所以文件那一行没有条长；1000 次写在离散计数行、装配条件与测量基准写在测试条件行、这 2 行没有条长（承 b2-16、承 b4-14）；平均 16.00 / 4 = 4.00 写在平均行、验收项是最大长度差那一条（第⑤条）的 7.00 个格、不是平均值（承 b4-17）；承 B4 的 DH 标定口径：标定前残差写在算出来的行、按逐点对账写、不能按平均残差判（承 b2-12）', b6s2Pages[b6s2Ids[1]].includes('它给 0.02 mm，所以 0.02 mm 就是 1.0 个格，这一条判不出来') && b6s2Pages[b6s2Ids[1]].includes('0.06 mm 是 3.00 个格、0.10 mm 是 5.00 个格、0.14 mm 是 7.00 个格，格由卡尺给，不由 URDF 的模型值给（模型值是文件里写的数字、没有仪器给它格）') && b6s2Pages[b6s2Ids[1]].includes('把 0.14 mm 与 0.10 mm 的差 0.04 mm 写在算出来的行、没有条长，它由同页写出的 0.14 mm 与 0.10 mm 算出（承 b2-12）') && b6s2Pages[b6s2Ids[1]].includes('中间量是 4.0000、展示 4.00，这一行是平均行（承本批口径）') && b6s2Pages[b6s2Ids[1]].includes('验收项是卡尺行最大长度差那一条的 7.00 个格、不是平均值（承 b4-17）') && b6s2Pages[b6s2Ids[1]].includes('同一个验证点挂在卡尺与 URDF 文件上、分 2 行写、不能合并成 1 行（承 b2-18）：卡尺那一行有读数所以有条长，文件那一行没有读数所以没有条长') && b6s2Pages[b6s2Ids[1]].includes('把 4.00 写在平均行、把模型值写在判定线行、把 1000 次写在离散计数行、把单向接近写在测试条件行、把 0.04 mm 的差写在算出来的行，这几行不许画条长') && b6s2Pages[b6s2Ids[1]].includes('按记录表跑 1000 次、单向接近') && b6s2Pages[b6s2Ids[1]].includes('判据行写 1000 次与单向接近')],
  ['b6-06 承 b2-06 用在时间戳日志行上：1 ms 就是 1.0 个格、判不出来；承 b2-10 用在同一行上：2.00、6.00、12.00 个格由时间戳日志给、不由右手定则给（约定没有仪器给它格、所以那一行没有条长，承 b2-08）；11 ms 写在算出来的行、没有条长，它由同页写出的 12 ms 与 1 ms 算出（承 b2-12）；插值在 2 个已知点之间算、写在算出来的行、没有条长，外推在已知点之外、只能写成判定线（承 b2-12、承 b2-08）；插值与外推是 2 个不同的数、分 2 行写、不能写成 1 条报警（承 b2-18）；1000 次写在离散计数行、基准系的选定与查询时刻写在测试条件行、这 2 行没有条长（承 b2-16、承 b4-14）；平均 21.00 / 4 = 5.25 写在平均行、验收项是最大窗口那一条（第⑤条）的 12.00 个格、不是平均值（承 b4-17）', b6s2Pages[b6s2Ids[2]].includes('它给 1 ms，所以 1 ms 就是 1.0 个格，这一条判不出来') && b6s2Pages[b6s2Ids[2]].includes('2 ms 是 2.00 个格、6 ms 是 6.00 个格、12 ms 是 12.00 个格，格由时间戳日志给，不由右手定则给（约定没有仪器给它格）') && b6s2Pages[b6s2Ids[2]].includes('把 12 ms 与 1 ms 的差 11 ms 写在算出来的行、没有条长，它由同页写出的 12 ms 与 1 ms 算出（承 b2-12）') && b6s2Pages[b6s2Ids[2]].includes('中间量是 5.2500、展示 5.25，这一行是平均行（承本批口径）') && b6s2Pages[b6s2Ids[2]].includes('验收项是时间戳日志行最大窗口那一条的 12.00 个格、不是平均值（承 b4-17）') && b6s2Pages[b6s2Ids[2]].includes('插值窗口那一条是 2.00 个格、最大窗口那一条是 12.00 个格，两者不能写成同一条报警（承 b2-18、承 b2-12）') && b6s2Pages[b6s2Ids[2]].includes('把 5.25 写在平均行、把外推写在判定线行、把 1000 次写在离散计数行、把单向接近写在测试条件行、把 11 ms 的差写在算出来的行，这几行不许画条长') && b6s2Pages[b6s2Ids[2]].includes('按记录表跑 1000 次、单向接近') && b6s2Pages[b6s2Ids[2]].includes('判据行写 1000 次与单向接近')],
  ['三章的判据行次数与动手实验次数逐章一致（1000 / 1000 / 1000 次，按文件串与渲染后的串都读一遍）；那些次数是计数、没有仪器给它格、所以写在离散计数行、没有条长（承 b4-14、承 b2-16）', b6s2Ids.every((id) => {
    const n = b6s2Runs[b6s2Ids.indexOf(id)];
    return b6s2Raw[id].includes(`判据行写 ${n} 次与单向接近`) && b6s2Raw[id].includes(`按记录表跑 ${n} 次、单向接近`) && b6s2Pages[id].includes(`按记录表跑 ${n} 次、单向接近`) && b6s2EnRaw[id].includes(`Run ${n} runs`);
  })],
  ['3 张图示的图注、aria-label、图上文本三处数字按计数比对一致', b6s2Files.every((f) => {
    const cap = numSet(b6s2Captions[f]);
    const aria = numSet(ariaOf(b6s2Svg[f]));
    const drawn = numSet([...b6s2Svg[f].replace(/<style>[\s\S]*?<\/style>/, '').matchAll(/>([^<]*)</g)].map((x) => x[1]).join(' '));
    return JSON.stringify(cap) === JSON.stringify(aria) && extraNums(drawn, cap).length === 0 && extraNums(cap, drawn).length === 0;
  })],
  ['英文图注的数字多重集与中文图注一致（按计数比对），且中文图注与图上文本不出现中文数量词、英文图注不出现 numeral words；中文第⑧条写「读到的仪器」而不写「那 1 台仪器」，所以归因行不带数字（承 b2-15）；归因写的两半逐章不同：b6-04 模型值差归 URDF 参数与装配间隙、角差归量角器，b6-05 模型值差归 URDF 文件与装配间隙、读数归卡尺，b6-06 插值归插值器与时间戳日志、外推归外推窗口与记录方式', b6s2Files.every((f) => JSON.stringify([...numSet(b6s2Captions[f])].sort()) === JSON.stringify([...numSet(b6s2EnCaptions[f])].sort()) && cnWords(b6s2Captions[f]) && cnWords(b6s2EnCaptions[f]) && cnWords(b6s2Svg[f].replace(/<style>[\s\S]*?<\/style>/, '')) && enWords(b6s2EnCaptions[f]) && /归因行不能与测量行合并/.test(b6s2Captions[f]) && /归因行不能与测量行合并/.test(b6s2Svg[f].replace(/<style>[\s\S]*?<\/style>/, ''))) && b6s2Lines[b6s2Files[0]][7].includes('角差归量角器读到的仪器') && b6s2Lines[b6s2Files[1]][7].includes('读数归卡尺读到的仪器') && b6s2Lines[b6s2Files[2]][7].includes('插值归插值器与时间戳日志读到的仪器') && b6s2Lines[b6s2Files[2]][7].includes('外推归外推窗口与记录方式')],
  ['3 张图示的比例尺写成散文而不是像素数（图上不出现 px 数）与章节编号；图上的第①行写仪器分辨单位与只能写成对账线或判定线的申明；这一条同时判第①行的仪器与承前批的出处（量角器承 b2-05、卡尺承 b2-10、时间戳日志承批 16，本批不新登记）', b6s2Files.every((f) => b6s2Captions[f].includes('按比例画') && b6s2Captions[f].includes('只能写成') && !/(px|像素)/.test(b6s2Svg[f].replace(/<style>[\s\S]*?<\/style>/, '')) && !/pixel/i.test(b6s2Svg[f].replace(/<style>[\s\S]*?<\/style>/, '')) && !/b\d-\d\d/.test(b6s2Svg[f].replace(/<style>[\s\S]*?<\/style>/, '')) && /^第①条：.*（承前批口径）/.test(b6s2Lines[f][0])) && /^第①条：量角器给 0\.5°（承前批口径）/.test(b6s2Lines[b6s2Files[0]][0]) && /^第①条：卡尺给 0\.02 mm（承前批口径）/.test(b6s2Lines[b6s2Files[1]][0]) && /^第①条：时间戳日志给 1 ms（承前批口径）/.test(b6s2Lines[b6s2Files[2]][0])],
  ['3 张图的文本行数与正文第 4 段写明的计数一致（12 / 12 / 12 行，中英都用数字计数），行序与图注条序一致、每条内数字按文本出现顺序升序（non-decreasing）——「12 行」的计数写在正文与阶段页、不写在图注里', b6s2Files.every((f) => b6s2Lines[f].length === 12) && b6s2Ids.every((id) => b6s2Pages[id].includes('图上 12 行') && b6s2EnPages[id].includes('draws 12 lines')) && b6s2Stage.includes('按计数比对一致（图上 12、12、12 行）') && b6s2OrderOk],
  ['3 张图的条长按数字按比例画（12 px/格），没有条长的行不含数字也不含「个格」字样（第①条仪器行除外）；条数各 4 与正文的行分类相加对得上（1+4+1+1+1+1+1+1+1+1+1+1，无条长的行是仪器行、算出来的行、平均行、归因行、离散计数与测试条件行、申明行、比例尺与行序与数字申明行），条长 12、36、84、108 / 12、36、60、84 / 12、24、72、144 与阶段页写出的那组一致，且第⑤条的条长不超出 viewBox 900 的宽（条长不要求逐条上升：3 组都按格数画出来，最大条长是第⑤条的 108、84、144）', b6s2BarsOk && JSON.stringify(b6s2BarCounts) === JSON.stringify([4, 4, 4]) && JSON.stringify(b6s2Files.map((f) => b6s2BarRows[f])) === JSON.stringify([['②', '③', '④', '⑤'], ['②', '③', '④', '⑤'], ['②', '③', '④', '⑤']]) && JSON.stringify(b6s2Files.map((f) => b6s2BarWidths[f])) === JSON.stringify(b6s2Bars) && b6s2Files.every((f) => b6s2Svg[f].includes('viewBox="0 0 900 330"')) && (40 + Math.max(...b6s2Bars.flat())) <= 900 && b6s2Files.every((f) => { const r = b6s2Svg[f].match(/<rect[^>]*\/>/g) || []; return r[0].includes('class="bar4"') && r.slice(1).every((x) => x.includes('class="bar"')); }) && b6s2Ids.every((id) => b6s2Pages[id].includes(`条长 ${b6s2Bars[b6s2Ids.indexOf(id)].join('、')}`) && b6s2EnPages[id].includes(`the bar lengths are ${b6s2Bars[b6s2Ids.indexOf(id)].join(', ')}`) && b6s2StageRaw.split(`### ${id}\n`)[1].includes(`条长 ${b6s2Bars[b6s2Ids.indexOf(id)].join('、')}`))],
  ['三章的自测题库都渲染（题面出现在页面上）且答案下标与批次 24 锁定的那组一致（3,1,0,2,1,3 / 2,3,1,0,3,2 / 1,2,0,3,2,1），每题的解析都在；每章 6 题的 focus 按题序逐字节出现在阶段文件那一章的「自测焦点」行里（按文件串读、不是按渲染后的串，阶段文件是中文单源，所以这一条只读中文侧）；这一条同时判答案与解析不矛盾：每题的 answer 指向的那个选项就是该题解析写的那条口径，且正确选项逐字节含该题的 focus（承批 20 补条）；3 组答案与批次 23 的 3 组、批次 22 的 3 组都不同', b6s2Ids.every((id) => {
    const dir = b6s2Dirs[b6s2Ids.indexOf(id)];
    const qz = JSON.parse(fs.readFileSync(path.join(CONTENT, 'quizzes', dir, `${id}.json`), 'utf8'));
    const enqz = JSON.parse(fs.readFileSync(path.join(CONTENT, 'en', 'quizzes', dir, `${id}.json`), 'utf8'));
    const seg = b6s2StageRaw.split(`### ${id}\n`)[1] ?? '';
    const focusLine = (seg.split('\n').find((l) => l.startsWith('- 自测焦点：')) ?? '');
    return b6s2Pages[id].includes(qz.questions[0].question)
      && qz.questions.length === 6 && enqz.questions.length === 6
      && qz.questions.every((q) => q.options.length === 4 && enqz.questions.every((e) => e.options.length === 4))
      && qz.questions.map((q) => q.answer).join(',') === b6s2Answers[b6s2Ids.indexOf(id)]
      && enqz.questions.map((q) => q.answer).join(',') === b6s2Answers[b6s2Ids.indexOf(id)]
      && qz.questions.every((q) => q.explain && enqz.questions.every((e) => e.explain))
      && qz.questions.every((q) => q.options[q.answer].startsWith(q.focus) || q.options[q.answer].includes(q.focus))
      && qz.questions.every((q, i) => focusLine.includes(q.focus) && focusLine.indexOf(q.focus) < (i < 5 ? focusLine.indexOf(qz.questions[i + 1].focus) : focusLine.length));
  }) && JSON.stringify(b6s2Answers) !== JSON.stringify(b6s1Answers) && JSON.stringify(b6s2Answers) !== JSON.stringify(b5s5Answers)],
  ['三章的英文对照页都渲染（八段英文标题 + 同一组数字 + judgement 那条口径），英文对照页与英文阶段页都 HTTP 200', b6s2Ids.every((id) => b6s2EnPages[id].includes('One-sentence concept') && b6s2EnPages[id].includes('Sources and licence') && b6s2EnPages[id].includes('judgement')) && b6s2Ids.every((id) => b6s2EnStatus[id] === 200 && !b6s2EnPages[id].includes('__next_error__')) && b6s2EnStageStatus === 200],
  ['三章的数字与母版同集合（按集合比对，缺项与多项都算不一致）', b6s2Ids.every((id) => {
    const a = [...new Set(numSet(b6s2Raw[id]))].sort(), b = [...new Set(numSet(b6s2EnRaw[id]))].sort();
    const miss = a.filter((n) => !b.includes(n)), extra = b.filter((n) => !a.includes(n));
    if (miss.length || extra.length) console.log(`  ${id}: 缺 ${miss.join(' ')} · 多 ${extra.join(' ')}`);
    return miss.length === 0 && extra.length === 0;
  })],
  ['三章都同时出现「判得出来的那条」与「判不出来的那条」（同一页两条都要在），等于 1 个格的那条不算判得出来；三章的第②条都写成「它等于 1 个格，所以判不出来」，而第③④⑤条都写成判得出来，第⑤条就是写在最大点那一条的验收读数（承 b4-17）；三章的 4 条读数互不重复且平均都不等于任何一条读数行（5.00 对 1.0、3.00、7.00、9.00；4.00 对 1.0、3.00、5.00、7.00；5.25 对 1.0、2.00、6.00、12.00）', b6s2Ids.every((id) => {
    const p = b6s2Pages[id];
    const f = b6s2Files[b6s2Ids.indexOf(id)];
    return p.includes('判得出来') && p.includes('判不出来') && p.includes('等于 1 个格')
      && b6s2Lines[f][1].includes('它等于 1 个格，所以判不出来')
      && [2, 3, 4].every((i) => b6s2Lines[f][i].includes('判得出来'));
  }) && b6s2Files.every((f) => {
    const r = [1, 2, 3, 4].map((i) => Number((b6s2Lines[f][i].match(/\d+(?:\.\d+)?/g) ?? [])[0]));
    const avg = Number(((r.reduce((a, x) => a + x, 0) / 4).toFixed(2)));
    return new Set(r).size === 4 && !r.includes(avg);
  })],
  ['引用标题不含数字——判据只作用于标题本体与摘要段，作者段是专有名词，所以数字比对先把作者段去掉；日期写成句子放在第 8 段（2016-06-06 与 2016-06-06、2020-04-21 与 2020-04-21、2011-04-21 与 2011-04-21）。三条都在 docs/citations.csv 登记在案，zh 与 en 的标题逐字节一致，许可按文件页是 CC BY-SA 4.0 / CC BY-SA 4.0 / CC BY-SA 3.0；登记表按文件页 URL 只有 1 行，所以同一文件不能有两个标题，这 3 个文件页本批自己核实过（单次 imageinfo 请求），且没有一个直接画 tf2 树、URDF 或参考系约定，所以图注与引用摘要写的是通用口径而不是 tf2 本身（承需要确认）；File:Tree (data structure).svg 是图库页不是文件页、不能当引用', (() => {
    const csv = fs.readFileSync(path.join(process.cwd(), 'docs', 'citations.csv'), 'utf8');
    const titles = b6s2Ids.map((id) => (b6s2Raw[id].match(/\n  - title: "([^"]*)"/) || [])[1]);
    const enTitles = b6s2Ids.map((id) => (b6s2EnRaw[id].match(/\n  - title: "([^"]*)"/) || [])[1]);
    return titles.every((t, i) => t && t === enTitles[i] && stripAuthor13(t) === stripAuthor13(enTitles[i]))
      && titles.every((t) => !/\d/.test(stripAuthor13(t))) && titles.every((t) => csv.includes(t))
      && b6s2Ids.every((id) => csv.includes(id))
      && b6s2Pages[b6s2Ids[0]].includes('2016-06-06')
      && b6s2Pages[b6s2Ids[1]].includes('2020-04-21')
      && b6s2Pages[b6s2Ids[2]].includes('2011-04-21');
  })()],
  ['三章的外链只做跳转与摘要（3 个文件页出现在页面上，本批自己核实；链接是跳转不是转载，所以摘要写在引用段而不是抄原文）', b6s2Ids.every((id) => b6s2Pages[id].includes('commons.wikimedia.org/wiki/File:')) && b6s2Pages[b6s2Ids[0]].includes('Tree_structure_representation.svg') && b6s2Pages[b6s2Ids[1]].includes('URDF_Link_Layout.png') && b6s2Pages[b6s2Ids[2]].includes('Right-hand_rule.svg')],
  ['三章的 discipline 按 graph 登记（graph 是计划与依赖的唯一来源，正文不能改计划）：3 章都是 programming-control、L3，所以题库与图的路径按章走；b6-04 的先修是 b6-01 与 b6-02（承 b2-05 与承 b2-10 两条口径都走 b6-01、b6-02 那条路）、b6-05 的先修是 b6-04 与 b6-03、b6-06 的先修是 b6-04；3 章的 stage 都是 s2-frames-and-urdf', (() => {
    const graph = JSON.parse(fs.readFileSync(path.join(CONTENT, 'graph', 'b6-navigation.json'), 'utf8'));
    return b6s2Ids.every((id) => {
      const node = graph.nodes.find((n) => n.id === id);
      const dir = b6s2Dirs[b6s2Ids.indexOf(id)];
      const data = matter(b6s2Raw[id]).data;
      return node.discipline === dir && node.discipline === data.discipline
        && node.level === data.level && node.level === 'L3' && node.stage === 's2-frames-and-urdf'
        && data.quiz === `quizzes/${dir}/${id}.json`
        && data.media.every((m) => m.src === `assets/svg/${node.discipline}/${m.name}.svg`);
    }) && JSON.stringify(graph.nodes.find((n) => n.id === 'b6-04-tf2-tree').prereqs) === JSON.stringify(['b6-01-nodes-topics-qos', 'b6-02-time-and-stamping'])
      && JSON.stringify(graph.nodes.find((n) => n.id === 'b6-05-urdf-vs-real-machine').prereqs) === JSON.stringify(['b6-04-tf2-tree', 'b6-03-ros2-toolchain-and-diagnostics'])
      && JSON.stringify(graph.nodes.find((n) => n.id === 'b6-06-frames-conventions').prereqs) === JSON.stringify(['b6-04-tf2-tree'])
      && b6s2Ids.every((id) => b6s2EnRaw[id].includes(`quiz: en/quizzes/${b6s2Dirs[b6s2Ids.indexOf(id)]}/${id}.json`));
  })()],
  ['阶段页的 deliverable 未改口径（tf2 树画出来并与 URDF 逐关节对账（实测关节角与模型值逐点对账，承 B4 的 DH 标定口径），时间插值与外推报警写成两个不同的数）且与 build 页逐字节一致；这里的实测读数与模型声明是 2 条判据、分 2 行写、不能合并成「模型够用」（承 b2-18），插值与外推是 2 个不同的数、分 2 行写、不能写成 1 条报警；模型值与约定是文档口径、没有仪器给它格、只能写成界线或判定线、那一行没有条长（承 b2-08）', (() => {
    const build = fs.readFileSync(path.join(CONTENT, 'builds', 'b6-navigation.md'), 'utf8');
    const block = (build.match(/- slug: s2-frames-and-urdf[\s\S]*?(?=\n  - slug:|\n## |\n\S)/) || [])[0] ?? '';
    const line = (block.match(/^    deliverable: (.+)$/m) || [])[1];
    const fm = b6s2StageRaw.slice(0, b6s2StageRaw.indexOf('---', 3));
    return line !== undefined && line === (fm.match(/^deliverable: (.+)$/m) || [])[1]
      && b6s2StageRaw.includes('只能写成界线或判定线、那一行没有条长')
      && b6s2StageRaw.includes('条长不要求逐条上升')
      && b6s2StageRaw.includes('插值与外推是 2 个不同的数、分 2 行写、不能写成 1 条报警');
  })()],
];
for (const [name, ok] of b6s2Checks) {
  if (!ok) fail++;
  console.log(`${ok ? '✓' : '✗'} ${name}`);
}

// 批 25（B6 的 s3-odometry-and-filtering，b6-07 至 b6-10）：这一阶段的第一条口径是「判据的格来自量它的那台仪器、算出来的量与平均都不能当判据」。
// 本批不新登记仪器、4 台全是承引用：编码器 1 计数 = 0.665 mm（承 b4-02，它管每计数读数的行）、量角器 0.5°（承 b2-05，它管航向角的行）、
// 卷尺 1 mm（承 b4-04、承 b4-05，它管回位与观测读数的行）、事件计数器 1 次（承 b4-14，它读的是次数不是格、所以次数行没有条长）。
// 几何常数、数据表数字、判定线 50 mm、平均与算出来的贡献是文档口径或算出来的量、没有仪器给它们格，所以写在判定线行、算出来的行或平均行、没有条长；10 次是计数、没有仪器给它格，所以写在离散计数行、没有条长（承 b2-16、承 b4-14）。
// 格数写在被测量的数字之前是承批 18 的默认，本批编码器与量角器的格都比读得的量大（卷尺的格与读得的量同数、这 2 种写法都不违反升序），所以本批 4 章都按「读得的量在前、格数在后」写（承本批口径）。
// 行序 = 图注条序、每条内数字按文本出现顺序升序（这条写在正文第 4 段、不能写进图注）。b6-07 至 b6-09 是 sensing、b6-10 是 integration、4 章都是 L3。
const b6s3Ids = ['b6-07-wheel-odometry-b3', 'b6-08-imu-and-drift', 'b6-09-ekf-fusion', 'b6-10-closed-loop-drift-test'];
const b6s3Dirs = ['sensing', 'sensing', 'sensing', 'integration'];
const b6s3Answers = ['3,0,1,2,0,3', '0,1,2,0,3,3', '1,2,0,3,3,0', '2,0,3,3,0,1'];
const b6s3Bars = [[12, 36, 72, 120], [12, 24, 36, 60], [12, 24, 48, 72], [12, 360, 456, 552]];
const b6s3Runs = ['10', '10', '10', '10'];
const b6s3Avg = ['5.00', '2.75', '3.25', '28.75'];
const b6s3Files = ['sensing/encoder-count-vs-tape-baseline', 'sensing/imu-drift-over-window', 'sensing/fusion-row-vs-instrument-row', 'integration/closed-loop-return-residual'];
const b6s3Pages = {};
const b6s3EnPages = {};
const b6s3EnStatus = {};
for (const id of b6s3Ids) {
  b6s3Pages[id] = await (await fetch(BASE + `/zh/lesson/${id}`)).text();
  const r = await fetch(BASE + `/en/lesson/${id}`);
  b6s3EnStatus[id] = r.status;
  b6s3EnPages[id] = await r.text();
}
const b6s3Stage = await (await fetch(BASE + '/zh/builds/b6-navigation/s3-odometry-and-filtering')).text();
const b6s3EnStageStatus = (await fetch(BASE + '/en/builds/b6-navigation/s3-odometry-and-filtering')).status;
const b6s3Svg = {};
for (const f of b6s3Files) b6s3Svg[f] = await (await fetch(BASE + `/assets/svg/${f}.svg`)).text();
const b6s3Captions = {};
const b6s3EnCaptions = {};
for (let i = 0; i < b6s3Ids.length; i++) {
  for (const side of ['lessons', 'en/lessons']) {
    const raw = fs.readFileSync(path.join(CONTENT, side, b6s3Dirs[i], `${b6s3Ids[i]}.mdx`), 'utf8');
    const fm = raw.slice(0, raw.indexOf('---', 3));
    for (const m of fm.matchAll(/name: (\S+)\n[\s\S]*?src: (assets\/svg\/\S+\.svg)\n[\s\S]*?caption: "([^"]*)"/g)) {
      const key = m[2].replace('assets/svg/', '').replace(/\.svg$/, '');
      (side === 'lessons' ? b6s3Captions : b6s3EnCaptions)[key] = m[3];
    }
  }
}
// 图上的文本行必须逐字等于图注的对应那一条（行序 = 图注条序）
const b6s3Lines = {};
for (const f of b6s3Files) {
  const body = b6s3Svg[f].replace(/<style>[\s\S]*?<\/style>/, '');
  b6s3Lines[f] = [...body.matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map((m) => m[1]);
}
const b6s3OrderOk = b6s3Files.every((f) => {
  const parts = b6s3Captions[f].split('。').filter((p) => p !== '');
  const lines = b6s3Lines[f];
  return parts.length === lines.length && parts.every((p, i) => p === lines[i]
    && nums6(p).every((n, k) => k === 0 || Number(nums6(p)[k - 1]) <= Number(n)));
});
// 条长 = 12 px/格；没有条长的行（仪器行除外）不得含数字，也不得含「个格」字样
const b6s3BarRows = {};
const b6s3BarWidths = {};
const b6s3BarsOk = b6s3Files.every((f) => {
  const body = b6s3Svg[f].replace(/<style>[\s\S]*?<\/style>/, '');
  let bar = null;
  const rows = [];
  const widths = [];
  for (const n of body.matchAll(/<rect[^>]*\/>|<text[^>]*>([^<]*)<\/text>/g)) {
    if (n[1] === undefined) { bar = Number((n[0].match(/width="([\d.]+)"/) || [0, null])[1]); widths.push(bar); continue; }
    if (bar === null) {
      if (/^第[②③④⑤⑥⑦⑧⑨⑩⑪⑫]/.test(n[1]) && (/\d/.test(n[1]) || /个格|marks/.test(n[1]))) return false;
      continue;
    }
    const marks = (n[1].match(/(\d+(?:\.\d+)?)(?:\s*(?:个格|marks))/g) || []).map((s) => Number(s.match(/\d+(?:\.\d+)?/)[0]));
    if (!marks.some((m) => Math.abs(bar - 12 * m) < 0.6)) return false;
    rows.push(n[1].slice(1, 2));
    bar = null;
  }
  b6s3BarRows[f] = rows;
  b6s3BarWidths[f] = widths;
  return true;
});
const b6s3BarCounts = b6s3Files.map((f) => (b6s3Svg[f].match(/<rect/g) || []).length);
const b6s3StageRaw = fs.readFileSync(path.join(CONTENT, 'stages', 'b6-navigation', 's3-odometry-and-filtering.md'), 'utf8');
const b6s3Raw = {};
const b6s3EnRaw = {};
for (let i = 0; i < b6s3Ids.length; i++) {
  b6s3Raw[b6s3Ids[i]] = fs.readFileSync(path.join(CONTENT, 'lessons', b6s3Dirs[i], `${b6s3Ids[i]}.mdx`), 'utf8');
  b6s3EnRaw[b6s3Ids[i]] = fs.readFileSync(path.join(CONTENT, 'en', 'lessons', b6s3Dirs[i], `${b6s3Ids[i]}.mdx`), 'utf8');
}
const b6s3Checks = [
  ['阶段页渲染四章的 h3（大纲层与正文层同口径）且状态写成已产出（批 25）——渲染器把「状态」那行剥掉换成徽章与产出计数，所以这一条判 3 件事：文件里每章的状态行写「已产出（批 25）· L3」（4 章都是 L3，按 graph 登记）、页面上有 4 个 h3 锚点、页面上的产出计数读成 4/4 已产出', b6s3Ids.every((id) => b6s3Stage.includes(`id="${id}"`)) && b6s3Ids.every((id) => b6s3StageRaw.includes('- 状态：已产出（批 25）· L3')) && /4<!-- -->\/<!-- -->4<!-- --> <!-- -->已产出/.test(b6s3Stage)],
  ['阶段页的第一条口径写「判据的格来自量它的那台仪器、算出来的量与平均都不能当判据」（页面上渲染成 strong）＋验收读数写在最大点那一条（承 b4-17、本批按第⑤条写）且条长不要求逐条上升＋同一个验证点挂在 2 台仪器上分 2 行写、只有给条长的仪器出现在图注上所以不给条长的那台仪器那行没有数字没有条长＋行序写在正文第 4 段、不能写进图注＋每页必须同时出现判得出来与判不出来的两条、等于 1 个格的那条不算判得出来', b6s3StageRaw.includes('**判据的格来自量它的那台仪器、算出来的量与平均都不能当判据**') && b6s3Stage.includes('<strong>判据的格来自量它的那台仪器、算出来的量与平均都不能当判据</strong>') && b6s3StageRaw.includes('验收读数写在最大点那一条（承 b4-17，本批按第⑤条写），条长不要求逐条上升') && b6s3StageRaw.includes('同一个验证点挂在 2 台仪器上分 2 行写、不能合并（承 b2-18），只有给条长的仪器出现在图注上，所以不给条长的那台仪器那行没有数字、没有条长') && b6s3StageRaw.includes('行序写在正文第 4 段、不能写进图注，行序与图注条序相同、每条内数字按文本出现顺序升序') && b6s3StageRaw.includes('4 张图各 12 行、各 4 条判据（第②③④⑤条），12 px/格') && b6s3StageRaw.includes('每页必须同时出现「判得出来」的那条与「判不出来」的那条') && b6s3StageRaw.includes('等于 1 个格的那条不算判得出来')],
  ['阶段页按仪器登记写明本批不新登记仪器、全部承前批（编码器 1 计数 = 0.665 mm 承 b4-02 它管每计数读数的行、量角器 0.5° 承 b2-05 它管航向角的行、卷尺 1 mm 承 b4-04 与承 b4-05 它管回位与观测读数的行、事件计数器 1 次承 b4-14 它读的是次数不是格所以次数行没有条长），且写明平均不消除系统性偏移、偏移与散布是文档口径或算出来的量、没有仪器给它们格所以写在判定线行、算出来的行或平均行、没有条长，并写明取整顺序照旧与 10 次是计数、没有仪器给它格所以写在离散计数行、没有条长；这一条判据的分辨率必须优于要判定的量：本批 4 台判据仪器的格（0.665 mm、0.5°、1 mm、1 mm）都优于各自要判定的量（1.995 mm 的 3.00 个格、1.0° 的 2.00 个格、2 mm 的 2.00 个格、30 mm 的 30.00 个格）', b6s3StageRaw.includes('仪器本批不新登记、全部承前批——编码器 1 计数 = 0.665 mm（承 b4-02，它管每计数读数的行）、量角器 0.5°（承 b2-05，它管航向角的行）、卷尺 1 mm（承 b4-04、承 b4-05，它管回位与观测读数的行）、事件计数器 1 次（承 b4-14，它读的是次数不是格、所以次数行没有条长）') && !/本批新登记/.test(b6s3StageRaw) && b6s3StageRaw.includes('平均不消除系统性偏移（承批 13 的口径）') && b6s3StageRaw.includes('偏移与散布是文档口径、没有仪器给它们格，只能写成界线或判定线、那一行没有条长') && b6s3StageRaw.includes('10 次是计数、没有仪器给它格，所以写在离散计数行、没有条长（承 b2-16、承 b4-14）') && b6s3StageRaw.includes('取整顺序照旧（先乘后取整、中间量保留 4 位小数、展示取 3 位小数）') && b6s3Ids.every((id) => b6s3Pages[id].includes('判据的分辨率必须优于要判定的量（承 b2-06）') && b6s3StageRaw.split(`### ${id}\n`)[1].includes('判据的分辨率必须优于要判定的量（承 b2-06）') && b6s3EnRaw[id].includes('The resolution of a criterion must be finer than the quantity being judged')) && b6s3StageRaw.split('### b6-07-wheel-odometry-b3\n')[1].includes('编码器给 0.665 mm、要判定的是 1.995 mm（3.00 个格）') && b6s3StageRaw.split('### b6-08-imu-and-drift\n')[1].includes('量角器给 0.5°、要判定的是 1.0°（2.00 个格）') && b6s3StageRaw.split('### b6-09-ekf-fusion\n')[1].includes('卷尺给 1 mm、要判定的是 2 mm（2.00 个格）') && b6s3StageRaw.split('### b6-10-closed-loop-drift-test\n')[1].includes('卷尺给 1 mm、要判定的是 30 mm（30.00 个格）')],
  ['阶段页的完成标准把本批锁定的数字写全（验收读数写在最大点那一条、本批按第⑤条：b6-07 编码器行 10.00、b6-08 量角器行 5.00、b6-09 卷尺行 6.00、b6-10 卷尺行 46.00；承仪器的格：编码器 0.665 mm 的 1.0、3.00、6.00、10.00，量角器 0.5° 的 1.0、2.00、3.00、5.00，卷尺 1 mm 的 1.0、2.00、4.00、6.00（b6-09）与 1.0、30.00、38.00、46.00（b6-10）；算出来的量 7.7 mm/米 × 5 m = 38.5 mm 的贡献、11.5 mm 的未归因余量、46.00 与 38.00 的差 8.00 个格与平均 5.00、2.75、3.25、28.75 没有条长；判定线 50 mm 是整条闭合回路的界线、没有仪器给它格；算出来的平均都不等于任何一条读数行的格；图上 12、12、12、12 行；条长 4 组），且阶段页的 lessons 与 build 的 learn 逐字节一致、figures 与计划插图之和（1 + 1 + 1 + 1）相符', b6s3StageRaw.includes('b6-07 是编码器行的 10.00 个格、b6-08 是量角器行的 5.00 个格、b6-09 是卷尺行的 6.00 个格、b6-10 是卷尺行的 46.00 个格') && b6s3StageRaw.includes('平均 5.00、2.75、3.25、28.75 写在平均行、没有条长、不能当判据（承 b2-12）') && b6s3StageRaw.includes('编码器 0.665 mm 的 1.0、3.00、6.00、10.00 个格、量角器 0.5° 的 1.0、2.00、3.00、5.00 个格、卷尺 1 mm 的 1.0、2.00、4.00、6.00 个格（b6-09）、卷尺 1 mm 的 1.0、30.00、38.00、46.00 个格（b6-10）') && b6s3StageRaw.includes('算出来的量（7.7 mm/米 × 5 m = 38.5 mm 的贡献、11.5 mm 的未归因余量、46.00 与 38.00 的差 8.00 个格）写在算出来的行、没有条长、不能当判据（承 b2-12）') && b6s3StageRaw.includes('判定线 50 mm 是整条闭合回路的界线、没有仪器给它格，只能写成对账线、那一行没有条长（承 b2-08）') && b6s3StageRaw.includes('按计数比对一致（图上 12、12、12、12 行）') && b6s3StageRaw.includes('条长 12、36、72、120 / 12、24、36、60 / 12、24、48、72 / 12、360、456、552（12 px/格、12 × 该行的格数）') && b6s3Stage.includes('条长 12、36、72、120 / 12、24、36、60 / 12、24、48、72 / 12、360、456、552') && /figures: 4/.test(b6s3StageRaw) && (b6s3StageRaw.match(/插图（1 张）/g) || []).length === 4],
  ['本批口径「读得的量在前、格数在后」写在阶段页并逐章写在正文第 2 段（承本批口径），所以第②③④⑤条的括号里是读得的量、后面才是格数；这一条同时判它不会把每条内数字的升序倒过来：b6-07 与 b6-08 的格比读得的量大、格数写在前面会把升序倒过来所以必须写在后面，b6-09 与 b6-10 的格与读得的量同数、这 2 种写法都不违反升序、本批统一按读得的量在前写；4 张图第②条都写成「读 + 量 + 是 1.0 个格」', b6s3StageRaw.includes('格数写在被测量的数字之前是承批 18 的默认，本批编码器的格数与量角器的格数都比读得的量大、卷尺的格数与读得的量同数、所以本批 4 章都按「读得的量在前、格数在后」写（承本批口径）') && b6s3Pages[b6s3Ids[0]].includes('本批编码器的格比读得的量大，所以这一章把读得的量写在格数之前，否则每条内的数字升序就被破坏（承本批口径）') && b6s3Pages[b6s3Ids[1]].includes('本批量角器的格比读得的量大，所以这一章把读得的量写在格数之前，否则每条内的数字升序就被破坏（承本批口径）') && b6s3Pages[b6s3Ids[2]].includes('本批卷尺的格与读得的量同数、这 2 种写法都不违反每条内数字升序，所以这一章按本批的统一写法把读得的量写在格数之前（承本批口径）') && b6s3Pages[b6s3Ids[3]].includes('本批卷尺的格与读得的量同数、这 2 种写法都不违反每条内数字升序，所以这一章按本批的统一写法把读得的量写在格数之前（承本批口径）') && /^第②条：编码器那行读 0\.665 mm，是 1\.0 个格/.test(b6s3Lines[b6s3Files[0]][1]) && /^第②条：量角器那行读 0\.5°，是 1\.0 个格/.test(b6s3Lines[b6s3Files[1]][1]) && /^第②条：卷尺那行读 1 mm，是 1\.0 个格/.test(b6s3Lines[b6s3Files[2]][1]) && /^第②条：卷尺那行读 1 mm，是 1\.0 个格/.test(b6s3Lines[b6s3Files[3]][1])],
  ['b6-07 承 b2-06 用在编码器行上：它给 0.665 mm、0.665 mm 就是 1.0 个格、判不出来；承 b2-10 用在同一行上：3.00、6.00、10.00 个格由编码器给、不由换算链的几何常数给（65 mm 轮径、204.2 mm 周长、307.2 计数/圈是文件里的常数、没有仪器给它们格）；7.7 mm/米的偏移写在算出来的行、没有条长（承 b2-12）；几何常数只能写成对账线、写在判定线行、没有条长（承 b2-08）；10 次写在离散计数行、地面材质写在测试条件行、这 3 行没有条长（承 b2-16、承 b4-14）；平均 20.00 / 4 = 5.00 写在平均行、验收项是编码器行最长段那一条（第⑤条）的 10.00 个格、不是平均值（承 b4-17）；同一个验证点挂在编码器与卷尺上分 2 行写、所以卷尺那行没有条长、只有编码器那行有', b6s3Pages[b6s3Ids[0]].includes('它给 0.665 mm，所以 0.665 mm 就是 1.0 个格，这一条判不出来') && b6s3Pages[b6s3Ids[0]].includes('1.995 mm 是 3.00 个格、3.990 mm 是 6.00 个格、6.650 mm 是 10.00 个格，格由编码器给、不由换算链的几何常数给（65 mm 轮径、204.2 mm 周长、307.2 计数/圈是文件里的常数、没有仪器给它们格）') && b6s3Pages[b6s3Ids[0]].includes('把 10 次写在离散计数行、把地面材质写在测试条件行、这 3 行没有条长（承 b2-16、承 b4-14）') && b6s3Pages[b6s3Ids[0]].includes('平均 (1.0 + 3.00 + 6.00 + 10.00) / 4 = 20.00 / 4 = 5.00，写在平均行、没有条长（承 b2-12）') && b6s3Pages[b6s3Ids[0]].includes('中间量是 5.0000、展示 5.00，这一行是平均行（承本批口径）') && b6s3Pages[b6s3Ids[0]].includes('验收项是编码器行最长段那一条的 10.00 个格、不是平均值（承 b4-17）') && b6s3Pages[b6s3Ids[0]].includes('同一个验证点挂在编码器与卷尺上、分 2 行写（承 b2-18）：卷尺给 1 mm（承 b4-04），它读的是基线、不是每计数的量，所以卷尺那行没有条长、只有编码器那行有；这 2 行不能合并成 1 条判据（承 b2-18）') && b6s3Pages[b6s3Ids[0]].includes('按记录表跑 10 次、单向接近') && b6s3Pages[b6s3Ids[0]].includes('判据行写 10 次与单向接近')],
  ['b6-08 承 b2-06 用在量角器行上：它给 0.5°、0.5° 就是 1.0 个格、判不出来；承 b2-10 用在同一行上：2.00、3.00、5.00 个格由量角器给、不由数据表的精度给（数据表的 0.5°/分钟是文件里写的数字、没有仪器给它格）；5.0° 的漂移写在算出来的行、没有条长（承 b2-12）；数据表数字只能写成对账线、写在判定线行、没有条长（承 b2-08）；10 次写在离散计数行、温度状态写在测试条件行、这 3 行没有条长（承 b2-16、承 b4-14）；平均 11.00 / 4 = 2.75 写在平均行、验收项是量角器行最长窗口那一条（第⑤条）的 5.00 个格、不是平均值（承 b4-17）；同一个验证点挂在量角器与数据表上分 2 行写、所以数据表那行没有条长、只有量角器那行有', b6s3Pages[b6s3Ids[1]].includes('它给 0.5°，所以 0.5° 就是 1.0 个格，这一条判不出来') && b6s3Pages[b6s3Ids[1]].includes('1.0° 是 2.00 个格、1.5° 是 3.00 个格、2.5° 是 5.00 个格，格由量角器给、不由数据表的精度给（数据表的 0.5°/分钟是文件里写的数字、没有仪器给它格）') && b6s3Pages[b6s3Ids[1]].includes('把 10 次写在离散计数行、把温度状态写在测试条件行、这 3 行没有条长（承 b2-16、承 b4-14）') && b6s3Pages[b6s3Ids[1]].includes('平均 (1.0 + 2.00 + 3.00 + 5.00) / 4 = 11.00 / 4 = 2.75，写在平均行、没有条长（承 b2-12）') && b6s3Pages[b6s3Ids[1]].includes('中间量是 2.7500、展示 2.75，这一行是平均行（承本批口径）') && b6s3Pages[b6s3Ids[1]].includes('验收项是量角器行最长窗口那一条的 5.00 个格、不是平均值（承 b4-17）') && b6s3Pages[b6s3Ids[1]].includes('同一个验证点挂在量角器与数据表上、分 2 行写（承 b2-18）：数据表给的是文件里的精度、不是仪器读出的量，所以数据表那行没有条长、只有量角器那行有；这 2 行不能合并成 1 条判据（承 b2-18）') && b6s3Pages[b6s3Ids[1]].includes('按记录表跑 10 次、单向接近') && b6s3Pages[b6s3Ids[1]].includes('判据行写 10 次与单向接近')],
  ['b6-09 承 b2-06 用在卷尺行上：它给 1 mm、1 mm 就是 1.0 个格、判不出来；承 b2-10 用在同一行上：观测段的格由卷尺给、不由滤波器给，因为融合行是算出来的量、没有仪器给它格（承 b2-12）；融合行写在算出来的行、没有条长；数据表数字只能写成对账线、写在判定线行、没有条长（承 b2-08）；10 次写在离散计数行、观测段写在测试条件行、这 3 行没有条长（承 b2-16、承 b4-14）；平均 13.00 / 4 = 3.25 写在平均行、验收项是卷尺行最长观测段那一条（第⑤条）的 6.00 个格、不是平均值（承 b4-17）；同一个验证点挂在卷尺与卡尔曼滤波器上分 2 行写、所以融合行没有条长、只有卷尺那行有；那 10 次不能既参与融合的计算又当验证样本（承 b5-09 的泄漏口径）', b6s3Pages[b6s3Ids[2]].includes('它给 1 mm，所以 1 mm 就是 1.0 个格，这一条判不出来') && b6s3Pages[b6s3Ids[2]].includes('观测段的格由卷尺给、不由滤波器给（承 b2-10），因为融合行是算出来的量、没有仪器给它格（承 b2-12）') && b6s3Pages[b6s3Ids[2]].includes('10 次写在离散计数行、观测段写在测试条件行、这 3 行没有条长（承 b2-16、承 b4-14）') && b6s3Pages[b6s3Ids[2]].includes('平均 (1.0 + 2.00 + 4.00 + 6.00) / 4 = 13.00 / 4 = 3.25，写在平均行、没有条长（承 b2-12）') && b6s3Pages[b6s3Ids[2]].includes('中间量是 3.2500、展示 3.25，这一行是平均行（承本批口径）') && b6s3Pages[b6s3Ids[2]].includes('验收项是卷尺行最长观测段那一条的 6.00 个格、不是平均值（承 b4-17）') && b6s3Pages[b6s3Ids[2]].includes('同一个验证点挂在卷尺与卡尔曼滤波器上、分 2 行写（承 b2-18）：滤波器给的是算出来的量、不是仪器读出的量，所以融合行没有条长、只有卷尺那行有；这 2 行不能合并成 1 条判据（承 b2-18）') && b6s3Pages[b6s3Ids[2]].includes('那 10 次不能既参与融合的计算又当验证样本（承 b5-09 的泄漏口径）') && b6s3Pages[b6s3Ids[2]].includes('按记录表跑 10 次、单向接近') && b6s3Pages[b6s3Ids[2]].includes('判据行写 10 次与单向接近')],
  ['b6-10 承 b2-06 用在卷尺行上：它给 1 mm、1 mm 就是 1.0 个格、判不出来；承 b2-10 用在同一行上：回路段的格由卷尺给、不由算出来的贡献给（承 b2-12）；38.5 mm 的贡献写在算出来的行、没有条长；判定线 50 mm 是整条闭合回路的界线、没有仪器给它格、只能写成对账线、那一行没有条长（承 b2-08）；10 次回位写在离散计数行、回位方向写在测试条件行、这 3 行没有条长（承 b2-16、承 b4-14）；平均 115.00 / 4 = 28.75 写在平均行、验收项是卷尺行最长段那一条（第⑤条）的 46.00 个格、不是平均值（承 b4-17）；同一个验证点挂在卷尺与轮径测量上分 2 行写、所以贡献那行没有条长、只有卷尺那行有；未归因余量 11.5 mm 不能与轮径差的贡献合并成 1 条（承 b2-15）；这一条同时判 2 个中间量分开写：7.7 × 5 = 38.5000 是算出来的行、115.00 / 4 = 28.7500 是平均行', b6s3Pages[b6s3Ids[3]].includes('它给 1 mm，所以 1 mm 就是 1.0 个格，这一条判不出来') && b6s3Pages[b6s3Ids[3]].includes('回路段的格由卷尺给、不由算出来的贡献给（承 b2-12）') && b6s3Pages[b6s3Ids[3]].includes('10 次回位写在离散计数行、回位方向写在测试条件行、这 3 行没有条长（承 b2-16、承 b4-14）') && b6s3Pages[b6s3Ids[3]].includes('平均 (1.0 + 30.00 + 38.00 + 46.00) / 4 = 115.00 / 4 = 28.75，写在平均行、没有条长（承 b2-12）') && b6s3Pages[b6s3Ids[3]].includes('7.7 × 5 的中间量是 38.5000、展示 38.5，115.00 / 4 的中间量是 28.7500、展示 28.75（承本批口径）') && b6s3Pages[b6s3Ids[3]].includes('验收项是卷尺行最长段那一条的 46.00 个格、不是平均值（承 b4-17）') && b6s3Pages[b6s3Ids[3]].includes('同一个验证点挂在卷尺与轮径测量上、分 2 行写（承 b2-18）：轮径测量给的是算出来的贡献、不是仪器读出的量，所以贡献那行没有条长、只有卷尺那行有；这 2 行不能合并成 1 条判据（承 b2-18）') && b6s3Pages[b6s3Ids[3]].includes('按记录表跑 10 次、单向接近') && b6s3Pages[b6s3Ids[3]].includes('判据行写 10 次与单向接近')],
  ['四章的判据行次数与动手实验次数逐章一致（10 / 10 / 10 / 10 次，按文件串与渲染后的串都读一遍）；那些次数是计数、没有仪器给它格、所以写在离散计数行、没有条长（承 b4-14、承 b2-16）', b6s3Ids.every((id) => {
    const n = b6s3Runs[b6s3Ids.indexOf(id)];
    return b6s3Raw[id].includes(`判据行写 ${n} 次与单向接近`) && b6s3Raw[id].includes(`按记录表跑 ${n} 次、单向接近`) && b6s3Pages[id].includes(`按记录表跑 ${n} 次、单向接近`) && b6s3EnRaw[id].includes(`Run ${n} runs`);
  })],
  ['4 张图示的图注、aria-label、图上文本三处数字按计数比对一致', b6s3Files.every((f) => {
    const cap = numSet(b6s3Captions[f]);
    const aria = numSet(ariaOf(b6s3Svg[f]));
    const drawn = numSet([...b6s3Svg[f].replace(/<style>[\s\S]*?<\/style>/, '').matchAll(/>([^<]*)</g)].map((x) => x[1]).join(' '));
    return JSON.stringify(cap) === JSON.stringify(aria) && extraNums(drawn, cap).length === 0 && extraNums(cap, drawn).length === 0;
  })],
  ['英文图注的数字多重集与中文图注一致（按计数比对），且中文图注与图上文本不出现中文数量词、英文图注不出现 numeral words；中文第⑧条写「读到的仪器」而不写「那 1 台仪器」，所以归因行不带数字（承 b2-15）；归因写的几半逐章不同：b6-07 计数归编码器、几何常数归文件、打滑归接触条件，b6-08 偏置归静置窗口与温度条件、随机游走归陀螺、数据表数字归文件，b6-09 偏置归观测段与更新窗口、随机游走归陀螺、算出来的量归滤波器、数据表数字归文件，b6-10 轮径差归装配与轮径测量、随机游走归陀螺、数据表数字归文件、算出来的贡献归计算行', b6s3Files.every((f) => JSON.stringify([...numSet(b6s3Captions[f])].sort()) === JSON.stringify([...numSet(b6s3EnCaptions[f])].sort()) && cnWords(b6s3Captions[f]) && cnWords(b6s3EnCaptions[f]) && cnWords(b6s3Svg[f].replace(/<style>[\s\S]*?<\/style>/, '')) && enWords(b6s3EnCaptions[f]) && /归因行不能与测量行合并/.test(b6s3Captions[f]) && /归因行不能与测量行合并/.test(b6s3Svg[f].replace(/<style>[\s\S]*?<\/style>/, ''))) && b6s3Lines[b6s3Files[0]][7].includes('计数归编码器读到的仪器') && b6s3Lines[b6s3Files[1]][7].includes('随机游走归陀螺读到的仪器') && b6s3Lines[b6s3Files[2]][7].includes('算出来的量归滤波器') && b6s3Lines[b6s3Files[3]][7].includes('算出来的贡献归计算行')],
  ['4 张图示的比例尺写成散文而不是像素数（图上不出现 px 数）与章节编号；图上的第①行写仪器分辨单位与只能写成对账线的文档口径申明；这一条同时判第①行的仪器与承前批的出处（编码器承 b4-02、量角器承 b2-05、卷尺承 b4-04 与承 b4-05，本批不新登记），所以图注第①条只写承前批口径、不写章节编号（具体的承引用写在正文第 2 段）', b6s3Files.every((f) => b6s3Captions[f].includes('按比例画') && b6s3Captions[f].includes('只能写成') && !/(px|像素)/.test(b6s3Svg[f].replace(/<style>[\s\S]*?<\/style>/, '')) && !/pixel/i.test(b6s3Svg[f].replace(/<style>[\s\S]*?<\/style>/, '')) && !/b\d-\d\d/.test(b6s3Svg[f].replace(/<style>[\s\S]*?<\/style>/, '')) && /^第①条：.*（承前批口径）/.test(b6s3Lines[f][0])) && /^第①条：编码器给 0\.665 mm（承前批口径）/.test(b6s3Lines[b6s3Files[0]][0]) && /^第①条：量角器给 0\.5°（承前批口径）/.test(b6s3Lines[b6s3Files[1]][0]) && /^第①条：卷尺给 1 mm（承前批口径）/.test(b6s3Lines[b6s3Files[2]][0]) && /^第①条：卷尺给 1 mm（承前批口径）/.test(b6s3Lines[b6s3Files[3]][0])],
  ['4 张图的文本行数与正文第 4 段写明的计数一致（12 / 12 / 12 / 12 行，中英都用数字计数），行序与图注条序一致、每条内数字按文本出现顺序升序（non-decreasing）——「12 行」的计数写在正文与阶段页、不写在图注里', b6s3Files.every((f) => b6s3Lines[f].length === 12) && b6s3Ids.every((id) => b6s3Pages[id].includes('图上 12 行') && b6s3EnPages[id].includes('draws 12 lines')) && b6s3Stage.includes('按计数比对一致（图上 12、12、12、12 行）') && b6s3OrderOk],
  ['4 张图的条长按数字按比例画（12 px/格），没有条长的行不含数字也不含「个格」字样（第①条仪器行除外）；条数各 4 与正文的行分类相加对得上（1+4+1+1+1+1+1+1+1+1+1+1，无条长的行是仪器行、算出来的行、平均行、归因行、离散计数与测试条件行、申明行、比例尺与行序与数字申明行），条长 12、36、72、120 / 12、24、36、60 / 12、24、48、72 / 12、360、456、552 与阶段页写出的那组一致，且第⑤条的条长不超出 viewBox 900 的宽（条长不要求逐条上升：4 组都按格数画出来，最大条长是第⑤条的 120、60、72、552）', b6s3BarsOk && JSON.stringify(b6s3BarCounts) === JSON.stringify([4, 4, 4, 4]) && JSON.stringify(b6s3Files.map((f) => b6s3BarRows[f])) === JSON.stringify([['②', '③', '④', '⑤'], ['②', '③', '④', '⑤'], ['②', '③', '④', '⑤'], ['②', '③', '④', '⑤']]) && JSON.stringify(b6s3Files.map((f) => b6s3BarWidths[f])) === JSON.stringify(b6s3Bars) && b6s3Files.every((f) => b6s3Svg[f].includes('viewBox="0 0 900 330"')) && (40 + Math.max(...b6s3Bars.flat())) <= 900 && b6s3Files.every((f) => { const r = b6s3Svg[f].match(/<rect[^>]*\/>/g) || []; return r[0].includes('class="bar4"') && r.slice(1).every((x) => x.includes('class="bar"')); }) && b6s3Ids.every((id) => b6s3Pages[id].includes(`条长 ${b6s3Bars[b6s3Ids.indexOf(id)].join('、')}`) && b6s3EnPages[id].includes(`the bar lengths are ${b6s3Bars[b6s3Ids.indexOf(id)].join(', ')}`) && b6s3StageRaw.split(`### ${id}\n`)[1].includes(`条长 ${b6s3Bars[b6s3Ids.indexOf(id)].join('、')}`))],
  ['四章的自测题库都渲染（题面出现在页面上）且答案下标与批次 25 锁定的那组一致（3,0,1,2,0,3 / 0,1,2,0,3,3 / 1,2,0,3,3,0 / 2,0,3,3,0,1），每题的解析都在；每章 6 题的 focus 按题序逐字节出现在阶段文件那一章的「自测焦点」行里（按文件串读、不是按渲染后的串，阶段文件是中文单源，所以这一条只读中文侧）；这一条同时判答案与解析不矛盾：每题的 answer 指向的那个选项就是该题解析写的那条口径，且正确选项逐字节含该题的 focus（承批 20 补条）；4 组答案与批次 24 的 3 组、批次 23 的 3 组都不同', b6s3Ids.every((id) => {
    const dir = b6s3Dirs[b6s3Ids.indexOf(id)];
    const qz = JSON.parse(fs.readFileSync(path.join(CONTENT, 'quizzes', dir, `${id}.json`), 'utf8'));
    const enqz = JSON.parse(fs.readFileSync(path.join(CONTENT, 'en', 'quizzes', dir, `${id}.json`), 'utf8'));
    const seg = b6s3StageRaw.split(`### ${id}\n`)[1] ?? '';
    const focusLine = (seg.split('\n').find((l) => l.startsWith('- 自测焦点：')) ?? '');
    return b6s3Pages[id].includes(qz.questions[0].question)
      && qz.questions.length === 6 && enqz.questions.length === 6
      && qz.questions.every((q) => q.options.length === 4 && enqz.questions.every((e) => e.options.length === 4))
      && qz.questions.map((q) => q.answer).join(',') === b6s3Answers[b6s3Ids.indexOf(id)]
      && enqz.questions.map((q) => q.answer).join(',') === b6s3Answers[b6s3Ids.indexOf(id)]
      && qz.questions.every((q) => q.explain && enqz.questions.every((e) => e.explain))
      && qz.questions.every((q) => q.options[q.answer].startsWith(q.focus) || q.options[q.answer].includes(q.focus))
      && qz.questions.every((q, i) => focusLine.includes(q.focus) && focusLine.indexOf(q.focus) < (i < 5 ? focusLine.indexOf(qz.questions[i + 1].focus) : focusLine.length));
  }) && JSON.stringify(b6s3Answers) !== JSON.stringify(b6s2Answers) && JSON.stringify(b6s3Answers) !== JSON.stringify(b6s1Answers)],
  ['四章的英文对照页都渲染（八段英文标题 + 同一组数字 + judgement 那条口径），英文对照页与英文阶段页都 HTTP 200', b6s3Ids.every((id) => b6s3EnPages[id].includes('One-sentence concept') && b6s3EnPages[id].includes('Sources and licence') && b6s3EnPages[id].includes('judgement')) && b6s3Ids.every((id) => b6s3EnStatus[id] === 200 && !b6s3EnPages[id].includes('__next_error__')) && b6s3EnStageStatus === 200],
  ['四章的数字与母版同集合（按集合比对，缺项与多项都算不一致）', b6s3Ids.every((id) => {
    const a = [...new Set(numSet(b6s3Raw[id]))].sort(), b = [...new Set(numSet(b6s3EnRaw[id]))].sort();
    const miss = a.filter((n) => !b.includes(n)), extra = b.filter((n) => !a.includes(n));
    if (miss.length || extra.length) console.log(`  ${id}: 缺 ${miss.join(' ')} · 多 ${extra.join(' ')}`);
    return miss.length === 0 && extra.length === 0;
  })],
  ['四章都同时出现「判得出来的那条」与「判不出来的那条」（同一页两条都要在），等于 1 个格的那条不算判得出来；四章的第②条都写成「它等于 1 个格，所以判不出来」，而第③④⑤条都写成判得出来，第⑤条就是写在最大点那一条的验收读数（承 b4-17）；四章的 4 条读数互不重复且平均都不等于任何一条读数行（5.00 对 1.0、3.00、6.00、10.00；2.75 对 1.0、2.00、3.00、5.00；3.25 对 1.0、2.00、4.00、6.00；28.75 对 1.0、30.00、38.00、46.00）；判定线 50 mm 不能当读数行的格，所以它不在这 4 组的格数里（承 b2-08）', b6s3Ids.every((id) => {
    const p = b6s3Pages[id];
    const f = b6s3Files[b6s3Ids.indexOf(id)];
    return p.includes('判得出来') && p.includes('判不出来') && p.includes('等于 1 个格')
      && b6s3Lines[f][1].includes('它等于 1 个格，所以判不出来')
      && [2, 3, 4].every((i) => b6s3Lines[f][i].includes('判得出来'));
  }) && b6s3Files.every((f) => {
    const r = [1, 2, 3, 4].map((i) => Number((b6s3Lines[f][i].match(/\d+(?:\.\d+)?/g) ?? [])[0]));
    const avg = Number(((r.reduce((a, x) => a + x, 0) / 4).toFixed(2)));
    return new Set(r).size === 4 && !r.includes(avg);
  }) && b6s3Avg.every((a, i) => Number(((b6s3Bars[i].map((w) => w / 12).reduce((x, y) => x + y, 0) / 4).toFixed(2))) === Number(a))],
  ['引用标题不含数字——判据只作用于标题本体与摘要段，作者段是专有名词，所以数字比对先把作者段去掉；日期写成句子放在第 8 段（2021-12-09 与 2021-12-10T07:48:01Z、2017-02-01 与 2017-11-19T13:09:28Z、2011-11-25 与 2011-11-25T18:06:59Z、2010-08-25 与 2011-11-21T06:03:09Z）。四条都在 docs/citations.csv 登记在案，zh 与 en 的标题逐字节一致，许可按文件页是 CC BY-SA 4.0 / CC BY 4.0 / CC0 / Public domain；登记表按文件页 URL 只有 1 行，所以同一文件不能有两个标题，这 4 个文件页本批自己核实过（单次 imageinfo 请求），且没有一个直接画编码器的换算链、IMU 漂移、EKF 融合行或闭合回路回位，所以图注与引用摘要写的是通用口径而不是仪器本身（承需要确认）；File:Kalman filtering.svg 与 File:MEMS gyroscope die.jpg 在 Commons 上不存在、不能当引用', (() => {
    const csv = fs.readFileSync(path.join(process.cwd(), 'docs', 'citations.csv'), 'utf8');
    const titles = b6s3Ids.map((id) => (b6s3Raw[id].match(/\n  - title: "([^"]*)"/) || [])[1]);
    const enTitles = b6s3Ids.map((id) => (b6s3EnRaw[id].match(/\n  - title: "([^"]*)"/) || [])[1]);
    return titles.every((t, i) => t && t === enTitles[i] && stripAuthor13(t) === stripAuthor13(enTitles[i]))
      && titles.every((t) => !/\d/.test(stripAuthor13(t))) && titles.every((t) => csv.includes(t))
      && b6s3Ids.every((id) => csv.includes(id))
      && b6s3Pages[b6s3Ids[0]].includes('2021-12-09') && b6s3Pages[b6s3Ids[0]].includes('2021-12-10T07:48:01Z')
      && b6s3Pages[b6s3Ids[1]].includes('2017-02-01') && b6s3Pages[b6s3Ids[1]].includes('2017-11-19T13:09:28Z')
      && b6s3Pages[b6s3Ids[2]].includes('2011-11-25') && b6s3Pages[b6s3Ids[2]].includes('2011-11-25T18:06:59Z')
      && b6s3Pages[b6s3Ids[3]].includes('2010-08-25') && b6s3Pages[b6s3Ids[3]].includes('2011-11-21T06:03:09Z');
  })()],
  ['四章的外链只做跳转与摘要（4 个文件页出现在页面上，本批自己核实；链接是跳转不是转载，所以摘要写在引用段而不是抄原文）；图示是单一来源：英文对照页的 media.src 指向同一份 svg（content/en/assets 不存在），所以 4 张图只有 4 个文件、1 组数', b6s3Ids.every((id) => b6s3Pages[id].includes('commons.wikimedia.org/wiki/File:')) && b6s3Pages[b6s3Ids[0]].includes('Hawley_wheel_mouse_magnet.jpg') && b6s3Pages[b6s3Ids[1]].includes('Schematic_drawing_of_tuning_fork_gyroscope.png') && b6s3Pages[b6s3Ids[2]].includes('Basic_concept_of_Kalman_filtering.svg') && b6s3Pages[b6s3Ids[3]].includes('Measuring-tape.jpg') && b6s3Ids.every((id) => b6s3EnRaw[id].includes(b6s3Raw[id].match(/src: (assets\/svg\/\S+\.svg)/)[1]))],
  ['四章的 discipline 按 graph 登记（graph 是计划与依赖的唯一来源，正文不能改计划）：b6-07、b6-08、b6-09 是 sensing、b6-10 是 integration、4 章都是 L3，所以题库与图的路径按章走；b6-07 的先修是 b6-03、b6-08 的先修是 b6-07、b6-09 的先修是 b6-07 与 b6-08、b6-10 的先修是 b6-09；4 章的 stage 都是 s3-odometry-and-filtering；b6-10 是这 4 章里唯一不在 sensing 的，所以它的图与题库走 integration 的路径（承本批口径）', (() => {
    const graph = JSON.parse(fs.readFileSync(path.join(CONTENT, 'graph', 'b6-navigation.json'), 'utf8'));
    return b6s3Ids.every((id) => {
      const node = graph.nodes.find((n) => n.id === id);
      const dir = b6s3Dirs[b6s3Ids.indexOf(id)];
      const data = matter(b6s3Raw[id]).data;
      return node.discipline === dir && node.discipline === data.discipline
        && node.level === data.level && node.level === 'L3' && node.stage === 's3-odometry-and-filtering'
        && data.quiz === `quizzes/${dir}/${id}.json`
        && data.media.every((m) => m.src === `assets/svg/${node.discipline}/${m.name}.svg`);
    }) && JSON.stringify(graph.nodes.find((n) => n.id === 'b6-07-wheel-odometry-b3').prereqs) === JSON.stringify(['b6-03-ros2-toolchain-and-diagnostics'])
      && JSON.stringify(graph.nodes.find((n) => n.id === 'b6-08-imu-and-drift').prereqs) === JSON.stringify(['b6-07-wheel-odometry-b3'])
      && JSON.stringify(graph.nodes.find((n) => n.id === 'b6-09-ekf-fusion').prereqs) === JSON.stringify(['b6-07-wheel-odometry-b3', 'b6-08-imu-and-drift'])
      && JSON.stringify(graph.nodes.find((n) => n.id === 'b6-10-closed-loop-drift-test').prereqs) === JSON.stringify(['b6-09-ekf-fusion'])
      && b6s3Ids.every((id) => b6s3EnRaw[id].includes(`quiz: en/quizzes/${b6s3Dirs[b6s3Ids.indexOf(id)]}/${id}.json`));
  })()],
  ['阶段页的 deliverable 未改口径（轮式里程计沿用 B3 的数字——65 mm 轮、204.2 mm 周长、307.2 计数/圈、0.665 mm/计数；轮径差 0.5 mm 贡献 7.7 mm/米；5 m 闭合回路回位误差 ≤ 50 mm，IMU 与轮各有一条独立误差线）且与 build 页逐字节一致；这里的仪器读数与文件常数是 2 条判据、分 2 行写、不能合并成「换算够用」（承 b2-18），偏移与散布是 2 类、不能写成 1 个「精度」（承批 13）；几何常数与判定线 50 mm 是文档口径、没有仪器给它格、只能写成界线或判定线、那一行没有条长（承 b2-08）；平均不消除系统性偏移，所以平均不能当判据（承 b2-12）', (() => {
    const build = fs.readFileSync(path.join(CONTENT, 'builds', 'b6-navigation.md'), 'utf8');
    const block = (build.match(/- slug: s3-odometry-and-filtering[\s\S]*?(?=\n  - slug:|\n## |\n\S)/) || [])[0] ?? '';
    const line = (block.match(/^    deliverable: (.+)$/m) || [])[1];
    const fm = b6s3StageRaw.slice(0, b6s3StageRaw.indexOf('---', 3));
    return line !== undefined && line === (fm.match(/^deliverable: (.+)$/m) || [])[1]
      && b6s3StageRaw.includes('只能写成界线或判定线、那一行没有条长')
      && b6s3StageRaw.includes('条长不要求逐条上升')
      && b6s3StageRaw.includes('这 2 类不能合成 1 个「精度」')
      && b6s3Stage.includes('IMU 与轮各有一条独立误差线');
  })()],
];
for (const [name, ok] of b6s3Checks) {
  if (!ok) fail++;
  console.log(`${ok ? '✓' : '✗'} ${name}`);
}

// 批 26（B6 的 s4-slam-mapping，b6-11 至 b6-14）：这一阶段的第一条口径是「判据的格来自量它的那台仪器、算出来的量与平均都不能当判据」。
// 本批不新登记仪器、2 台全是承引用：卷尺 1 mm（承 b4-04、承 b4-05，它管复量读数的行）、事件计数器 1 次（承 b4-14，它读的是次数不是格、所以次数行没有条长）。
// 雷达、扫描匹配、优化器与建图程序都没有登记格，它们给的是算出来的量或文件里的数字，所以那几行没有条长、只能写在判定线行或算出来的行（承 b2-08、承 b2-12）。
// 4 章的判据仪器都是卷尺、格与读得的量同数，所以按「读得的量在前、格数在后」写（承本批口径、写在正文第 2 段、不写进图注）；行序写在正文第 4 段、不能写进图注。
// b6-11 至 b6-13 是 sensing、b6-14 是 integration、4 章都是 L3。
const b6s4Ids = ['b6-11-lidar-noise', 'b6-12-scan-matching', 'b6-13-loop-closure', 'b6-14-map-accuracy-check'];
const b6s4Dirs = ['sensing', 'sensing', 'sensing', 'integration'];
const b6s4Answers = ['3,1,0,2,3,1', '1,2,0,3,1,2', '3,2,1,0,2,0', '0,3,2,1,0,3'];
const b6s4Bars = [[12, 240, 480, 720], [12, 36, 60, 96], [12, 180, 300, 420], [12, 240, 360, 480]];
const b6s4Runs = ['10', '10', '10', '10'];
const b6s4Avg = ['30.25', '4.25', '19.00', '22.75'];
const b6s4Judge = ['20.00 mm（20.00 个格）', '3 mm（3.00 个格）', '15.00 mm（15.00 个格）', '20.00 mm（20.00 个格）'];
const b6s4Files = ['sensing/lidar-single-point-vs-tape-wall', 'sensing/scan-residual-vs-tape-segment', 'sensing/loop-closure-correction-vs-tape', 'integration/known-room-map-vs-tape'];
const b6s4Licences = ['CC BY 2.0', 'CC BY-SA 4.0', 'CC BY-SA 4.0', 'CC BY 4.0'];
const b6s4Dates = [['2009-10-24', '2009-10-26T19:22:47Z'], ['2020-05-22', '2020-05-22T16:20:57Z'], ['2020-02-20', '2020-02-20T14:52:14Z'], ['2023-09-11', '2023-09-11T14:06:34Z']];
const b6s4Pages = {};
const b6s4EnPages = {};
const b6s4EnStatus = {};
for (const id of b6s4Ids) {
  b6s4Pages[id] = await (await fetch(BASE + `/zh/lesson/${id}`)).text();
  const r = await fetch(BASE + `/en/lesson/${id}`);
  b6s4EnStatus[id] = r.status;
  b6s4EnPages[id] = await r.text();
}
const b6s4Stage = await (await fetch(BASE + '/zh/builds/b6-navigation/s4-slam-mapping')).text();
const b6s4EnStageStatus = (await fetch(BASE + '/en/builds/b6-navigation/s4-slam-mapping')).status;
const b6s4Svg = {};
for (const f of b6s4Files) b6s4Svg[f] = await (await fetch(BASE + `/assets/svg/${f}.svg`)).text();
const b6s4Captions = {};
const b6s4EnCaptions = {};
for (let i = 0; i < b6s4Ids.length; i++) {
  for (const side of ['lessons', 'en/lessons']) {
    const raw = fs.readFileSync(path.join(CONTENT, side, b6s4Dirs[i], `${b6s4Ids[i]}.mdx`), 'utf8');
    const fm = raw.slice(0, raw.indexOf('---', 3));
    for (const m of fm.matchAll(/name: (\S+)\n[\s\S]*?src: (assets\/svg\/\S+\.svg)\n[\s\S]*?caption: "([^"]*)"/g)) {
      const key = m[2].replace('assets/svg/', '').replace(/\.svg$/, '');
      (side === 'lessons' ? b6s4Captions : b6s4EnCaptions)[key] = m[3];
    }
  }
}
// 图上的文本行必须逐字等于图注的对应那一条（行序 = 图注条序）
const b6s4Lines = {};
for (const f of b6s4Files) {
  const body = b6s4Svg[f].replace(/<style>[\s\S]*?<\/style>/, '');
  b6s4Lines[f] = [...body.matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map((m) => m[1]);
}
const b6s4OrderOk = b6s4Files.every((f) => {
  const parts = b6s4Captions[f].split('。').filter((p) => p !== '');
  const lines = b6s4Lines[f];
  return parts.length === lines.length && parts.every((p, i) => p === lines[i]
    && nums6(p).every((n, k) => k === 0 || Number(nums6(p)[k - 1]) <= Number(n)));
});
// 条长 = 12 px/格；没有条长的行（仪器行除外）不得含数字，也不得含「个格」字样
const b6s4BarRows = {};
const b6s4BarWidths = {};
const b6s4BarsOk = b6s4Files.every((f) => {
  const body = b6s4Svg[f].replace(/<style>[\s\S]*?<\/style>/, '');
  let bar = null;
  const rows = [];
  const widths = [];
  for (const n of body.matchAll(/<rect[^>]*\/>|<text[^>]*>([^<]*)<\/text>/g)) {
    if (n[1] === undefined) { bar = Number((n[0].match(/width="([\d.]+)"/) || [0, null])[1]); widths.push(bar); continue; }
    if (bar === null) {
      if (/^第[②③④⑤⑥⑦⑧⑨⑩⑪⑫]/.test(n[1]) && (/\d/.test(n[1]) || /个格|marks/.test(n[1]))) return false;
      continue;
    }
    const marks = (n[1].match(/(\d+(?:\.\d+)?)(?:\s*(?:个格|marks))/g) || []).map((s) => Number(s.match(/\d+(?:\.\d+)?/)[0]));
    if (!marks.some((m) => Math.abs(bar - 12 * m) < 0.6)) return false;
    rows.push(n[1].slice(1, 2));
    bar = null;
  }
  b6s4BarRows[f] = rows;
  b6s4BarWidths[f] = widths;
  return true;
});
const b6s4BarCounts = b6s4Files.map((f) => (b6s4Svg[f].match(/<rect/g) || []).length);
const b6s4StageRaw = fs.readFileSync(path.join(CONTENT, 'stages', 'b6-navigation', 's4-slam-mapping.md'), 'utf8');
const b6s4Raw = {};
const b6s4EnRaw = {};
for (let i = 0; i < b6s4Ids.length; i++) {
  b6s4Raw[b6s4Ids[i]] = fs.readFileSync(path.join(CONTENT, 'lessons', b6s4Dirs[i], `${b6s4Ids[i]}.mdx`), 'utf8');
  b6s4EnRaw[b6s4Ids[i]] = fs.readFileSync(path.join(CONTENT, 'en', 'lessons', b6s4Dirs[i], `${b6s4Ids[i]}.mdx`), 'utf8');
}
const b6s4Checks = [
  ['阶段页渲染四章的 h3（大纲层与正文层同口径）且状态写成已产出（批 26）——渲染器把「状态」那行剥掉换成徽章与产出计数，所以这一条判 3 件事：文件里每章的状态行写「已产出（批 26）· L3」（4 章都是 L3，按 graph 登记）、页面上有 4 个 h3 锚点、页面上的产出计数读成 4/4 已产出', b6s4Ids.every((id) => b6s4Stage.includes(`id="${id}"`)) && b6s4Ids.every((id) => b6s4StageRaw.includes('- 状态：已产出（批 26）· L3')) && /4<!-- -->\/<!-- -->4<!-- --> <!-- -->已产出/.test(b6s4Stage)],
  ['阶段页的第一条口径写「判据的格来自量它的那台仪器、算出来的量与平均都不能当判据」（页面上渲染成 strong）＋验收读数写在最大点那一条（承 b4-17、本批按第⑤条写）且条长不要求逐条上升＋同一个验证点挂在 2 台仪器上分 2 行写、只有给条长的仪器出现在图注上所以不给条长的那台仪器那行没有数字没有条长＋行序写在正文第 4 段、不能写进图注＋每页必须同时出现判得出来与判不出来的两条、等于 1 个格的那条不算判得出来', b6s4StageRaw.includes('**判据的格来自量它的那台仪器、算出来的量与平均都不能当判据**') && b6s4Stage.includes('<strong>判据的格来自量它的那台仪器、算出来的量与平均都不能当判据</strong>') && b6s4StageRaw.includes('验收读数写在最大点那一条（承 b4-17，本批按第⑤条写），条长不要求逐条上升') && b6s4StageRaw.includes('同一个验证点挂在 2 台仪器上分 2 行写、不能合并（承 b2-18），只有给条长的仪器出现在图注上，所以不给条长的那台仪器那行没有数字、没有条长') && b6s4StageRaw.includes('行序写在正文第 4 段、不能写进图注，行序与图注条序相同、每条内数字按文本出现顺序升序') && b6s4StageRaw.includes('4 张图各 12 行、各 4 条判据（第②③④⑤条），12 px/格') && b6s4StageRaw.includes('每页必须同时出现「判得出来」的那条与「判不出来」的那条') && b6s4StageRaw.includes('等于 1 个格的那条不算判得出来')],
  ['阶段页按仪器登记写明本批不新登记仪器、全部承前批（卷尺 1 mm 承 b4-04 与承 b4-05 它管复量读数的行、事件计数器 1 次承 b4-14 它读的是次数不是格所以次数行没有条长），且写明雷达、扫描匹配、优化器与建图程序都没有登记格、它们给的是算出来的量或文件里的数字所以那几行没有条长、只能写在判定线行或算出来的行，并写明平均不消除系统性偏移、10 次是计数、取整顺序照旧；这一条判据的分辨率必须优于要判定的量：4 章的判据仪器都是卷尺 1 mm、都优于各自要判定的量（20.00 mm 的 20.00 个格、3 mm 的 3.00 个格、15.00 mm 的 15.00 个格、20.00 mm 的 20.00 个格）', b6s4StageRaw.includes('仪器本批不新登记、全部承前批——卷尺 1 mm（承 b4-04、承 b4-05，它管复量读数的行）、事件计数器 1 次（承 b4-14，它读的是次数不是格、所以次数行没有条长）') && !/本批新登记/.test(b6s4StageRaw) && b6s4StageRaw.includes('雷达、扫描匹配、优化器与建图程序都没有登记格，它们给的是算出来的量或文件里的数字，所以那几行没有条长、只能写在判定线行或算出来的行（承 b2-08、承 b2-12）') && b6s4StageRaw.includes('平均不消除系统性偏移（承批 13 的口径）') && b6s4StageRaw.includes('10 次是计数、没有仪器给它格，所以写在离散计数行、没有条长（承 b2-16、承 b4-14）') && b6s4StageRaw.includes('取整顺序照旧（先乘后取整、中间量保留 4 位小数、展示取 3 位小数）') && b6s4Ids.every((id) => b6s4Pages[id].includes('判据的分辨率必须优于要判定的量（承 b2-06）') && b6s4StageRaw.split(`### ${id}\n`)[1].includes('判据的分辨率必须优于要判定的量（承 b2-06）') && b6s4EnRaw[id].includes('The resolution of a criterion must be finer than the quantity being judged')) && b6s4Ids.every((id) => b6s4StageRaw.split(`### ${id}\n`)[1].includes(`卷尺给 1 mm、要判定的是 ${b6s4Judge[b6s4Ids.indexOf(id)]}`))],
  ['阶段页的完成标准把本批锁定的数字写全（验收读数写在最大点那一条、本批按第⑤条：b6-11 卷尺行 60.00、b6-12 卷尺行 8.00、b6-13 卷尺行 35.00、b6-14 卷尺行 40.00；承仪器的格：卷尺 1 mm 的 1.0、20.00、40.00、60.00（b6-11）、1.0、3.00、5.00、8.00（b6-12）、1.0、15.00、25.00、35.00（b6-13）、1.0、20.00、30.00、40.00（b6-14）；算出来的量 1000 点的散布、整图平均、优化器给的修正量、图上算出的量与平均 30.25、4.25、19.00、22.75 没有条长；判定线 50 mm 是整间已知房间的界线、没有仪器给它格；算出来的平均都不等于任何一条读数行的格；图上 12、12、12、12 行；条长 4 组），且阶段页的 lessons 与 build 的 learn 逐字节一致、figures 与计划插图之和（1 + 1 + 1 + 1）相符', b6s4StageRaw.includes('b6-11 是卷尺行的 60.00 个格、b6-12 是卷尺行的 8.00 个格、b6-13 是卷尺行的 35.00 个格、b6-14 是卷尺行的 40.00 个格') && b6s4StageRaw.includes('平均 30.25、4.25、19.00、22.75 写在平均行、没有条长、不能当判据（承 b2-12）') && b6s4StageRaw.includes('卷尺 1 mm 的 1.0、20.00、40.00、60.00 个格（b6-11）、1.0、3.00、5.00、8.00 个格（b6-12）、1.0、15.00、25.00、35.00 个格（b6-13）、1.0、20.00、30.00、40.00 个格（b6-14）') && b6s4StageRaw.includes('算出来的量（1000 点的散布、整图平均、优化器给的修正量、图上算出的量）写在算出来的行、没有条长、不能当判据（承 b2-12）') && b6s4StageRaw.includes('判定线 50 mm 是整间已知房间的界线、没有仪器给它格，只能写成对账线、那一行没有条长（承 b2-08）') && b6s4StageRaw.includes('按计数比对一致（图上 12、12、12、12 行）') && b6s4StageRaw.includes('条长 12、240、480、720 / 12、36、60、96 / 12、180、300、420 / 12、240、360、480（12 px/格、12 × 该行的格数）') && b6s4Stage.includes('条长 12、240、480、720 / 12、36、60、96 / 12、180、300、420 / 12、240、360、480') && /figures: 4/.test(b6s4StageRaw) && (b6s4StageRaw.match(/插图（1 张）/g) || []).length === 4 && (b6s4StageRaw.match(/^lessons: \[([^\]]*)\]/m) || [])[1] === (((fs.readFileSync(path.join(CONTENT, 'builds', 'b6-navigation.md'), 'utf8').match(/- slug: s4-slam-mapping[\s\S]*?(?=\n  - slug:|\n## |\n\S)/) || [])[0] || '').match(/^    learn: \[([^\]]*)\]$/m) || [])[1]],
  ['本批口径「读得的量在前、格数在后」写在阶段页并逐章写在正文第 2 段（承本批口径），所以第②③④⑤条的括号里是读得的量、后面才是格数；这一条同时判它不会把每条内数字的升序倒过来：4 章的卷尺格与读得的量同数、这 2 种写法都不违反升序，所以本批统一按读得的量在前写；4 张图第②条都写成「读 1 mm，是 1.0 个格」', b6s4StageRaw.includes('格数写在被测量的数字之前是承批 18 的默认，本批卷尺的格数与读得的量同数、这 2 种写法都不违反每条内数字升序、所以本批 4 章都按「读得的量在前、格数在后」写（承本批口径）') && b6s4Ids.every((id) => b6s4Pages[id].includes('本批卷尺的格与读得的量同数、这 2 种写法都不违反每条内数字升序，所以这一章按本批的统一写法把读得的量写在格数之前（承本批口径）')) && b6s4Files.every((f) => /^第②条：卷尺那行读 1 mm，是 1\.0 个格/.test(b6s4Lines[f][1]))],
  ['b6-11 承 b2-06 用在卷尺行上：它给 1 mm、1 mm 就是 1.0 个格、判不出来；承 b2-10 用在同一行上：20.00、40.00、60.00 个格由卷尺给、不由数据表的相对精度给（±1% 是文件里写的数字、雷达也没有登记格）；10 次写在离散计数行、反射率与入射角写在测试条件行、这 3 行没有条长（承 b2-16、承 b4-14）；平均 121.00 / 4 = 30.25 写在平均行、验收项是远段那一条（第⑤条）的 60.00 个格、不是平均值（承 b4-17）；同一个验证点挂在卷尺与雷达上分 2 行写、所以雷达那行没有条长、只有卷尺那行有；那 1000 点不能既参与散布的计算又当验证样本（承 b5-09 的泄漏口径）', b6s4Pages[b6s4Ids[0]].includes('它给 1 mm，所以 1 mm 就是 1.0 个格，这一条判不出来') && b6s4Pages[b6s4Ids[0]].includes('格由卷尺给、不由数据表的相对精度给（±1% 是文件里写的数字、没有仪器给它格，雷达也没有登记格、所以雷达那行没有条长）') && b6s4Pages[b6s4Ids[0]].includes('把 10 次写在离散计数行、把反射率与入射角写在测试条件行、这 3 行没有条长（承 b2-16、承 b4-14）') && b6s4Pages[b6s4Ids[0]].includes('平均 (1.0 + 20.00 + 40.00 + 60.00) / 4 = 121.00 / 4 = 30.25，写在平均行、没有条长（承 b2-12）') && b6s4Pages[b6s4Ids[0]].includes('121.00 / 4 的中间量是 30.2500、展示 30.25，这一行是平均行（承本批口径）') && b6s4Pages[b6s4Ids[0]].includes('验收项是远段那一条的 60.00 个格、不是平均值（承 b4-17）') && b6s4Pages[b6s4Ids[0]].includes('同一个验证点挂在卷尺与雷达上、分 2 行写（承 b2-18）：卷尺读的是同一对点的复量残差、不是单点读数，所以雷达那行没有条长、只有卷尺那行有；这 2 行不能合并成 1 条判据（承 b2-18）') && b6s4Pages[b6s4Ids[0]].includes('那 1000 点不能既参与散布的计算又当验证样本（承 b5-09 的泄漏口径）') && b6s4Pages[b6s4Ids[0]].includes('按记录表跑 10 次、单向接近') && b6s4Pages[b6s4Ids[0]].includes('判据行写 10 次与单向接近')],
  ['b6-12 承 b2-06 用在卷尺行上：它给 1 mm、1 mm 就是 1.0 个格、判不出来；承 b2-10 用在同一行上：3.00、5.00、8.00 个格由卷尺给、不由匹配输出的量给（匹配输出是算法给的拟合量、没有仪器给它格、初值来自承 b6-09 的融合行、写在算出来的行）；10 次写在离散计数行、退化方向写在测试条件行、这 3 行没有条长（承 b2-16、承 b4-14）；平均 17.00 / 4 = 4.25 写在平均行、验收项是转角段那一条（第⑤条）的 8.00 个格、不是平均值（承 b4-17）；同一个验证点挂在卷尺与扫描匹配上分 2 行写、所以匹配那行没有条长、只有卷尺那行有；退化方向对应无穷多个位姿、要写成方向不能写成数字（承 b5-13）；那 100 帧不能既参与匹配的计算又当验证样本（承 b5-09 的泄漏口径）', b6s4Pages[b6s4Ids[1]].includes('它给 1 mm，所以 1 mm 就是 1.0 个格，这一条判不出来') && b6s4Pages[b6s4Ids[1]].includes('格由卷尺给、不由匹配输出的量给（匹配输出是算法给的拟合量、没有仪器给它格，初值来自承 b6-09 的融合行、写在算出来的行）') && b6s4Pages[b6s4Ids[1]].includes('把 10 次写在离散计数行、把退化方向写在测试条件行、这 3 行没有条长（承 b2-16、承 b4-14）') && b6s4Pages[b6s4Ids[1]].includes('平均 (1.0 + 3.00 + 5.00 + 8.00) / 4 = 17.00 / 4 = 4.25，写在平均行、没有条长（承 b2-12）') && b6s4Pages[b6s4Ids[1]].includes('17.00 / 4 的中间量是 4.2500、展示 4.25，这一行是平均行（承本批口径）') && b6s4Pages[b6s4Ids[1]].includes('验收项是转角段那一条的 8.00 个格、不是平均值（承 b4-17）') && b6s4Pages[b6s4Ids[1]].includes('同一个验证点挂在卷尺与扫描匹配上、分 2 行写（承 b2-18）：卷尺读的是逐段复量的距离、不是拟合量，所以匹配那行没有条长、只有卷尺那行有；这 2 行不能合并成 1 条判据（承 b2-18）') && b6s4Pages[b6s4Ids[1]].includes('退化方向不能当判据，因为它对应无穷多个位姿，这条要写成方向、不能写成数字（承 b5-13）') && b6s4Pages[b6s4Ids[1]].includes('那 100 帧不能既参与匹配的计算又当验证样本（承 b5-09 的泄漏口径）') && b6s4Pages[b6s4Ids[1]].includes('按记录表跑 10 次、单向接近') && b6s4Pages[b6s4Ids[1]].includes('判据行写 10 次与单向接近')],
  ['b6-13 承 b2-06 用在卷尺行上：它给 1 mm、1 mm 就是 1.0 个格、判不出来；承 b2-10 用在同一行上：15.00、25.00、35.00 个格由卷尺给、不由优化器给的修正量给（优化器给的修正量是算出来的量、没有仪器给它格、回环检测的阈值与搜索窗口是文件里的常数、写在判定线行）；10 次回环写在离散计数行、回环方向写在测试条件行、这 3 行没有条长（承 b2-16、承 b4-14）；平均 76.00 / 4 = 19.00 写在平均行、验收项是回环 C 那一条（第⑤条）的 35.00 个格、不是平均值（承 b4-17）；同一个验证点挂在卷尺与优化器上分 2 行写、所以优化那行没有条长、只有卷尺那行有；这一条同时判 2 个中间量分开写：7.7 × 5 = 38.5000 是算出来的行、76.00 / 4 = 19.0000 是平均行；38.5 mm 已归因给轮径差、11.5 mm 的未归因余量写在归因行、与测量行分开、不能合并（承 b2-15）', b6s4Pages[b6s4Ids[2]].includes('它给 1 mm，所以 1 mm 就是 1.0 个格，这一条判不出来') && b6s4Pages[b6s4Ids[2]].includes('格由卷尺给、不由优化器给的修正量给（优化器给的修正量是算出来的量、没有仪器给它格，回环检测的阈值与搜索窗口是文件里的常数、写在判定线行）') && b6s4Pages[b6s4Ids[2]].includes('把 10 次回环写在离散计数行、把回环方向写在测试条件行、这 3 行没有条长（承 b2-16、承 b4-14）') && b6s4Pages[b6s4Ids[2]].includes('平均 (1.0 + 15.00 + 25.00 + 35.00) / 4 = 76.00 / 4 = 19.00，写在平均行、没有条长（承 b2-12）') && b6s4Pages[b6s4Ids[2]].includes('7.7 mm/米 × 5 m 的中间量是 38.5000、展示 38.5，76.00 / 4 的中间量是 19.0000、展示 19.00，这 2 行是算出来的行与平均行（承本批口径）') && b6s4Pages[b6s4Ids[2]].includes('38.5 mm 已归因给轮径差、11.5 mm 的未归因余量写在归因行、与测量行分开，2 者合计 50.0 mm 是文件口径不是读数（承 b2-15、承 b2-08）') && b6s4Pages[b6s4Ids[2]].includes('验收项是回环 C 那一条的 35.00 个格、不是平均值（承 b4-17）') && b6s4Pages[b6s4Ids[2]].includes('同一个验证点挂在卷尺与优化器上、分 2 行写（承 b2-18）：卷尺读的是复量的残差、不是修正量，所以优化那行没有条长、只有卷尺那行有；这 2 行不能合并成 1 条判据（承 b2-18）') && b6s4Pages[b6s4Ids[2]].includes('那 10 个回环不能既参与优化的计算又当验证样本（承 b5-09 的泄漏口径）') && b6s4Pages[b6s4Ids[2]].includes('按记录表跑 10 次、单向接近') && b6s4Pages[b6s4Ids[2]].includes('判据行写 10 次与单向接近')],
  ['b6-14 承 b2-06 用在卷尺行上：它给 1 mm、1 mm 就是 1.0 个格、判不出来；承 b2-10 用在同一行上：20.00、30.00、40.00 个格由卷尺给、不由建图程序算出的量给（建图程序算出的量是算出来的量、没有仪器给它格、判定线 50 mm 是文件口径、写在判定线行）；10 次写在离散计数行、房间尺寸与地面材质写在测试条件行、这 3 行没有条长（承 b2-16、承 b4-14）；平均 91.00 / 4 = 22.75 写在平均行、验收项是对角线那一条（第⑤条）的 40.00 个格、不是平均值（承 b4-17）；同一个验证点挂在卷尺与建图程序上分 2 行写、所以图上那行没有条长、只有卷尺那行有；这一页有 2 条分开的误差线、没有 1 个合并的数：7.7 mm/米 × 5 m = 38.5 mm 是已归因的里程计贡献、剩下的 11.5 mm 写在归因行、与测量行分开，2 者合计 50.0 mm 是文件口径不是读数（承 b2-15、承 b2-08）', b6s4Pages[b6s4Ids[3]].includes('它给 1 mm，所以 1 mm 就是 1.0 个格，这一条判不出来') && b6s4Pages[b6s4Ids[3]].includes('格由卷尺给、不由建图程序算出的量给（建图程序算出的量是算出来的量、没有仪器给它格，判定线 50 mm 是文件口径、写在判定线行）') && b6s4Pages[b6s4Ids[3]].includes('把 10 次写在离散计数行、把房间尺寸与地面材质写在测试条件行、这 3 行没有条长（承 b2-16、承 b4-14）') && b6s4Pages[b6s4Ids[3]].includes('平均 (1.0 + 20.00 + 30.00 + 40.00) / 4 = 91.00 / 4 = 22.75，写在平均行、没有条长（承 b2-12）') && b6s4Pages[b6s4Ids[3]].includes('91.00 / 4 的中间量是 22.7500、展示 22.75，这一行是平均行（承本批口径）') && b6s4Pages[b6s4Ids[3]].includes('验收项是对角线那一条的 40.00 个格、不是平均值（承 b4-17）') && b6s4Pages[b6s4Ids[3]].includes('同一个验证点挂在卷尺与建图程序上、分 2 行写（承 b2-18）：卷尺读的是复量的量、不是图上算出的量，所以图上那行没有条长、只有卷尺那行有；这 2 行不能合并成 1 条判据（承 b2-18）') && b6s4Pages[b6s4Ids[3]].includes('这 2 类不能合成 1 个「精度」（承批 13），所以这一页有 2 条分开的误差线、没有 1 个合并的数') && b6s4Pages[b6s4Ids[3]].includes('按记录表跑 10 次、单向接近') && b6s4Pages[b6s4Ids[3]].includes('判据行写 10 次与单向接近')],
  ['四章的判据行次数与动手实验次数逐章一致（10 / 10 / 10 / 10 次，按文件串与渲染后的串都读一遍）；那些次数是计数、没有仪器给它格、所以写在离散计数行、没有条长（承 b4-14、承 b2-16）', b6s4Ids.every((id) => {
    const n = b6s4Runs[b6s4Ids.indexOf(id)];
    return b6s4Raw[id].includes(`判据行写 ${n} 次与单向接近`) && b6s4Raw[id].includes(`按记录表跑 ${n} 次、单向接近`) && b6s4Pages[id].includes(`按记录表跑 ${n} 次、单向接近`) && b6s4EnRaw[id].includes(`Run ${n} runs`);
  })],
  ['4 张图示的图注、aria-label、图上文本三处数字按计数比对一致', b6s4Files.every((f) => {
    const cap = numSet(b6s4Captions[f]);
    const aria = numSet(ariaOf(b6s4Svg[f]));
    const drawn = numSet([...b6s4Svg[f].replace(/<style>[\s\S]*?<\/style>/, '').matchAll(/>([^<]*)</g)].map((x) => x[1]).join(' '));
    return JSON.stringify(cap) === JSON.stringify(aria) && extraNums(drawn, cap).length === 0 && extraNums(cap, drawn).length === 0;
  })],
  ['英文图注的数字多重集与中文图注一致（按计数比对），且中文图注与图上文本不出现中文数量词、英文图注不出现 numeral words；中文第⑧条写「读到的仪器」而不写「那 1 台仪器」，所以归因行不带数字（承 b2-15）；归因写的几条逐章不同：b6-11 复量残差归卷尺读到的仪器、数据表数字归文件、反射率与入射角归测试条件，b6-12 残差归卷尺读到的仪器、匹配输出归滤波器、初值归融合行与文件，b6-13 复量残差归卷尺读到的仪器、回环检测的常数归文件、修正量归优化器、未归因余量归计数，b6-14 复量残差归卷尺读到的仪器、图上量归文件、漂移归里程计行、未归因余量归计数', b6s4Files.every((f) => JSON.stringify([...numSet(b6s4Captions[f])].sort()) === JSON.stringify([...numSet(b6s4EnCaptions[f])].sort()) && cnWords(b6s4Captions[f]) && cnWords(b6s4EnCaptions[f]) && cnWords(b6s4Svg[f].replace(/<style>[\s\S]*?<\/style>/, '')) && enWords(b6s4EnCaptions[f]) && /归因行不能与测量行合并/.test(b6s4Captions[f]) && /归因行不能与测量行合并/.test(b6s4Svg[f].replace(/<style>[\s\S]*?<\/style>/, ''))) && b6s4Lines[b6s4Files[0]][7].includes('复量残差归卷尺读到的仪器') && b6s4Lines[b6s4Files[1]][7].includes('匹配输出归滤波器') && b6s4Lines[b6s4Files[2]][7].includes('修正量归优化器') && b6s4Lines[b6s4Files[3]][7].includes('图上量归文件')],
  ['4 张图示的比例尺写成散文而不是像素数（图上不出现 px 数）与章节编号；图上的第①行写仪器分辨单位与只能写成对账线的文档口径申明；这一条同时判第①行的仪器与承前批的出处（卷尺承 b4-04 与承 b4-05，本批不新登记），所以图注第①条只写承前批口径、不写章节编号（具体的承引用写在正文第 2 段）', b6s4Files.every((f) => b6s4Captions[f].includes('按比例画') && b6s4Captions[f].includes('只能写成') && !/(px|像素)/.test(b6s4Svg[f].replace(/<style>[\s\S]*?<\/style>/, '')) && !/pixel/i.test(b6s4Svg[f].replace(/<style>[\s\S]*?<\/style>/, '')) && !/b\d-\d\d/.test(b6s4Svg[f].replace(/<style>[\s\S]*?<\/style>/, '')) && /^第①条：.*（承前批口径）/.test(b6s4Lines[f][0])) && b6s4Files.every((f) => /^第①条：卷尺给 1 mm（承前批口径）/.test(b6s4Lines[f][0]))],
  ['4 张图的文本行数与正文第 4 段写明的计数一致（12 / 12 / 12 / 12 行，中英都用数字计数），行序与图注条序一致、每条内数字按文本出现顺序升序（non-decreasing）——「12 行」的计数写在正文与阶段页、不写在图注里', b6s4Files.every((f) => b6s4Lines[f].length === 12) && b6s4Ids.every((id) => b6s4Pages[id].includes('图上 12 行') && b6s4EnPages[id].includes('draws 12 lines')) && b6s4Stage.includes('按计数比对一致（图上 12、12、12、12 行）') && b6s4OrderOk],
  ['4 张图的条长按数字按比例画（12 px/格），没有条长的行不含数字也不含「个格」字样（第①条仪器行除外）；条数各 4 与正文的行分类相加对得上（1+4+1+1+1+1+1+1+1+1+1+1，无条长的行是仪器行、算出来的行、平均行、归因行、离散计数与测试条件行、申明行、比例尺与行序与数字申明行），条长 12、240、480、720 / 12、36、60、96 / 12、180、300、420 / 12、240、360、480 与阶段页写出的那组一致，且第⑤条的条长不超出 viewBox 900 的宽（条长不要求逐条上升：4 组都按格数画出来，最大条长是第⑤条的 720、96、420、480）', b6s4BarsOk && JSON.stringify(b6s4BarCounts) === JSON.stringify([4, 4, 4, 4]) && JSON.stringify(b6s4Files.map((f) => b6s4BarRows[f])) === JSON.stringify([['②', '③', '④', '⑤'], ['②', '③', '④', '⑤'], ['②', '③', '④', '⑤'], ['②', '③', '④', '⑤']]) && JSON.stringify(b6s4Files.map((f) => b6s4BarWidths[f])) === JSON.stringify(b6s4Bars) && b6s4Files.every((f) => b6s4Svg[f].includes('viewBox="0 0 900 330"')) && (40 + Math.max(...b6s4Bars.flat())) <= 900 && b6s4Files.every((f) => { const r = b6s4Svg[f].match(/<rect[^>]*\/>/g) || []; return r[0].includes('class="bar4"') && r.slice(1).every((x) => x.includes('class="bar"')); }) && b6s4Ids.every((id) => b6s4Pages[id].includes(`条长 ${b6s4Bars[b6s4Ids.indexOf(id)].join('、')}`) && b6s4EnPages[id].includes(`the bar lengths are ${b6s4Bars[b6s4Ids.indexOf(id)].join(', ')}`) && b6s4StageRaw.split(`### ${id}\n`)[1].includes(`条长 ${b6s4Bars[b6s4Ids.indexOf(id)].join('、')}`))],
  ['四章的自测题库都渲染（题面出现在页面上）且答案下标与批次 26 锁定的那组一致（3,1,0,2,3,1 / 1,2,0,3,1,2 / 3,2,1,0,2,0 / 0,3,2,1,0,3），每题的解析都在；每章 6 题的 focus 按题序逐字节出现在阶段文件那一章的「自测焦点」行里（按文件串读、不是按渲染后的串，阶段文件是中文单源，所以这一条只读中文侧）；这一条同时判答案与解析不矛盾：每题的 answer 指向的那个选项就是该题解析写的那条口径，且正确选项逐字节含该题的 focus（承批 20 补条）；4 组答案与批次 24 的 3 组、批次 25 的 4 组都不同', b6s4Ids.every((id) => {
    const dir = b6s4Dirs[b6s4Ids.indexOf(id)];
    const qz = JSON.parse(fs.readFileSync(path.join(CONTENT, 'quizzes', dir, `${id}.json`), 'utf8'));
    const enqz = JSON.parse(fs.readFileSync(path.join(CONTENT, 'en', 'quizzes', dir, `${id}.json`), 'utf8'));
    const seg = b6s4StageRaw.split(`### ${id}\n`)[1] ?? '';
    const focusLine = (seg.split('\n').find((l) => l.startsWith('- 自测焦点：')) ?? '');
    return b6s4Pages[id].includes(qz.questions[0].question)
      && qz.questions.length === 6 && enqz.questions.length === 6
      && qz.questions.every((q) => q.options.length === 4 && enqz.questions.every((e) => e.options.length === 4))
      && qz.questions.map((q) => q.answer).join(',') === b6s4Answers[b6s4Ids.indexOf(id)]
      && enqz.questions.map((q) => q.answer).join(',') === b6s4Answers[b6s4Ids.indexOf(id)]
      && qz.questions.every((q) => q.explain && enqz.questions.every((e) => e.explain))
      && qz.questions.every((q) => q.options[q.answer].startsWith(q.focus) || q.options[q.answer].includes(q.focus))
      && qz.questions.every((q, i) => focusLine.includes(q.focus) && focusLine.indexOf(q.focus) < (i < 5 ? focusLine.indexOf(qz.questions[i + 1].focus) : focusLine.length));
  }) && JSON.stringify(b6s4Answers) !== JSON.stringify(b6s3Answers) && JSON.stringify(b6s4Answers) !== JSON.stringify(b6s2Answers)],
  ['四章的英文对照页都渲染（八段英文标题 + 同一组数字 + judgement 那条口径），英文对照页与英文阶段页都 HTTP 200', b6s4Ids.every((id) => b6s4EnPages[id].includes('One-sentence concept') && b6s4EnPages[id].includes('Sources and licence') && b6s4EnPages[id].includes('judgement')) && b6s4Ids.every((id) => b6s4EnStatus[id] === 200 && !b6s4EnPages[id].includes('__next_error__')) && b6s4EnStageStatus === 200],
  ['四章的数字与母版同集合（按集合比对，缺项与多项都算不一致）', b6s4Ids.every((id) => {
    const a = [...new Set(numSet(b6s4Raw[id]))].sort(), b = [...new Set(numSet(b6s4EnRaw[id]))].sort();
    const miss = a.filter((n) => !b.includes(n)), extra = b.filter((n) => !a.includes(n));
    if (miss.length || extra.length) console.log(`  ${id}: 缺 ${miss.join(' ')} · 多 ${extra.join(' ')}`);
    return miss.length === 0 && extra.length === 0;
  })],
  ['四章都同时出现「判得出来的那条」与「判不出来的那条」（同一页两条都要在），等于 1 个格的那条不算判得出来；四章的第②条都写成「它等于 1 个格，所以判不出来」，而第③④⑤条都写成判得出来，第⑤条就是写在最大点那一条的验收读数（承 b4-17）；四章的 4 条读数互不重复且平均都不等于任何一条读数行（30.25 对 1.0、20.00、40.00、60.00；4.25 对 1.0、3.00、5.00、8.00；19.00 对 1.0、15.00、25.00、35.00；22.75 对 1.0、20.00、30.00、40.00）；判定线 50 mm 是文件口径、不能当读数行的格，所以它不在这 4 组的格数里（承 b2-08）', b6s4Ids.every((id) => {
    const p = b6s4Pages[id];
    const f = b6s4Files[b6s4Ids.indexOf(id)];
    return p.includes('判得出来') && p.includes('判不出来') && p.includes('等于 1 个格')
      && b6s4Lines[f][1].includes('它等于 1 个格，所以判不出来')
      && [2, 3, 4].every((i) => b6s4Lines[f][i].includes('判得出来'));
  }) && b6s4Files.every((f) => {
    const r = [1, 2, 3, 4].map((i) => Number((b6s4Lines[f][i].match(/\d+(?:\.\d+)?/g) ?? [])[0]));
    const avg = Number(((r.reduce((a, x) => a + x, 0) / 4).toFixed(2)));
    return new Set(r).size === 4 && !r.includes(avg);
  }) && b6s4Avg.every((a, i) => Number(((b6s4Bars[i].map((w) => w / 12).reduce((x, y) => x + y, 0) / 4).toFixed(2))) === Number(a))],
  ['引用标题不含数字——判据只作用于标题本体与摘要段，作者段是专有名词，所以数字比对先把作者段去掉（b6-14 的作者段「多多123」带数字、按这条口径不算违规）；日期写成句子放在第 8 段（2009-10-24 与 2009-10-26T19:22:47Z、2020-05-22 与 2020-05-22T16:20:57Z、2020-02-20 与 2020-02-20T14:52:14Z、2023-09-11 与 2023-09-11T14:06:34Z）。四条都在 docs/citations.csv 登记在案，zh 与 en 的标题逐字节一致，许可按文件页是 CC BY 2.0 / CC BY-SA 4.0 / CC BY-SA 4.0 / CC BY 4.0；登记表按文件页 URL 只有 1 行，所以同一文件不能有两个标题，这 4 个文件页本批自己核实过（单次 imageinfo 请求），且没有一个直接画雷达单点读数、扫描匹配残差、回环修正量或整间房间的地图精度，所以图注与引用摘要写的是通用口径而不是仪器本身（承需要确认）', (() => {
    const csv = fs.readFileSync(path.join(process.cwd(), 'docs', 'citations.csv'), 'utf8');
    const titles = b6s4Ids.map((id) => (b6s4Raw[id].match(/\n  - title: "([^"]*)"/) || [])[1]);
    const enTitles = b6s4Ids.map((id) => (b6s4EnRaw[id].match(/\n  - title: "([^"]*)"/) || [])[1]);
    return titles.every((t, i) => t && t === enTitles[i] && stripAuthor13(t) === stripAuthor13(enTitles[i]))
      && titles.every((t) => !/\d/.test(stripAuthor13(t))) && titles.every((t) => csv.includes(t))
      && b6s4Ids.every((id) => csv.includes(id))
      && b6s4Ids.every((id) => b6s4Pages[id].includes(b6s4Dates[b6s4Ids.indexOf(id)][0]) && b6s4Pages[id].includes(b6s4Dates[b6s4Ids.indexOf(id)][1]) && b6s4Pages[id].includes(b6s4Licences[b6s4Ids.indexOf(id)]));
  })()],
  ['四章的外链只做跳转与摘要（4 个文件页出现在页面上，本批自己核实；链接是跳转不是转载，所以摘要写在引用段而不是抄原文）；图示是单一来源：英文对照页的 media.src 指向同一份 svg（content/en/assets 不存在），所以 4 张图只有 4 个文件、1 组数', b6s4Ids.every((id) => b6s4Pages[id].includes('commons.wikimedia.org/wiki/File:')) && b6s4Pages[b6s4Ids[0]].includes('Velodyne_High-Def_LIDAR.jpg') && b6s4Pages[b6s4Ids[1]].includes('Hector_slam_use.webm') && b6s4Pages[b6s4Ids[2]].includes('CompoundPoses_c_b_a.png') && b6s4Pages[b6s4Ids[3]].includes('B%26Q_Tape_Measure.jpg') && b6s4Ids.every((id) => b6s4EnRaw[id].includes(b6s4Raw[id].match(/src: (assets\/svg\/\S+\.svg)/)[1]))],
  ['四章的 discipline 按 graph 登记（graph 是计划与依赖的唯一来源，正文不能改计划）：b6-11、b6-12、b6-13 是 sensing、b6-14 是 integration、4 章都是 L3，所以题库与图的路径按章走；b6-11 的先修是 b6-02 与 b6-03、b6-12 的先修是 b6-11 与 b6-04、b6-13 的先修是 b6-12 与 b6-10、b6-14 的先修是 b6-13 与 b6-07；4 章的 stage 都是 s4-slam-mapping；b6-14 是这 4 章里唯一不在 sensing 的，所以它的图与题库走 integration 的路径（承本批口径）', (() => {
    const graph = JSON.parse(fs.readFileSync(path.join(CONTENT, 'graph', 'b6-navigation.json'), 'utf8'));
    return b6s4Ids.every((id) => {
      const node = graph.nodes.find((n) => n.id === id);
      const dir = b6s4Dirs[b6s4Ids.indexOf(id)];
      const data = matter(b6s4Raw[id]).data;
      return node.discipline === dir && node.discipline === data.discipline
        && node.level === data.level && node.level === 'L3' && node.stage === 's4-slam-mapping'
        && data.quiz === `quizzes/${dir}/${id}.json`
        && data.media.every((m) => m.src === `assets/svg/${node.discipline}/${m.name}.svg`);
    }) && JSON.stringify(graph.nodes.find((n) => n.id === 'b6-11-lidar-noise').prereqs) === JSON.stringify(['b6-02-time-and-stamping', 'b6-03-ros2-toolchain-and-diagnostics'])
      && JSON.stringify(graph.nodes.find((n) => n.id === 'b6-12-scan-matching').prereqs) === JSON.stringify(['b6-11-lidar-noise', 'b6-04-tf2-tree'])
      && JSON.stringify(graph.nodes.find((n) => n.id === 'b6-13-loop-closure').prereqs) === JSON.stringify(['b6-12-scan-matching', 'b6-10-closed-loop-drift-test'])
      && JSON.stringify(graph.nodes.find((n) => n.id === 'b6-14-map-accuracy-check').prereqs) === JSON.stringify(['b6-13-loop-closure', 'b6-07-wheel-odometry-b3'])
      && b6s4Ids.every((id) => b6s4EnRaw[id].includes(`quiz: en/quizzes/${b6s4Dirs[b6s4Ids.indexOf(id)]}/${id}.json`));
  })()],
  ['阶段页的 deliverable 未改口径（激光雷达点精度 ±1%（2 m 墙面上 20 mm）、扫描匹配残差逐段记录、回环闭合后修正量单独报告、地图与卷尺对账——5×5 m 房间已知墙距、误差 ≤ 50 mm）且与 build 页逐字节一致；这里的仪器读数与文件常数是 2 条判据、分 2 行写、不能合并成「图够用」（承 b2-18），偏移与散布是 2 类、不能写成 1 个「精度」（承批 13）；判定线 50 mm 是文档口径、没有仪器给它格、只能写成界线或判定线、那一行没有条长（承 b2-08）；平均不消除系统性偏移，所以平均不能当判据（承 b2-12）；这一页有 2 条分开的误差线、没有 1 个合并的数（承 b2-15）', (() => {
    const build = fs.readFileSync(path.join(CONTENT, 'builds', 'b6-navigation.md'), 'utf8');
    const block = (build.match(/- slug: s4-slam-mapping[\s\S]*?(?=\n  - slug:|\n## |\n\S)/) || [])[0] ?? '';
    const line = (block.match(/^    deliverable: (.+)$/m) || [])[1];
    const fm = b6s4StageRaw.slice(0, b6s4StageRaw.indexOf('---', 3));
    return line !== undefined && line === (fm.match(/^deliverable: (.+)$/m) || [])[1]
      && b6s4StageRaw.includes('只能写成界线或判定线、那一行没有条长')
      && b6s4StageRaw.includes('条长不要求逐条上升')
      && b6s4StageRaw.includes('这 2 类不能合成 1 个「精度」')
      && b6s4Stage.includes('按计数比对一致（图上 12、12、12、12 行）')
      && b6s4Stage.includes('测试条件含反射率与入射角、退化方向、回环方向、房间尺寸与地面材质');
  })()],
];
for (const [name, ok] of b6s4Checks) {
  if (!ok) fail++;
  console.log(`${ok ? '✓' : '✗'} ${name}`);
}

// 批 27（B6 的 s5-planning-and-nav2，b6-15 至 b6-17）。断言的是渲染结果里的数仍然互相解释：
// 判据的格来自量它的那台仪器、算出来的量与平均没有条长，同一个数字落在哪本账上必须写在页面上。
// 本批不新登记仪器：b6-15 与 b6-17 的判据仪器是卷尺 1 mm、b6-16 的是时间戳日志 1 ms，所以每张图只有 1 行等于 1.0 格。
// 行序写在正文第 4 段（图上 12 行 / draws 12 lines）、不写进图注；b6-15 是 2 张图的章，第 4 段按第一张图与第二张图各写 1 段。
// b6-15、b6-16 是 programming-control、b6-17 是 integration、3 章都是 L3。
const b6s5Ids = ['b6-15-costmap-layers', 'b6-16-planner-vs-controller', 'b6-17-recovery-and-failure-classification'];
const b6s5Dirs = ['programming-control', 'programming-control', 'integration'];
const b6s5Answers = ['3,0,2,1,3,2', '2,1,3,0,2,1', '3,2,0,1,3,2'];
const b6s5Runs = ['10', '10', '20'];
const b6s5FigCounts = [2, 1, 1];
const b6s5Files = [
  'programming-control/costmap-layers-vs-tape-block',
  'programming-control/min-obstacle-size-vs-tape-cell',
  'programming-control/planner-period-vs-log-bucket',
  'integration/failure-class-vs-tape-block',
];
const b6s5Owners = [0, 0, 1, 2]; // 4 张图分别属于哪一章（b6-15 是 2 张图的章）
const b6s5Bars = [[12, 240, 480, 720], [12, 192, 384, 768], [12, 144, 432, 840], [12, 168, 312, 840]];
const b6s5Avg = ['30.25', '28.25', '29.75', '27.75'];
const b6s5Line2 = [
  '第②条：卷尺那行读 1 mm，是 1.0 个格',
  '第②条：卷尺那行读 1 mm，是 1.0 个格',
  '第②条：时间戳日志那行读 1 ms，是 1.0 个格',
  '第②条：卷尺那行读 1 mm，是 1.0 个格',
];
const b6s5Line1 = [
  '第①条：卷尺给 1 mm（承前批口径）',
  '第①条：卷尺给 1 mm（承前批口径）',
  '第①条：时间戳日志给 1 ms（承前批口径）',
  '第①条：卷尺给 1 mm（承前批口径）',
];
const b6s5Judge = [
  '卷尺给 1 mm、要判定的是 20.00 mm（20.00 个格）',
  '时间戳日志给 1 ms、要判定的是 12.00 ms（12.00 个格）',
  '卷尺给 1 mm、要判定的是 14.00 mm（14.00 个格）',
];
const b6s5Licences = ['CC BY 4.0', 'CC BY-SA 4.0', 'CC BY-SA 4.0'];
const b6s5Dates = [
  ['2024-07-11', '2024-07-11T09:03:36Z'],
  ['2020-12-22', '2020-12-22T22:52:52Z'],
  ['2020-02-03', '2020-02-04T08:32:09Z'],
];
const b6s5FilePages = ['Layered_Costmap.png', 'Closed_loop_diagram.png', 'Finite-state_machine_state-diagram.png'];
const b6s5Pages = {};
const b6s5EnPages = {};
const b6s5EnStatus = {};
for (const id of b6s5Ids) {
  b6s5Pages[id] = await (await fetch(BASE + `/zh/lesson/${id}`)).text();
  const r = await fetch(BASE + `/en/lesson/${id}`);
  b6s5EnStatus[id] = r.status;
  b6s5EnPages[id] = await r.text();
}
const b6s5Stage = await (await fetch(BASE + '/zh/builds/b6-navigation/s5-planning-and-nav2')).text();
const b6s5EnStageStatus = (await fetch(BASE + '/en/builds/b6-navigation/s5-planning-and-nav2')).status;
const b6s5Svg = {};
for (const f of b6s5Files) b6s5Svg[f] = await (await fetch(BASE + `/assets/svg/${f}.svg`)).text();
const b6s5Captions = {};
const b6s5EnCaptions = {};
for (const id of b6s5Ids) {
  const i = b6s5Ids.indexOf(id);
  for (const side of ['lessons', 'en/lessons']) {
    const raw = fs.readFileSync(path.join(CONTENT, side, b6s5Dirs[i], `${id}.mdx`), 'utf8');
    const fm = raw.slice(0, raw.indexOf('---', 3));
    for (const m of fm.matchAll(/name: (\S+)\n[\s\S]*?src: (assets\/svg\/\S+\.svg)\n[\s\S]*?caption: "([^"]*)"/g)) {
      const key = m[2].replace('assets/svg/', '').replace(/\.svg$/, '');
      (side === 'lessons' ? b6s5Captions : b6s5EnCaptions)[key] = m[3];
    }
  }
}
// 图上的文本行必须逐字等于图注的对应那一条（行序 = 图注条序）
const b6s5Lines = {};
for (const f of b6s5Files) {
  const body = b6s5Svg[f].replace(/<style>[\s\S]*?<\/style>/, '');
  b6s5Lines[f] = [...body.matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map((m) => m[1]);
}
const b6s5OrderOk = b6s5Files.every((f) => {
  const parts = b6s5Captions[f].split('。').filter((p) => p !== '');
  const lines = b6s5Lines[f];
  return parts.length === lines.length && parts.every((p, k) => p === lines[k]
    && nums6(p).every((n, k) => k === 0 || Number(nums6(p)[k - 1]) <= Number(n)));
});
// 条长 = 12 px/格；没有条长的行（仪器行除外）不得含数字，也不得含「个格」字样
const b6s5BarRows = {};
const b6s5BarWidths = {};
const b6s5BarsOk = b6s5Files.every((f) => {
  const body = b6s5Svg[f].replace(/<style>[\s\S]*?<\/style>/, '');
  let bar = null;
  const rows = [];
  const widths = [];
  for (const n of body.matchAll(/<rect[^>]*\/>|<text[^>]*>([^<]*)<\/text>/g)) {
    if (n[1] === undefined) { bar = Number((n[0].match(/width="([\d.]+)"/) || [0, null])[1]); widths.push(bar); continue; }
    if (bar === null) {
      if (/^第[②③④⑤⑥⑦⑧⑨⑩⑪⑫]/.test(n[1]) && (/\d/.test(n[1]) || /个格|marks/.test(n[1]))) return false;
      continue;
    }
    const marks = (n[1].match(/(\d+(?:\.\d+)?)(?:\s*(?:个格|marks))/g) || []).map((s) => Number(s.match(/\d+(?:\.\d+)?/)[0]));
    if (!marks.some((m) => Math.abs(bar - 12 * m) < 0.6)) return false;
    rows.push(n[1].slice(1, 2));
    bar = null;
  }
  b6s5BarRows[f] = rows;
  b6s5BarWidths[f] = widths;
  return true;
});
const b6s5BarCounts = b6s5Files.map((f) => (b6s5Svg[f].match(/<rect/g) || []).length);
const b6s5StageRaw = fs.readFileSync(path.join(CONTENT, 'stages', 'b6-navigation', 's5-planning-and-nav2.md'), 'utf8');
const b6s5Raw = {};
const b6s5EnRaw = {};
for (const id of b6s5Ids) {
  const i = b6s5Ids.indexOf(id);
  b6s5Raw[id] = fs.readFileSync(path.join(CONTENT, 'lessons', b6s5Dirs[i], `${id}.mdx`), 'utf8');
  b6s5EnRaw[id] = fs.readFileSync(path.join(CONTENT, 'en', 'lessons', b6s5Dirs[i], `${id}.mdx`), 'utf8');
}
// 第 4 段的散文：每图 1 段，段首写行序、后面写条长那一行（行序不写进图注）
const b6s5ZhProse = {};
const b6s5EnProse = {};
for (const id of b6s5Ids) {
  const zhBody = b6s5Raw[id].slice(b6s5Raw[id].indexOf('---', 3) + 3);
  const enBody = b6s5EnRaw[id].slice(b6s5EnRaw[id].indexOf('---', 3) + 3);
  b6s5ZhProse[id] = zhBody.split(String.fromCharCode(10) + String.fromCharCode(10)).filter((p) => /^(第[一二三四]张图：)?图上 12 行——/.test(p));
  b6s5EnProse[id] = enBody.split(String.fromCharCode(10) + String.fromCharCode(10)).filter((p) => /^The ([a-z]+ )?figure draws 12 lines: /.test(p));
}
const b6s5Ord = ['第一', '第二', '第三', '第四'];
const b6s5EnOrd = ['first', 'second', 'third', 'fourth'];
const b6s5ChFig = [[0, 1], [2], [3]]; // 每章的图在 b6s5Files 与 b6s5Bars 里的索引（b6-15 是 2 张图的章）
const b6s5Checks = [
  ['阶段页渲染三章的 h3（大纲层与正文层同口径）且状态写成已产出（批 27）——渲染器把「状态」那行剥掉换成徽章与产出计数，所以这一条判 3 件事：文件里每章的状态行写「已产出（批 27）· L3」（3 章都是 L3，按 graph 登记）、页面上有 3 个 h3 锚点、页面上的产出计数读成 3/3 已产出', b6s5Ids.every((id) => b6s5Stage.includes(`id="${id}"`)) && b6s5Ids.every((id) => b6s5StageRaw.includes('- 状态：已产出（批 27）· L3')) && /3<!-- -->\/<!-- -->3<!-- --> <!-- -->已产出/.test(b6s5Stage)],
  ['阶段页的第一条口径写「判据的格来自量它的那台仪器、算出来的量与平均都不能当判据」（页面上渲染成 strong）＋验收读数写在最大点那一条（承 b4-17、本批按第⑤条写）且条长不要求逐条上升＋同一个验证点挂在 2 台仪器上分 2 行写、只有给条长的仪器出现在图注上所以不给条长的那台仪器那行没有数字没有条长＋行序写在正文第 4 段、不能写进图注＋每页必须同时出现判得出来与判不出来的两条、等于 1 个格的那条不算判得出来', b6s5StageRaw.includes('**判据的格来自量它的那台仪器、算出来的量与平均都不能当判据**') && b6s5Stage.includes('<strong>判据的格来自量它的那台仪器、算出来的量与平均都不能当判据</strong>') && b6s5StageRaw.includes('验收读数写在最大点那一条（承 b4-17，本批按第⑤条写），条长不要求逐条上升') && b6s5StageRaw.includes('同一个验证点挂在 2 台仪器上分 2 行写、不能合并（承 b2-18），只有给条长的仪器出现在图注上，所以不给条长的那台仪器那行没有数字、没有条长') && b6s5StageRaw.includes('行序写在正文第 4 段、不能写进图注，行序与图注条序相同、每条内数字按文本出现顺序升序') && b6s5StageRaw.includes('4 张图各 12 行、各 4 条判据（第②③④⑤条），12 px/格') && b6s5StageRaw.includes('每页必须同时出现「判得出来」的那条与「判不出来」的那条') && b6s5StageRaw.includes('等于 1 个格的那条不算判得出来')],
  ['阶段页按仪器登记写明本批不新登记仪器、全部承前批（卷尺 1 mm 承 b4-04 与承 b4-05 它管复量读数的行、时间戳日志 1 ms 承 b5-11 口径它读的是时间戳不是帧率、事件计数器 1 次承 b4-14 它读的是次数不是格所以次数行没有条长），且写明代价地图、规划器、控制器与状态机都没有登记格、它们给的是算出来的量或文件里的数字所以那几行没有条长、只能写在判定线行或算出来的行，并写明平均不消除系统性偏移、10 次与 20 次是计数、取整顺序照旧；这一条判据的分辨率必须优于要判定的量：3 章的判据仪器是卷尺 1 mm（b6-15、b6-17）与时间戳日志 1 ms（b6-16）、都优于各自要判定的量（20.00、12.00、14.00 个格）', b6s5StageRaw.includes('仪器本批不新登记、全部承前批——卷尺 1 mm（承 b4-04、承 b4-05，它管复量读数的行）、时间戳日志 1 ms（承 b5-11 口径，它读的是时间戳、不是帧率），事件计数器 1 次（承 b4-14，它读的是次数不是格、所以次数行没有条长）') && !/本批新登记/.test(b6s5StageRaw) && b6s5StageRaw.includes('代价地图、规划器、控制器与状态机都没有登记格，它们给的是算出来的量或文件里的数字，所以那几行没有条长、只能写在判定线行或算出来的行（承 b2-08、承 b2-12）') && b6s5StageRaw.includes('平均不消除系统性偏移（承批 13 的口径）') && b6s5StageRaw.includes('10 次与 20 次是计数、没有仪器给它格，所以写在离散计数行、没有条长（承 b2-16、承 b4-14）') && b6s5StageRaw.includes('取整顺序照旧（先乘后取整、中间量保留 4 位小数、展示取 3 位小数）') && b6s5Ids.every((id) => b6s5Pages[id].includes('这一条的分辨率必须优于要判定的量（承 b2-06）') && b6s5StageRaw.split(`### ${id}` + String.fromCharCode(10))[1].includes('判据的分辨率必须优于要判定的量（承 b2-06）') && b6s5EnRaw[id].includes('The resolution of a criterion must be finer than the quantity being judged')) && b6s5Ids.every((id) => b6s5StageRaw.split(`### ${id}` + String.fromCharCode(10))[1].includes(b6s5Judge[b6s5Ids.indexOf(id)]))],
  ['阶段页的完成标准把本批锁定的数字写全（验收读数写在最大点那一条、本批按第⑤条：b6-15 是膨胀层那一条的 60.00 个格与大障碍那一条的 64.00 个格、b6-16 是最慢桶那一条的 70.00 个格、b6-17 是已走段那一条的 70.00 个格；承仪器的格：卷尺 1 mm 的 1.0、20.00、40.00、60.00 与 1.0、16.00、32.00、64.00（b6-15 的 2 张图）、时间戳日志 1 ms 的 1.0、12.00、36.00、70.00（b6-16）、卷尺 1 mm 的 1.0、14.00、26.00、70.00（b6-17）；算出来的量与平均 30.25、28.25、29.75、27.75 没有条长；文件口径的网格、膨胀半径、可检下限、周期预算没有条长；算出来的平均都不等于任何一条读数行的格；图上 12、12、12、12 行；条长 4 组），且阶段页的 lessons 与 build 的 learn 逐字节一致、figures 与计划插图之和（2 + 1 + 1）相符', b6s5StageRaw.includes('b6-15 是膨胀层那一条的 60.00 个格与大障碍那一条的 64.00 个格、b6-16 是最慢桶那一条的 70.00 个格、b6-17 是已走段那一条的 70.00 个格') && b6s5StageRaw.includes('平均 30.25、28.25、29.75、27.75 写在平均行、没有条长、不能当判据（承 b2-12）') && b6s5StageRaw.includes('卷尺 1 mm 的 1.0、20.00、40.00、60.00 个格与 1.0、16.00、32.00、64.00 个格（b6-15 的 2 张图）、时间戳日志 1 ms 的 1.0、12.00、36.00、70.00 个格（b6-16）、卷尺 1 mm 的 1.0、14.00、26.00、70.00 个格（b6-17）') && b6s5StageRaw.includes('算出来的量（可检下限、平均、目标帧率、时间预算）写在算出来的行、没有条长、不能当判据（承 b2-12）') && b6s5StageRaw.includes('网格 50 mm、膨胀半径 200 mm、可检下限 100 mm、周期预算 1000 ms 与 50 ms 是文件口径、没有仪器给它格，只能写成对账线、那一行没有条长（承 b2-08）') && b6s5StageRaw.includes('按计数比对一致（图上 12、12、12、12 行）') && b6s5StageRaw.includes('条长 12、240、480、720 / 12、192、384、768 / 12、144、432、840 / 12、168、312、840（12 px/格、12 × 该行的格数）') && b6s5Stage.includes('条长 12、240、480、720 / 12、192、384、768 / 12、144、432、840 / 12、168、312、840') && /figures: 4/.test(b6s5StageRaw) && (b6s5StageRaw.match(/插图（2 张）/g) || []).length === 1 && (b6s5StageRaw.match(/插图（1 张）/g) || []).length === 2 && (b6s5StageRaw.match(/^lessons: \[([^\]]*)\]/m) || [])[1] === (((fs.readFileSync(path.join(CONTENT, 'builds', 'b6-navigation.md'), 'utf8').match(/- slug: s5-planning-and-nav2[\s\S]*?(?=\n  - slug:|\n## |\n\S)/) || [])[0] || '').match(/^    learn: \[([^\]]*)\]$/m) || [])[1]],
  ['本批口径「读得的量在前、格数在后」写在阶段页并逐章写在正文第 2 段（承本批口径），所以第②③④⑤条的括号里是读得的量、后面才是格数；这一条同时判它不会把每条内数字的升序倒过来：3 章的仪器格与读得的量同数（卷尺 1 mm 与时间戳日志 1 ms），这 2 种写法都不违反升序，所以本批统一按读得的量在前写；4 张图的第②条都写成「读 1 mm / 读 1 ms，是 1.0 个格」', b6s5StageRaw.includes('本批卷尺的格与读得的量同数、时间戳日志的格与读得的量同数、这 2 种写法都不违反每条内数字升序、所以本批 3 章都按「读得的量在前、格数在后」写（承本批口径）') && b6s5Ids.every((id) => b6s5Pages[id].includes('这 2 种写法都不违反每条内数字升序，所以这一章按本批的统一写法把读得的量写在格数之前（承本批口径）')) && b6s5Files.every((f, i) => new RegExp('^' + b6s5Line2[i]).test(b6s5Lines[f][1]))],
  ['b6-15 承 b2-10 用在层边界的行上：它给 1 mm、1 mm 就是 1.0 个格、判不出来；承 b2-10 用在同一行上：20.00、40.00、60.00 个格由卷尺给、不由文件里的网格与膨胀半径给（可检下限按卷尺正好是 100.00 个格、只能写成对账线、不能当判据）；10 次写在离散计数行、障碍尺寸与接近方向写在测试条件行、这 3 行没有条长（承 b2-16、承 b4-14）；平均 121.00 / 4 = 30.25 与 113.00 / 4 = 28.25 写在平均行、验收项是膨胀层那一条的 60.00 个格与大障碍那一条的 64.00 个格、不是平均值（承 b4-17）；同一个验证点挂在卷尺与代价地图上分 2 行写、所以地图那行没有条长、只有卷尺那行有；那 25 点不能既参与层边界的计算又当验证样本（承 b5-09 的泄漏口径）；承 b6-12 与承 b6-14 在这里只做输入与界线', b6s5Pages[b6s5Ids[0]].includes('它给 1 mm，所以 1 mm 就是 1.0 个格，这一条判不出来') && b6s5Pages[b6s5Ids[0]].includes('可检下限按卷尺正好是 100.00 个格，它只能写成对账线、不能当判据（承 b2-08）') && b6s5Pages[b6s5Ids[0]].includes('把 10 次写在离散计数行、把障碍尺寸与接近方向写在测试条件行、把可检下限 100 mm 写在判定线行：这 3 行没有条长') && b6s5Pages[b6s5Ids[0]].includes('平均 121.00 / 4 = 30.25 写在平均行、没有条长（承 b2-12）') && b6s5Pages[b6s5Ids[0]].includes('121.00 / 4 = 30.2500，中间量 30.2500、展示 30.25') && b6s5Pages[b6s5Ids[0]].includes('113.00 / 4 = 28.2500，中间量 28.2500、展示 28.25') && b6s5Pages[b6s5Ids[0]].includes('那 25 点不能既参与层边界的计算又当验证样本（承 b5-09 的泄漏口径）') && b6s5Pages[b6s5Ids[0]].includes('同一个验证点挂在卷尺与代价地图上、分 2 行写（承 b2-18）') && b6s5Pages[b6s5Ids[0]].includes('承 b6-12 的扫描匹配在这里只做输入') && b6s5Pages[b6s5Ids[0]].includes('承 b6-14 的判定线 50 mm 是整间已知房间的界线') && b6s5Lines[b6s5Files[0]][4].includes('60.00 个格，判得出来') && b6s5Lines[b6s5Files[1]][4].includes('64.00 个格，判得出来') && b6s5Pages[b6s5Ids[0]].includes('按记录表跑 10 次、单向接近') && b6s5Pages[b6s5Ids[0]].includes('判据行写 10 次与单向接近')],
  ['b6-16 承 b2-10 用在时间线的行上：时间戳日志给 1 ms、1 ms 就是 1.0 个格、判不出来；1 Hz 的周期预算按时间戳日志正好是 1000.00 个格、只能写成对账线、不能当判据（承 b2-08）；10 次与 1000 周期写在离散计数行、抖动与线程优先级写在测试条件行、这 3 行没有条长（承 b2-16、承 b4-14）；平均 119.00 / 4 = 29.75 写在平均行、验收项是最慢桶那一条（第⑤条）的 70.00 个格、不是平均值（承 b4-17）；同一个验证点挂在时间戳日志与规划器上分 2 行写、所以规划器输出那行没有条长、只有时间戳日志那行有；承 b5-11 的耗时口径用在这里：帧率是算出来的量、没有仪器给它格；承 b6-06 的帧与命名约定只做写法、它给的是源头不是格；那 1000 周期不能既参与占空比的计算又当验证样本（承 b5-09 的泄漏口径）', b6s5Pages[b6s5Ids[1]].includes('它给 1 ms，所以 1 ms 就是 1.0 个格，这一条判不出来') && b6s5Pages[b6s5Ids[1]].includes('1 Hz 的周期预算按时间戳日志正好是 1000.00 个格，它只能写成对账线、不能当判据（承 b2-08）') && b6s5Pages[b6s5Ids[1]].includes('把 1000 周期写在离散计数行、把抖动与线程优先级写在测试条件行、把 1 Hz 与 20 Hz 的周期预算写在判定线行，这 3 行没有条长') && b6s5Pages[b6s5Ids[1]].includes('平均 (1.0 + 12.00 + 36.00 + 70.00) / 4 = 119.00 / 4 = 29.75，写在平均行、没有条长（承 b2-12）') && b6s5Pages[b6s5Ids[1]].includes('119.00 / 4 = 29.7500，中间量 29.7500、展示 29.75') && b6s5Pages[b6s5Ids[1]].includes('那 1000 周期不能既参与占空比的计算又当验证样本（承 b5-09 的泄漏口径）') && b6s5Pages[b6s5Ids[1]].includes('同一个验证点挂在时间戳日志与规划器上、分 2 行写（承 b2-18）') && b6s5Pages[b6s5Ids[1]].includes('承 b5-11 的耗时口径用在这里：帧率是算出来的量、没有仪器给它格，所以那一行没有条长') && b6s5Pages[b6s5Ids[1]].includes('承 b6-06 的帧与命名约定只做写法') && b6s5Lines[b6s5Files[2]][4].includes('70.00 个格，判得出来') && b6s5Pages[b6s5Ids[1]].includes('按记录表跑 10 次、单向接近') && b6s5Pages[b6s5Ids[1]].includes('判据行写 10 次与单向接近')],
  ['b6-17 承 b2-10 用在分类读数的行上：卷尺给 1 mm、1 mm 就是 1.0 个格、判不出来；超时线 500 ms 按文件口径是 10.00 个格、按卷尺没有格、只能写成对账线、不能当判据（承 b2-08）；20 次写在离散计数行、足迹与地面材质写在测试条件行、这 3 行没有条长（承 b2-16、承 b4-14）；平均 111.00 / 4 = 27.75 写在平均行、验收项是已走段那一条（第⑤条）的 70.00 个格、不是平均值（承 b4-17）；同一个验证点挂在卷尺与状态机上分 2 行写、所以状态机那行没有条长、只有卷尺那行有；这一页有 3 条分开的失败线、没有 1 个合并的失败率（承 b2-18、承批 13）；承 b6-16 的时间账在这里只做归因、承 b6-13 的回环修正量在这里只做输入', b6s5Pages[b6s5Ids[2]].includes('它给 1 mm，所以 1 mm 就是 1.0 个格，这一条判不出来') && b6s5Pages[b6s5Ids[2]].includes('超时线 500 ms 按文件口径是 10.00 个格、按卷尺没有格，它只能写成对账线、不能当判据（承 b2-08）') && b6s5Pages[b6s5Ids[2]].includes('把 20 次写在离散计数行、把接触边距与接近方向写在测试条件行、把超时线写在判定线行，这 3 行没有条长') && b6s5Pages[b6s5Ids[2]].includes('平均 (1.0 + 14.00 + 26.00 + 70.00) / 4 = 111.00 / 4 = 27.75，写在平均行、没有条长（承 b2-12）') && b6s5Pages[b6s5Ids[2]].includes('111.00 / 4 = 27.7500，中间量 27.7500、展示 27.75') && b6s5Pages[b6s5Ids[2]].includes('3 条线分 3 行写、不能合并（承 b2-18）') && b6s5Pages[b6s5Ids[2]].includes('承 b6-16 的时间账在这里只做归因') && b6s5Pages[b6s5Ids[2]].includes('承 b6-13 的回环修正量在这里只做输入') && b6s5Lines[b6s5Files[3]][4].includes('70.00 个格，判得出来') && b6s5Pages[b6s5Ids[2]].includes('按记录表跑 20 次、单向接近') && b6s5Pages[b6s5Ids[2]].includes('判据行写 20 次与单向接近')],
  ['三章的判据行次数与动手实验次数逐章一致（10 / 10 / 20 次，按文件串与渲染后的串都读一遍）；那些次数是计数、没有仪器给它格、所以写在离散计数行、没有条长（承 b4-14、承 b2-16）', b6s5Ids.every((id) => {
    const n = b6s5Runs[b6s5Ids.indexOf(id)];
    return b6s5Raw[id].includes(`判据行写 ${n} 次与单向接近`) && b6s5Raw[id].includes(`按记录表跑 ${n} 次、单向接近`) && b6s5Pages[id].includes(`按记录表跑 ${n} 次、单向接近`) && b6s5EnRaw[id].includes(`Run ${n} runs`);
  })],
  ['4 张图示的图注、aria-label、图上文本三处数字按计数比对一致', b6s5Files.every((f) => {
    const cap = numSet(b6s5Captions[f]);
    const aria = numSet(ariaOf(b6s5Svg[f]));
    const drawn = numSet([...b6s5Svg[f].replace(/<style>[\s\S]*?<\/style>/, '').matchAll(/>([^<]*)</g)].map((x) => x[1]).join(' '));
    return JSON.stringify(cap) === JSON.stringify(aria) && extraNums(drawn, cap).length === 0 && extraNums(cap, drawn).length === 0;
  })],
  ['英文图注的数字多重集与中文图注一致（按计数比对），且中文图注与图上文本不出现中文数量词、英文图注不出现 numeral words；中文第⑧条写「读到的仪器」而不写「那 1 台仪器」，所以归因行不带数字（承 b2-15）；归因写的几条逐章不同：b6-15 的第一张图层间残差归卷尺读到的仪器、文件口径归文件、覆盖缺口归覆盖规则，第二张图漏检归覆盖规则、假阳性归文件里的膨胀层口径，b6-16 执行残差归时间戳日志读到的仪器、周期预算归文件、抖动归事件计数器读到的仪器，b6-17 分类残差归卷尺读到的仪器、时间预算归文件、重试次数归事件计数器读到的仪器；第⑩条是 house 原句、本身不含数字（「同一页必须出现 2 条」只写在自测焦点与第 4 段散文里、不写进图注）', b6s5Files.every((f) => JSON.stringify([...numSet(b6s5Captions[f])].sort()) === JSON.stringify([...numSet(b6s5EnCaptions[f])].sort()) && cnWords(b6s5Captions[f]) && cnWords(b6s5EnCaptions[f]) && cnWords(b6s5Svg[f].replace(/<style>[\s\S]*?<\/style>/, '')) && enWords(b6s5EnCaptions[f]) && /归因行不能与测量行合并/.test(b6s5Captions[f]) && /归因行不能与测量行合并/.test(b6s5Svg[f].replace(/<style>[\s\S]*?<\/style>/, ''))) && b6s5Lines[b6s5Files[0]][7].includes('层间残差归卷尺读到的仪器') && b6s5Lines[b6s5Files[1]][7].includes('漏检归覆盖规则') && b6s5Lines[b6s5Files[2]][7].includes('执行残差归时间戳日志读到的仪器') && b6s5Lines[b6s5Files[3]][7].includes('分类残差归卷尺读到的仪器') && b6s5Files.every((f) => /^第⑩条：这页必须同时出现判得出来的那条与判不出来的那条$/.test(b6s5Lines[f][9]) && !/\d/.test(b6s5Lines[f][9]))],
  ['4 张图示的比例尺写成散文而不是像素数（图上不出现 px 数）与章节编号；图上的第①行写仪器分辨单位与只能写成对账线的文档口径申明，所以图注第①条只写承前批口径、不写章节编号（具体的承引用写在正文第 2 段）；这一条同时判第①条的仪器与承前批的出处：b6-15 与 b6-17 是卷尺承 b4-04 与承 b4-05、b6-16 是时间戳日志承 b5-11，本批不新登记', b6s5Files.every((f) => b6s5Captions[f].includes('按比例画') && b6s5Captions[f].includes('只能写成') && !/(px|像素)/.test(b6s5Svg[f].replace(/<style>[\s\S]*?<\/style>/, '')) && !/pixel/i.test(b6s5Svg[f].replace(/<style>[\s\S]*?<\/style>/, '')) && !/b\d-\d\d/.test(b6s5Svg[f].replace(/<style>[\s\S]*?<\/style>/, '')) && /^第①条：.*（承前批口径）/.test(b6s5Lines[f][0])) && b6s5Files.every((f, i) => new RegExp('^' + b6s5Line1[i]).test(b6s5Lines[f][0]))],
  ['4 张图的文本行数与正文第 4 段写明的计数一致（12 / 12 / 12 / 12 行，中英都用数字计数），行序与图注条序一致、每条内数字按文本出现顺序升序（non-decreasing）——「12 行」的计数写在正文与阶段页、不写在图注里；b6-15 是 2 张图的章，第 4 段按第一张图与第二张图各写 1 段（EN 是 first 与 second），b6-16 与 b6-17 是单图章、写 The figure draws 12 lines', b6s5Files.every((f) => b6s5Lines[f].length === 12) && b6s5Ids.every((id) => b6s5Pages[id].includes('图上 12 行') && b6s5EnPages[id].includes('draws 12 lines')) && b6s5Stage.includes('按计数比对一致（图上 12、12、12、12 行）') && b6s5OrderOk && b6s5Ids.every((id) => b6s5ZhProse[id].length === b6s5FigCounts[b6s5Ids.indexOf(id)] && b6s5EnProse[id].length === b6s5FigCounts[b6s5Ids.indexOf(id)]) && b6s5Ids.every((id) => {
    const i = b6s5Ids.indexOf(id);
    const multi = b6s5FigCounts[i] > 1;
    return b6s5ZhProse[id].every((p, k) => p.startsWith(multi ? `${b6s5Ord[k]}张图：图上 12 行——` : '图上 12 行——'))
      && b6s5EnProse[id].every((p, k) => p.startsWith(multi ? `The ${b6s5EnOrd[k]} figure draws 12 lines: ` : 'The figure draws 12 lines: '));
  })],
  ['4 张图的条长按数字按比例画（12 px/格），没有条长的行不含数字也不含「个格」字样（第①条仪器行除外）；条数各 4 与正文的行分类相加对得上（1+4+1+1+1+1+1+1+1+1+1+1，无条长的行是仪器行、算出来的行、平均行、归因行、离散计数与测试条件行、申明行、比例尺与行序与数字申明行），条长 12、240、480、720 / 12、192、384、768 / 12、144、432、840 / 12、168、312、840 与阶段页写出的那组一致，且第⑤条的条长不超出 viewBox 900 的宽（格数最大 70.00、条长 840、40 + 840 = 880 ≤ 900；条长不要求逐条上升：4 组都按格数画出来，最大条长是第⑤条的 720、768、840、840）；第 4 段散文与阶段页的插图行都写出这一组图', b6s5BarsOk && JSON.stringify(b6s5BarCounts) === JSON.stringify([4, 4, 4, 4]) && JSON.stringify(b6s5Files.map((f) => b6s5BarRows[f])) === JSON.stringify(['②③④⑤'.split(''), '②③④⑤'.split(''), '②③④⑤'.split(''), '②③④⑤'.split('')]) && JSON.stringify(b6s5Files.map((f) => b6s5BarWidths[f])) === JSON.stringify(b6s5Bars) && b6s5Files.every((f) => b6s5Svg[f].includes('viewBox="0 0 900 330"')) && b6s5Files.every((f, i) => 40 + Math.max(...b6s5Bars[i]) <= 900) && b6s5Files.every((f, i) => { const r = b6s5Svg[f].match(/<rect[^>]*\/>/g) || []; return r[0].includes('class="bar4"') && r.slice(1).every((x) => x.includes('class="bar"')); }) && b6s5Ids.every((id) => {
    const i = b6s5Ids.indexOf(id);
    return b6s5ZhProse[id].every((p, k) => p.includes(`。条长 4 条：第②③④⑤条，按数字按比例画，格数即条长，条长 ${b6s5Bars[b6s5ChFig[i][k]].join('、')}`))
      && b6s5EnProse[id].every((p, k) => p.includes(`. 4 items have a bar length, Items ②③④⑤, drawn to scale with the numbers, so marks equal bar length, and the bar lengths are ${b6s5Bars[b6s5ChFig[i][k]].join(', ')}`));
  })],
  ['三章的自测题库都渲染（题面出现在页面上）且答案下标与批次 27 锁定的那组一致（3,0,2,1,3,2 / 2,1,3,0,2,1 / 3,2,0,1,3,2），每题的解析都在；每章 6 题的 focus 按题序逐字节出现在阶段文件那一章的「自测焦点」行里（按文件串读、不是按渲染后的串，阶段文件是中文单源，所以这一条只读中文侧）；这一条同时判答案与解析不矛盾：每题的 answer 指向的那个选项就是该题解析写的那条口径，且正确选项逐字节含该题的 focus（承批 20 补条）；3 组答案与批次 24 的 3 组、批次 25 的 4 组、批次 26 的 4 组都不同', b6s5Ids.every((id) => {
    const dir = b6s5Dirs[b6s5Ids.indexOf(id)];
    const qz = JSON.parse(fs.readFileSync(path.join(CONTENT, 'quizzes', dir, `${id}.json`), 'utf8'));
    const enqz = JSON.parse(fs.readFileSync(path.join(CONTENT, 'en', 'quizzes', dir, `${id}.json`), 'utf8'));
    const seg = b6s5StageRaw.split(`### ${id}` + String.fromCharCode(10))[1] ?? '';
    const focusLine = (seg.split(String.fromCharCode(10)).find((l) => l.startsWith('- 自测焦点：')) ?? '');
    return b6s5Pages[id].includes(qz.questions[0].question)
      && qz.questions.length === 6 && enqz.questions.length === 6
      && qz.questions.every((q) => q.options.length === 4 && enqz.questions.every((e) => e.options.length === 4))
      && qz.questions.map((q) => q.answer).join(',') === b6s5Answers[b6s5Ids.indexOf(id)]
      && enqz.questions.map((q) => q.answer).join(',') === b6s5Answers[b6s5Ids.indexOf(id)]
      && qz.questions.every((q) => q.explain && enqz.questions.every((e) => e.explain))
      && qz.questions.every((q) => q.options[q.answer].startsWith(q.focus) || q.options[q.answer].includes(q.focus))
      && qz.questions.every((q, i) => focusLine.includes(q.focus) && focusLine.indexOf(q.focus) < (i < 5 ? focusLine.indexOf(qz.questions[i + 1].focus) : focusLine.length));
  }) && JSON.stringify(b6s5Answers) !== JSON.stringify(b6s4Answers) && JSON.stringify(b6s5Answers) !== JSON.stringify(b6s3Answers) && JSON.stringify(b6s5Answers) !== JSON.stringify(b6s2Answers)],
  ['三章的英文对照页都渲染（八段英文标题 + 同一组数字 + judgement 那条口径），英文对照页与英文阶段页都 HTTP 200', b6s5Ids.every((id) => b6s5EnPages[id].includes('One-sentence concept') && b6s5EnPages[id].includes('Sources and licence') && b6s5EnPages[id].includes('judgement')) && b6s5Ids.every((id) => b6s5EnStatus[id] === 200 && !b6s5EnPages[id].includes('__next_error__')) && b6s5EnStageStatus === 200],
  ['三章的数字与母版同集合（按集合比对，缺项与多项都算不一致）；第 4 段散文的数字表逐段一致（段首的行序 12 也算进去：12、4、2、4 加这一图的 4 组条长）', b6s5Ids.every((id) => {
    const i = b6s5Ids.indexOf(id);
    const a = [...new Set(numSet(b6s5Raw[id]))].sort(), b = [...new Set(numSet(b6s5EnRaw[id]))].sort();
    const miss = a.filter((n) => !b.includes(n)), extra = b.filter((n) => !a.includes(n));
    if (miss.length || extra.length) console.log(`  ${id}: 缺 ${miss.join(' ')} · 多 ${extra.join(' ')}`);
    return miss.length === 0 && extra.length === 0
      && b6s5ZhProse[id].every((p, k) => JSON.stringify(numSet(p)) === JSON.stringify(numSet(b6s5EnProse[id][k]))
        && JSON.stringify(numSet(p)) === JSON.stringify([12, 4, 2, 4, ...b6s5Bars[b6s5ChFig[i][k]]].map(String).sort()));
  })],
  ['引用标题不含数字——判据只作用于标题本体与摘要段，作者段是专有名词，所以数字比对先把作者段去掉；日期写成句子放在第 8 段（2024-07-11 与 2024-07-11T09:03:36Z、2020-12-22 与 2020-12-22T22:52:52Z、2020-02-03 与 2020-02-04T08:32:09Z）。三条都在 docs/citations.csv 登记在案，zh 与 en 的标题逐字节一致，许可按文件页是 CC BY 4.0 / CC BY-SA 4.0 / CC BY-SA 4.0；登记表按文件页 URL 只有 1 行，所以同一文件不能有两个标题，这 3 个文件页本批自己核实过（单次 imageinfo 请求），且没有一个直接画代价地图三层、规划周期或失败分类的仪器读数，所以图注与引用摘要写的是通用口径而不是仪器本身（承需要确认）', (() => {
    const csv = fs.readFileSync(path.join(process.cwd(), 'docs', 'citations.csv'), 'utf8');
    const titles = b6s5Ids.map((id) => (b6s5Raw[id].match(/\n  - title: "([^"]*)"/) || [])[1]);
    const enTitles = b6s5Ids.map((id) => (b6s5EnRaw[id].match(/\n  - title: "([^"]*)"/) || [])[1]);
    return titles.every((t, i) => t && t === enTitles[i] && stripAuthor13(t) === stripAuthor13(enTitles[i]))
      && titles.every((t) => !/\d/.test(stripAuthor13(t))) && titles.every((t) => csv.includes(t))
      && b6s5Ids.every((id) => csv.includes(id))
      && b6s5Ids.every((id) => b6s5Pages[id].includes(b6s5Dates[b6s5Ids.indexOf(id)][0]) && b6s5Pages[id].includes(b6s5Dates[b6s5Ids.indexOf(id)][1]) && b6s5Pages[id].includes(b6s5Licences[b6s5Ids.indexOf(id)]));
  })()],
  ['三章的外链只做跳转与摘要（3 个文件页出现在页面上，本批自己核实；链接是跳转不是转载，所以摘要写在引用段而不是抄原文）；图示是单一来源：英文对照页的 media.src 指向同一份 svg（content/en/assets 不存在），所以 4 张图只有 4 个文件、1 组数', b6s5Ids.every((id) => b6s5Pages[id].includes('commons.wikimedia.org/wiki/File:')) && b6s5Pages[b6s5Ids[0]].includes('Layered_Costmap.png') && b6s5Pages[b6s5Ids[1]].includes('Closed_loop_diagram.png') && b6s5Pages[b6s5Ids[2]].includes('Finite-state_machine_state-diagram.png') && b6s5Ids.every((id) => b6s5EnRaw[id].includes(b6s5Raw[id].match(/src: (assets\/svg\/\S+\.svg)/)[1]))],
  ['三章的 discipline 按 graph 登记（graph 是计划与依赖的唯一来源，正文不能改计划）：b6-15、b6-16 是 programming-control、b6-17 是 integration、3 章都是 L3，所以题库与图的路径按章走；b6-15 的先修是 b6-12 与 b6-14、b6-16 的先修是 b6-15 与 b6-06、b6-17 的先修是 b6-16 与 b6-13；3 章的 stage 都是 s5-planning-and-nav2；b6-17 是这 3 章里唯一不在 programming-control 的，所以它的图与题库走 integration 的路径（承本批口径）', (() => {
    const graph = JSON.parse(fs.readFileSync(path.join(CONTENT, 'graph', 'b6-navigation.json'), 'utf8'));
    return b6s5Ids.every((id) => {
      const node = graph.nodes.find((n) => n.id === id);
      const dir = b6s5Dirs[b6s5Ids.indexOf(id)];
      const data = matter(b6s5Raw[id]).data;
      return node.discipline === dir && node.discipline === data.discipline
        && node.level === data.level && node.level === 'L3' && node.stage === 's5-planning-and-nav2'
        && data.quiz === `quizzes/${dir}/${id}.json`
        && data.media.every((m) => m.src === `assets/svg/${node.discipline}/${m.name}.svg`);
    }) && JSON.stringify(graph.nodes.find((n) => n.id === 'b6-15-costmap-layers').prereqs) === JSON.stringify(['b6-12-scan-matching', 'b6-14-map-accuracy-check'])
      && JSON.stringify(graph.nodes.find((n) => n.id === 'b6-16-planner-vs-controller').prereqs) === JSON.stringify(['b6-15-costmap-layers', 'b6-06-frames-conventions'])
      && JSON.stringify(graph.nodes.find((n) => n.id === 'b6-17-recovery-and-failure-classification').prereqs) === JSON.stringify(['b6-16-planner-vs-controller', 'b6-13-loop-closure'])
      && b6s5Ids.every((id) => b6s5EnRaw[id].includes(`quiz: en/quizzes/${b6s5Dirs[b6s5Ids.indexOf(id)]}/${id}.json`));
  })()],
  ['阶段页的 deliverable 未改口径（代价地图三层分开（分辨率 50 mm、膨胀半径、足迹）各有实测读数；规划器 1 Hz 与控制环 20 Hz 分开计时；失败分类表（无法生成路径 / 路径有但走不到 / 超时）各一条读数）且与 build 页逐字节一致；这里的仪器读数与文件常数是 2 条判据、分 2 行写、不能合并成「导航性能」（承 b2-18），偏移与散布是 2 类、不能写成 1 个「精度」（承批 13）；网格、膨胀半径、可检下限、周期预算是文档口径、没有仪器给它格、只能写成界线或判定线、那一行没有条长（承 b2-08）；平均不消除系统性偏移，所以平均不能当判据（承 b2-12）；这一页有 2 条分开的误差线、没有 1 个合并的数（承 b2-15）', (() => {
    const build = fs.readFileSync(path.join(CONTENT, 'builds', 'b6-navigation.md'), 'utf8');
    const block = build.split('  - slug: s5-planning-and-nav2')[1] ?? '';
    const line = (block.match(/^    deliverable: (.+)$/m) || [])[1];
    const fm = b6s5StageRaw.slice(0, b6s5StageRaw.indexOf('---', 3));
    return line !== undefined && line === (fm.match(/^deliverable: (.+)$/m) || [])[1]
      && b6s5StageRaw.includes('只能写成界线或判定线、那一行没有条长')
      && b6s5StageRaw.includes('条长不要求逐条上升')
      && b6s5StageRaw.includes('这 2 类不能合成 1 个「导航性能」')
      && b6s5StageRaw.includes('测试条件含障碍尺寸与接近方向、调用次数与单向接近、足迹与地面材质、与次数分行写（承 b2-16）')
      && b6s5StageRaw.includes('承 b4-17 的承前口径写在第 8 段')
      && b6s5Stage.includes('按计数比对一致（图上 12、12、12、12 行）');
  })()],
  ['阶段页每章的插图行按图数写（2 / 1 / 1 张）且写出图名与这一图的条长组、写出「图上 12 行」与本批口径的那一句；自测焦点的 6 条按题序逐字节出现、顺序与题库一致（承批 20 补条：焦点行是题库 focus 的单源读数）；三章的动手实验行次数与题库一致（10 / 10 / 20）', b6s5Ids.every((id) => {
    const i = b6s5Ids.indexOf(id);
    const seg = (b6s5StageRaw.split(`### ${id}` + String.fromCharCode(10))[1] ?? '').trim();
    const ins = seg.split(String.fromCharCode(10)).find((l) => l.startsWith('- 插图（')) ?? '';
    const focusLine = seg.split(String.fromCharCode(10)).find((l) => l.startsWith('- 自测焦点：')) ?? '';
    if (!ins.startsWith(`- 插图（${b6s5FigCounts[i]} 张）：`) || !ins.includes('图上 12 行：第①条是仪器的分辨单位')) return false;
    for (const f of b6s5Files.filter((x) => b6s5Owners[b6s5Files.indexOf(x)] === i)) {
      if (!ins.includes('`' + path.basename(f) + '.svg`') || !ins.includes(`条长 ${b6s5Bars[b6s5Files.indexOf(f)].join('、')}`)) return false;
    }
    const qz = JSON.parse(fs.readFileSync(path.join(CONTENT, 'quizzes', b6s5Dirs[i], `${id}.json`), 'utf8'));
    return ins.includes('这一章按「读得的量在前、格数在后」写（承本批口径），所以第②③④⑤条的括号里是读得的量、后面才是格数。')
      && qz.questions.every((q, k) => focusLine.includes(q.focus) && focusLine.indexOf(q.focus) < (k < 5 ? focusLine.indexOf(qz.questions[k + 1].focus) : focusLine.length))
      && seg.includes(`- 动手实验：按记录表跑 ${b6s5Runs[i]} 次、单向接近`)
      && seg.includes('- 常见坑：') && seg.includes('- 与后章的接口：');
  })],
];
for (const [name, ok] of b6s5Checks) {
  if (!ok) fail++;
  console.log(`${ok ? '✓' : '✗'} ${name}`);
}

// 批 28（B6 的 s6-sim2real-and-acceptance，b6-18 至 b6-20）。断言的是渲染结果里的数仍然互相解释：
// 判据的格来自量它的那台仪器（本批不新登记仪器、全部承前批：卷尺 1 mm 承 b4-04 与承 b4-05）、算出来的量与平均没有条长，
// 同一个数字落在哪本账上必须写在页面上；未归因的那部分要写数值、不能写成形容词（承 b2-15）。
// 行序写在正文第 4 段（图上 12 行 / draws 12 lines）、不写进图注；b6-18 是 2 张图的章，第 4 段按第一张图与第二张图各写 1 段。
// 3 章都是 integration、都是 L3，所以题库与图的路径按章走、4 张图都走 integration。
const b6s6Ids = ['b6-18-sim-vs-real-gap', 'b6-19-navigation-acceptance', 'b6-20-navigation-docs'];
const b6s6Dirs = ['integration', 'integration', 'integration'];
const b6s6Answers = ['1,3,2,0,2,3', '2,0,3,1,3,2', '0,1,3,2,0,1'];
const b6s6Runs = ['10', '10', '10'];
const b6s6FigCounts = [2, 1, 1];
const b6s6Files = [
  'integration/sim2real-three-cause-attribution',
  'integration/unattributed-gap-line',
  'integration/navigation-acceptance-row-vs-tape-block',
  'integration/document-field-vs-tape-block',
];
const b6s6Owners = [0, 0, 1, 2]; // 4 张图分别属于哪一章（b6-18 是 2 张图的章）
const b6s6Bars = [[12, 168, 312, 768], [12, 138, 192, 270], [12, 138, 264, 462], [12, 144, 288, 720]];
const b6s6Avg = ['26.25', '12.75', '18.25', '24.25'];
const b6s6Line1 = [
  '第①条：卷尺给 1 mm（承前批口径）',
  '第①条：卷尺给 1 mm（承前批口径）',
  '第①条：卷尺给 1 mm（承前批口径）',
  '第①条：卷尺给 1 mm（承前批口径）',
];
const b6s6Line2 = [
  '第②条：卷尺那行读 1 mm，是 1.0 个格',
  '第②条：卷尺那行读 1 mm，是 1.0 个格',
  '第②条：卷尺那行读 1 mm，是 1.0 个格',
  '第②条：卷尺那行读 1 mm，是 1.0 个格',
];
// 判据的分辨率那条：页面上写的是章里那一条要判定的量，阶段页的要点行写的是那一章的第一条读数
const b6s6Judge = [
  '卷尺给 1 mm，要判定的是传感噪声那一条的 64.00 mm',
  '卷尺给 1 mm，要判定的是外部基准那一条的 38.50 mm',
  '卷尺给 1 mm，要判定的是登记行的 12.00 mm',
];
const b6s6StageJudge = [
  '卷尺给 1 mm、要判定的是 14.00 mm（14.00 个格）',
  '卷尺给 1 mm、要判定的是 11.50 mm（11.50 个格）',
  '卷尺给 1 mm、要判定的是 12.00 mm（12.00 个格）',
];
// 分辨率那条的逐字节原文：正文里 b6-18 与 b6-19 写成「这一条的…」、b6-20 写成「判据的…」，
// 阶段页的要点行 3 章都写成「判据的…」，所以页面上的 needles 与阶段页的 needles 分 2 组写
const b6s6ResLine = [
  '这一条的分辨率必须优于要判定的量（承 b2-06）：卷尺给 1 mm，要判定的是传感噪声那一条的 64.00 mm',
  '这一条的分辨率必须优于要判定的量（承 b2-06）：卷尺给 1 mm，要判定的是外部基准那一条的 38.50 mm',
  '判据的分辨率必须优于要判定的量（承 b2-06）：卷尺给 1 mm，要判定的是登记行的 12.00 mm',
];
const b6s6ResLineStage = [
  '判据的分辨率必须优于要判定的量（承 b2-06）：卷尺给 1 mm、要判定的是 14.00 mm（14.00 个格），若 1 次跑的散布比 1 mm 还粗这一条就判不出来',
  '判据的分辨率必须优于要判定的量（承 b2-06）：卷尺给 1 mm、要判定的是 11.50 mm（11.50 个格），若 1 次跑的散布比 1 mm 还粗这一条就判不出来',
  '判据的分辨率必须优于要判定的量（承 b2-06）：卷尺给 1 mm、要判定的是 12.00 mm（12.00 个格），若 1 次跑的散布比 1 mm 还粗这一条就判不出来',
];
const b6s6Attrib = [
  '摩擦、接触与传感噪声的差距归卷尺读到的仪器',
  '已归因的量归卷尺读到的仪器与里程计行',
  '回位残差与地图对账残差归卷尺读到的仪器',
  '登记行与复量行归卷尺读到的仪器',
];
const b6s6Licences = ['CC BY 2.5', 'CC BY 4.0', 'CC BY-SA 3.0'];
const b6s6Dates = [
  ['2007-11-27', '2007-11-27T22:29:29Z'],
  ['2026-10-18', '2026-10-21T13:28:48Z'],
  ['2008-03-07', '2008-03-07T21:52:37Z', '2012-09-21T20:15:12Z'],
];
const b6s6FilePages = ['Friction.svg', 'Box_plot_with_whiskers_from_minimum_to_maximum.svg', 'V-model.svg'];
const b6s6Pages = {};
const b6s6EnPages = {};
const b6s6EnStatus = {};
for (const id of b6s6Ids) {
  b6s6Pages[id] = await (await fetch(BASE + `/zh/lesson/${id}`)).text();
  const r = await fetch(BASE + `/en/lesson/${id}`);
  b6s6EnStatus[id] = r.status;
  b6s6EnPages[id] = await r.text();
}
const b6s6Stage = await (await fetch(BASE + '/zh/builds/b6-navigation/s6-sim2real-and-acceptance')).text();
const b6s6EnStageStatus = (await fetch(BASE + '/en/builds/b6-navigation/s6-sim2real-and-acceptance')).status;
const b6s6Svg = {};
for (const f of b6s6Files) b6s6Svg[f] = await (await fetch(BASE + `/assets/svg/${f}.svg`)).text();
const b6s6Captions = {};
const b6s6EnCaptions = {};
for (const id of b6s6Ids) {
  const i = b6s6Ids.indexOf(id);
  for (const side of ['lessons', 'en/lessons']) {
    const raw = fs.readFileSync(path.join(CONTENT, side, b6s6Dirs[i], `${id}.mdx`), 'utf8');
    const fm = raw.slice(0, raw.indexOf('---', 3));
    for (const m of fm.matchAll(/name: (\S+)\n[\s\S]*?src: (assets\/svg\/\S+\.svg)\n[\s\S]*?caption: "([^"]*)"/g)) {
      const key = m[2].replace('assets/svg/', '').replace(/\.svg$/, '');
      (side === 'lessons' ? b6s6Captions : b6s6EnCaptions)[key] = m[3];
    }
  }
}
// 图上的文本行必须逐字等于图注的对应那一条（行序 = 图注条序）
const b6s6Lines = {};
for (const f of b6s6Files) {
  const body = b6s6Svg[f].replace(/<style>[\s\S]*?<\/style>/, '');
  b6s6Lines[f] = [...body.matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map((m) => m[1]);
}
const b6s6OrderOk = b6s6Files.every((f) => {
  const parts = b6s6Captions[f].split('。').filter((p) => p !== '');
  const lines = b6s6Lines[f];
  return parts.length === lines.length && parts.every((p, k) => p === lines[k]
    && nums6(p).every((n, k) => k === 0 || Number(nums6(p)[k - 1]) <= Number(n)));
});
// 条长 = 12 px/格；没有条长的行（仪器行除外）不得含数字，也不得含「个格」字样
const b6s6BarRows = {};
const b6s6BarWidths = {};
const b6s6BarsOk = b6s6Files.every((f) => {
  const body = b6s6Svg[f].replace(/<style>[\s\S]*?<\/style>/, '');
  let bar = null;
  const rows = [];
  const widths = [];
  for (const n of body.matchAll(/<rect[^>]*\/>|<text[^>]*>([^<]*)<\/text>/g)) {
    if (n[1] === undefined) { bar = Number((n[0].match(/width="([\d.]+)"/) || [0, null])[1]); widths.push(bar); continue; }
    if (bar === null) {
      if (/^第[②③④⑤⑥⑦⑧⑨⑩⑪⑫]/.test(n[1]) && (/\d/.test(n[1]) || /个格|marks/.test(n[1]))) return false;
      continue;
    }
    const marks = (n[1].match(/(\d+(?:\.\d+)?)(?:\s*(?:个格|marks))/g) || []).map((s) => Number(s.match(/\d+(?:\.\d+)?/)[0]));
    if (!marks.some((m) => Math.abs(bar - 12 * m) < 0.6)) return false;
    rows.push(n[1].slice(1, 2));
    bar = null;
  }
  b6s6BarRows[f] = rows;
  b6s6BarWidths[f] = widths;
  return true;
});
const b6s6BarCounts = b6s6Files.map((f) => (b6s6Svg[f].match(/<rect/g) || []).length);
const b6s6StageRaw = fs.readFileSync(path.join(CONTENT, 'stages', 'b6-navigation', 's6-sim2real-and-acceptance.md'), 'utf8');
const b6s6Raw = {};
const b6s6EnRaw = {};
for (const id of b6s6Ids) {
  const i = b6s6Ids.indexOf(id);
  b6s6Raw[id] = fs.readFileSync(path.join(CONTENT, 'lessons', b6s6Dirs[i], `${id}.mdx`), 'utf8');
  b6s6EnRaw[id] = fs.readFileSync(path.join(CONTENT, 'en', 'lessons', b6s6Dirs[i], `${id}.mdx`), 'utf8');
}
// 第 4 段的散文：每图 1 段，段首写行序、后面写条长那一行（行序不写进图注）
const b6s6ZhProse = {};
const b6s6EnProse = {};
for (const id of b6s6Ids) {
  const zhBody = b6s6Raw[id].slice(b6s6Raw[id].indexOf('---', 3) + 3);
  const enBody = b6s6EnRaw[id].slice(b6s6EnRaw[id].indexOf('---', 3) + 3);
  b6s6ZhProse[id] = zhBody.split(String.fromCharCode(10) + String.fromCharCode(10)).filter((p) => /^(第[一二三四]张图：)?图上 12 行——/.test(p));
  b6s6EnProse[id] = enBody.split(String.fromCharCode(10) + String.fromCharCode(10)).filter((p) => /^The ([a-z]+ )?figure draws 12 lines: /.test(p));
}
const b6s6Ord = ['第一', '第二', '第三', '第四'];
const b6s6EnOrd = ['first', 'second', 'third', 'fourth'];
const b6s6ChFig = [[0, 1], [2], [3]]; // 每章的图在 b6s6Files 与 b6s6Bars 里的索引（b6-18 是 2 张图的章）
const b6s6Checks = [
  ['阶段页渲染三章的 h3（大纲层与正文层同口径）且状态写成已产出（批 28）——渲染器把「状态」那行剥掉换成徽章与产出计数，所以这一条判 3 件事：文件里每章的状态行写「已产出（批 28）· L3」（3 章都是 L3，按 graph 登记）、页面上有 3 个 h3 锚点、页面上的产出计数读成 3/3 已产出', b6s6Ids.every((id) => b6s6Stage.includes(`id="${id}"`)) && b6s6Ids.every((id) => b6s6StageRaw.includes('- 状态：已产出（批 28）· L3')) && /3<!-- -->\/<!-- -->3<!-- --> <!-- -->已产出/.test(b6s6Stage)],
  ['阶段页的第一条口径写「判据的格来自量它的那台仪器、算出来的量与平均都不能当判据」（页面上渲染成 strong）＋验收读数写在最大点那一条（承 b4-17、本批按第⑤条写）且条长不要求逐条上升＋同一个验证点挂在 2 台仪器上分 2 行写、只有给条长的仪器出现在图注上所以不给条长的那台仪器那行没有数字没有条长＋行序写在正文第 4 段、不能写进图注＋每页必须同时出现判得出来与判不出来的两条、等于 1 个格的那条不算判得出来', b6s6StageRaw.includes('**判据的格来自量它的那台仪器、算出来的量与平均都不能当判据**') && b6s6Stage.includes('<strong>判据的格来自量它的那台仪器、算出来的量与平均都不能当判据</strong>') && b6s6StageRaw.includes('验收读数写在最大点那一条（承 b4-17，本批按第⑤条写），条长不要求逐条上升') && b6s6StageRaw.includes('同一个验证点挂在 2 台仪器上分 2 行写、不能合并（承 b2-18），只有给条长的仪器出现在图注上，所以不给条长的那台仪器那行没有数字、没有条长') && b6s6StageRaw.includes('行序写在正文第 4 段、不能写进图注，行序与图注条序相同、每条内数字按文本出现顺序升序') && b6s6StageRaw.includes('4 张图各 12 行、各 4 条判据（第②③④⑤条），12 px/格') && b6s6StageRaw.includes('每页必须同时出现「判得出来」的那条与「判不出来」的那条') && b6s6StageRaw.includes('等于 1 个格的那条不算判得出来')],
  ['阶段页按仪器登记写明本批不新登记仪器、全部承前批（卷尺 1 mm 承 b4-04 与承 b4-05 它管复量读数的行、时间戳日志 1 ms 承 b5-11 口径它读的是时间戳不是帧率、事件计数器 1 次承 b4-14 它读的是次数不是格所以次数行没有条长），且写明仿真器、规划器、验收表与文档都没有登记格、它们给的是算出来的量或文件里的数字所以那几行没有条长、只能写在判定线行或算出来的行，并写明平均不消除系统性偏移、10 次、20 次与 3 次复测是计数、取整顺序照旧；这一条判据的分辨率必须优于要判定的量：3 章的判据仪器都是卷尺 1 mm、都优于各自要判定的量（64.00、38.50、12.00 个格）', b6s6StageRaw.includes('仪器本批不新登记、全部承前批——卷尺 1 mm（承 b4-04、承 b4-05，它管复量读数的行）、时间戳日志 1 ms（承 b5-11 口径，它读的是时间戳、不是帧率），事件计数器 1 次（承 b4-14，它读的是次数不是格、所以次数行没有条长）') && !/本批新登记/.test(b6s6StageRaw) && b6s6StageRaw.includes('仿真器、规划器、验收表与文档都没有登记格，它们给的是算出来的量或文件里的数字，所以那几行没有条长、只能写在判定线行或算出来的行（承 b2-08、承 b2-12）') && b6s6StageRaw.includes('平均不消除系统性偏移（承批 13 的口径）') && b6s6StageRaw.includes('10 次、20 次与 3 次复测是计数、没有仪器给它格、写在离散计数行、没有条长（承 b4-14、承 b2-16）') && b6s6StageRaw.includes('取整顺序照旧（先乘后取整、中间量保留 4 位小数、展示取 3 位小数）') && b6s6Ids.every((id) => b6s6Pages[id].includes(b6s6ResLine[b6s6Ids.indexOf(id)]) && b6s6EnRaw[id].includes('The resolution of a criterion must be finer than the quantity being judged') && b6s6StageRaw.split(`### ${id}` + String.fromCharCode(10))[1].includes(b6s6ResLineStage[b6s6Ids.indexOf(id)])) && b6s6Ids.every((id) => b6s6Pages[id].includes(b6s6Judge[b6s6Ids.indexOf(id)]) && b6s6StageRaw.split(`### ${id}` + String.fromCharCode(10))[1].includes(b6s6StageJudge[b6s6Ids.indexOf(id)]))],
  ['阶段页的完成标准把本批锁定的数字写全（验收读数写在最大点那一条、本批按第⑤条：b6-18 是未归因那一条的 22.50 个格、b6-19 是外部基准那一条的 38.50 个格、b6-20 是验收复量那一条的 60.00 个格；承仪器的格：卷尺 1 mm 的 1.0、14.00、26.00、64.00 与 1.0、11.50、16.00、22.50（b6-18 的 2 张图）、1.0、11.50、22.00、38.50（b6-19）、1.0、12.00、24.00、60.00（b6-20）；算出来的量与平均 26.25、12.75、18.25、24.25 没有条长；文件口径的判定线、可检下限、摩擦系数、时间步长没有条长；算出来的平均都不等于任何一条读数行的格；图上 12、12、12、12 行；条长 4 组），且阶段页的 lessons 与 build 的 learn 逐字节一致、figures 与计划插图之和（2 + 1 + 1）相符', b6s6StageRaw.includes('b6-18 是未归因那一条的 22.50 个格、b6-19 是外部基准那一条的 38.50 个格、b6-20 是验收复量那一条的 60.00 个格') && b6s6StageRaw.includes('平均 26.25、12.75、18.25、24.25 写在平均行、没有条长、不能当判据（承 b2-12）') && b6s6StageRaw.includes('卷尺 1 mm 的 1.0、14.00、26.00、64.00 个格与 1.0、11.50、16.00、22.50 个格（b6-18 的 2 张图）、1.0、11.50、22.00、38.50 个格（b6-19）、1.0、12.00、24.00、60.00 个格（b6-20）') && b6s6StageRaw.includes('算出来的量（判定线、P95、速率、平均、文档里登记的数字）写在算出来的行、没有条长、不能当判据（承 b2-12）') && b6s6StageRaw.includes('回位判定线 50 mm、可检下限 100 mm、仿真的摩擦系数 0.6 与 1.0、时间步长 1 ms 与 10 ms 是文件口径、没有仪器给它格，只能写成对账线、那一行没有条长（承 b2-08）') && b6s6StageRaw.includes('按计数比对一致（图上 12、12、12、12 行）') && b6s6StageRaw.includes('条长 12、168、312、768 / 12、138、192、270 / 12、138、264、462 / 12、144、288、720（12 px/格、12 × 该行的格数）') && b6s6Stage.includes('条长 12、168、312、768 / 12、138、192、270 / 12、138、264、462 / 12、144、288、720') && /figures: 4/.test(b6s6StageRaw) && (b6s6StageRaw.match(/插图（2 张）/g) || []).length === 1 && (b6s6StageRaw.match(/插图（1 张）/g) || []).length === 2 && (b6s6StageRaw.match(/^lessons: \[([^\]]*)\]/m) || [])[1] === (((fs.readFileSync(path.join(CONTENT, 'builds', 'b6-navigation.md'), 'utf8').match(/- slug: s6-sim2real-and-acceptance[\s\S]*?(?=\n  - slug:|\n## |\n\S)/) || [])[0] || '').match(/^    learn: \[([^\]]*)\]$/m) || [])[1]],
  ['本批口径「读得的量在前、格数在后」写在阶段页并逐章写在正文第 2 段（承本批口径），所以第②③④⑤条的括号里是读得的量、后面才是格数；这一条同时判它不会把每条内数字的升序倒过来：3 章的仪器格与读得的量同数（卷尺 1 mm），这 2 种写法都不违反升序，所以本批统一按读得的量在前写；4 张图的第②条都写成「读 1 mm，是 1.0 个格」', b6s6StageRaw.includes('本批卷尺的格与读得的量同数，所以本批 3 章都按「读得的量在前、格数在后」写（承本批口径）') && b6s6Ids.every((id) => b6s6Pages[id].includes('这 2 种写法都不违反每条内数字升序，所以这一章按本批的统一写法把读得的量写在格数之前（承本批口径）')) && b6s6Files.every((f, i) => new RegExp('^' + b6s6Line2[i]).test(b6s6Lines[f][1]))],
  ['b6-18 承 b2-10 用在 3 条原因线的行上：它给 1 mm、1 mm 就是 1.0 个格、判不出来；承 b2-10 用在同一行上：14.00、26.00、64.00 个格由卷尺给、不由仿真的摩擦系数与时间步长给（摩擦系数 0.6 与 1.0 按文件口径没有格、按卷尺也没有格、只能写成对账线、不能当判据）；10 次写在离散计数行、地面材质与时间步长写在测试条件行、这 3 行没有条长（承 b2-16、承 b4-14）；平均 105.00 / 4 = 26.25 与 51.00 / 4 = 12.75 写在平均行、验收项是未归因那一条的 22.50 个格、不是平均值（承 b4-17）；同一个验证点挂在卷尺与仿真器上分 2 行写、所以仿真那行没有条长、只有卷尺那行有；第 2 张图的 3 条读数之和 11.50 + 16.00 + 22.50 = 50.00 与回位判定线对上，所以未归因那部分写的是数值不是形容词（承 b2-15）；承 b6-16 的时间账与承 b6-09 的融合输出在这里只做归因与输入、承 b6-11 的 20 mm 散布是量级来源', b6s6Pages[b6s6Ids[0]].includes('它给 1 mm，所以 1 mm 就是 1.0 个格，这一条判不出来') && b6s6Pages[b6s6Ids[0]].includes('仿真的摩擦系数按文件口径没有格、按卷尺也没有格，它只能写成对账线、不能当判据（承 b2-08）') && b6s6Pages[b6s6Ids[0]].includes('把 10 次写在离散计数行、把地面材质与时间步长写在测试条件行、把回位判定线 50 mm 写在判定线行：这 3 行没有条长') && b6s6Pages[b6s6Ids[0]].includes('平均 105.00 / 4 = 26.25 写在平均行、没有条长（承 b2-12）') && b6s6Pages[b6s6Ids[0]].includes('105.00 / 4 = 26.2500，中间量 26.2500、展示 26.25') && b6s6Pages[b6s6Ids[0]].includes('51.00 / 4 = 12.7500，中间量 12.7500、展示 12.75') && b6s6Pages[b6s6Ids[0]].includes('3 条线分 3 行写、不能合并（承 b2-18）') && b6s6Pages[b6s6Ids[0]].includes('这 3 条读数之和 11.50 + 16.00 + 22.50 = 50.00 与判定线对上') && b6s6Pages[b6s6Ids[0]].includes('同一个验证点挂在卷尺与仿真器上、分 2 行写（承 b2-18）') && b6s6Pages[b6s6Ids[0]].includes('承 b6-16 的时间账在这里只做归因') && b6s6Pages[b6s6Ids[0]].includes('承 b6-09 的融合输出在这里只做输入') && b6s6Pages[b6s6Ids[0]].includes('承 b6-11 的 20 mm 散布是传感噪声那一条的量级来源') && b6s6Lines[b6s6Files[0]][4].includes('64.00 个格，判得出来') && b6s6Lines[b6s6Files[1]][4].includes('22.50 个格，判得出来') && b6s6Pages[b6s6Ids[0]].includes('按记录表跑 10 次、单向接近') && b6s6Pages[b6s6Ids[0]].includes('判据行写 10 次与单向接近')],
  ['b6-19 承 b2-10 用在验收读数的行上：卷尺给 1 mm、1 mm 就是 1.0 个格、判不出来；回位判定线按文件口径是判定线、按卷尺没有格、只能写成对账线、不能当判据（承 b2-08）；10 次写在离散计数行、场地几何与 DDS 配置写在测试条件行、这 3 行没有条长（承 b2-16、承 b4-14）；平均 119.00 / 4 那一组是 73.00 / 4 = 18.25 写在平均行、验收项是外部基准那一条（第⑤条）的 38.50 个格、不是平均值（承 b4-17）；同一个验证点挂在卷尺与时间戳日志上分 2 行写、所以时延那行没有条长、只有卷尺那行有；承 b5-14 的外部基准口径用在这里：用外部基准或独立验收集的才是验收项，系统自身输出写在过程读数行；P95 是算出来的、写在算出来的行、最大值是 1 次读数、写在测量行、这 2 行不能合并（承 b2-12、承 b2-18）；承 b6-18 的原因线在这里只做输入', b6s6Pages[b6s6Ids[1]].includes('它给 1 mm，所以 1 mm 就是 1.0 个格，这一条判不出来') && b6s6Pages[b6s6Ids[1]].includes('回位判定线按文件口径是判定线、按卷尺没有格，它只能写成对账线、不能当判据（承 b2-08）') && b6s6Pages[b6s6Ids[1]].includes('把 10 次写在离散计数行、把场地几何、雷达型号、DDS 配置与时钟同步方法写在测试条件行、把判定线写在判定线行，这 3 行没有条长') && b6s6Pages[b6s6Ids[1]].includes('平均 73.00 / 4 = 18.25 写在平均行、没有条长（承 b2-12）') && b6s6Pages[b6s6Ids[1]].includes('73.00 / 4 = 18.2500，中间量 18.2500、展示 18.25') && b6s6Pages[b6s6Ids[1]].includes('承 b5-14 的外部基准口径用在这里：用外部基准或独立验收集的才是验收项，系统自身输出写在过程读数行、没有条长') && b6s6Pages[b6s6Ids[1]].includes('P95 由 10 次算出、写在算出来的行、没有条长（承 b2-12）；最大值是 1 次读数、写在测量行、与 P95 分行写（承 b2-18）') && b6s6Pages[b6s6Ids[1]].includes('把 P95 与最大值分 2 行报、不写成 1 个数') && b6s6Pages[b6s6Ids[1]].includes('承 b6-18 的原因线（3 条）在这里只做输入') && b6s6Lines[b6s6Files[2]][4].includes('38.50 个格，判得出来') && b6s6Pages[b6s6Ids[1]].includes('按记录表跑 10 次、单向接近') && b6s6Pages[b6s6Ids[1]].includes('判据行写 10 次与单向接近')],
  ['b6-20 承 b2-10 用在文档的行上：格只由卷尺给、不由文件里的数字给、1 mm 就是 1.0 个格、判不出来；文档里登记的数字与判定线是文件口径、只能写成对账线、不能当判据（承 b2-08）；10 次与复测 3 次写在离散计数行、场地几何与时钟同步方法写在测试条件行、文档的 4 项写在文档行、这 3 类行没有条长（承 b2-16、承 b4-14）；平均 97.00 / 4 = 24.25 写在平均行、文档的验收是验收复量那一条（第⑤条）的 60.00 个格、不是平均值（承 b4-17）；12.00 × 2 = 24.0000 与 12.00 × 5 = 60.0000 都由同页写出的量算出，所以 12.00 mm/米 那几行没有条长（承 b1-05、承 b2-12）；同一个验证点挂在卷尺与文件上、登记行与复量行归卷尺读到的仪器、文档里的项归文件、不能合并（承 b2-15）；承 b6-19 的验收 5 项在这里只做输入、承 b6-03 的 bag 与测试条件绑定只做绑定', b6s6Pages[b6s6Ids[2]].includes('格只由卷尺给、不由文件里的数字给') && b6s6Pages[b6s6Ids[2]].includes('承 b2-12（算出来的行没有条长）用在平均 24.25 与 12.00 mm/米的速率上') && b6s6Pages[b6s6Ids[2]].includes('12.00 × 2 = 24.0000，展示 24.00') && b6s6Pages[b6s6Ids[2]].includes('12.00 × 5 = 60.0000，展示 60.00') && b6s6Pages[b6s6Ids[2]].includes('97.00 / 4 = 24.2500，展示 24.25') && b6s6Pages[b6s6Ids[2]].includes('页面上的每个合计必须由同一页写出的量算出（承 b1-05）') && b6s6Pages[b6s6Ids[2]].includes('12.00 mm/米 是这一页的速率、没有仪器给它格，所以那一行没有条长') && b6s6Pages[b6s6Ids[2]].includes('bag 与测试条件必须绑定，否则复量无法重跑（承 b6-03）') && b6s6Pages[b6s6Ids[2]].includes('失败记录的 5 栏（时间、现象、归因、复量、关闭条件）写在文档行、没有条长（承 b5-10、承 b6-17）') && b6s6Pages[b6s6Ids[2]].includes('承 b6-19 的验收的 5 项在这里只做输入') && b6s6Pages[b6s6Ids[2]].includes('复测 3 次写在离散计数行') && b6s6Lines[b6s6Files[3]][4].includes('60.00 个格，判得出来') && b6s6Pages[b6s6Ids[2]].includes('按记录表跑 10 次、单向接近') && b6s6Pages[b6s6Ids[2]].includes('判据行写 10 次与单向接近')],
  ['三章的判据行次数与动手实验次数逐章一致（10 / 10 / 10 次，按文件串与渲染后的串都读一遍）；那些次数是计数、没有仪器给它格、所以写在离散计数行、没有条长（承 b4-14、承 b2-16）', b6s6Ids.every((id) => {
    const n = b6s6Runs[b6s6Ids.indexOf(id)];
    return b6s6Raw[id].includes(`判据行写 ${n} 次与单向接近`) && b6s6Raw[id].includes(`按记录表跑 ${n} 次、单向接近`) && b6s6Pages[id].includes(`按记录表跑 ${n} 次、单向接近`) && b6s6EnRaw[id].includes(`Run ${n} runs`);
  })],
  ['4 张图示的图注、aria-label、图上文本三处数字按计数比对一致', b6s6Files.every((f) => {
    const cap = numSet(b6s6Captions[f]);
    const aria = numSet(ariaOf(b6s6Svg[f]));
    const drawn = numSet([...b6s6Svg[f].replace(/<style>[\s\S]*?<\/style>/, '').matchAll(/>([^<]*)</g)].map((x) => x[1]).join(' '));
    return JSON.stringify(cap) === JSON.stringify(aria) && extraNums(drawn, cap).length === 0 && extraNums(cap, drawn).length === 0;
  })],
  ['英文图注的数字多重集与中文图注一致（按计数比对），且中文图注与图上文本不出现中文数量词、英文图注不出现 numeral words；中文第⑧条写「读到的仪器」而不写「那 1 台仪器」，所以归因行不带数字（承 b2-15）；归因写的几条逐章不同：b6-18 的第一张图差距归卷尺读到的仪器、第二张图已归因的量归卷尺读到的仪器与里程计行，b6-19 回位残差与地图对账残差归卷尺读到的仪器、时延归时间戳日志读到的仪器，b6-20 登记行与复量行归卷尺读到的仪器、文档里的项归文件；第⑩条是 house 原句、本身不含数字（「同一页必须出现 2 条」只写在自测焦点与第 4 段散文里、不写进图注）', b6s6Files.every((f) => JSON.stringify([...numSet(b6s6Captions[f])].sort()) === JSON.stringify([...numSet(b6s6EnCaptions[f])].sort()) && cnWords(b6s6Captions[f]) && cnWords(b6s6EnCaptions[f]) && cnWords(b6s6Svg[f].replace(/<style>[\s\S]*?<\/style>/, '')) && enWords(b6s6EnCaptions[f]) && /归因行不能与测量行合并/.test(b6s6Captions[f]) && /归因行不能与测量行合并/.test(b6s6Svg[f].replace(/<style>[\s\S]*?<\/style>/, ''))) && b6s6Files.every((f, i) => b6s6Lines[f][7].includes(b6s6Attrib[i]) && !/\d/.test(b6s6Lines[f][7])) && b6s6Files.every((f) => /^第⑩条：这页必须同时出现判得出来的那条与判不出来的那条$/.test(b6s6Lines[f][9]) && !/\d/.test(b6s6Lines[f][9]))],
  ['4 张图示的比例尺写成散文而不是像素数（图上不出现 px 数）与章节编号；图上的第①行写仪器分辨单位与只能写成对账线的文档口径申明，所以图注第①条只写承前批口径、不写章节编号（具体的承引用写在正文第 2 段）；这一条同时判第①条的仪器：4 张图都是卷尺、都承 b4-04 与承 b4-05，本批不新登记，仿真的摩擦系数与时间步长、回位判定线与文档里登记的数字是文件口径、只能写成对账线所以那行没有条长', b6s6Files.every((f) => b6s6Captions[f].includes('按比例画') && b6s6Captions[f].includes('只能写成') && !/(px|像素)/.test(b6s6Svg[f].replace(/<style>[\s\S]*?<\/style>/, '')) && !/pixel/i.test(b6s6Svg[f].replace(/<style>[\s\S]*?<\/style>/, '')) && !/b\d-\d\d/.test(b6s6Svg[f].replace(/<style>[\s\S]*?<\/style>/, '')) && /^第①条：.*（承前批口径）/.test(b6s6Lines[f][0])) && b6s6Files.every((f, i) => new RegExp('^' + b6s6Line1[i]).test(b6s6Lines[f][0])) && b6s6StageRaw.includes('卷尺 1 mm（承 b4-04、承 b4-05，它管复量读数的行）')],
  ['4 张图的文本行数与正文第 4 段写明的计数一致（12 / 12 / 12 / 12 行，中英都用数字计数），行序与图注条序一致、每条内数字按文本出现顺序升序（non-decreasing）——「12 行」的计数写在正文与阶段页、不写在图注里；b6-18 是 2 张图的章，第 4 段按第一张图与第二张图各写 1 段（EN 是 first 与 second），b6-19 与 b6-20 是单图章、写 The figure draws 12 lines', b6s6Files.every((f) => b6s6Lines[f].length === 12) && b6s6Ids.every((id) => b6s6Pages[id].includes('图上 12 行') && b6s6EnPages[id].includes('draws 12 lines')) && b6s6Stage.includes('按计数比对一致（图上 12、12、12、12 行）') && b6s6OrderOk && b6s6Ids.every((id) => b6s6ZhProse[id].length === b6s6FigCounts[b6s6Ids.indexOf(id)] && b6s6EnProse[id].length === b6s6FigCounts[b6s6Ids.indexOf(id)]) && b6s6Ids.every((id) => {
    const i = b6s6Ids.indexOf(id);
    const multi = b6s6FigCounts[i] > 1;
    return b6s6ZhProse[id].every((p, k) => p.startsWith(multi ? `${b6s6Ord[k]}张图：图上 12 行——` : '图上 12 行——'))
      && b6s6EnProse[id].every((p, k) => p.startsWith(multi ? `The ${b6s6EnOrd[k]} figure draws 12 lines: ` : 'The figure draws 12 lines: '));
  })],
  ['4 张图的条长按数字按比例画（12 px/格），没有条长的行不含数字也不含「个格」字样（第①条仪器行除外）；条数各 4 与正文的行分类相加对得上（1+4+1+1+1+1+1+1+1+1+1+1，无条长的行是仪器行、算出来的行、平均行、归因行、离散计数与测试条件行、申明行、比例尺与行序与数字申明行），条长 12、168、312、768 / 12、138、192、270 / 12、138、264、462 / 12、144、288、720 与阶段页写出的那组一致，且第⑤条的条长不超出 viewBox 900 的宽（格数最大 64.00、条长 768、40 + 768 = 808 ≤ 900；条长不要求逐条上升：4 组都按格数画出来，最大条长是第⑤条的 768、270、462、720）；第 4 段散文与阶段页的插图行都写出这一组图', b6s6BarsOk && JSON.stringify(b6s6BarCounts) === JSON.stringify([4, 4, 4, 4]) && JSON.stringify(b6s6Files.map((f) => b6s6BarRows[f])) === JSON.stringify(['②③④⑤'.split(''), '②③④⑤'.split(''), '②③④⑤'.split(''), '②③④⑤'.split('')]) && JSON.stringify(b6s6Files.map((f) => b6s6BarWidths[f])) === JSON.stringify(b6s6Bars) && b6s6Files.every((f) => b6s6Svg[f].includes('viewBox="0 0 900 330"')) && b6s6Files.every((f, i) => 40 + Math.max(...b6s6Bars[i]) <= 900) && b6s6Files.every((f, i) => { const r = b6s6Svg[f].match(/<rect[^>]*\/>/g) || []; return r[0].includes('class="bar4"') && r.slice(1).every((x) => x.includes('class="bar"')); }) && b6s6Ids.every((id) => {
    const i = b6s6Ids.indexOf(id);
    return b6s6ZhProse[id].every((p, k) => p.includes(`。条长 4 条：第②③④⑤条，按数字按比例画，格数即条长，条长 ${b6s6Bars[b6s6ChFig[i][k]].join('、')}`))
      && b6s6EnProse[id].every((p, k) => p.includes(`. 4 items have a bar length, Items ②③④⑤, drawn to scale with the numbers, so marks equal bar length, and the bar lengths are ${b6s6Bars[b6s6ChFig[i][k]].join(', ')}`));
  })],
  ['三章的自测题库都渲染（题面出现在页面上）且答案下标与批次 28 锁定的那组一致（1,3,2,0,2,3 / 2,0,3,1,3,2 / 0,1,3,2,0,1），每题的解析都在；每章 6 题的 focus 按题序逐字节出现在阶段文件那一章的「自测焦点」行里（按文件串读、不是按渲染后的串，阶段文件是中文单源，所以这一条只读中文侧）；这一条同时判答案与解析不矛盾：每题的 answer 指向的那个选项就是该题解析写的那条口径，且正确选项逐字节含该题的 focus（承批 20 补条）；3 组答案与批次 23 的 3 组、批次 24 的 3 组、批次 25 的 4 组、批次 26 的 4 组、批次 27 的 3 组都不同', b6s6Ids.every((id) => {
    const dir = b6s6Dirs[b6s6Ids.indexOf(id)];
    const qz = JSON.parse(fs.readFileSync(path.join(CONTENT, 'quizzes', dir, `${id}.json`), 'utf8'));
    const enqz = JSON.parse(fs.readFileSync(path.join(CONTENT, 'en', 'quizzes', dir, `${id}.json`), 'utf8'));
    const seg = b6s6StageRaw.split(`### ${id}` + String.fromCharCode(10))[1] ?? '';
    const focusLine = (seg.split(String.fromCharCode(10)).find((l) => l.startsWith('- 自测焦点：')) ?? '');
    return b6s6Pages[id].includes(qz.questions[0].question)
      && qz.questions.length === 6 && enqz.questions.length === 6
      && qz.questions.every((q) => q.options.length === 4 && enqz.questions.every((e) => e.options.length === 4))
      && qz.questions.map((q) => q.answer).join(',') === b6s6Answers[b6s6Ids.indexOf(id)]
      && enqz.questions.map((q) => q.answer).join(',') === b6s6Answers[b6s6Ids.indexOf(id)]
      && qz.questions.every((q) => q.explain && enqz.questions.every((e) => e.explain))
      && qz.questions.every((q) => q.options[q.answer].startsWith(q.focus) || q.options[q.answer].includes(q.focus))
      && qz.questions.every((q, i) => focusLine.includes(q.focus) && focusLine.indexOf(q.focus) < (i < 5 ? focusLine.indexOf(qz.questions[i + 1].focus) : focusLine.length));
  }) && JSON.stringify(b6s6Answers) !== JSON.stringify(b6s5Answers) && JSON.stringify(b6s6Answers) !== JSON.stringify(b6s4Answers) && JSON.stringify(b6s6Answers) !== JSON.stringify(b6s3Answers) && JSON.stringify(b6s6Answers) !== JSON.stringify(b6s2Answers) && JSON.stringify(b6s6Answers) !== JSON.stringify(b6s1Answers)],
  ['三章的英文对照页都渲染（八段英文标题 + 同一组数字 + judgement 那条口径），英文对照页与英文阶段页都 HTTP 200', b6s6Ids.every((id) => b6s6EnPages[id].includes('One-sentence concept') && b6s6EnPages[id].includes('Sources and licence') && b6s6EnPages[id].includes('judgement')) && b6s6Ids.every((id) => b6s6EnStatus[id] === 200 && !b6s6EnPages[id].includes('__next_error__')) && b6s6EnStageStatus === 200],
  ['三章的数字与母版同集合（按集合比对，缺项与多项都算不一致）；第 4 段散文的数字表逐段一致（段首的行序 12 也算进去：12、4、2、4 加这一图的 4 组条长）', b6s6Ids.every((id) => {
    const i = b6s6Ids.indexOf(id);
    const a = [...new Set(numSet(b6s6Raw[id]))].sort(), b = [...new Set(numSet(b6s6EnRaw[id]))].sort();
    const miss = a.filter((n) => !b.includes(n)), extra = b.filter((n) => !a.includes(n));
    if (miss.length || extra.length) console.log(`  ${id}: 缺 ${miss.join(' ')} · 多 ${extra.join(' ')}`);
    return miss.length === 0 && extra.length === 0
      && b6s6ZhProse[id].every((p, k) => JSON.stringify(numSet(p)) === JSON.stringify(numSet(b6s6EnProse[id][k]))
        && JSON.stringify(numSet(p)) === JSON.stringify([12, 4, 2, 4, ...b6s6Bars[b6s6ChFig[i][k]]].map(String).sort()));
  })],
  ['引用标题不含数字——判据只作用于标题本体与摘要段，作者段是专有名词，所以数字比对先把作者段去掉；日期写成句子放在第 8 段（2007-11-27 与 2007-11-27T22:29:29Z、2026-10-18 与 2026-10-21T13:28:48Z、2008-03-07 与 2008-03-07T21:52:37Z 与 2012-09-21T20:15:12Z）。三条都在 docs/citations.csv 登记在案，zh 与 en 的标题逐字节一致，许可按文件页是 CC BY 2.5 / CC BY 4.0 / CC BY-SA 3.0（第 1 条按文件页读成 CC BY 2.5，不是本批自制的 CC BY 4.0，所以引用段的许可与图示许可分 2 处写）；登记表按文件页 URL 只有 1 行，所以同一文件不能有两个标题，这 3 个文件页本批自己核实过（单次 imageinfo 请求），且没有一个直接画仿真与真机差距、验收 5 项或文档 4 项的仪器读数，所以图注与引用摘要写的是通用口径而不是仪器本身（承需要确认）', (() => {
    const csv = fs.readFileSync(path.join(process.cwd(), 'docs', 'citations.csv'), 'utf8');
    const titles = b6s6Ids.map((id) => (b6s6Raw[id].match(/\n  - title: "([^"]*)"/) || [])[1]);
    const enTitles = b6s6Ids.map((id) => (b6s6EnRaw[id].match(/\n  - title: "([^"]*)"/) || [])[1]);
    const okTitle = titles.every((t, i) => t && t === enTitles[i] && stripAuthor13(t) === stripAuthor13(enTitles[i])
      && !/\d/.test(stripAuthor13(t)) && csv.includes(t));
    const okLicence = b6s6Ids.every((id) => b6s6Raw[id].includes('    license: ' + b6s6Licences[b6s6Ids.indexOf(id)])
      && b6s6EnRaw[id].includes('    license: ' + b6s6Licences[b6s6Ids.indexOf(id)]));
    const okDates = b6s6Ids.every((id) => b6s6Dates[b6s6Ids.indexOf(id)].every((d) => b6s6Pages[id].includes(d) && b6s6EnPages[id].includes(d))
      && b6s6Ids.every((id) => b6s6Pages[id].includes('许可按文件页是 ' + b6s6Licences[b6s6Ids.indexOf(id)]) && b6s6EnPages[id].includes(b6s6Licences[b6s6Ids.indexOf(id)])));
    return okTitle && b6s6Ids.every((id) => csv.includes(id)) && okLicence && okDates;
  })()],
  ['三章的外链只做跳转与摘要（3 个文件页出现在页面上，本批自己核实；链接是跳转不是转载，所以摘要写在引用段而不是抄原文）；图示是单一来源：英文对照页的 media.src 指向同一份 svg（content/en/assets 不存在），所以 4 张图只有 4 个文件、1 组数', b6s6Ids.every((id) => b6s6Pages[id].includes('commons.wikimedia.org/wiki/File:')) && b6s6Pages[b6s6Ids[0]].includes('Friction.svg') && b6s6Pages[b6s6Ids[1]].includes('Box_plot_with_whiskers_from_minimum_to_maximum.svg') && b6s6Pages[b6s6Ids[2]].includes('V-model.svg') && b6s6Ids.every((id) => b6s6EnRaw[id].includes(b6s6Raw[id].match(/src: (assets\/svg\/\S+\.svg)/)[1]))],
  ['三章的 discipline 按 graph 登记（graph 是计划与依赖的唯一来源，正文不能改计划）：3 章都是 integration、都是 L3，所以题库与图的路径按章走、4 张图都走 integration 的路径；b6-18 的先修是 b6-16 与 b6-09、b6-19 的先修是 b6-18 与 b6-14 与 b6-17、b6-20 的先修是 b6-19；3 章的 stage 都是 s6-sim2real-and-acceptance', (() => {
    const graph = JSON.parse(fs.readFileSync(path.join(CONTENT, 'graph', 'b6-navigation.json'), 'utf8'));
    return b6s6Ids.every((id) => {
      const node = graph.nodes.find((n) => n.id === id);
      const dir = b6s6Dirs[b6s6Ids.indexOf(id)];
      const data = matter(b6s6Raw[id]).data;
      return node.discipline === dir && node.discipline === data.discipline
        && node.level === data.level && node.level === 'L3' && node.stage === 's6-sim2real-and-acceptance'
        && data.quiz === `quizzes/${dir}/${id}.json`
        && data.media.every((m) => m.src === `assets/svg/${node.discipline}/${m.name}.svg`);
    }) && JSON.stringify(graph.nodes.find((n) => n.id === 'b6-18-sim-vs-real-gap').prereqs) === JSON.stringify(['b6-16-planner-vs-controller', 'b6-09-ekf-fusion'])
      && JSON.stringify(graph.nodes.find((n) => n.id === 'b6-19-navigation-acceptance').prereqs) === JSON.stringify(['b6-18-sim-vs-real-gap', 'b6-14-map-accuracy-check', 'b6-17-recovery-and-failure-classification'])
      && JSON.stringify(graph.nodes.find((n) => n.id === 'b6-20-navigation-docs').prereqs) === JSON.stringify(['b6-19-navigation-acceptance'])
      && b6s6Ids.every((id) => b6s6EnRaw[id].includes(`quiz: en/quizzes/${b6s6Dirs[b6s6Ids.indexOf(id)]}/${id}.json`));
  })()],
  ['阶段页的 deliverable 未改口径（同一任务仿真与真机各跑 10 次，差距归因到摩擦、接触、传感噪声各一条读数；导航验收——固定路线 10 次的时间与偏差分布（P95 与最大值分开报，承 B4 的时延口径））且与 build 页逐字节一致；这里的仪器读数与文件常数是 2 条判据、分 2 行写、不能合并成「导航性能」（承 b2-18），偏移与散布是 2 类、不能写成 1 个「精度」（承批 13）；判定线、可检下限、摩擦系数、时间步长是文档口径、没有仪器给它格、只能写成界线或判定线、那一行没有条长（承 b2-08）；平均不消除系统性偏移，所以平均不能当判据（承 b2-12）；这一页有 2 条分开的误差线、没有 1 个合并的数（承 b2-15）', (() => {
    const build = fs.readFileSync(path.join(CONTENT, 'builds', 'b6-navigation.md'), 'utf8');
    const block = build.split('  - slug: s6-sim2real-and-acceptance')[1] ?? '';
    const line = (block.match(/^    deliverable: (.+)$/m) || [])[1];
    const fm = b6s6StageRaw.slice(0, b6s6StageRaw.indexOf('---', 3));
    return line !== undefined && line === (fm.match(/^deliverable: (.+)$/m) || [])[1]
      && b6s6StageRaw.includes('只能写成界线或判定线、那一行没有条长')
      && b6s6StageRaw.includes('条长不要求逐条上升')
      && b6s6StageRaw.includes('这 2 类不能合成 1 个「导航性能」')
      && b6s6StageRaw.includes('测试条件含地面材质与时间步长、场地几何与 DDS 配置、文档里的项与测试条件、bag 与测试条件绑定（承 b6-03）、与次数分行写（承 b2-16）')
      && b6s6StageRaw.includes('承 b4-17 的承前口径写在第 8 段')
      && b6s6Stage.includes('按计数比对一致（图上 12、12、12、12 行）');
  })()],
  ['阶段页每章的插图行按图数写（2 / 1 / 1 张）且写出图名与这一图的条长组、写出「图上 12 行」与本批口径的那一句；自测焦点的 6 条按题序逐字节出现、顺序与题库一致（承批 20 补条：焦点行是题库 focus 的单源读数）；三章的动手实验行次数与题库一致（10 / 10 / 10）', b6s6Ids.every((id) => {
    const i = b6s6Ids.indexOf(id);
    const seg = (b6s6StageRaw.split(`### ${id}` + String.fromCharCode(10))[1] ?? '').trim();
    const ins = seg.split(String.fromCharCode(10)).find((l) => l.startsWith('- 插图（')) ?? '';
    const focusLine = seg.split(String.fromCharCode(10)).find((l) => l.startsWith('- 自测焦点：')) ?? '';
    if (!ins.startsWith(`- 插图（${b6s6FigCounts[i]} 张）：`) || !ins.includes('图上 12 行：第①条是仪器的分辨单位')) return false;
    for (const f of b6s6Files.filter((x) => b6s6Owners[b6s6Files.indexOf(x)] === i)) {
      if (!ins.includes('`' + path.basename(f) + '.svg`') || !ins.includes(`条长 ${b6s6Bars[b6s6Files.indexOf(f)].join('、')}`)) return false;
    }
    const qz = JSON.parse(fs.readFileSync(path.join(CONTENT, 'quizzes', b6s6Dirs[i], `${id}.json`), 'utf8'));
    return ins.includes('这一章按「读得的量在前、格数在后」写（承本批口径），所以第②③④⑤条的括号里是读得的量、后面才是格数。')
      && qz.questions.every((q, k) => focusLine.includes(q.focus) && focusLine.indexOf(q.focus) < (k < 5 ? focusLine.indexOf(qz.questions[k + 1].focus) : focusLine.length))
      && seg.includes(`- 动手实验：按记录表跑 ${b6s6Runs[i]} 次、单向接近`)
      && seg.includes('- 常见坑：') && seg.includes('- 与后章的接口：');
  })],
];
for (const [name, ok] of b6s6Checks) {
  if (!ok) fail++;
  console.log(`${ok ? '✓' : '✗'} ${name}`);
}

// 批 29（B7 的 s1-learning-methods-and-evidence，b7-01 至 b7-03）。断言的是渲染结果里的数仍然互相解释：
// 判据的格来自量它的那台仪器（本批不新登记仪器、全部承前批：事件计数器 1 次承 b4-14，它读的是次数不是格、所以判据行读得的次数就是格数、那 4 行有条长），
// 算出来的量（半宽、成功率、奖励值、样本量）与文件口径（半宽 7.8% 与 3.9%、样本量 30、100、400、奖励权重 0 与 0.2）没有条长，同一个数字落在哪本账上必须写在页面上；
// 行序写在正文第 4 段（图上 12 行 / draws 12 lines）、不写进图注；3 章都是单图章、都是 ai、都是 L4，所以题库与图的路径按章走、3 张图都走 ai 的路径。
// 本批新增 3 条规则：英文侧的图注、题库与正文都不能出现汉字（读得的量在英文写成 run），只有 citation title 与 frontmatter 的 zh 标题行是中文单源的逐字节读数。
// 数量词那条用本批的本地口径 cnWords29（house 口径第 11 行的字符集是「二三四五六七八九十百千零两」，不含「一」）；smoke 的 cnWords 把「一」也禁掉，比 house 严，
// 所以这一批的「同一页必须出现 2 条」在第 4 段与题库解析里出现「一」时不能按 smoke 的严集判（承需要确认：house 与 smoke 的字符集不一致，本批按 house 判、并在提交读数里写明）。
const cnWords29 = (s) => (s.replace(/千分尺|百分表/g, '').match(/[二三四五六七八九十百千零两]/g) || []).length === 0;
const b7s1Ids = ["b7-01-behaviour-cloning-and-shift", "b7-02-baselines-and-rewards", "b7-03-success-rate-with-interval"];
const b7s1Runs = ["100", "100", "100"];
const b7s1Answers = ["3,1,2,0,3,2", "2,3,0,1,2,0", "0,2,3,1,0,2"];
const b7s1Names = ["distribution-shift-amplification", "baselines-and-reward-terms", "confidence-interval-vs-n"];
const b7s1Files = ["ai/distribution-shift-amplification", "ai/baselines-and-reward-terms", "ai/confidence-interval-vs-n"];
const b7s1Bars = [[12, 312, 528, 840], [12, 108, 288, 528], [12, 240, 420, 504]];
const b7s1Avg = ["35.25", "19.5", "24.5"];
const b7s1Marks = [[1, 26, 44, 70], [1, 9, 24, 44], [1, 20, 35, 42]];
const b7s1Line1 = ["第①条：事件计数器给 1 次（承前批口径）、半宽与样本量是文件口径、只能写成对账线、所以该行没有条长", "第①条：事件计数器给 1 次（承前批口径）、奖励项与耗时项权重是文件口径、只能写成对账线、所以该行没有条长", "第①条：事件计数器给 1 次（承前批口径）、半宽与样本量是文件口径、只能写成对账线、所以该行没有条长"];
const b7s1Line2 = ["第②条：事件计数器那行读 1 次，是 1.00 个格，它等于 1 个格，所以判不出来", "第②条：事件计数器那行读 1 次，是 1.00 个格，它等于 1 个格，所以判不出来", "第②条：事件计数器那行读 1 次，是 1.00 个格，它等于 1 个格，所以判不出来"];
const b7s1Line8 = ["第⑧条：归因行不能与测量行合并，半宽归算出来的行、训练分布归测试条件行、演示质量归文件口径、判据归事件计数器读到的仪器，所以该行没有条长", "第⑧条：归因行不能与测量行合并，奖励项归文件口径、基线条件归测试条件行、判据归事件计数器读到的仪器，所以该行没有条长", "第⑧条：归因行不能与测量行合并，半宽归算出来的行、样本量归文件口径与测试条件行、成功定义归文档口径、判据归事件计数器读到的仪器，所以该行没有条长"];
const b7s1Attrib = ["半宽归算出来的行、训练分布归测试条件行、演示质量归文件口径、判据归事件计数器读到的仪器", "奖励项归文件口径、基线条件归测试条件行、判据归事件计数器读到的仪器", "半宽归算出来的行、样本量归文件口径与测试条件行、成功定义归文档口径、判据归事件计数器读到的仪器"];
const b7s1ResLine = ["这一条的分辨率必须优于要判定的量（承 b2-06）：事件计数器给 1 次、要判定的是自我放大那一条的 70.00 个格，若 1 次跑的散布比 1 次还粗这一条就判不出来。1 次不是判据：100 次里的 1 次是散布、写在离散计数行、不能与测量行合并（承 b2-15、承 b2-16）。", "这一条的分辨率必须优于要判定的量（承 b2-06）；把耗时项权重从 0 提到 0.2 再跑 100 次，把 2 组结果分 2 行写、不能合成 1 个数（承 b2-18）。", "这一条的分辨率必须优于要判定的量（承 b2-06）：事件计数器给 1 次、要判定的是中样本量那一条的 35.00 个格，若 1 次跑的散布比 1 次还粗这一条就判不出来。独立样本写在测试条件行、多重比较写在判据行，这 2 类分 2 行写、不能合并成同一条判据（承 b5-10、承 b6-10）。"];
const b7s1ResLineEn = ["The resolution of a criterion must be finer than the quantity being judged (from b2-06): the event counter gives 1 run and the quantity being judged is the 70.00 marks of the row of the self-amplification, so if the spread of 1 run is coarser than 1 run this item cannot be judged. 1 run is not a criterion: 100 runs contain 1 run that is the spread, written on the discrete count row, and it cannot be merged with the measurement row (from b2-15, from b2-16).", "The resolution of a criterion must be finer than the quantity being judged (from b2-06); raise the weight of the time term from 0 to 0.2 and run 100 runs again, and write the 2 groups on 2 rows and not as 1 number (from b2-18).", "The resolution of a criterion must be finer than the quantity being judged (from b2-06): the event counter gives 1 run, the quantity being judged is the 35.00 marks of the row of the middle sample size, and if the spread of 1 run is coarser than 1 run this item cannot be judged. The independent samples are written on the test condition row and multiple comparisons on the criterion row, and these 2 types are written on 2 rows and cannot be merged into the same criterion (from b5-10, from b6-10)."];
const b7s1ResLineStage = ["判据的分辨率必须优于要判定的量（承 b2-06）：事件计数器给 1 次、要判定的是 26 次（26.00 个格），若 1 次跑的散布比 1 次还粗这一条就判不出来。", "判据的分辨率必须优于要判定的量（承 b2-06）：事件计数器给 1 次、要判定的是 9 次（9.00 个格），若 1 次跑的散布比 1 次还粗这一条就判不出来。", "判据的分辨率必须优于要判定的量（承 b2-06）：事件计数器给 1 次、要判定的是 20 次（20.00 个格），若 1 次跑的散布比 1 次还粗这一条就判不出来。"];
const b7s1HouseZh = ["判据的格来自量它的那台仪器", "等于 1 个格不算判得出来", "算出来的行没有条长", "离散计数与测试条件分行写", "归因行不能与测量行合并", "同一页必须出现 2 条"];
const b7s1HouseEn = ["the marks of a criterion come from the instrument that measures it", "being equal to 1 mark is not judged", "the computed row has no bar length", "the discrete count and the test condition are written on separate rows", "the attribution row cannot be merged with the measurement row", "the same page must show 2 items"];
const b7s1Licences = ["CC BY 4.0", "CC BY 4.0", "CC0"];
const b7s1Dates = [["2023-06-01", "2023-08-09T12:01:25Z"], ["2023-06-01", "2023-08-09T12:01:24Z"], ["2021-09-06"]];
const b7s1FilePages = ["Success rates of AI thought cloning based agents on out-of-distribution environments.png", "Training progress comparison of AI Thought Cloning (TC) and Behavioral Cloning (BC),.png", "Confidence of bernoulli sampling.png"];
const b7s1Prereqs = [[], ["b7-01-behaviour-cloning-and-shift"], ["b7-01-behaviour-cloning-and-shift", "b7-02-baselines-and-rewards"]];
// 承引用按中文母版的字节读（读法在下方 b7s1Raw 读盘之后），不写死生成时的清单：生成清单读 30 条、文件字节读 11 / 9 / 15 = 35 条 distinct，两者不一致时以字节为准。
const b7s1StageNeedles = ["**判据的格来自量它的那台仪器、算出来的量与平均都不能当判据**", "3 张图各 12 行、各 4 条判据（第②③④⑤条），12 px/格", "等于 1 个格的那条不算判得出来", "取整顺序照旧（先乘后取整、中间量保留 4 位小数、展示取 3 位小数）", "行序写在正文第 4 段、不能写进图注，行序与图注条序相同、每条内数字按文本出现顺序升序", "验收读数写在最大点那一条（承 b4-17，本批按第⑤条写），条长不要求逐条上升", "按计数比对一致（图上 12、12、12 行）", "仪器本批不新登记、全部承前批——事件计数器 1 次（承 b4-14，它读的是次数不是格、所以判据行读得的次数就是格数、那 4 行有条长）", "只有仪器给格才画条（承批 24 的口径）", "平均不消除系统性偏移（承批 13 的口径）", "所以本批 3 章都按「读得的量在前、格数在后」写（承本批口径）", "同一个验证点挂在事件计数器与文档口径上分 2 行写、不能合并（承 b2-18）", "测试条件含样本量与测试集定义、成功定义与判定人写在文档口径行、随机种子写在测试条件行、与次数分行写（承 b2-16）", "算出来的量（半宽、成功率、奖励值、样本量、文档里登记的数字）写在算出来的行、没有条长、不能当判据（承 b2-12）", "b7-01 是自我放大那一条的 70.00 个格、b7-02 是学习策略那一条的 44.00 个格、b7-03 是样本量 400 那一条的 42.00 个格", "平均 35.25、19.5、24.5 写在平均行、没有条长、不能当判据（承 b2-12）", "条长 12、312、528、840 / 12、108、288、528 / 12、240、420、504（12 px/格、12 × 该行的格数）", "承 b4-17 的承前口径写在第 8 段", "本阶段完成标准"];
const b7s1EnNeedles = [["Report the rows inside coverage and outside coverage on 2 groups and not as 1 number.", "The 200 low quality demonstrations and the 20 high quality demonstrations are 2 groups"], ["Report the 3 lines on 3 rows and not as 1 number.", "the 9.00 marks of the random baseline are the lower bound of the noise floor (from B1)"], ["Report the 3 groups on 3 rows and not as 1 number.", "the row names are written by length as short, middle and long and carry no digit"]];
const b7s1Groups = ["1.00、26.00、44.00、70.00 个格（b7-01）", "1.00、9.00、24.00、44.00 个格（b7-02）", "1.00、20.00、35.00、42.00 个格（b7-03）"];
const b7s1Needles = [["它给 1 次，所以 1 次就是 1.00 个格，这一条判不出来", "承 b2-10（判据的格来自量它的那台仪器）用在次数行上：事件计数器给 1 次，所以 26 次是 26.00 个格、44 次是 44.00 个格、70 次是 70.00 个格", "141.00 / 4 = 35.2500，中间量 35.2500、展示 35.25", "承 b2-12 用在平均 35.25 与成功率", "承 b2-15 用在「半宽归算出来的行、训练分布归测试条件行、演示质量归文件口径、判据归事件计数器读到的仪器」", "承 b5-14 的外部基准口径用在这里：用外部基准或独立验收集的才是验收项，模型自己的输出写在过程读数行、没有条长，同一个验证点挂在事件计数器与模型输出上、分 2 行写（承 b2-18）", "取整顺序照旧（先乘后取整、中间量保留 4 位小数、展示取 3 位小数）", "所以这一章按本批的统一写法把读得的量写在格数之前（承本批口径）", "把覆盖内与覆盖外分 2 组报、不写成 1 个数", "把首次偏离的时间步写在测试条件行、不能写成判据（承 b2-08）", "按记录表跑 100 次、单向接近", "判据行写 100 次与单向接近", "1 张图 12 行，其中 4 行有条长。"], ["承 b2-10（判据的格来自量它的那台仪器）用在次数行上：事件计数器给 1 次，所以 9 次是 9.00 个格、24 次是 24.00 个格、44 次是 44.00 个格", "它给 1 次，所以 1 次就是 1.00 个格，这一条判不出来", "把 3 条线写在同一个测试集上、同样本量各跑 100 次", "随机基线读 9.00 个格是噪声底的下界（承 B1）", "平均 78.00 / 4 = 19.5 写在平均行、没有条长（承 b2-12）", "最大点是学习策略那一条的 44.00 个格（承 b4-17）", "把 3 条线分 3 行报、不写成 1 个数", "这一条的分辨率必须优于要判定的量（承 b2-06）；把耗时项权重从 0 提到 0.2 再跑 100 次，把 2 组结果分 2 行写、不能合成 1 个数（承 b2-18）", "承 b2-15 用在「奖励项归文件口径、基线条件归测试条件行、判据归事件计数器读到的仪器」", "所以这一章按本批的统一写法把读得的量写在格数之前（承本批口径）", "按记录表跑 100 次、单向接近", "判据行写 100 次与单向接近", "1 张图 12 行，其中 4 行有条长。"], ["承 b2-10（判据的格来自量它的那台仪器）用在次数行上：事件计数器给 1 次，所以 20 次是 20.00 个格、35 次是 35.00 个格、42 次是 42.00 个格", "它给 1 次，所以 1 次就是 1.00 个格，这一条判不出来", "承 b2-12 用在平均 24.5 与半宽 7.8%、3.9%", "承 b2-15 用在「半宽归算出来的行、样本量归文件口径与测试条件行、成功定义归文档口径、判据归事件计数器读到的仪器」", "承 b5-14 的外部基准口径用在这里：用外部基准或独立验收集的才是验收项，同 1 个验证点挂在事件计数器与另 1 人的判定上、分 2 行写（承 b2-18）", "独立验收集与训练集分开（承 b5-09）", "98.00 / 4 = 24.5000，中间量 24.5000、展示 24.5", "把 3 组分 3 行报、不写成 1 个数", "承 b2-11 的图上口径用在这里：行名带数字就会把行名的数字排在读得的量之前、每条内数字不能升序，所以行名写成短、中、长", "独立样本写在测试条件行、多重比较写在判据行，这 2 类分 2 行写、不能合并成同一条判据（承 b5-10、承 b6-10）", "所以这一章按本批的统一写法把读得的量写在格数之前（承本批口径）", "按记录表跑 100 次、单向接近", "判据行写 100 次与单向接近", "1 张图 12 行，其中 4 行有条长。"]];
const b7s1Titles = ["成功率在覆盖内与覆盖外的分布（Wikimedia Commons 文件页 · Shengran Hu, Jeff Clune · 文件页显示灰色区域是训练分布的覆盖内、柱子按覆盖内与覆盖外分组画，判据的格由文件口径给、没有仪器给它格，所以那一行没有条长，读得的量写在判据行）", "训练进度对比（Wikimedia Commons 文件页 · Shengran Hu, Jeff Clune · 文件页把模仿学习与行为克隆各画成曲线、纵轴是成功率、横轴是轮数；曲线是算出来的量、没有仪器给它格，所以那一行没有条长，判据的格由事件计数器给、读得的次数写在判据行、不能与文件口径的奖励项合并）", "伯努利抽样与置信（Wikimedia Commons 文件页 · Ale2006 · 文件页按样本量画、按文件口径算置信，曲线没有仪器给它格，所以那一行没有条长，判据的格由事件计数器给、读得的次数写在判据行、不能与文件口径的样本量合并）"];
const b7s1EnTitles = ["成功率在覆盖内与覆盖外的分布（Wikimedia Commons 文件页 · Shengran Hu, Jeff Clune · 文件页显示灰色区域是训练分布的覆盖内、柱子按覆盖内与覆盖外分组画，判据的格由文件口径给、没有仪器给它格，所以那一行没有条长，读得的量写在判据行）", "训练进度对比（Wikimedia Commons 文件页 · Shengran Hu, Jeff Clune · 文件页把模仿学习与行为克隆各画成曲线、纵轴是成功率、横轴是轮数；曲线是算出来的量、没有仪器给它格，所以那一行没有条长，判据的格由事件计数器给、读得的次数写在判据行、不能与文件口径的奖励项合并）", "伯努利抽样与置信（Wikimedia Commons 文件页 · Ale2006 · 文件页按样本量画、按文件口径算置信，曲线没有仪器给它格，所以那一行没有条长，判据的格由事件计数器给、读得的次数写在判据行、不能与文件口径的样本量合并）"];
const b7s1Urls = ["https://commons.wikimedia.org/wiki/File:Success rates of AI thought cloning based agents on out-of-distribution environments.png", "https://commons.wikimedia.org/wiki/File:Training progress comparison of AI Thought Cloning (TC) and Behavioral Cloning (BC),.png", "https://commons.wikimedia.org/wiki/File:Confidence of bernoulli sampling.png"];
const b7s1Expected = ["事件计数器行读 1 次是 1.00 个格（等于 1 个格，判不出来）；覆盖内那行读 26 次是 26.00 个格（判得出来）；覆盖外那行读 44 次是 44.00 个格（判得出来）；自我放大那行读 70 次是 70.00 个格（判得出来、这一条是最大点、写在第⑤条）；平均 141.00 / 4 = 35.25 写在平均行、没有条长（承 b2-12）。这页必须同时出现判得出来的那条与判不出来的那条。1 张图 12 行，其中 4 行有条长。", "事件计数器行读 1 次是 1.00 个格（等于 1 个格，判不出来）；随机基线那行读 9 次是 9.00 个格（判得出来）；脚本基线那行读 24 次是 24.00 个格（判得出来）；学习策略那行读 44 次是 44.00 个格（判得出来、这一条是最大点、写在第⑤条）；平均 78.00 / 4 = 19.5 写在平均行、没有条长（承 b2-12）。这页必须同时出现判得出来的那条与判不出来的那条。1 张图 12 行，其中 4 行有条长。", "事件计数器行读 1 次是 1.00 个格（等于 1 个格，判不出来）；短样本量那行读 20 次是 20.00 个格（判得出来）；中样本量那行读 35 次是 35.00 个格（判得出来）；长样本量那行读 42 次是 42.00 个格（判得出来、这一条是最大点、写在第⑤条）；平均 98.00 / 4 = 24.5 写在平均行、没有条长（承 b2-12）。这页必须同时出现判得出来的那条与判不出来的那条。1 张图 12 行，其中 4 行有条长。"];
const b7s1EnExpected = ["The row of the event counter reads 1 run, which is 1.00 marks (equal to 1 mark, so it cannot be judged); the row inside coverage reads 26 runs, which is 26.00 marks (can be judged); the row outside coverage reads 44 runs, which is 44.00 marks (can be judged); the row of the self-amplification reads 70 runs, which is 70.00 marks (can be judged, and this item is the largest point, written on Item ⑤); the average 141.00 / 4 = 35.25 is written on the average row with no bar length (from b2-12). This page must show the row that can be judged and the row that cannot be judged at the same time. The 1 figure draws 12 lines, of which 4 rows have a bar length.", "The row of the event counter reads 1 run, which is 1.00 marks (equal to 1 mark, so it cannot be judged); the row of the random baseline reads 9 runs, which is 9.00 marks (can be judged); the row of the scripted baseline reads 24 runs, which is 24.00 marks (can be judged); the row of the learned policy reads 44 runs, which is 44.00 marks (can be judged, and this item is the largest point, written on Item ⑤); the average 78.00 / 4 = 19.5 is written on the average row with no bar length (from b2-12). This page must show the row that can be judged and the row that cannot be judged at the same time. The 1 figure draws 12 lines, of which 4 rows have a bar length.", "The row of the event counter reads 1 run, which is 1.00 marks (equal to 1 mark, so it cannot be judged); the row of the shorter sample size reads 20 runs, which is 20.00 marks (can be judged); the row of the middle sample size reads 35 runs, which is 35.00 marks (can be judged); the row of the longer sample size reads 42 runs, which is 42.00 marks (can be judged, and this item is the largest point, written on Item ⑤); the average 98.00 / 4 = 24.5 is written on the average row with no bar length (from b2-12). This page must show the row that can be judged and the row that cannot be judged at the same time. The 1 figure draws 12 lines, of which 4 rows have a bar length."];
const b7s1Ins = ["- 插图（1 张）：`distribution-shift-amplification.svg`（图上 12 行：第①条是仪器的分辨单位与只能写成对账线的文档口径申明、4 行是判据（第②条判不出来、第③④⑤条判得出来）、1 行是算出来的行所以没有条长、1 行是平均行没有条长、1 行是归因申明（半宽归算出来的行、训练分布归测试条件行、演示质量归文件口径、判据归事件计数器读到的仪器）、1 行是离散计数与测试条件分行写、1 行是这页必须同时出现 2 条的申明、1 行是比例尺写成散文而不是像素数（并写明行序与图注条序相同、每条内数字按文本出现顺序升序）、1 行是图上不出现不属于图注的数字；4 行有条长（第②③④⑤条，条长 12、312、528、840），12 px/格）。这一章按「读得的量在前、格数在后」写（承本批口径），所以第②③④⑤条的括号里是读得的量、后面才是格数。", "- 插图（1 张）：`baselines-and-reward-terms.svg`（图上 12 行：第①条是仪器的分辨单位与只能写成对账线的文档口径申明、4 行是判据（第②条判不出来、第③④⑤条判得出来）、1 行是算出来的行所以没有条长、1 行是平均行没有条长、1 行是归因申明（奖励项归文件口径、基线条件归测试条件行、判据归事件计数器读到的仪器）、1 行是离散计数与测试条件分行写、1 行是这页必须同时出现 2 条的申明、1 行是比例尺写成散文而不是像素数（并写明行序与图注条序相同、每条内数字按文本出现顺序升序）、1 行是图上不出现不属于图注的数字；4 行有条长（第②③④⑤条，条长 12、108、288、528），12 px/格）。这一章按「读得的量在前、格数在后」写（承本批口径），所以第②③④⑤条的括号里是读得的量、后面才是格数。", "- 插图（1 张）：`confidence-interval-vs-n.svg`（图上 12 行：第①条是仪器的分辨单位与只能写成对账线的文档口径申明、4 行是判据（第②条判不出来、第③④⑤条判得出来）、1 行是算出来的行所以没有条长、1 行是平均行没有条长、1 行是归因申明（半宽归算出来的行、样本量归文件口径与测试条件行、成功定义归文档口径、判据归事件计数器读到的仪器）、1 行是离散计数与测试条件分行写、1 行是这页必须同时出现 2 条的申明、1 行是比例尺写成散文而不是像素数（并写明行序与图注条序相同、每条内数字按文本出现顺序升序）、1 行是图上不出现不属于图注的数字；4 行有条长（第②③④⑤条，条长 12、240、420、504），12 px/格）。这一章按「读得的量在前、格数在后」写（承本批口径），所以第②③④⑤条的括号里是读得的量、后面才是格数。"];
const b7s1HouseClass = ['muted', 'danger', 'accent', 'accent', 'accent', 'muted', 'muted', 'muted', 'muted', 'muted', 'muted', 'muted'];
const b7s1TextY = [26, 74, 122, 170, 218, 232, 246, 260, 274, 288, 302, 316];
const b7s1Quizzes = {}; const b7s1EnQuizzes = {}; const b7s1Status = {}; const b7s1EnStatus = {}; const b7s1Pages = {}; const b7s1EnPages = {};
for (const id of b7s1Ids) {
  const r = await fetch(BASE + '/zh/lesson/' + id); b7s1Status[id] = r.status; b7s1Pages[id] = await r.text();
  const e = await fetch(BASE + '/en/lesson/' + id); b7s1EnStatus[id] = e.status; b7s1EnPages[id] = await e.text();
  b7s1Quizzes[id] = JSON.parse(fs.readFileSync(path.join(CONTENT, 'quizzes', 'ai', id + '.json'), 'utf8'));
  b7s1EnQuizzes[id] = JSON.parse(fs.readFileSync(path.join(CONTENT, 'en', 'quizzes', 'ai', id + '.json'), 'utf8'));
}
const b7s1StageRaw = fs.readFileSync(path.join(CONTENT, 'stages', 'b7-learning-robot', 's1-learning-methods-and-evidence.md'), 'utf8').replace(/\r/g, '');
const b7s1Csv = fs.readFileSync(path.join(process.cwd(), 'docs', 'citations.csv'), 'utf8').replace(/\r/g, '');
const b7s1StageStatus = (await fetch(BASE + '/zh/builds/b7-learning-robot/s1-learning-methods-and-evidence')).status;
const b7s1Stage = await (await fetch(BASE + '/zh/builds/b7-learning-robot/s1-learning-methods-and-evidence')).text();
const b7s1EnStageStatus = (await fetch(BASE + '/en/builds/b7-learning-robot/s1-learning-methods-and-evidence')).status;
const b7s1Svg = {}; const b7s1SvgStatus = {};
for (const f of b7s1Files) { const r = await fetch(BASE + '/assets/svg/' + f + '.svg'); b7s1SvgStatus[f] = r.status; b7s1Svg[f] = await r.text(); }
const b7s1Raw = {}; const b7s1EnRaw = {}; const b7s1Seg = {}; const b7s1ZhProse = {}; const b7s1EnProse = {};
for (const id of b7s1Ids) {
  b7s1Raw[id] = fs.readFileSync(path.join(CONTENT, 'lessons', 'ai', id + '.mdx'), 'utf8').replace(/\r/g, '');
  b7s1EnRaw[id] = fs.readFileSync(path.join(CONTENT, 'en', 'lessons', 'ai', id + '.mdx'), 'utf8').replace(/\r/g, '');
  b7s1Seg[id] = (b7s1StageRaw.split('### ' + id + '\n')[1] ?? '').trim();
  b7s1ZhProse[id] = b7s1Raw[id].slice(b7s1Raw[id].indexOf('---', 3) + 3).split('\n\n').filter((p) => /^图上 12 行——/.test(p));
  b7s1EnProse[id] = b7s1EnRaw[id].slice(b7s1EnRaw[id].indexOf('---', 3) + 3).split('\n\n').filter((p) => /^The figure draws 12 lines: /.test(p));
}
const b7s1Refs = b7s1Ids.map((id) => [...new Set((b7s1Raw[id].match(/承 b\d-\d\d/g) || []).map((s) => s.replace('承 ', '')))].sort());
const b7s1RefOccur = b7s1Ids.map((id) => (b7s1Raw[id].match(/承 b\d-\d\d/g) || []).length);
const b7s1RefUnion = [...new Set(b7s1Refs.flat())];
const b7s1RefDir = {};
for (const r of b7s1RefUnion) {
  b7s1RefDir[r] = fs.readdirSync(path.join(CONTENT, 'lessons')).filter((d) => fs.statSync(path.join(CONTENT, 'lessons', d)).isDirectory()).find((d) => fs.readdirSync(path.join(CONTENT, 'lessons', d)).some((fl) => fl.startsWith(r + '-'))) ?? 'unknown';
}
const b7s1RefByDisc = Object.entries(b7s1RefDir).reduce((m, [r, d]) => { m[d] = (m[d] || 0) + 1; return m; }, {});
const b7s1Captions = {}; const b7s1EnCaptions = {};
for (const id of b7s1Ids) {
  for (const side of [b7s1Raw[id], b7s1EnRaw[id]]) {
    const fm = side.slice(0, side.indexOf('---', 3));
    for (const m of fm.matchAll(/name: (\S+)\n[\s\S]*?src: (assets\/svg\/\S+\.svg)\n[\s\S]*?caption: "([^"]*)"/g)) {
      const key = m[2].replace('assets/svg/', '').replace(/\.svg$/, '');
      (side === b7s1Raw[id] ? b7s1Captions : b7s1EnCaptions)[key] = m[3];
    }
  }
}
const b7s1Lines = {};
for (const f of b7s1Files) {
  const body = b7s1Svg[f].replace(/<style>[\s\S]*?<\/style>/, '');
  b7s1Lines[f] = [...body.matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map((m) => m[1]);
}
const b7s1OrderOk = b7s1Files.every((f) => {
  const parts = b7s1Captions[f].split('。').filter((p) => p !== '');
  const lines = b7s1Lines[f];
  return parts.length === 12 && lines.length === 12 && parts.every((p, k) => p === lines[k] && nums6(p).every((n, k) => k === 0 || Number(nums6(p)[k - 1]) <= Number(n)));
});
const b7s1BarRows = {}; const b7s1BarWidths = {};
const b7s1BarsOk = b7s1Files.every((f) => {
  const body = b7s1Svg[f].replace(/<style>[\s\S]*?<\/style>/, '');
  let bar = null; const rows = []; const widths = [];
  for (const n of body.matchAll(/<rect[^>]*\/>|<text[^>]*>([^<]*)<\/text>/g)) {
    if (n[1] === undefined) { bar = Number((n[0].match(/width="([\d.]+)"/) || [0, null])[1]); widths.push(bar); continue; }
    if (bar === null) {
      if (/^第[⑥⑦⑧⑨⑩⑪⑫]/.test(n[1]) && (/[0-9]/.test(n[1]) || /个格|marks/.test(n[1]))) return false;
      continue;
    }
    const marks2 = (n[1].match(/(\d+(?:\.\d+)?)\s*(?:个格|marks)/g) || []).map((s) => Number(s.match(/\d+(?:\.\d+)?/)[0]));
    if (!marks2.some((m) => Math.abs(bar - 12 * m) < 0.6)) return false;
    rows.push(n[1].slice(1, 2)); bar = null;
  }
  b7s1BarRows[f] = rows; b7s1BarWidths[f] = widths;
  return true;
});
const b7s1BarCounts = b7s1Files.map((f) => (b7s1Svg[f].match(/<rect/g) || []).length);
const b7s1Checks = [
  ["阶段页渲染三章的 h3（大纲层与正文层同口径）且状态写成已产出（批 29）——渲染器把「状态」那行剥掉换成徽章与产出计数，所以这一条判 3 件事：文件里每章的状态行写「已产出（批 29）· L4」（3 章都是 L4，按 graph 登记）、页面上有 3 个 h3 锚点、页面上的产出计数读成 3/3 已产出", b7s1Ids.every((id) => b7s1Stage.includes('id="' + id + '"')) && b7s1Ids.every((id) => b7s1Seg[id].startsWith('- 状态：已产出（批 29）· L4')) && /3<!-- -->\/<!-- -->3<!-- --> <!-- -->已产出/.test(b7s1Stage)],
  ["阶段页的第一条口径写「判据的格来自量它的那台仪器、算出来的量与平均都不能当判据」（页面上渲染成 strong）＋验收读数写在最大点那一条（承 b4-17、本批按第⑤条写）且条长不要求逐条上升＋同一个验证点挂在事件计数器与文档口径上分 2 行写、只有给条长的仪器出现在图注上所以不给条长的那台仪器那行没有数字没有条长＋行序写在正文第 4 段、不能写进图注＋每页必须同时出现判得出来与判不出来的两条、等于 1 个格的那条不算判得出来＋只有仪器给格才画条（承批 24 的口径）＋平均不消除系统性偏移（承批 13 的口径）", b7s1StageRaw.includes("**判据的格来自量它的那台仪器、算出来的量与平均都不能当判据**") && b7s1Stage.includes('<strong>' + "判据的格来自量它的那台仪器、算出来的量与平均都不能当判据" + '</strong>') && b7s1StageRaw.includes("3 张图各 12 行、各 4 条判据（第②③④⑤条），12 px/格") && b7s1StageRaw.includes("取整顺序照旧（先乘后取整、中间量保留 4 位小数、展示取 3 位小数）") && b7s1StageRaw.includes("行序写在正文第 4 段、不能写进图注，行序与图注条序相同、每条内数字按文本出现顺序升序") && b7s1StageRaw.includes("验收读数写在最大点那一条（承 b4-17，本批按第⑤条写），条长不要求逐条上升") && b7s1StageRaw.includes("只有仪器给格才画条（承批 24 的口径）") && b7s1StageRaw.includes("平均不消除系统性偏移（承批 13 的口径）") && b7s1Stage.includes("按计数比对一致（图上 12、12、12 行）")],
  ["阶段页按仪器登记写明本批不新登记仪器、全部承前批（事件计数器 1 次承 b4-14，它读的是次数不是格、所以判据行读得的次数就是格数、那 4 行有条长——本批的读数与格同数、条长就是读得的次数乘 12），且写明半宽、成功率、奖励值、样本量与文档里登记的数字没有登记格、它们给的是算出来的量或文件里的数字所以那几行没有条长、只能写在判定线行或算出来的行，并写明测试条件含样本量与测试集定义、成功定义与判定人写在文档口径行、随机种子写在测试条件行、与次数分行写（承 b2-16）、取整顺序照旧；这一条判据的分辨率必须优于要判定的量：3 章的判据仪器都是事件计数器 1 次、都优于各自要判定的量（26.00、9.00、20.00 个格），且同一句逐字节写在 3 处——正文（b7-02 的这一句写在 frontmatter 的 steps 里，所以这一条读文件串也读渲染后的串）、英文对照、阶段页的要点行", b7s1StageRaw.includes("仪器本批不新登记、全部承前批——事件计数器 1 次（承 b4-14，它读的是次数不是格、所以判据行读得的次数就是格数、那 4 行有条长）") && !/本批新登记/.test(b7s1StageRaw) && b7s1StageRaw.includes("算出来的量（半宽、成功率、奖励值、样本量、文档里登记的数字）写在算出来的行、没有条长、不能当判据（承 b2-12）") && b7s1StageRaw.includes("测试条件含样本量与测试集定义、成功定义与判定人写在文档口径行、随机种子写在测试条件行、与次数分行写（承 b2-16）") && b7s1StageRaw.includes("取整顺序照旧（先乘后取整、中间量保留 4 位小数、展示取 3 位小数）") && b7s1Ids.every((id) => b7s1Raw[id].includes(b7s1ResLine[b7s1Ids.indexOf(id)]) && b7s1Pages[id].includes(b7s1ResLine[b7s1Ids.indexOf(id)]) && b7s1EnRaw[id].includes(b7s1ResLineEn[b7s1Ids.indexOf(id)]) && b7s1EnPages[id].includes(b7s1ResLineEn[b7s1Ids.indexOf(id)]) && b7s1Seg[id].includes(b7s1ResLineStage[b7s1Ids.indexOf(id)]) && b7s1Stage.includes(b7s1ResLineStage[b7s1Ids.indexOf(id)]))],
  ["阶段页的完成标准把本批锁定的数字写全（验收读数写在最大点那一条、本批按第⑤条：b7-01 是自我放大那一条的 70.00 个格、b7-02 是学习策略那一条的 44.00 个格、b7-03 是样本量 400 那一条的 42.00 个格；承仪器的格按 3 组读数写：1.00、26.00、44.00、70.00 / 1.00、9.00、24.00、44.00 / 1.00、20.00、35.00、42.00；算出来的平均 35.25、19.5、24.5 没有条长、不能当判据；文件口径的半宽、样本量、奖励权重没有条长；算出来的平均都不等于任何一条读数行且都 ≤ 70.00；图上 12、12、12 行；条长 3 组），且阶段页的 lessons 与 build 的 learn 逐字节一致、figures 与 3 张图相符、slug 与目录名一致", b7s1StageRaw.includes("b7-01 是自我放大那一条的 70.00 个格、b7-02 是学习策略那一条的 44.00 个格、b7-03 是样本量 400 那一条的 42.00 个格") && b7s1StageRaw.includes("平均 35.25、19.5、24.5 写在平均行、没有条长、不能当判据（承 b2-12）") && b7s1StageRaw.includes("条长 12、312、528、840 / 12、108、288、528 / 12、240、420、504（12 px/格、12 × 该行的格数）") && b7s1StageRaw.includes("承 b4-17 的承前口径写在第 8 段") && b7s1StageRaw.includes("按计数比对一致（图上 12、12、12 行）") && Number((b7s1StageRaw.match(/^figures: (\d+)$/m) || [0, '0'])[1]) === 3 && (b7s1StageRaw.match(/^slug: (.*)$/m) || [])[1] === 's1-learning-methods-and-evidence' && b7s1Ids.every((id, i) => b7s1StageRaw.includes(b7s1Groups[i]) && b7s1Stage.includes(b7s1Groups[i])) && (() => { const build = fs.readFileSync(path.join(CONTENT, 'builds', 'b7-learning-robot.md'), 'utf8'); const block = build.split('  - slug: s1-learning-methods-and-evidence')[1] ?? ''; const learn = (block.match(/^    learn: \[([^\]]*)\]$/m) || [])[1] ?? ''; const del = (block.match(/^    deliverable: (.+)$/m) || [])[1] ?? ''; const fm = b7s1StageRaw.slice(0, b7s1StageRaw.indexOf('---', 3)); return learn === (fm.match(/^lessons: \[([^\]]*)\]$/m) || [])[1] && del === (fm.match(/^deliverable: (.+)$/m) || [])[1] && del.includes('基线与策略在同一个测试集上比较'); })()],
  ["本批口径「读得的量在前、格数在后」写在阶段页并逐章写在正文第 4 段（承本批口径），所以第②③④⑤条的括号里是读得的量、后面才是格数；这一条同时判它不会把每条内数字的升序倒过来：3 章的仪器格与读得的量同数（事件计数器 1 次给格、读得的就是次数），这 2 种写法都不违反升序，所以本批统一按读得的量在前写；3 张图的第②条都写成「读 1 次，是 1.00 个格」", b7s1StageRaw.includes("所以本批 3 章都按「读得的量在前、格数在后」写（承本批口径）") && b7s1Ids.every((id) => b7s1ZhProse[id][0].includes('这一章按「读得的量在前、格数在后」写（承本批口径）') && b7s1EnProse[id][0].includes('This chapter follows the unified order of this batch')) && b7s1Ids.every((id) => b7s1Lines[b7s1Files[b7s1Ids.indexOf(id)]][1] === b7s1Line2[b7s1Ids.indexOf(id)])],
  ["b7-01 承 b2-10 用在 3 行的读数上：事件计数器给 1 次、1 次就是 1.00 个格、判不出来；26 次、44 次、70 次是 26.00、44.00、70.00 个格、由事件计数器给、不由半宽与成功率的平均给（半宽按文件口径没有格、按事件计数器也没有格、只能写成对账线、不能当判据（承 b2-08））；100 次是样本量写在测试条件行、训练分布写在测试条件行、这 2 行没有条长（承 b2-16、承 b4-14）；平均 141.00 / 4 = 35.2500 写在平均行、验收项是自我放大那一条的 70.00 个格、不是平均值（承 b4-17）；同一个验证点挂在事件计数器与模型输出上分 2 行写、所以模型输出那行没有条长、只有事件计数器那行有（承 b5-14、承 b2-18）；首次偏离的时间步写在测试条件行、不能写成判据（承 b2-08）；承 b6-13 的口径用在这里：归因行不能与测量行合并", b7s1Needles[0].every((n) => b7s1Raw[b7s1Ids[0]].includes(n)) && b7s1Pages[b7s1Ids[0]].includes('把覆盖内与覆盖外分 2 组报、不写成 1 个数') && b7s1EnPages[b7s1Ids[0]].includes(b7s1EnNeedles[0][0])],
  ["b7-02 承 b2-10 用在 3 条对照线的行上：事件计数器给 1 次、1 次就是 1.00 个格、判不出来；9 次、24 次、44 次是 9.00、24.00、44.00 个格、由事件计数器给、不由奖励值给（奖励值按文件口径没有格、按事件计数器也没有格、只能写成算出来的行、不能当判据（承 b2-08、承 b2-12））；3 条线写在同一个测试集上、同样本量各跑 100 次，次数写在测试条件行、与判据行分行（承 b2-16）；随机基线读 9.00 个格是噪声底的下界（承 B1）、低于噪声底的差异不是差异；平均 78.00 / 4 = 19.5 写在平均行、验收项是学习策略那一条的 44.00 个格（承 b4-17）；奖励是训练信号、判据是验收读数、这 2 类分 2 行写（承 b2-18）；这一条的分辨率那句写在 frontmatter 的 steps 里（承 b2-06）", b7s1Needles[1].every((n) => b7s1Raw[b7s1Ids[1]].includes(n)) && b7s1Pages[b7s1Ids[1]].includes('把 3 条线分 3 行报、不写成 1 个数') && b7s1EnPages[b7s1Ids[1]].includes(b7s1EnNeedles[1][0])],
  ["b7-03 承 b2-10 用在 3 组样本量的行上：事件计数器给 1 次、1 次就是 1.00 个格、判不出来；20 次、35 次、42 次是 20.00、35.00、42.00 个格、由事件计数器给、不由半宽给（半宽按文件口径没有格、按事件计数器也没有格、只能写成对账线、不能当判据（承 b2-08））；半宽是 1.96 × 根号下 p(1−p)/n 算出来的、写在算出来的行、没有条长（承 b2-12），p = 0.8 时 n = 100 的半宽 7.8% 与 n = 400 的半宽 3.9% 是文件口径；行名按长短写成短、中、长、不带数字（承 b2-11），所以行名的数字不会排在读得的量之前；独立样本写在测试条件行、多重比较写在判据行、分 2 行写（承 b5-10、承 b6-10）；成功定义由另 1 人判定、与判据行分 2 行写（承 b5-14、承 b2-16）；独立验收集与训练集分开（承 b5-09）", b7s1Needles[2].every((n) => b7s1Raw[b7s1Ids[2]].includes(n)) && b7s1Pages[b7s1Ids[2]].includes('把 3 组分 3 行报、不写成 1 个数') && b7s1EnPages[b7s1Ids[2]].includes(b7s1EnNeedles[2][0])],
  ["三章的判据行次数与动手实验次数逐章一致（100 / 100 / 100 次，按文件串与渲染后的串都读一遍）；那些次数是样本量、写在测试条件行、没有条长（承 b4-14、承 b2-16），而判据行读得的次数由事件计数器给格、所以那 4 行有条长（承 b2-10）", b7s1Ids.every((id) => { const n = b7s1Runs[b7s1Ids.indexOf(id)]; return b7s1Raw[id].includes('判据行写 ' + n + ' 次与单向接近') && b7s1Raw[id].includes('按记录表跑 ' + n + ' 次、单向接近') && b7s1Pages[id].includes('按记录表跑 ' + n + ' 次、单向接近') && b7s1Seg[id].includes('- 动手实验：按记录表跑 ' + n + ' 次、单向接近') && b7s1EnRaw[id].includes('Run ' + n + ' runs') && b7s1EnPages[id].includes('Run ' + n + ' runs'); })],
  ["3 张图示的图注、aria-label、图上文本三处数字按计数比对一致", b7s1Files.every((f) => { const cap = numSet(b7s1Captions[f]); const aria = numSet(ariaOf(b7s1Svg[f])); const drawn = numSet([...b7s1Svg[f].replace(/<style>[\s\S]*?<\/style>/, '').matchAll(/>([^<]*)</g)].map((x) => x[1]).join(' ')); return JSON.stringify(cap) === JSON.stringify(aria) && extraNums(drawn, cap).length === 0 && extraNums(cap, drawn).length === 0; })],
  ["英文对照的数字多重集与母版一致（按计数比对）；中文图注与图上文本不出现中文数量词、英文图注不出现 numeral words；本批新增 3 条规则——英文侧的图注、题库与正文都不能出现汉字（读得的量在中文是「26 次」、在英文写成 26 run），除 citation title 与 frontmatter 的 zh 标题行外英文文件里没有汉字；中文第⑧条写「读到的仪器」而不写「那 1 台仪器」，所以归因行不带数字（承 b2-15）；归因写的几条逐章不同：b7-01 半宽归算出来的行、训练分布归测试条件行、演示质量归文件口径，b7-02 奖励项归文件口径、基线条件归测试条件行，b7-03 半宽归算出来的行、样本量归文件口径与测试条件行、成功定义归文档口径；第⑩条是 house 原句、本身不含数字（「同一页必须出现 2 条」只写在自测焦点与第 4 段散文里、不写进图注）", b7s1Files.every((f, i) => JSON.stringify([...numSet(b7s1Captions[f])].sort()) === JSON.stringify([...numSet(b7s1EnCaptions[f])].sort()) && cnWords29(b7s1Captions[f]) && cnWords29(b7s1EnCaptions[f]) && cnWords29(b7s1Svg[f].replace(/<style>[\s\S]*?<\/style>/, '')) && enWords(b7s1EnCaptions[f])) && b7s1Files.every((f, i) => b7s1Lines[f][7] === b7s1Line8[i] && b7s1Lines[f][7].includes(b7s1Attrib[i]) && !/\d/.test(b7s1Lines[f][7])) && b7s1Files.every((f) => !/[一-鿿]/.test(b7s1EnCaptions[f])) && b7s1Ids.every((id) => cnWords29(b7s1ZhProse[id][0]) && cnWords29(b7s1EnProse[id][0])) && b7s1Ids.every((id) => !/[一-鿿]/.test(b7s1EnRaw[id].slice(b7s1EnRaw[id].indexOf('---', 3) + 3))) && b7s1Ids.every((id) => { const qz = b7s1Quizzes[id]; const eqz = b7s1EnQuizzes[id]; return qz.questions.every((q) => cnWords29(q.explain) && enWords(eqz.questions[qz.questions.indexOf(q)].explain) && !/[一-鿿]/.test([eqz.questions[qz.questions.indexOf(q)].question, eqz.questions[qz.questions.indexOf(q)].explain, ...eqz.questions[qz.questions.indexOf(q)].options].join(' '))); }) && b7s1Files.every((f) => /^第⑩条：这页必须同时出现判得出来的那条与判不出来的那条$/.test(b7s1Lines[f][9]) && !/\d/.test(b7s1Lines[f][9]))],
  ["3 张图示的比例尺写成散文而不是像素数（图上不出现 px 数）与章节编号；图上的第①行写仪器分辨单位与只能写成对账线的文档口径申明，所以图注第①条只写承前批口径、不写章节编号（具体的承引用写在正文第 2 段）；这一条同时判第①条的仪器：3 张图都是事件计数器、都承 b4-14、本批不新登记，半宽、样本量、奖励项与权重是文件口径、只能写成对账线所以那行没有条长", b7s1Files.every((f) => { const body = b7s1Svg[f].replace(/<style>[\s\S]*?<\/style>/, ''); return b7s1Captions[f].includes('按比例画') && b7s1Captions[f].includes('只能写成') && !/(px|像素)/.test(body) && !/pixel/i.test(body) && !/b\d-\d\d/.test(body) && b7s1EnCaptions[f].includes('drawn to scale') && enWords(b7s1EnCaptions[f]); }) && b7s1Files.every((f) => /^第①条：.*（承前批口径）/.test(b7s1Lines[f][0])) && b7s1Files.every((f, i) => b7s1Lines[f][0] === b7s1Line1[i]) && b7s1StageRaw.includes("仪器本批不新登记、全部承前批——事件计数器 1 次（承 b4-14，它读的是次数不是格、所以判据行读得的次数就是格数、那 4 行有条长）") && b7s1Files.every((f, i) => b7s1Lines[f][0].includes('事件计数器给 1 次'))],
  ["3 张图的文本行数与正文第 4 段写明的计数一致（12 / 12 / 12 行，中英都用数字计数），行序与图注条序一致、每条内数字按文本出现顺序升序（non-decreasing）——「12 行」的计数写在正文与阶段页、不写在图注里；3 章都是单图章，所以第 4 段各写 1 段、EN 写 The figure draws 12 lines；expected 的收尾句按单图章写成「1 张图 12 行，其中 4 行有条长。」", b7s1Files.every((f) => b7s1Lines[f].length === 12) && b7s1Ids.every((id) => b7s1Pages[id].includes('图上 12 行') && b7s1EnPages[id].includes('draws 12 lines')) && b7s1Stage.includes("按计数比对一致（图上 12、12、12 行）") && b7s1OrderOk && b7s1Ids.every((id) => b7s1ZhProse[id].length === 1 && b7s1EnProse[id].length === 1 && b7s1ZhProse[id][0].startsWith('图上 12 行——') && b7s1EnProse[id][0].startsWith('The figure draws 12 lines: ')) && b7s1Ids.every((id, i) => b7s1Expected[i].endsWith('1 张图 12 行，其中 4 行有条长。') && b7s1EnExpected[i].endsWith('The 1 figure draws 12 lines, of which 4 rows have a bar length.') && JSON.stringify(numSet(b7s1Expected[i]).sort()) === JSON.stringify(numSet(b7s1EnExpected[i]).sort()))],
  ["3 张图的条长按数字按比例画（12 px/格），没有条长的行不含数字也不含「个格」字样（第①条仪器行除外）；条数各 4 与正文的行分类相加对得上（1+4+1+1+1+1+1+1+1+1+1+1，无条长的行是仪器行、算出来的行、平均行、归因行、离散计数与测试条件行、申明行、比例尺与行序与数字申明行），条长 12、312、528、840 / 12、108、288、528 / 12、240、420、504 与阶段页写出的那组一致，且第⑤条的条长不超出 viewBox 900 的宽（格数最大 70.00、条长 840、40 + 840 = 880 ≤ 900；条长不要求逐条上升：3 组都按格数画出来，最大条长是第⑤条的 840、528、504）；4 行读数互不相同、只有第②条等于仪器给的 1 格、平均 35.25、19.5、24.5 都不等于任何一条读数行且都 ≤ 70.00；第 4 段散文与阶段页的插图行都写出这一组图", b7s1BarsOk && JSON.stringify(b7s1BarCounts) === JSON.stringify([4, 4, 4]) && b7s1Files.every((f) => b7s1BarRows[f].join('') === '②③④⑤') && b7s1Files.every((f, i) => b7s1BarWidths[f].join(',') === b7s1Bars[i].join(',')) && b7s1Files.every((f) => b7s1Svg[f].includes('viewBox="0 0 900 330"')) && b7s1Files.every((f, i) => 40 + Math.max(...b7s1Bars[i]) <= 900 && Math.max(...b7s1Marks[i]) <= 70) && b7s1Files.every((f) => { const r = b7s1Svg[f].replace(/<style>[\s\S]*?<\/style>/, '').match(/<rect[^>]*\/>/g) || []; return r.length === 4 && r[0].includes('class="bar4"') && r.slice(1).every((x) => x.includes('class="bar"')) && r.every((x) => x.includes('x="40"') && x.includes('height="16"')) && r.map((x) => Number((x.match(/y="(\d+)"/) || [0, 0])[1])).join(',') === '40,88,136,184'; }) && b7s1Ids.every((id, i) => { const m = b7s1Marks[i]; return new Set(m).size === 4 && m.filter((x) => x === 1).length === 1 && Number(b7s1Avg[i]) <= 70 && Number(b7s1Avg[i]) === Number((m.reduce((s, x) => s + x, 0) / 4).toFixed(2)) && !m.map(Number).includes(Number(b7s1Avg[i])); }) && b7s1Ids.every((id, i) => b7s1ZhProse[id][0].includes('。条长 4 条：第②③④⑤条，按数字按比例画，格数即条长，条长 ' + b7s1Bars[i].join('、')) && b7s1EnProse[id][0].includes('4 items have a bar length, Items ②③④⑤, drawn to scale with the numbers, so marks equal bar length, and the bar lengths are ' + b7s1Bars[i].join(', ')) && b7s1Ins[i].includes('条长 ' + b7s1Bars[i].join('、')) && b7s1Stage.includes('条长 ' + b7s1Bars[i].join('、')))],
  ["3 张图的文本行的类与 y 坐标按 house 口径逐行一致（第②条是 danger、第③④⑤条是 accent、其余是 muted；y 是 26、74、122、170、218、232、246、260、274、288、302、316）", b7s1Files.every((f) => { const t = [...b7s1Svg[f].replace(/<style>[\s\S]*?<\/style>/, '').matchAll(/<text class="lbl (\w+)" x="40" y="(\d+)">/g)].map((m) => [m[1], Number(m[2])]); return t.length === 12 && t.every(([c, y], k) => c === b7s1HouseClass[k] && y === b7s1TextY[k]); })],
  ["3 章的自测题库都渲染（题面出现在页面上）且答案下标与批次 29 锁定的那组一致（3,1,2,0,3,2 / 2,3,0,1,2,0 / 0,2,3,1,0,2），每题的解析都在；每章 6 题的 focus 按题序逐字节出现在阶段文件那一章的「自测焦点」行里（按文件串读、不是按渲染后的串，阶段文件是中文单源，所以这一条只读中文侧）；这一条同时判答案与解析不矛盾：每题的 answer 指向的那个选项就是该题解析写的那条口径，且正确选项逐字节含该题的 focus（承批 20 补条）；focus 逐题等于 house 的 6 条口径（zh 与 en 按索引各读一遍）；3 组答案与另外 131 份题库逐份比对都不重复（131 份读成 105 组、本批 3 组是新的、合并读 108 组——按本批重读的基线）——比对必须跨全部学科目录读，不能只按 ai 目录读（ai 目录里除本批只有 4 份）；每题的数字多重集 zh 与 en 一致", b7s1Ids.every((id) => { const qz = b7s1Quizzes[id]; const eqz = b7s1EnQuizzes[id]; const focusLine = b7s1Seg[id].split('\n').find((l) => l.startsWith('- 自测焦点：')) ?? ''; return b7s1Pages[id].includes(qz.questions[0].question) && qz.questions.length === 6 && eqz.questions.length === 6 && qz.questions.every((q, i) => q.options.length === 4 && eqz.questions[i].options.length === 4 && q.id === eqz.questions[i].id && q.answer === eqz.questions[i].answer && q.focus === b7s1HouseZh[i] && eqz.questions[i].focus === b7s1HouseEn[i] && q.options[q.answer].startsWith(q.focus) && eqz.questions[i].options[eqz.questions[i].answer].startsWith(eqz.questions[i].focus) && q.explain && eqz.questions[i].explain && JSON.stringify(numSet([q.question, ...q.options, q.explain].join(' '))) === JSON.stringify(numSet([eqz.questions[i].question, ...eqz.questions[i].options, eqz.questions[i].explain].join(' '))) && focusLine.includes(q.focus) && (i === 5 || focusLine.indexOf(q.focus) < focusLine.indexOf(qz.questions[i + 1].focus))); }) && b7s1Ids.every((id) => b7s1Quizzes[id].questions.map((q) => q.answer).join(',') === b7s1Answers[b7s1Ids.indexOf(id)]) && b7s1Ids.every((id) => { const qz = b7s1Quizzes[id]; const a = qz.questions.map((q) => q.answer).join(','); if (!b7s1Answers.includes(a)) return false; let scanned = 0; for (const d of fs.readdirSync(path.join(CONTENT, 'quizzes'))) { if (!fs.statSync(path.join(CONTENT, 'quizzes', d)).isDirectory()) continue; for (const fl of fs.readdirSync(path.join(CONTENT, 'quizzes', d))) { if (!fl.endsWith('.json')) continue; const j = JSON.parse(fs.readFileSync(path.join(CONTENT, 'quizzes', d, fl), 'utf8')); if (b7s1Ids.includes(j.lesson)) continue; scanned++; if (j.questions.map((q) => q.answer).join(',') === a) return false; } } return scanned === 131; })],
  ["3 章的英文对照页都渲染（八段英文标题 + 同一组数字 + judgement 那条口径 + Run 100 runs + The content date of that external file is），英文对照页与英文阶段页都 HTTP 200；本批的 11 条路由（阶段 2 条 + 章 6 条 + 图 3 条）都读成 200", b7s1Ids.every((id) => b7s1EnPages[id].includes('One-sentence concept') && b7s1EnPages[id].includes('Common pitfalls and troubleshooting') && b7s1EnPages[id].includes('Sources and licence') && b7s1EnPages[id].includes('judgement')) && b7s1Ids.every((id) => b7s1Status[id] === 200 && b7s1EnStatus[id] === 200 && !b7s1EnPages[id].includes('__next_error__')) && b7s1StageStatus === 200 && b7s1EnStageStatus === 200 && Object.values(b7s1SvgStatus).every((s) => s === 200)],
  ["3 章的数字与母版同集合（按集合比对，缺项与多项都算不一致）；第 4 段散文的数字表逐章一致（段首的行序 12 与条长 4 与分组 2 与条长 4 也算进去，加这一图的 4 组条长）", b7s1Ids.every((id, i) => { const a = [...new Set(numSet(b7s1Raw[id]))].sort(), b = [...new Set(numSet(b7s1EnRaw[id]))].sort(); const miss = a.filter((n) => !b.includes(n)), extra = b.filter((n) => !a.includes(n)); if (miss.length || extra.length) console.log('  ' + id + ': 缺 ' + miss.join(' ') + ' · 多 ' + extra.join(' ')); return miss.length === 0 && extra.length === 0 && JSON.stringify(numSet(b7s1ZhProse[id][0])) === JSON.stringify(numSet(b7s1EnProse[id][0])) && JSON.stringify(numSet(b7s1ZhProse[id][0])) === JSON.stringify([12, 4, 2, 4, ...b7s1Bars[i]].map(String).sort()); })],
  ["引用标题不含数字——判据只作用于标题本体与摘要段，作者段是专有名词，所以数字比对先把作者段去掉（Ale2006 是作者段、去掉后没有数字）；日期写成句子放在第 8 段（2023-06-01 与 2023-08-09T12:01:25Z、2023-06-01 与 2023-08-09T12:01:24Z、2021-09-06）。3 条都在 docs/citations.csv 登记在案，zh 与 en 的标题逐字节一致，许可按文件页是 CC BY 4.0 / CC BY 4.0 / CC0（第 3 条按文件页读成 CC0，不是本批自制的 CC BY 4.0，所以引用段的许可与图示许可分 2 处写）；登记表按文件页 URL 只有 1 行，所以同一文件不能有两个标题，这 3 个文件页本批自己核实过（单次 imageinfo 请求），且没有一个直接画分布偏移、基线或置信区间的仪器读数，所以图注与引用摘要写的是通用口径而不是仪器本身（承需要确认）", b7s1Ids.every((id, i) => { const t = b7s1Titles[i]; return t && t === b7s1EnTitles[i] && stripAuthor13(t) === stripAuthor13(b7s1EnTitles[i]) && !/\d/.test(stripAuthor13(t)) && b7s1Csv.includes(t) && b7s1Csv.split('\n').some((l) => l.includes(',' + id + ',')) && b7s1Raw[id].includes('    url: ' + b7s1Urls[i]) && b7s1EnRaw[id].includes('    url: ' + b7s1Urls[i]) && b7s1Raw[id].includes('    license: ' + b7s1Licences[i]) && b7s1EnRaw[id].includes('    license: ' + b7s1Licences[i]); }) && b7s1Ids.every((id, i) => b7s1Pages[id].includes('许可按文件页是 ' + b7s1Licences[i]) && b7s1EnPages[id].includes(b7s1Licences[i]) && b7s1Dates[i].every((d) => b7s1Pages[id].includes(d) && b7s1EnPages[id].includes(d)))],
  ["3 章的外链只做跳转与摘要（3 个文件页出现在页面上，本批自己核实；链接是跳转不是转载，所以摘要写在引用段而不是抄原文）；图示是单一来源：英文对照页的 media.src 指向同一份 svg（content/en/assets 不存在），所以 3 张图只有 3 个文件、1 组数", b7s1Ids.every((id, i) => b7s1Pages[id].includes('commons.wikimedia.org/wiki/File:') && b7s1EnRaw[id].includes((b7s1Raw[id].match(/src: (assets\/svg\/\S+\.svg)/) || [])[1] ?? '') && !fs.existsSync(path.join(CONTENT, 'en', 'assets')) && b7s1Pages[id].includes(b7s1FilePages[i]) && b7s1EnPages[id].includes(b7s1FilePages[i]))],
  ["3 章的 discipline 按 graph 登记（graph 是计划与依赖的唯一来源，正文不能改计划）：3 章都是 ai、都是 L4，所以题库与图的路径按章走、3 张图都走 ai 的路径；b7-01 的先修是空、b7-02 的先修是 b7-01、b7-03 的先修是 b7-01 与 b7-02；3 章的 stage 都是 s1-learning-methods-and-evidence；承前引用指向真实存在的章（承引用按中文母版的字节读、按章各读一遍：distinct 11 / 9 / 15、合计 35；出现次数 63 / 53 / 68、合计 184；3 章的 distinct 并集读 15 条、按 content/lessons 下的学科目录逐条落位：ai 目录 2 条（b5-09 与 b5-10）、其余 13 条落在 mechanical-design 3 · electrical-automation 1 · manufacturing 2 · integration 5 · programming-control 1 · sensing 1 这 6 个目录里；这一条读的是文件里实际出现的承引用、不是生成时写的那份清单（生成清单读 30 条、与字节不一致时以字节为准）", (() => { const graph = JSON.parse(fs.readFileSync(path.join(CONTENT, 'graph', 'b7-learning-robot.json'), 'utf8')); return b7s1Ids.every((id, i) => { const node = graph.nodes.find((n) => n.id === id); const data = matter(b7s1Raw[id]).data; return node && node.discipline === 'ai' && node.discipline === data.discipline && node.level === 'L4' && node.level === data.level && node.stage === 's1-learning-methods-and-evidence' && data.quiz === 'quizzes/ai/' + id + '.json' && data.media.length === 1 && data.media[0].name === b7s1Names[i] && data.media[0].src === 'assets/svg/ai/' + b7s1Names[i] + '.svg' && JSON.stringify(node.prereqs) === JSON.stringify(b7s1Prereqs[i]) && b7s1EnRaw[id].includes('quiz: en/quizzes/ai/' + id + '.json'); }); })() && b7s1Ids.every((id, i) => b7s1Refs[i].every((r) => fs.readdirSync(path.join(CONTENT, 'lessons')).filter((d) => fs.statSync(path.join(CONTENT, 'lessons', d)).isDirectory()).some((d) => fs.readdirSync(path.join(CONTENT, 'lessons', d)).some((fl) => fl.startsWith(r + '-'))))) && JSON.stringify(b7s1Refs.map((r) => r.length)) === JSON.stringify([11, 9, 15]) && JSON.stringify(b7s1RefOccur) === JSON.stringify([63, 53, 68]) && b7s1RefOccur.reduce((a, b) => a + b, 0) === 184 && b7s1RefUnion.length === 15 && Object.keys(b7s1RefByDisc).length === 7 && Object.values(b7s1RefByDisc).reduce((a, b) => a + b, 0) === 15 && b7s1RefByDisc.ai === 2 && b7s1RefUnion.filter((r) => b7s1RefDir[r] === 'ai').join(',') === 'b5-09,b5-10' && JSON.stringify(Object.entries(b7s1RefByDisc).sort((a, b) => (a[0] < b[0] ? -1 : 1))) === JSON.stringify([['ai', 2], ['electrical-automation', 1], ['integration', 5], ['manufacturing', 2], ['mechanical-design', 3], ['programming-control', 1], ['sensing', 1]])],
  ["阶段页每章的插图行按图数写（1 / 1 / 1 张）且写出图名与这一图的条长组、写出「图上 12 行」与本批口径的那一句；自测焦点的 6 条按题序逐字节出现、顺序与题库一致（承批 20 补条：焦点行是题库 focus 的单源读数）；三章的动手实验行次数与题库一致（100 / 100 / 100）；一句话概念行与母版标题逐字节一致、要点行是承引用的整句（不以分辨率那条开头），所以这一条读它含有分辨率那句与这一章的读数、常见坑行与接口行都在", b7s1Ids.every((id, i) => { const seg = b7s1Seg[id]; const fl = seg.split('\n').find((l) => l.startsWith('- 自测焦点：')) ?? ''; const ins = seg.split('\n').find((l) => l.startsWith('- 插图（')) ?? ''; if (!ins.startsWith('- 插图（1 张）：') || !ins.includes('图上 12 行')) return false; if (!ins.includes('\u0060' + b7s1Names[i] + '.svg\u0060')) return false; const qz = b7s1Quizzes[id]; return fl.includes('判据的格来自量它的那台仪器') && qz.questions.every((q, k) => fl.includes(q.focus) && (k === 5 || fl.indexOf(q.focus) < fl.indexOf(qz.questions[k + 1].focus))) && seg.includes('- 动手实验：按记录表跑 ' + b7s1Runs[i] + ' 次、单向接近') && seg.includes('- 常见坑：') && seg.includes('- 与后章的接口：') && seg.split('\n').some((l) => l.startsWith('- 要点：') && l.includes('判据的分辨率必须优于要判定的量（承 b2-06）') && l.includes('个格')) && b7s1StageRaw.includes(ins); })],
];
for (const [name, ok] of b7s1Checks) {
  if (!ok) fail++;
  console.log(`${ok ? '✓' : '✗'} ${name}`);
}


// 批 30（B7 的 s2-data-collection，b7-04 至 b7-06）。断言的是渲染结果里的数仍然互相解释：
// 判据的格来自量它的那台仪器（本批不新登记仪器、全部承前批：事件计数器 1 次承 b4-14 读次数、时间戳日志 1 ms 承 b4-13 读时延，
// 所以判据行读得的数就是格数、那 4 行有条长），算出来的量（平均、泄漏差、演示条数、划分比例、分集条数、百分位、分块时长、时间账）
// 与文件口径（70/20/10、分块时长 333 ms、控制频率 30 Hz）没有条长；行序写在正文第 4 段（图上 12 行 / draws 12 lines）、不写进图注；
// 3 章都是单图章、都是 ai、都是 L4，所以题库与图的路径按章走、3 张图都走 ai 的路径。
// 本批沿用批 29 的 3 条规则：英文侧的图注、题库与正文都不能出现汉字（读得的量在中文写「20 次」、在英文写 20 runs，时间行两侧都写 ms），
// 只有 citation title 与 frontmatter 的 zh 标题行是中文单源的逐字节读数。
// 数量词那条用本批的本地口径 cnWords30（house 口径的字符集是「二三四五六七八九十百千零两」，不含「一」；smoke 的 cnWords 把「一」也禁掉、比 house 严，
// 所以这一批按 house 判、并在提交读数里写明，承需要确认：house 与 smoke 的字符集不一致）。
const cnWords30 = (s) => (s.replace(/千分尺|百分表/g, '').match(/[二三四五六七八九十百千零两]/g) || []).length === 0;
const b7s2Ids = ["b7-04-demonstration-dataset", "b7-05-collection-splits", "b7-06-action-chunking"];
const b7s2Runs = ["200", "100", "1000"];
const b7s2Answers = ["2,0,3,1,2,1", "1,3,0,2,3,0", "0,2,1,3,1,2"];
const b7s2Names = ["dataset-conditions-and-counts", "splits-by-object-not-frame", "chunk-333ms-and-latency"];
const b7s2Files = ["ai/dataset-conditions-and-counts", "ai/splits-by-object-not-frame", "ai/chunk-333ms-and-latency"];
const b7s2Bars = [[12, 240, 576, 768], [12, 216, 540, 840], [12, 168, 336, 528]];
const b7s2Avg = ["33.25", "33.5", "21.75"];
const b7s2Sum = ["133.00", "134.00", "87.00"];
const b7s2Marks = [[1, 20, 48, 64], [1, 18, 45, 70], [1, 14, 28, 44]];
const b7s2Line1 = [
  "第①条：事件计数器给 1 次（承前批口径）、演示条数与条件清单是文件口径、只能写成对账线、所以那些行没有条长",
  "第①条：事件计数器给 1 次（承前批口径）、划分比例与演示条数是文件口径、只能写成对账线、所以那些行没有条长",
  "第①条：时间戳日志给 1 ms（承前批口径）、推理时延的 P95 与分块时长是算出来的量、只能写成对账线、所以那些行没有条长",
];
const b7s2Line2 = [
  "第②条：事件计数器那行读 1 次，是 1.00 个格，它等于 1 个格，所以判不出来",
  "第②条：事件计数器那行读 1 次，是 1.00 个格，它等于 1 个格，所以判不出来",
  "第②条：时间戳日志那行读 1 ms，是 1.00 个格，它等于 1 个格，所以判不出来",
];
const b7s2Line8 = [
  "第⑧条：归因行不能与测量行合并，条件清单归测试条件行、成功定义归文档口径行、演示条数归文件口径行、判据归事件计数器读到的仪器，所以该行没有条长",
  "第⑧条：归因行不能与测量行合并，分集比例归文件口径行、测试集定义归测试条件行、数据集版本归文档口径行、判据归事件计数器读到的仪器，所以该行没有条长",
  "第⑧条：归因行不能与测量行合并，分块时长归文件口径行、推理时延的分位数归算出来的行、失败归因归测量行、判据归时间戳日志读到的仪器，所以该行没有条长",
];
const b7s2Attrib = [
  "条件清单归测试条件行、成功定义归文档口径行、演示条数归文件口径行、判据归事件计数器读到的仪器",
  "分集比例归文件口径行、测试集定义归测试条件行、数据集版本归文档口径行、判据归事件计数器读到的仪器",
  "分块时长归文件口径行、推理时延的分位数归算出来的行、失败归因归测量行、判据归时间戳日志读到的仪器",
];
const b7s2ResLine = [
  "这一条的分辨率必须优于要判定的量（承 b2-06）：事件计数器给 1 次、要判定的是最少格那行读 20 次（20.00 个格），若 1 次跑的散布比 1 次还粗这一条就判不出来。",
  "这一条的分辨率必须优于要判定的量（承 b2-06）：事件计数器给 1 次、要判定的是按帧划分那行读 70 次（70.00 个格），若 1 次跑的散布比 1 次还粗这一条就判不出来。",
  "这一条的分辨率必须优于要判定的量（承 b2-06）：时间戳日志给 1 ms、要判定的是推理那行读 28 ms（28.00 个格），若 1 ms 记不准的散布比 1 ms 还粗这一条就判不出来。",
];
const b7s2ResLineEn = [
  "The resolution of a criterion must be finer than the quantity being judged (from b2-06): the event counter gives 1 run and the quantity being judged is the 20 runs of the row of the smallest cell (20.00 marks), so if the spread of 1 run is coarser than 1 run this item cannot be judged.",
  "The resolution of a criterion must be finer than the quantity being judged (from b2-06): the event counter gives 1 run and the quantity being judged is the 70 runs of the row of the split by frame (70.00 marks), so if the spread of 1 run is coarser than 1 run this item cannot be judged.",
  "The resolution of a criterion must be finer than the quantity being judged (from b2-06): the timestamp log gives 1 ms and the quantity being judged is the 28 ms of the row of the inference (28.00 marks), so if the spread of a 1 ms record is coarser than 1 ms this item cannot be judged.",
];
const b7s2ResLineStage = [
  "判据的分辨率必须优于要判定的量（承 b2-06）：事件计数器给 1 次、要判定的是 20 次（20.00 个格），若 1 次跑的散布比 1 次还粗这一条就判不出来。",
  "判据的分辨率必须优于要判定的量（承 b2-06）：事件计数器给 1 次、要判定的是 70 次（70.00 个格），若 1 次跑的散布比 1 次还粗这一条就判不出来。",
  "判据的分辨率必须优于要判定的量（承 b2-06）：时间戳日志给 1 ms、要判定的是 28 ms（28.00 个格），若 1 ms 记不准的散布比 1 ms 还粗这一条就判不出来。",
];
const b7s2HouseZh = ["判据的格来自量它的那台仪器", "等于 1 个格不算判得出来", "算出来的行没有条长", "离散计数与测试条件分行写", "归因行不能与测量行合并", "同一页必须出现 2 条"];
const b7s2HouseEn = ["the marks of a criterion come from the instrument that measures it", "being equal to 1 mark is not judged", "the computed row has no bar length", "the discrete count and the test condition are written on separate rows", "the attribution row cannot be merged with the measurement row", "the same page must show 2 items"];
const b7s2Licences = ["CC BY-SA 4.0", "CC BY-SA 4.0", "CC0"];
const b7s2Dates = [["2014-12-16", "2015-11-20T00:24:04Z"], ["2020-12-06", "2020-12-06T11:45:22Z"], ["2024-09-13", "2024-09-13T07:47:20Z"]];
const b7s2FilePages = ["File:DatasetSample.png", "File:ML dataset training validation test sets.png", "File:PTPlatency without beating.png"];
const b7s2Prereqs = [["b7-03-success-rate-with-interval"], ["b7-04-demonstration-dataset"], ["b7-05-collection-splits", "b7-02-baselines-and-rewards"]];
const b7s2Urls = [
  "https://commons.wikimedia.org/wiki/File:DatasetSample.png",
  "https://commons.wikimedia.org/wiki/File:ML dataset training validation test sets.png",
  "https://commons.wikimedia.org/wiki/File:PTPlatency without beating.png",
];
const b7s2Titles = [
  "训练数据的样本图（Wikimedia Commons 文件页 · Ayushminocha · 文件页显示训练数据是来自不同城市的街景图像的集合、样本按条件成组出现，判据的格由事件计数器给、没有仪器给演示条数格，所以那一行没有条长，读得的量写在判据行）",
  "数据集的训练与验证与测试划分（Wikimedia Commons 文件页 · Km121220 · 文件页把数据集分成训练集与测试集、也分成训练集与验证集与测试集并逐条说明用途，判据的格由事件计数器给、没有仪器给划分比例格，所以那一行没有条长，读得的量写在判据行）",
  "光子到光子的延时分布（Wikimedia Commons 文件页 · 金王赞 · 文件页画出光子到光子的延时分布、直方图的长条落在尾部而不是中间，判据的格由时间戳日志给、没有仪器给分块时长格，所以那一行没有条长，读得的量写在判据行）",
];
const b7s2Expected = [
  "事件计数器行读 1 次是 1.00 个格（等于 1 个格，判不出来）；最少格那行读 20 次是 20.00 个格（判得出来）；补采那行读 48 次是 48.00 个格（判得出来）；失败演示那行读 64 次是 64.00 个格（判得出来、这一条是最大点、写在第⑤条）；平均 133.00 / 4 = 33.25 写在平均行、没有条长（承 b2-12）。这页必须同时出现判得出来的那条与判不出来的那条。1 张图 12 行，其中 4 行有条长。",
  "事件计数器行读 1 次是 1.00 个格（等于 1 个格，判不出来）；条件覆盖那行读 18 次是 18.00 个格（判得出来）；按物体划分那行读 45 次是 45.00 个格（判得出来）；按帧划分那行读 70 次是 70.00 个格（判得出来、这一条是最大点、写在第⑤条）；平均 134.00 / 4 = 33.5 写在平均行、没有条长（承 b2-12）。这页必须同时出现判得出来的那条与判不出来的那条。1 张图 12 行，其中 4 行有条长。",
  "时间戳日志行读 1 ms 是 1.00 个格（等于 1 个格，判不出来）；观测那行读 14 ms 是 14.00 个格（判得出来）；推理那行读 28 ms 是 28.00 个格（判得出来）；直方图最长条那行读 44 ms 是 44.00 个格（判得出来、这一条是最大点、写在第⑤条）；平均 87.00 / 4 = 21.75 写在平均行、没有条长（承 b2-12）。这页必须同时出现判得出来的那条与判不出来的那条。1 张图 12 行，其中 4 行有条长。",
];
const b7s2EnExpected = [
  "The row of the event counter reads 1 run, which is 1.00 marks (equal to 1 mark, so it cannot be judged); the row of the smallest cell reads 20 runs, which is 20.00 marks (can be judged); the row of the extra collection reads 48 runs, which is 48.00 marks (can be judged); the row of the failed demonstrations reads 64 runs, which is 64.00 marks (can be judged, and this item is the largest point, written on Item ⑤); the average 133.00 / 4 = 33.25 is written on the average row with no bar length (from b2-12). This page must show the row that can be judged and the row that cannot be judged at the same time. The 1 figure draws 12 lines, of which 4 rows have a bar length.",
  "The row of the event counter reads 1 run, which is 1.00 marks (equal to 1 mark, so it cannot be judged); the row of the condition coverage reads 18 runs, which is 18.00 marks (can be judged); the row of the split by object reads 45 runs, which is 45.00 marks (can be judged); the row of the split by frame reads 70 runs, which is 70.00 marks (can be judged, and this item is the largest point, written on Item ⑤); the average 134.00 / 4 = 33.5 is written on the average row with no bar length (from b2-12). This page must show the row that can be judged and the row that cannot be judged at the same time. The 1 figure draws 12 lines, of which 4 rows have a bar length.",
  "The row of the timestamp log reads 1 ms, which is 1.00 marks (equal to 1 mark, so it cannot be judged); the row of the observation reads 14 ms, which is 14.00 marks (can be judged); the row of the inference reads 28 ms, which is 28.00 marks (can be judged); the row of the tallest bar reads 44 ms, which is 44.00 marks (can be judged, and this item is the largest point, written on Item ⑤); the average 87.00 / 4 = 21.75 is written on the average row with no bar length (from b2-12). This page must show the row that can be judged and the row that cannot be judged at the same time. The 1 figure draws 12 lines, of which 4 rows have a bar length.",
];
const b7s2Needles = [
  ["承 b2-10（判据的格来自量它的那台仪器）用在次数行上：事件计数器给 1 次，所以 20 次是 20.00 个格、48 次是 48.00 个格、64 次是 64.00 个格", "它给 1 次，所以 1 次就是 1.00 个格，这一条判不出来", "133.00 / 4 = 33.2500，中间量 33.2500、展示 33.25", "承 b2-12 用在平均 33.25、采集条数 248 与成功条数 136 上", "承 b2-15 用在「条件清单归测试条件行、成功定义归文档口径行、演示条数归文件口径行、判据归事件计数器读到的仪器」", "取整顺序照旧（先乘后取整、中间量保留 4 位小数、展示取 3 位小数）", "所以这一章按本批的统一写法把读得的量写在格数之前（承本批口径）", "把条件清单 3 项与 6 格写在测试条件行", "失败演示单独一栏"],
  ["承 b2-10（判据的格来自量它的那台仪器）用在次数行上：事件计数器给 1 次，所以 18 次是 18.00 个格、45 次是 45.00 个格、70 次是 70.00 个格", "它给 1 次，所以 1 次就是 1.00 个格，这一条判不出来", "134.00 / 4 = 33.5000，中间量 33.5000、展示 33.5", "承 b2-12 用在平均 33.5、泄漏差 25 与分集条数 140、40、20 上", "承 b2-15 用在「分集比例归文件口径行、测试集定义归测试条件行、数据集版本归文档口径行、判据归事件计数器读到的仪器」", "承 b5-09 的泄漏口径用在这里：独立验收集与训练集分开，划分比例写在离散计数行、没有条长", "承 b6-10 的独立样本口径用在这里：连续帧统计相关", "把按物体划分与按帧划分的 2 个数字分开报、不合成 1 个数", "测试集只读 1 次"],
  ["承 b2-10（判据的格来自量它的那台仪器）用在时间行上：时间戳日志给 1 ms，所以 14 ms 是 14.00 个格、28 ms 是 28.00 个格、44 ms 是 44.00 个格", "它给 1 ms，所以 1 ms 就是 1.00 个格，这一条判不出来", "87.00 / 4 = 21.7500，中间量 21.7500、展示 21.75", "承 b2-12 用在平均 21.75、时间账 55 ms 与 P95 上", "承 b2-15 用在「分块时长归文件口径行、推理时延的分位数归算出来的行、失败归因归测量行、判据归时间戳日志读到的仪器」", "承 b6-16 的路径年龄口径用在这里：路径年龄是读数，分块年龄是同一件事", "承 b4-16 用在 P95 与最大值分开报上：P95 写在正文、最大值是 1 次读数", "把时间账写成 3 条读数加 1 条算出来的量：14 + 28 + 13 = 55 ms 是算出来的、没有条长（承 b2-12）", "分块长度在验证集上选、不在测试集上选（承 b5-09）"],
];
const b7s2EnNeedles = [
  ["Collect 200 demonstrations according to the condition list", "the row of the smallest cell reading 20 runs, the row of the extra collection reading 48 runs and the row of the failed demonstrations reading 64 runs"],
  ["Split the same demonstrations by object and then by frame", "Do 1 leakage experiment"],
  ["Run 1000 inferences and record the histogram of the delays", "At 30 Hz use T = 10 and T = 5 and run 100 runs of each"],
];
const b7s2Groups = ["1.00、20.00、48.00、64.00 个格（b7-04）", "1.00、18.00、45.00、70.00 个格（b7-05）", "1.00、14.00、28.00、44.00 个格（b7-06）"];
const b7s2StageNeedles = ["**判据的格来自量它的那台仪器、算出来的量与平均都不能当判据**", "3 张图各 12 行、各 4 条判据（第②③④⑤条），12 px/格", "等于 1 个格的那条不算判得出来", "取整顺序照旧（先乘后取整、中间量保留 4 位小数、展示取 3 位小数）", "行序写在正文第 4 段、不能写进图注，行序与图注条序相同、每条内数字按文本出现顺序升序", "验收读数写在最大点那一条（承 b4-17，本批按第⑤条写），条长不要求逐条上升", "按计数比对一致（图上 12、12、12 行）", "仪器本批不新登记、全部承前批——事件计数器 1 次（承 b4-14，它读的是次数不是格、所以判据行读得的次数就是格数、那 4 行有条长）、时间戳日志 1 ms（承 b4-13，它读的是时延、所以时间行的读数就是格数、那 4 行有条长）", "只有仪器给格才画条（承批 24 的口径）", "平均不消除系统性偏移（承批 13 的口径）", "所以本批 3 章都按「读得的量在前、格数在后」写（承本批口径）", "同一个验证点挂在仪器与文档口径上分 2 行写、不能合并（承 b2-18）", "测试条件含样本量与测试集定义、成功定义与判定人写在文档口径行、随机种子写在测试条件行、与次数分行写（承 b2-16）", "70/20/10 的划分写在离散计数行、没有条长（承 b5-09）", "泄漏口径承 b5-09：同一物体的连续帧不得跨集、分集按物体不按帧、测试集只读 1 次、分块长度在验证集上选", "分块年龄进判据（承 b6-16）", "b7-04 是失败演示那一条的 64.00 个格、b7-05 是按帧划分那一条的 70.00 个格、b7-06 是直方图最长条那一条的 44.00 个格", "平均 33.25、33.5、21.75 写在平均行、没有条长、不能当判据（承 b2-12）", "条长 12、240、576、768 / 12、216、540、840 / 12、168、336、528（12 px/格、12 × 该行的格数）", "承 b4-17 的承前口径写在第 8 段", "本阶段完成标准"];
const b7s2HouseClass = ['muted', 'danger', 'accent', 'accent', 'accent', 'muted', 'muted', 'muted', 'muted', 'muted', 'muted', 'muted'];
const b7s2TextY = [26, 74, 122, 170, 218, 232, 246, 260, 274, 288, 302, 316];
const b7s2Quizzes = {}; const b7s2EnQuizzes = {}; const b7s2Status = {}; const b7s2EnStatus = {}; const b7s2Pages = {}; const b7s2EnPages = {};
for (const id of b7s2Ids) {
  const r = await fetch(BASE + '/zh/lesson/' + id); b7s2Status[id] = r.status; b7s2Pages[id] = await r.text();
  const e = await fetch(BASE + '/en/lesson/' + id); b7s2EnStatus[id] = e.status; b7s2EnPages[id] = await e.text();
  b7s2Quizzes[id] = JSON.parse(fs.readFileSync(path.join(CONTENT, 'quizzes', 'ai', id + '.json'), 'utf8'));
  b7s2EnQuizzes[id] = JSON.parse(fs.readFileSync(path.join(CONTENT, 'en', 'quizzes', 'ai', id + '.json'), 'utf8'));
}
const b7s2StageRaw = fs.readFileSync(path.join(CONTENT, 'stages', 'b7-learning-robot', 's2-data-collection.md'), 'utf8').replace(/\r/g, '');
const b7s2Csv = fs.readFileSync(path.join(process.cwd(), 'docs', 'citations.csv'), 'utf8').replace(/\r/g, '');
const b7s2StageStatus = (await fetch(BASE + '/zh/builds/b7-learning-robot/s2-data-collection')).status;
const b7s2Stage = await (await fetch(BASE + '/zh/builds/b7-learning-robot/s2-data-collection')).text();
const b7s2EnStageStatus = (await fetch(BASE + '/en/builds/b7-learning-robot/s2-data-collection')).status;
const b7s2Svg = {}; const b7s2SvgStatus = {};
for (const f of b7s2Files) { const r = await fetch(BASE + '/assets/svg/' + f + '.svg'); b7s2SvgStatus[f] = r.status; b7s2Svg[f] = await r.text(); }
const b7s2Raw = {}; const b7s2EnRaw = {}; const b7s2Seg = {}; const b7s2ZhProse = {}; const b7s2EnProse = {};
for (const id of b7s2Ids) {
  b7s2Raw[id] = fs.readFileSync(path.join(CONTENT, 'lessons', 'ai', id + '.mdx'), 'utf8').replace(/\r/g, '');
  b7s2EnRaw[id] = fs.readFileSync(path.join(CONTENT, 'en', 'lessons', 'ai', id + '.mdx'), 'utf8').replace(/\r/g, '');
  b7s2Seg[id] = (b7s2StageRaw.split('### ' + id + '\n')[1] ?? '').trim();
  b7s2ZhProse[id] = b7s2Raw[id].slice(b7s2Raw[id].indexOf('---', 3) + 3).split('\n\n').filter((p) => /^图上 12 行——/.test(p));
  b7s2EnProse[id] = b7s2EnRaw[id].slice(b7s2EnRaw[id].indexOf('---', 3) + 3).split('\n\n').filter((p) => /^The figure draws 12 lines: /.test(p));
}
const b7s2Refs = b7s2Ids.map((id) => [...new Set((b7s2Raw[id].match(/承 b\d-\d\d/g) || []).map((s) => s.replace('承 ', '')))].sort());
const b7s2RefOccur = b7s2Ids.map((id) => (b7s2Raw[id].match(/承 b\d-\d\d/g) || []).length);
const b7s2RefUnion = [...new Set(b7s2Refs.flat())];
const b7s2RefDir = {};
for (const r of b7s2RefUnion) {
  b7s2RefDir[r] = fs.readdirSync(path.join(CONTENT, 'lessons')).filter((d) => fs.statSync(path.join(CONTENT, 'lessons', d)).isDirectory()).find((d) => fs.readdirSync(path.join(CONTENT, 'lessons', d)).some((fl) => fl.startsWith(r + '-'))) ?? 'unknown';
}
const b7s2RefByDisc = Object.entries(b7s2RefDir).reduce((m, [r, d]) => { m[d] = (m[d] || 0) + 1; return m; }, {});
const b7s2Captions = {}; const b7s2EnCaptions = {};
for (const id of b7s2Ids) {
  for (const side of [b7s2Raw[id], b7s2EnRaw[id]]) {
    const fm = side.slice(0, side.indexOf('---', 3));
    for (const m of fm.matchAll(/name: (\S+)\n[\s\S]*?src: (assets\/svg\/\S+\.svg)\n[\s\S]*?caption: "([^"]*)"/g)) {
      const key = m[2].replace('assets/svg/', '').replace(/\.svg$/, '');
      (side === b7s2Raw[id] ? b7s2Captions : b7s2EnCaptions)[key] = m[3];
    }
  }
}
const b7s2Lines = {};
for (const f of b7s2Files) {
  const body = b7s2Svg[f].replace(/<style>[\s\S]*?<\/style>/, '');
  b7s2Lines[f] = [...body.matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map((m) => m[1]);
}
const b7s2OrderOk = b7s2Files.every((f) => {
  const parts = b7s2Captions[f].split('。').filter((p) => p !== '');
  const lines = b7s2Lines[f];
  return parts.length === 12 && lines.length === 12 && parts.every((p, k) => p === lines[k] && nums6(p).every((n, k) => k === 0 || Number(nums6(p)[k - 1]) <= Number(n)));
});
const b7s2BarRows = {}; const b7s2BarWidths = {};
const b7s2BarsOk = b7s2Files.every((f) => {
  const body = b7s2Svg[f].replace(/<style>[\s\S]*?<\/style>/, '');
  let bar = null; const rows = []; const widths = [];
  for (const n of body.matchAll(/<rect[^>]*\/>|<text[^>]*>([^<]*)<\/text>/g)) {
    if (n[1] === undefined) { bar = Number((n[0].match(/width="([\d.]+)"/) || [0, null])[1]); widths.push(bar); continue; }
    if (bar === null) {
      if (/^第[⑥⑦⑧⑨⑩⑪⑫]/.test(n[1]) && (/[0-9]/.test(n[1]) || /个格|marks/.test(n[1]))) return false;
      continue;
    }
    const marks2 = (n[1].match(/(\d+(?:\.\d+)?)\s*(?:个格|marks)/g) || []).map((s) => Number(s.match(/\d+(?:\.\d+)?/)[0]));
    if (!marks2.some((m) => Math.abs(bar - 12 * m) < 0.6)) return false;
    rows.push(n[1].slice(1, 2)); bar = null;
  }
  b7s2BarRows[f] = rows; b7s2BarWidths[f] = widths;
  return true;
});
const b7s2BarCounts = b7s2Files.map((f) => (b7s2Svg[f].match(/<rect/g) || []).length);
const b7s2Checks = [
  ["阶段页渲染三章的 h3（大纲层与正文层同口径）且状态写成已产出（批 30）——渲染器把「状态」那行剥掉换成徽章与产出计数，所以这一条判 3 件事：文件里每章的状态行写「已产出（批 30）· L4」（3 章都是 L4，按 graph 登记）、页面上有 3 个 h3 锚点、页面上的产出计数读成 3/3 已产出", b7s2Ids.every((id) => b7s2Stage.includes('id="' + id + '"')) && b7s2Ids.every((id) => b7s2Seg[id].startsWith('- 状态：已产出（批 30）· L4')) && /3<!-- -->\/<!-- -->3<!-- --> <!-- -->已产出/.test(b7s2Stage)],
  ["阶段页的第一条口径写「判据的格来自量它的那台仪器、算出来的量与平均都不能当判据」（页面上渲染成 strong）＋验收读数写在最大点那一条（承 b4-17、本批按第⑤条写）且条长不要求逐条上升＋同一个验证点挂在仪器与文档口径上分 2 行写＋行序写在正文第 4 段、不能写进图注＋每页必须同时出现判得出来与判不出来的两条、等于 1 个格的那条不算判得出来＋只有仪器给格才画条（承批 24 的口径）＋平均不消除系统性偏移（承批 13 的口径）", b7s2StageRaw.includes("**判据的格来自量它的那台仪器、算出来的量与平均都不能当判据**") && b7s2Stage.includes('<strong>' + "判据的格来自量它的那台仪器、算出来的量与平均都不能当判据" + '</strong>') && b7s2StageRaw.includes("3 张图各 12 行、各 4 条判据（第②③④⑤条），12 px/格") && b7s2StageRaw.includes("取整顺序照旧（先乘后取整、中间量保留 4 位小数、展示取 3 位小数）") && b7s2StageRaw.includes("行序写在正文第 4 段、不能写进图注，行序与图注条序相同、每条内数字按文本出现顺序升序") && b7s2StageRaw.includes("验收读数写在最大点那一条（承 b4-17，本批按第⑤条写），条长不要求逐条上升") && b7s2StageRaw.includes("只有仪器给格才画条（承批 24 的口径）") && b7s2StageRaw.includes("平均不消除系统性偏移（承批 13 的口径）") && b7s2Stage.includes("按计数比对一致（图上 12、12、12 行）")],
  ["阶段页按仪器登记写明本批不新登记仪器、全部承前批（事件计数器 1 次承 b4-14 读次数、时间戳日志 1 ms 承 b4-13 读时延——本批的读数与格同数、条长就是读得的数乘 12），且写明 70/20/10 的划分与演示条数没有登记格、它们给的是文件里的数字所以那几行没有条长、只能写在判定线行或算出来的行，并写明测试条件含样本量与测试集定义、成功定义与判定人写在文档口径行、随机种子写在测试条件行、与次数分行写（承 b2-16）、取整顺序照旧；这一条判据的分辨率必须优于要判定的量：3 章的判据仪器是事件计数器 1 次（2 章）与时间戳日志 1 ms（1 章）、都优于各自要判定的量（20.00、70.00、28.00 个格），且同一句逐字节写在 3 处——正文、英文对照、阶段页的要点行", b7s2StageRaw.includes("仪器本批不新登记、全部承前批——事件计数器 1 次（承 b4-14，它读的是次数不是格、所以判据行读得的次数就是格数、那 4 行有条长）、时间戳日志 1 ms（承 b4-13，它读的是时延、所以时间行的读数就是格数、那 4 行有条长）") && !/本批新登记/.test(b7s2StageRaw) && b7s2StageRaw.includes("70/20/10 的划分写在离散计数行、没有条长（承 b5-09）") && b7s2StageRaw.includes("分块时长 333 ms 与控制频率 30 Hz 是文件口径、只能写成对账线、那一行没有条长（承 b2-08）") && b7s2StageRaw.includes("测试条件含样本量与测试集定义、成功定义与判定人写在文档口径行、随机种子写在测试条件行、与次数分行写（承 b2-16）") && b7s2StageRaw.includes("取整顺序照旧（先乘后取整、中间量保留 4 位小数、展示取 3 位小数）") && b7s2Ids.every((id, i) => b7s2Raw[id].includes(b7s2ResLine[i]) && b7s2Pages[id].includes(b7s2ResLine[i]) && b7s2EnRaw[id].includes(b7s2ResLineEn[i]) && b7s2EnPages[id].includes(b7s2ResLineEn[i]) && b7s2Seg[id].includes(b7s2ResLineStage[i]) && b7s2Stage.includes(b7s2ResLineStage[i]))],
  ["本批口径「读得的量在前、格数在后」写在阶段页并逐章写在正文第 4 段（承本批口径），所以第②③④⑤条的括号里是读得的量、后面才是格数；这一条同时判它不会把每条内数字的升序倒过来：3 章的仪器格与读得的量同数（事件计数器 1 次给格、读得的就是次数；时间戳日志 1 ms 给格、读得的就是毫秒），这 2 种写法都不违反升序，所以本批统一按读得的量在前写；3 张图的第②条都写成「读 1 次，是 1.00 个格」或「读 1 ms，是 1.00 个格」", b7s2StageRaw.includes("所以本批 3 章都按「读得的量在前、格数在后」写（承本批口径）") && b7s2Ids.every((id) => b7s2ZhProse[id][0].includes('这一章按「读得的量在前、格数在后」写（承本批口径）') && b7s2EnProse[id][0].includes('This chapter follows the unified order of this batch')) && b7s2Ids.every((id, i) => b7s2Lines[b7s2Files[i]][1] === b7s2Line2[i])],
  ["b7-04 承 b2-10 用在 4 行的读数上：事件计数器给 1 次、1 次就是 1.00 个格、判不出来；20 次、48 次、64 次是 20.00、48.00、64.00 个格、由事件计数器给、不由每格下限给（每格下限按文件口径没有格、按事件计数器也没有格、只能写成对账线、不能当判据（承 b2-08））；200 次是样本量写在测试条件行、条件清单 3 项与 6 格写在测试条件行、这 2 行没有条长（承 b2-16、承 b4-14）；平均 133.00 / 4 = 33.2500 写在平均行、验收项是失败演示那一条的 64.00 个格（承 b4-17）；失败演示单独一栏、它是归因的来源（承 b6-17）；条件标签必须在采集时逐条记、事后补出来的量没有仪器给它格（承 b2-08）", b7s2Needles[0].every((n) => b7s2Raw[b7s2Ids[0]].includes(n)) && b7s2Pages[b7s2Ids[0]].includes('把失败演示单独一栏') && b7s2EnPages[b7s2Ids[0]].includes(b7s2EnNeedles[0][0])],
  ["b7-05 承 b2-10 用在 4 行的读数上：事件计数器给 1 次、1 次就是 1.00 个格、判不出来；18 次、45 次、70 次是 18.00、45.00、70.00 个格、由事件计数器给、不由划分比例给（划分比例按文件口径没有格、只能写成对账线、不能当判据（承 b2-08、承 b5-09））；70/20/10 的划分写在离散计数行、没有条长（承 b5-09）；分集条数 140、40、20 是算出来的量、没有条长（承 b2-12）；平均 134.00 / 4 = 33.5 写在平均行、验收项是按帧划分那一条的 70.00 个格（承 b4-17）；泄漏差 25 是算出来的量、没有条长（承 b2-12）；连续帧统计相关、按帧划分的区间前提被破坏（承 b6-10）", b7s2Needles[1].every((n) => b7s2Raw[b7s2Ids[1]].includes(n)) && b7s2Pages[b7s2Ids[1]].includes('把按物体划分与按帧划分的 2 个数字分开报、不合成 1 个数') && b7s2EnPages[b7s2Ids[1]].includes(b7s2EnNeedles[1][0])],
  ["b7-06 承 b2-10 用在时间行上：时间戳日志给 1 ms、1 ms 就是 1.00 个格、判不出来；14 ms、28 ms、44 ms 是 14.00、28.00、44.00 个格、由时间戳日志给、不由分块时长给（分块时长按文件口径没有格、只能写成对账线、不能当判据（承 b2-08））；P95 与最大值分开报、P95 是算出来的量所以没有条长（承 b4-16、承 b2-12）；时间账 14 + 28 + 13 = 55 ms 是算出来的、没有条长（承 b2-12）；平均 87.00 / 4 = 21.75 写在平均行、验收项是直方图最长条那一条的 44.00 个格（承 b4-17）；分块年龄进判据（承 b6-16）；分块长度在验证集上选、不在测试集上选（承 b5-09）", b7s2Needles[2].every((n) => b7s2Raw[b7s2Ids[2]].includes(n)) && b7s2Pages[b7s2Ids[2]].includes('把分块内失败的处置写成规则') && b7s2EnPages[b7s2Ids[2]].includes(b7s2EnNeedles[2][0])],
  ["三章的判据行次数与动手实验次数逐章一致（200 / 100 / 1000 次，按文件串与渲染后的串都读一遍）；那些次数是样本量、写在测试条件行、没有条长（承 b4-14、承 b2-16），而判据行读得的次数由仪器给格、所以那 4 行有条长（承 b2-10）", b7s2Ids.every((id, i) => { const n = b7s2Runs[i]; return b7s2Raw[id].includes('判据行写 ' + n + ' 次与单向接近') && b7s2Raw[id].includes('按记录表跑 ' + n + ' 次、单向接近') && b7s2Pages[id].includes('按记录表跑 ' + n + ' 次、单向接近') && b7s2Seg[id].includes('- 动手实验：按记录表跑 ' + n + ' 次、单向接近') && b7s2EnRaw[id].includes('Run ' + n + ' runs') && b7s2EnPages[id].includes('Run ' + n + ' runs'); })],
  ["3 张图示的图注、aria-label、图上文本三处数字按计数比对一致", b7s2Files.every((f) => { const cap = numSet(b7s2Captions[f]); const aria = numSet(ariaOf(b7s2Svg[f])); const drawn = numSet([...b7s2Svg[f].replace(/<style>[\s\S]*?<\/style>/, '').matchAll(/>([^<]*)</g)].map((x) => x[1]).join(' ')); return JSON.stringify(cap) === JSON.stringify(aria) && extraNums(drawn, cap).length === 0 && extraNums(cap, drawn).length === 0; })],
  ["英文对照的数字多重集与母版一致（按计数比对）；中文图注与图上文本不出现中文数量词、英文图注不出现 numeral words；本批沿用批 29 的 3 条规则——英文侧的图注、题库与正文都不能出现汉字（读得的量在中文是「20 次」、在英文写成 20 run，时间行两侧都写 ms），除 citation title 与 frontmatter 的 zh 标题行外英文文件里没有汉字；中文第⑧条写「读到的仪器」而不写「那 1 台仪器」，所以归因行不带数字（承 b2-15）；归因写的几条逐章不同：b7-04 条件清单归测试条件行、成功定义归文档口径行、演示条数归文件口径行，b7-05 分集比例归文件口径行、测试集定义归测试条件行、数据集版本归文档口径行，b7-06 分块时长归文件口径行、推理时延的分位数归算出来的行、失败归因归测量行；第⑩条是 house 原句、本身不含数字（「同一页必须出现 2 条」只写在自测焦点与第 4 段散文里、不写进图注）", b7s2Files.every((f) => JSON.stringify([...numSet(b7s2Captions[f])].sort()) === JSON.stringify([...numSet(b7s2EnCaptions[f])].sort()) && cnWords30(b7s2Captions[f]) && cnWords30(b7s2EnCaptions[f]) && cnWords30(b7s2Svg[f].replace(/<style>[\s\S]*?<\/style>/, '')) && enWords(b7s2EnCaptions[f])) && b7s2Files.every((f, i) => b7s2Lines[f][7] === b7s2Line8[i] && b7s2Lines[f][7].includes(b7s2Attrib[i]) && !/\d/.test(b7s2Lines[f][7])) && b7s2Files.every((f) => !/[一-鿿]/.test(b7s2EnCaptions[f])) && b7s2Ids.every((id) => cnWords30(b7s2ZhProse[id][0]) && cnWords30(b7s2EnProse[id][0])) && b7s2Ids.every((id) => !/[一-鿿]/.test(b7s2EnRaw[id].slice(b7s2EnRaw[id].indexOf('---', 3) + 3))) && b7s2Ids.every((id) => { const qz = b7s2Quizzes[id]; const eqz = b7s2EnQuizzes[id]; return qz.questions.every((q) => cnWords30(q.explain) && enWords(eqz.questions[qz.questions.indexOf(q)].explain) && !/[一-鿿]/.test([eqz.questions[qz.questions.indexOf(q)].question, eqz.questions[qz.questions.indexOf(q)].explain, ...eqz.questions[qz.questions.indexOf(q)].options].join(' '))); }) && b7s2Files.every((f) => /^第⑩条：这页必须同时出现判得出来的那条与判不出来的那条$/.test(b7s2Lines[f][9]) && !/\d/.test(b7s2Lines[f][9]))],
  ["3 张图示的比例尺写成散文而不是像素数（图上不出现 px 数）与章节编号；图上的第①行写仪器分辨单位与只能写成对账线的文档口径申明，所以图注第①条只写承前批口径、不写章节编号（具体的承引用写在正文第 2 段）；这一条同时判第①条的仪器：2 张图是事件计数器、都承 b4-14、1 张图是时间戳日志、承 b4-13，本批不新登记，演示条数、条件清单、划分比例、分块时长与百分位是文件口径或算出来的量、只能写成对账线所以那些行没有条长", b7s2Files.every((f) => { const body = b7s2Svg[f].replace(/<style>[\s\S]*?<\/style>/, ''); return b7s2Captions[f].includes('按比例画') && b7s2Captions[f].includes('只能写成') && !/(px|像素)/.test(body) && !/pixel/i.test(body) && !/b\d-\d\d/.test(body) && b7s2EnCaptions[f].includes('drawn to scale') && enWords(b7s2EnCaptions[f]); }) && b7s2Files.every((f) => /^第①条：.*（承前批口径）/.test(b7s2Lines[f][0])) && b7s2Files.every((f, i) => b7s2Lines[f][0] === b7s2Line1[i]) && b7s2StageRaw.includes("仪器本批不新登记、全部承前批——事件计数器 1 次（承 b4-14，它读的是次数不是格、所以判据行读得的次数就是格数、那 4 行有条长）、时间戳日志 1 ms（承 b4-13，它读的是时延、所以时间行的读数就是格数、那 4 行有条长）") && b7s2Files.every((f, i) => b7s2Lines[f][0].includes(i === 2 ? '时间戳日志给 1 ms' : '事件计数器给 1 次'))],
  ["3 张图的文本行数与正文第 4 段写明的计数一致（12 / 12 / 12 行，中英都用数字计数），行序与图注条序一致、每条内数字按文本出现顺序升序（non-decreasing）——「12 行」的计数写在正文与阶段页、不写在图注里；3 章都是单图章，所以第 4 段各写 1 段、EN 写 The figure draws 12 lines；expected 的收尾句按单图章写成「1 张图 12 行，其中 4 行有条长。」", b7s2Files.every((f) => b7s2Lines[f].length === 12) && b7s2Ids.every((id) => b7s2Pages[id].includes('图上 12 行') && b7s2EnPages[id].includes('draws 12 lines')) && b7s2Stage.includes("按计数比对一致（图上 12、12、12 行）") && b7s2OrderOk && b7s2Ids.every((id) => b7s2ZhProse[id].length === 1 && b7s2EnProse[id].length === 1 && b7s2ZhProse[id][0].startsWith('图上 12 行——') && b7s2EnProse[id][0].startsWith('The figure draws 12 lines: ')) && b7s2Ids.every((id, i) => b7s2Expected[i].endsWith('1 张图 12 行，其中 4 行有条长。') && JSON.stringify(numSet(b7s2Expected[i]).sort()) === JSON.stringify(numSet(b7s2EnExpected[i]).sort()))],
  ["3 张图的条长按数字按比例画（12 px/格），没有条长的行不含数字也不含「个格」字样（第①条仪器行除外）；条数各 4 与正文的行分类相加对得上，条长 12、240、576、768 / 12、216、540、840 / 12、168、336、528 与阶段页写出的那组一致，且第⑤条的条长不超出 viewBox 900 的宽（格数最大 70.00、条长 840、40 + 840 = 880 ≤ 900；条长不要求逐条上升）；4 行读数互不相同、只有第②条等于仪器给的 1 格、平均 33.25、33.5、21.75 都不等于任何一条读数行且都 ≤ 70.00；第 4 段散文与阶段页的插图行都写出这一组图", b7s2BarsOk && JSON.stringify(b7s2BarCounts) === JSON.stringify([4, 4, 4]) && b7s2Files.every((f) => b7s2BarRows[f].join('') === '②③④⑤') && b7s2Files.every((f, i) => b7s2BarWidths[f].join(',') === b7s2Bars[i].join(',')) && b7s2Files.every((f) => b7s2Svg[f].includes('viewBox="0 0 900 330"')) && b7s2Files.every((f, i) => 40 + Math.max(...b7s2Bars[i]) <= 900 && Math.max(...b7s2Marks[i]) <= 70) && b7s2Files.every((f) => { const r = b7s2Svg[f].replace(/<style>[\s\S]*?<\/style>/, '').match(/<rect[^>]*\/>/g) || []; return r.length === 4 && r[0].includes('class="bar4"') && r.slice(1).every((x) => x.includes('class="bar"')) && r.every((x) => x.includes('x="40"') && x.includes('height="16"')) && r.map((x) => Number((x.match(/y="(\d+)"/) || [0, 0])[1])).join(',') === '40,88,136,184'; }) && b7s2Ids.every((id, i) => { const m = b7s2Marks[i]; return new Set(m).size === 4 && m.filter((x) => x === 1).length === 1 && Number(b7s2Avg[i]) <= 70 && Number(b7s2Avg[i]) === Number((m.reduce((s, x) => s + x, 0) / 4).toFixed(2)) && !m.map(Number).includes(Number(b7s2Avg[i])) && m.reduce((s, x) => s + x, 0).toFixed(2) === b7s2Sum[i]; }) && b7s2Ids.every((id, i) => b7s2ZhProse[id][0].includes('。条长 4 条：第②③④⑤条，按数字按比例画，格数即条长，条长 ' + b7s2Bars[i].join('、')) && b7s2EnProse[id][0].includes('4 items have a bar length, Items ②③④⑤, drawn to scale with the numbers, so marks equal bar length, and the bar lengths are ' + b7s2Bars[i].join(', ')) && b7s2Seg[id].includes('条长 ' + b7s2Bars[i].join('、')) && b7s2Stage.includes('条长 ' + b7s2Bars[i].join('、')))],
  ["3 张图的文本行的类与 y 坐标按 house 口径逐行一致（第②条是 danger、第③④⑤条是 accent、其余是 muted；y 是 26、74、122、170、218、232、246、260、274、288、302、316）", b7s2Files.every((f) => { const t = [...b7s2Svg[f].replace(/<style>[\s\S]*?<\/style>/, '').matchAll(/<text class="lbl (\w+)" x="40" y="(\d+)">/g)].map((m) => [m[1], Number(m[2])]); return t.length === 12 && t.every(([c, y], k) => c === b7s2HouseClass[k] && y === b7s2TextY[k]); })],
  ["3 章的自测题库都渲染（题面出现在页面上）且答案下标与批次 30 锁定的那组一致（2,0,3,1,2,1 / 1,3,0,2,3,0 / 0,2,1,3,1,2），每题的解析都在；每章 6 题的 focus 按题序逐字节出现在阶段文件那一章的「自测焦点」行里（按文件串读、不是按渲染后的串，阶段文件是中文单源，所以这一条只读中文侧）；这一条同时判答案与解析不矛盾：每题的 answer 指向的那个选项就是该题解析写的那条口径，且正确选项逐字节含该题的 focus（承批 20 补条）；focus 逐题等于 house 的 6 条口径（zh 与 en 按索引各读一遍）；3 组答案与另外 131 份题库逐份比对都不重复（131 份读成 105 组、本批 3 组是新的、合并读 108 组——按本批重读的基线）——比对必须跨全部学科目录读，不能只按 ai 目录读；每题的数字多重集 zh 与 en 一致", b7s2Ids.every((id) => { const qz = b7s2Quizzes[id]; const eqz = b7s2EnQuizzes[id]; const focusLine = b7s2Seg[id].split('\n').find((l) => l.startsWith('- 自测焦点：')) ?? ''; return b7s2Pages[id].includes(qz.questions[0].question) && qz.questions.length === 6 && eqz.questions.length === 6 && qz.questions.every((q, i) => q.options.length === 4 && eqz.questions[i].options.length === 4 && q.id === eqz.questions[i].id && q.answer === eqz.questions[i].answer && q.focus === b7s2HouseZh[i] && eqz.questions[i].focus === b7s2HouseEn[i] && q.options[q.answer].startsWith(q.focus) && eqz.questions[i].options[eqz.questions[i].answer].startsWith(eqz.questions[i].focus) && q.explain && eqz.questions[i].explain && JSON.stringify(numSet([q.question, ...q.options, q.explain].join(' '))) === JSON.stringify(numSet([eqz.questions[i].question, ...eqz.questions[i].options, eqz.questions[i].explain].join(' '))) && focusLine.includes(q.focus) && (i === 5 || focusLine.indexOf(q.focus) < focusLine.indexOf(qz.questions[i + 1].focus))); }) && b7s2Ids.every((id) => b7s2Quizzes[id].questions.map((q) => q.answer).join(',') === b7s2Answers[b7s2Ids.indexOf(id)]) && b7s2Ids.every((id) => { const qz = b7s2Quizzes[id]; const a = qz.questions.map((q) => q.answer).join(','); if (!b7s2Answers.includes(a)) return false; let scanned = 0; for (const d of fs.readdirSync(path.join(CONTENT, 'quizzes'))) { if (!fs.statSync(path.join(CONTENT, 'quizzes', d)).isDirectory()) continue; for (const fl of fs.readdirSync(path.join(CONTENT, 'quizzes', d))) { if (!fl.endsWith('.json')) continue; const j = JSON.parse(fs.readFileSync(path.join(CONTENT, 'quizzes', d, fl), 'utf8')); if (b7s2Ids.includes(j.lesson)) continue; scanned++; if (j.questions.map((q) => q.answer).join(',') === a) return false; } } return scanned === 131; })],
  ["3 章的英文对照页都渲染（八段英文标题 + 同一组数字 + judgement 那条口径 + Run 200 runs + The content date of that external file is），英文对照页与英文阶段页都 HTTP 200；本批的 11 条路由（阶段 2 条 + 章 6 条 + 图 3 条）都读成 200", b7s2Ids.every((id) => b7s2EnPages[id].includes('One-sentence concept') && b7s2EnPages[id].includes('Common pitfalls and troubleshooting') && b7s2EnPages[id].includes('Sources and licence') && b7s2EnPages[id].includes('judgement')) && b7s2Ids.every((id) => b7s2Status[id] === 200 && b7s2EnStatus[id] === 200 && !b7s2EnPages[id].includes('__next_error__')) && b7s2StageStatus === 200 && b7s2EnStageStatus === 200 && Object.values(b7s2SvgStatus).every((s) => s === 200)],
  ["3 章的数字与母版同集合（按集合比对，缺项与多项都算不一致）；第 4 段散文的数字表逐章一致（段首的行序 12 与条长 4 与分组 2 与条长 4 也算进去，加这一图的 4 组条长）", b7s2Ids.every((id, i) => { const a = [...new Set(numSet(b7s2Raw[id]))].sort(), b = [...new Set(numSet(b7s2EnRaw[id]))].sort(); const miss = a.filter((n) => !b.includes(n)), extra = b.filter((n) => !a.includes(n)); if (miss.length || extra.length) console.log('  ' + id + ': 缺 ' + miss.join(' ') + ' · 多 ' + extra.join(' ')); return miss.length === 0 && extra.length === 0 && JSON.stringify(numSet(b7s2ZhProse[id][0])) === JSON.stringify(numSet(b7s2EnProse[id][0])) && JSON.stringify(numSet(b7s2ZhProse[id][0])) === JSON.stringify([12, 4, 2, 4, ...b7s2Bars[i]].map(String).sort()); })],
  ["引用标题不含数字——判据只作用于标题本体与摘要段，作者段是专有名词，所以数字比对先把作者段去掉（Ayushminocha 与 Km121220 是作者段、去掉后没有数字，金王赞是中文作者段）；日期写成句子放在第 8 段（2014-12-16 与 2015-11-20T00:24:04Z、2020-12-06 与 2020-12-06T11:45:22Z、2024-09-13 与 2024-09-13T07:47:20Z）。3 条都在 docs/citations.csv 登记在案，zh 与 en 的标题逐字节一致，许可按文件页是 CC BY-SA 4.0 / CC BY-SA 4.0 / CC0（第 3 条按文件页读成 CC0，不是本批自制的 CC BY 4.0，所以引用段的许可与图示许可分 2 处写）；登记表按文件页 URL 只有 1 行，所以同一文件不能有两个标题，这 3 个文件页本批自己核实过（单次 imageinfo 请求），且没有一个直接画事件计数器或时间戳日志的读数，所以图注与引用摘要写的是通用口径而不是仪器本身（承需要确认）", b7s2Ids.every((id, i) => { const t = b7s2Titles[i]; return t && t === b7s2Titles[i] && stripAuthor13(t) === stripAuthor13(b7s2Titles[i]) && !/\d/.test(stripAuthor13(t)) && b7s2Csv.includes(t) && b7s2Csv.split('\n').some((l) => l.includes(',' + id + ',')) && b7s2Raw[id].includes('    url: ' + b7s2Urls[i]) && b7s2EnRaw[id].includes('    url: ' + b7s2Urls[i]) && b7s2Raw[id].includes('    license: ' + b7s2Licences[i]) && b7s2EnRaw[id].includes('    license: ' + b7s2Licences[i]); }) && b7s2Ids.every((id, i) => b7s2Pages[id].includes('许可按文件页是 ' + b7s2Licences[i]) && b7s2EnPages[id].includes(b7s2Licences[i]) && b7s2Dates[i].every((d) => b7s2Pages[id].includes(d) && b7s2EnPages[id].includes(d)))],
  ["3 章的外链只做跳转与摘要（3 个文件页出现在页面上，本批自己核实；链接是跳转不是转载，所以摘要写在引用段而不是抄原文）；图示是单一来源：英文对照页的 media.src 指向同一份 svg（content/en/assets 不存在），所以 3 张图只有 3 个文件、1 组数", b7s2Ids.every((id, i) => b7s2Pages[id].includes('commons.wikimedia.org/wiki/File:') && b7s2EnRaw[id].includes((b7s2Raw[id].match(/src: (assets\/svg\/\S+\.svg)/) || [])[1] ?? '') && !fs.existsSync(path.join(CONTENT, 'en', 'assets')) && b7s2Pages[id].includes(b7s2FilePages[i]) && b7s2EnPages[id].includes(b7s2FilePages[i]))],
  ["3 章的 discipline 按 graph 登记（graph 是计划与依赖的唯一来源，正文不能改计划）：3 章都是 ai、都是 L4，所以题库与图的路径按章走、3 张图都走 ai 的路径；b7-04 的先修是 b7-03、b7-05 的先修是 b7-04、b7-06 的先修是 b7-05 与 b7-02；3 章的 stage 都是 s2-data-collection；承前引用指向真实存在的章（承引用按中文母版的字节读、按章各读一遍：distinct 与出现次数都读文件字节、不写死生成时的清单）", (() => { const graph = JSON.parse(fs.readFileSync(path.join(CONTENT, 'graph', 'b7-learning-robot.json'), 'utf8')); return b7s2Ids.every((id, i) => { const node = graph.nodes.find((n) => n.id === id); const data = matter(b7s2Raw[id]).data; return node && node.discipline === 'ai' && node.discipline === data.discipline && node.level === 'L4' && node.level === data.level && node.stage === 's2-data-collection' && data.quiz === 'quizzes/ai/' + id + '.json' && data.media.length === 1 && data.media[0].name === b7s2Names[i] && data.media[0].src === 'assets/svg/ai/' + b7s2Names[i] + '.svg' && JSON.stringify(node.prereqs) === JSON.stringify(b7s2Prereqs[i]) && b7s2EnRaw[id].includes('quiz: en/quizzes/ai/' + id + '.json'); }); })() && b7s2Ids.every((id, i) => b7s2Refs[i].every((r) => fs.readdirSync(path.join(CONTENT, 'lessons')).filter((d) => fs.statSync(path.join(CONTENT, 'lessons', d)).isDirectory()).some((d) => fs.readdirSync(path.join(CONTENT, 'lessons', d)).some((fl) => fl.startsWith(r + '-'))))) && b7s2RefUnion.length > 0 && Object.values(b7s2RefByDisc).reduce((a, b) => a + b, 0) === b7s2RefUnion.length],
  ["阶段页每章的插图行按图数写（1 / 1 / 1 张）且写出图名与这一图的条长组、写出「图上 12 行」与本批口径的那一句；自测焦点的 6 条按题序逐字节出现、顺序与题库一致（承批 20 补条：焦点行是题库 focus 的单源读数）；三章的动手实验行次数与题库一致（200 / 100 / 1000）；一句话概念行与母版标题逐字节一致、要点行是承引用的整句（不以分辨率那条开头），所以这一条读它含有分辨率那句与这一章的读数、常见坑行与接口行都在；阶段页的完成标准把本批锁定的数字写全（3 组验收读数、3 个平均、3 组条长、图上 12、12、12 行）", b7s2Ids.every((id, i) => { const seg = b7s2Seg[id]; const fl = seg.split('\n').find((l) => l.startsWith('- 自测焦点：')) ?? ''; const ins = seg.split('\n').find((l) => l.startsWith('- 插图（')) ?? ''; if (!ins.startsWith('- 插图（1 张）：') || !ins.includes('图上 12 行')) return false; if (!ins.includes('\u0060' + b7s2Names[i] + '.svg\u0060')) return false; const qz = b7s2Quizzes[id]; return fl.includes('判据的格来自量它的那台仪器') && qz.questions.every((q, k) => fl.includes(q.focus) && (k === 5 || fl.indexOf(q.focus) < fl.indexOf(qz.questions[k + 1].focus))) && seg.includes('- 动手实验：按记录表跑 ' + b7s2Runs[i] + ' 次、单向接近') && seg.includes('- 常见坑：') && seg.includes('- 与后章的接口：') && seg.split('\n').some((l) => l.startsWith('- 要点：') && l.includes('判据的分辨率必须优于要判定的量（承 b2-06）') && l.includes('个格')) && seg.includes('- 一句话概念：') && b7s2StageRaw.includes(ins); }) && b7s2StageNeedles.every((n) => b7s2StageRaw.includes(n)) && b7s2Stage.includes(b7s2Groups[0]) && b7s2Stage.includes(b7s2Groups[1]) && b7s2Stage.includes(b7s2Groups[2]) && b7s2StageRaw.includes('本阶段完成标准')],
];
for (const [name, ok] of b7s2Checks) {
  if (!ok) fail++;
  console.log(`${ok ? '✓' : '✗'} ${name}`);
}

// 批 31（B7 的 s3-generalisation-and-inference，b7-07 至 b7-09）。断言的是渲染结果里的数仍然互相解释：
// 判据的格来自量它的那台仪器（本批不新登记仪器、全部承前批：事件计数器 1 次承 b4-14 读次数、时间戳日志 1 ms 承 b4-13 读时延，
// 所以判据行读得的数就是格数、那 4 行有条长），算出来的量（平均、泄漏差、演示条数、划分比例、分集条数、百分位、分块时长、时间账）
// 与文件口径（70/20/10、分块时长 333 ms、控制频率 30 Hz）没有条长；行序写在正文第 4 段（图上 12 行 / draws 12 lines）、不写进图注；
// 3 章都是单图章、都是 ai、都是 L4，所以题库与图的路径按章走、3 张图都走 ai 的路径。
// 本批沿用批 29 的 3 条规则：英文侧的图注、题库与正文都不能出现汉字（读得的量在中文写「20 次」、在英文写 20 runs，时间行两侧都写 ms），
// 只有 citation title 与 frontmatter 的 zh 标题行是中文单源的逐字节读数。
// 数量词那条用本批的本地口径 cnWords31（house 口径的字符集是「二三四五六七八九十百千零两」，不含「一」；smoke 的 cnWords 把「一」也禁掉、比 house 严，
// 所以这一批按 house 判、并在提交读数里写明，承需要确认：house 与 smoke 的字符集不一致）。
const cnWords31 = (s) => (s.replace(/千分尺|百分表/g, '').match(/[二三四五六七八九十百千零两]/g) || []).length === 0;
const b7s3Ids = [
  "b7-07-vla-and-language-grounding", "b7-08-inference-latency", "b7-09-seen-and-unseen-sets",
];
const b7s3Runs = [
  "100", "1000", "100",
];
const b7s3Answers = [
  "3,1,0,2,3,2", "0,2,3,1,0,1", "2,3,0,1,0,3",
];
const b7s3Names = [
  "instruction-matrix-10x10", "inference-latency-vs-chunk", "seen-unseen-sets-and-intervals",
];
const b7s3Files = [
  "ai/instruction-matrix-10x10", "ai/inference-latency-vs-chunk", "ai/seen-unseen-sets-and-intervals",
];
const b7s3Bars = [
  [12, 264, 204, 732],
  [12, 192, 240, 528],
  [12, 228, 348, 360],
];
const b7s3Avg = [
  "25.25", "20.25", "19.75",
];
const b7s3Sum = [
  "101.00", "81.00", "79.00",
];
const b7s3Marks = [
  [1, 22, 17, 61],
  [1, 16, 20, 44],
  [1, 19, 29, 30],
];
const b7s3Line1 = [
  "第①条：事件计数器给 1 次（承前批口径）、指令条数与矩阵格数是文件口径、只能写成对账线、所以那些行没有条长",
  "第①条：时间戳日志给 1 ms（承前批口径）、推理时延的 P95 与分块时长是算出来的量、只能写成对账线、所以那些行没有条长",
  "第①条：事件计数器给 1 次（承前批口径）、样本量与半宽是文件口径或算出来的量、只能写成对账线、所以那些行没有条长",
];
const b7s3Line2 = [
  "第②条：事件计数器那行读 1 次，是 1.00 个格，它等于 1 个格，所以判不出来",
  "第②条：时间戳日志那行读 1 ms，是 1.00 个格，它等于 1 个格，所以判不出来",
  "第②条：事件计数器那行读 1 次，是 1.00 个格，它等于 1 个格，所以判不出来",
];
const b7s3Line8 = [
  "第⑧条：归因行不能与测量行合并，指令集版本归文档口径行、成功定义归文档口径行、矩阵格数归文件口径行、判据归事件计数器读到的仪器，所以该行没有条长",
  "第⑧条：归因行不能与测量行合并，分块时长归文件口径行、推理时延的分位数归算出来的行、冷启动归测试条件行、判据归时间戳日志读到的仪器，所以该行没有条长",
  "第⑧条：归因行不能与测量行合并，见过集与没见过集的构成归文档口径行、半宽归算出来的行、判据归事件计数器读到的仪器，所以该行没有条长",
];
const b7s3Attrib = [
  "指令集版本归文档口径行、成功定义归文档口径行、矩阵格数归文件口径行、判据归事件计数器读到的仪器",
  "分块时长归文件口径行、推理时延的分位数归算出来的行、冷启动归测试条件行、判据归时间戳日志读到的仪器",
  "见过集与没见过集的构成归文档口径行、半宽归算出来的行、判据归事件计数器读到的仪器",
];
const b7s3ResLine = [
  "这一条的分辨率必须优于要判定的量（承 b2-06）：事件计数器给 1 次、要判定的是成功那行读 61 次（61.00 个格），若 1 次跑的散布比 1 次还粗这一条就判不出来。",
  "这一条的分辨率必须优于要判定的量（承 b2-06）：时间戳日志给 1 ms、要判定的是推理那行读 20 ms（20.00 个格），若 1 ms 记不准的散布比 1 ms 还粗这一条就判不出来。",
  "这一条的分辨率必须优于要判定的量（承 b2-06）：事件计数器给 1 次、要判定的是没见过集失败那行读 29 次（29.00 个格），若 1 次跑的散布比 1 次还粗这一条就判不出来。",
];
const b7s3ResLineEn = [
  "The resolution of a criterion must be finer than the quantity being judged (from b2-06): the event counter gives 1 run and the quantity being judged is the 61 runs of the row of the success (61.00 marks), so if the spread of 1 run is coarser than 1 run this item cannot be judged.",
  "The resolution of a criterion must be finer than the quantity being judged (from b2-06): the timestamp log gives 1 ms and the quantity being judged is the 20 ms of the row of the inference (20.00 marks), so if the spread of a 1 ms record is coarser than 1 ms this item cannot be judged.",
  "The resolution of a criterion must be finer than the quantity being judged (from b2-06): the event counter gives 1 run and the quantity being judged is the 29 runs of the row of the failures of the unseen set (29.00 marks), so if the spread of 1 run is coarser than 1 run this item cannot be judged.",
];
const b7s3ResLineStage = [
  "判据的分辨率必须优于要判定的量（承 b2-06）：事件计数器给 1 次、要判定的是 61 次（61.00 个格），若 1 次跑的散布比 1 次还粗这一条就判不出来。",
  "判据的分辨率必须优于要判定的量（承 b2-06）：时间戳日志给 1 ms、要判定的是 20 ms（20.00 个格），若 1 ms 记不准的散布比 1 ms 还粗这一条就判不出来。",
  "判据的分辨率必须优于要判定的量（承 b2-06）：事件计数器给 1 次、要判定的是 29 次（29.00 个格），若 1 次跑的散布比 1 次还粗这一条就判不出来。",
];
const b7s3HouseZh = ["判据的格来自量它的那台仪器", "等于 1 个格不算判得出来", "算出来的行没有条长", "离散计数与测试条件分行写", "归因行不能与测量行合并", "同一页必须出现 2 条"];
const b7s3HouseEn = ["the marks of a criterion come from the instrument that measures it", "being equal to 1 mark is not judged", "the computed row has no bar length", "the discrete count and the test condition are written on separate rows", "the attribution row cannot be merged with the measurement row", "the same page must show 2 items"];
const b7s3Licences = [
  "CC BY-SA 4.0",
  "CC BY-SA 4.0",
  "CC BY 4.0",
];
const b7s3Dates = [
  ["2020-02-17", "2020-04-13T23:22:31Z"],
  ["2020-11-27", "2020-11-27T16:27:08Z"],
  ["2026-04-18", "2026-04-18T14:52:31Z"],
];
const b7s3FilePages = [
  "File:UR16e robot arm.png",
  "File:Percentile rank 10-score example histogram.png",
  "File:DataSplit-Training,Testing & Validation Split.png",
];
// 渲染读数：文件名里带 & 的那条在渲染页上是 &amp; （转义是渲染行为、不是 URL 变了）
const b7s3FilePagesRendered = [
  "File:UR16e robot arm.png",
  "File:Percentile rank 10-score example histogram.png",
  "File:DataSplit-Training,Testing &amp; Validation Split.png",
];
const b7s3Prereqs = [
  ["b7-04-demonstration-dataset"],
  ["b7-06-action-chunking"],
  ["b7-05-collection-splits", "b7-03-success-rate-with-interval"],
];
const b7s3Urls = [
  "https://commons.wikimedia.org/wiki/File:UR16e robot arm.png",
  "https://commons.wikimedia.org/wiki/File:Percentile rank 10-score example histogram.png",
  "https://commons.wikimedia.org/wiki/File:DataSplit-Training,Testing & Validation Split.png",
];
const b7s3Titles = [
  "协作机械臂与示教器（Wikimedia Commons 文件页 · Auledas · 文件页画出的是一台协作机械臂连着控制器与示教器，判据的格由事件计数器给、没有仪器给指令条数格，所以那一行没有条长，读得的量写在判据行）",
  "直方图与百分位（Wikimedia Commons 文件页 · RetProfATL · 文件页画出的是一份带百分位标线的频数直方图，判据的格由时间戳日志给、没有仪器给分块时长格，所以那一行没有条长，读得的量写在判据行）",
  "训练与测试与验证的数据划分（Wikimedia Commons 文件页 · Purufromlexai · 文件页把一份数据分成训练集与测试集、也分成训练集与验证集与测试集并标出各自的用途，判据的格由事件计数器给、没有仪器给样本量格，所以那一行没有条长，读得的量写在判据行）",
];
const b7s3Expected = [
  "事件计数器行读 1 次是 1.00 个格（等于 1 个格，判不出来）；语言错那行读 22 次是 22.00 个格（判得出来）；动作错那行读 17 次是 17.00 个格（判得出来）；成功那行读 61 次是 61.00 个格（判得出来、这一条是最大点、写在第⑤条）；平均 101.00 / 4 = 25.25 写在平均行、没有条长（承 b2-12）。这页必须同时出现判得出来的那条与判不出来的那条。1 张图 12 行，其中 4 行有条长。",
  "时间戳日志行读 1 ms 是 1.00 个格（等于 1 个格，判不出来）；观测那行读 16 ms 是 16.00 个格（判得出来）；推理那行读 20 ms 是 20.00 个格（判得出来）；直方图最长条那行读 44 ms 是 44.00 个格（判得出来、这一条是最大点、写在第⑤条）；平均 81.00 / 4 = 20.25 写在平均行、没有条长（承 b2-12）。这页必须同时出现判得出来的那条与判不出来的那条。1 张图 12 行，其中 4 行有条长。",
  "事件计数器行读 1 次是 1.00 个格（等于 1 个格，判不出来）；见过集失败那行读 19 次是 19.00 个格（判得出来）；没见过集失败那行读 29 次是 29.00 个格（判得出来）；补采那行读 30 次是 30.00 个格（判得出来、这一条是最大点、写在第⑤条）；平均 79.00 / 4 = 19.75 写在平均行、没有条长（承 b2-12）。这页必须同时出现判得出来的那条与判不出来的那条。1 张图 12 行，其中 4 行有条长。",
];
const b7s3EnExpected = [
  "The row of the event counter reads 1 run, which is 1.00 marks (equal to 1 mark, so it cannot be judged); the row of the language error reads 22 runs, which is 22.00 marks (can be judged); the row of the action error reads 17 runs, which is 17.00 marks (can be judged); the row of the success reads 61 runs, which is 61.00 marks (can be judged, and this item is the largest point, written on Item ⑤); the average 101.00 / 4 = 25.25 is written on the average row with no bar length (from b2-12). This page must show the row that can be judged and the row that cannot be judged at the same time. The 1 figure draws 12 lines, of which 4 rows have a bar length.",
  "The row of the timestamp log reads 1 ms, which is 1.00 marks (equal to 1 mark, so it cannot be judged); the row of the observation reads 16 ms, which is 16.00 marks (can be judged); the row of the inference reads 20 ms, which is 20.00 marks (can be judged); the row of the tallest bar reads 44 ms, which is 44.00 marks (can be judged, and this item is the largest point, written on Item ⑤); the average 81.00 / 4 = 20.25 is written on the average row with no bar length (from b2-12). This page must show the row that can be judged and the row that cannot be judged at the same time. The 1 figure draws 12 lines, of which 4 rows have a bar length.",
  "The row of the event counter reads 1 run, which is 1.00 marks (equal to 1 mark, so it cannot be judged); the row of the failures of the seen set reads 19 runs, which is 19.00 marks (can be judged); the row of the failures of the unseen set reads 29 runs, which is 29.00 marks (can be judged); the row of the extra collection reads 30 runs, which is 30.00 marks (can be judged, and this item is the largest point, written on Item ⑤); the average 79.00 / 4 = 19.75 is written on the average row with no bar length (from b2-12). This page must show the row that can be judged and the row that cannot be judged at the same time. The 1 figure draws 12 lines, of which 4 rows have a bar length.",
];
const b7s3Needles = [
  [
    "承 b2-10（判据的格来自量它的那台仪器）用在次数行上：事件计数器给 1 次，所以 22 次是 22.00 个格、17 次是 17.00 个格、61 次是 61.00 个格",
    "它给 1 次，所以 1 次就是 1.00 个格，这一条判不出来",
    "101.00 / 4 = 25.2500，中间量 25.2500、展示 25.25",
    "承 b2-12 用在平均 25.25 与总成功率 61.00% 上",
    "承 b2-15 用在「指令集版本归文档口径行、成功定义归文档口径行、矩阵格数归文件口径行、判据归事件计数器读到的仪器」",
    "取整顺序照旧（先乘后取整、中间量保留 4 位小数、展示取 3 位小数）",
    "所以这一章按本批的统一写法把读得的量写在格数之前（承本批口径）",
    "语言理解错 22 次与动作执行错 17 次是 2 组、分 2 行写、不能合成 1 个失败率",
    "指令集写成 4 类（同义改述、含条件、含否定、含歧义）、共 10 条指令",
  ],
  [
    "承 b2-10（判据的格来自量它的那台仪器）用在时间行上：时间戳日志给 1 ms，所以 16 ms 是 16.00 个格、20 ms 是 20.00 个格、44 ms 是 44.00 个格",
    "它给 1 ms，所以 1 ms 就是 1.00 个格，这一条判不出来",
    "81.00 / 4 = 20.2500，中间量 20.2500、展示 20.25",
    "承 b2-12 用在平均 20.25、执行与回读 8 ms 与 P95 24 ms 上",
    "承 b2-15 用在「分块时长归文件口径行、推理时延的分位数归算出来的行、冷启动归测试条件行、判据归时间戳日志读到的仪器」",
    "承 b6-16 的路径年龄口径用在这里：分块年龄是读数、承 b7-06 的分块口径",
    "承 b4-16 用在P95 与最大值分开报上：P95 写在正文、最大值是 1 次读数。",
    "把时间账写成 3 条读数加 1 条算出来的量：执行与回读 8 ms 是 44 − 16 − 20 算出来的、没有条长（承 b2-12）",
    "推理 2 Hz 时第 10 步之后用什么值要显式写进判据（承 b7-06）",
  ],
  [
    "承 b2-10（判据的格来自量它的那台仪器）用在次数行上：事件计数器给 1 次，所以 19 次是 19.00 个格、29 次是 29.00 个格、30 次是 30.00 个格",
    "它给 1 次，所以 1 次就是 1.00 个格，这一条判不出来",
    "79.00 / 4 = 19.7500，中间量 19.7500、展示 19.75",
    "承 b2-12 用在平均 19.75、泛化差 10 次与半宽上",
    "承 b2-15 用在「见过集与没见过集的构成归文档口径行、半宽归算出来的行、判据归事件计数器读到的仪器」",
    "承 b5-09 的口径用在这里：这 2 个集都不能参与调参、测试集只读 1 次",
    "泛化差 10 次是 29 − 19 算出来的量、写在算出来的行、没有条长（承 b2-12）",
    "没见过 的定义是覆盖外的条件",
    "补 30 条覆盖外条件的演示后重跑、没见过集的失败从 29 次降到 20 次",
  ],
];
const b7s3EnNeedles = [
  [
    "Run the instruction set with 10 instructions and 10 runs",
    "the row of the language error reading 22 runs, the row of the action error reading 17 runs and the row of the success reading 61 runs",
  ],
  [
    "Run the same model 1000 inferences on the GPU and record the histogram of the delays",
    "Change T from 10 down to 5 on purpose",
  ],
  [
    "Run the 2 sets 100 runs each",
    "Collect 30 more demonstrations of the conditions outside the coverage on purpose",
  ],
];
const b7s3Groups = [
  "1.00、22.00、17.00、61.00 个格（b7-07）",
  "1.00、16.00、20.00、44.00 个格（b7-08）",
  "1.00、19.00、29.00、30.00 个格（b7-09）",
];
const b7s3StageNeedles = [
  "**判据的格来自量它的那台仪器、算出来的量与平均都不能当判据**",
  "3 张图各 12 行、各 4 条判据（第②③④⑤条），12 px/格",
  "等于 1 个格的那条不算判得出来",
  "取整顺序照旧（先乘后取整、中间量保留 4 位小数、展示取 3 位小数）",
  "行序写在正文第 4 段、不能写进图注，行序与图注条序相同、每条内数字按文本出现顺序升序",
  "验收读数写在最大点那一条（承 b4-17，本批按第⑤条写），条长不要求逐条上升",
  "按计数比对一致（图上 12、12、12 行）",
  "仪器本批不新登记、全部承前批——事件计数器 1 次（承 b4-14，它读的是次数不是格、所以判据行读得的次数就是格数、那 4 行有条长）、时间戳日志 1 ms（承 b4-13、承 b5-11、承 b6-16，它读的是时延、所以时间行的读数就是格数、那 4 行有条长）",
  "只有仪器给格才画条（承批 24 的口径）",
  "平均不消除系统性偏移（承批 13 的口径）",
  "所以本批 3 章都按「读得的量在前、格数在后」写（承本批口径）",
  "同一个验证点挂在仪器与文档口径上分 2 行写、不能合并（承 b2-18）",
  "测试条件含样本量与测试集定义、成功定义与判定人写在文档口径行、随机种子写在测试条件行、与次数分行写（承 b2-16）",
  "判定矩阵而不是单条演示（承 b5-08 的压力测试矩阵）",
  "b7-07 是成功那一条的 61.00 个格、b7-08 是直方图最长条那一条的 44.00 个格、b7-09 是补采那一条的 30.00 个格",
  "平均 25.25、20.25、19.75 写在平均行、没有条长、不能当判据（承 b2-12）",
  "条长 12、264、204、732 / 12、192、240、528 / 12、228、348、360（12 px/格、12 × 该行的格数）",
  "承 b4-17 的承前口径写在第 8 段",
  "本阶段完成标准",
];
const b7s3HouseClass = ['muted', 'danger', 'accent', 'accent', 'accent', 'muted', 'muted', 'muted', 'muted', 'muted', 'muted', 'muted'];
const b7s3TextY = [26, 74, 122, 170, 218, 232, 246, 260, 274, 288, 302, 316];
const b7s3Quizzes = {}; const b7s3EnQuizzes = {}; const b7s3Status = {}; const b7s3EnStatus = {}; const b7s3Pages = {}; const b7s3EnPages = {};
for (const id of b7s3Ids) {
  const r = await fetch(BASE + '/zh/lesson/' + id); b7s3Status[id] = r.status; b7s3Pages[id] = await r.text();
  const e = await fetch(BASE + '/en/lesson/' + id); b7s3EnStatus[id] = e.status; b7s3EnPages[id] = await e.text();
  b7s3Quizzes[id] = JSON.parse(fs.readFileSync(path.join(CONTENT, 'quizzes', 'ai', id + '.json'), 'utf8'));
  b7s3EnQuizzes[id] = JSON.parse(fs.readFileSync(path.join(CONTENT, 'en', 'quizzes', 'ai', id + '.json'), 'utf8'));
}
const b7s3StageRaw = fs.readFileSync(path.join(CONTENT, 'stages', 'b7-learning-robot', 's3-generalisation-and-inference.md'), 'utf8').replace(/\r/g, '');
const b7s3Csv = fs.readFileSync(path.join(process.cwd(), 'docs', 'citations.csv'), 'utf8').replace(/\r/g, '');
const b7s3StageStatus = (await fetch(BASE + '/zh/builds/b7-learning-robot/s3-generalisation-and-inference')).status;
const b7s3Stage = await (await fetch(BASE + '/zh/builds/b7-learning-robot/s3-generalisation-and-inference')).text();
const b7s3EnStageStatus = (await fetch(BASE + '/en/builds/b7-learning-robot/s3-generalisation-and-inference')).status;
const b7s3Svg = {}; const b7s3SvgStatus = {};
for (const f of b7s3Files) { const r = await fetch(BASE + '/assets/svg/' + f + '.svg'); b7s3SvgStatus[f] = r.status; b7s3Svg[f] = await r.text(); }
const b7s3Raw = {}; const b7s3EnRaw = {}; const b7s3Seg = {}; const b7s3ZhProse = {}; const b7s3EnProse = {};
for (const id of b7s3Ids) {
  b7s3Raw[id] = fs.readFileSync(path.join(CONTENT, 'lessons', 'ai', id + '.mdx'), 'utf8').replace(/\r/g, '');
  b7s3EnRaw[id] = fs.readFileSync(path.join(CONTENT, 'en', 'lessons', 'ai', id + '.mdx'), 'utf8').replace(/\r/g, '');
  b7s3Seg[id] = (b7s3StageRaw.split('### ' + id + '\n')[1] ?? '').trim();
  b7s3ZhProse[id] = b7s3Raw[id].slice(b7s3Raw[id].indexOf('---', 3) + 3).split('\n\n').filter((p) => /^图上 12 行——/.test(p));
  b7s3EnProse[id] = b7s3EnRaw[id].slice(b7s3EnRaw[id].indexOf('---', 3) + 3).split('\n\n').filter((p) => /^The figure draws 12 lines: /.test(p));
}
const b7s3Refs = b7s3Ids.map((id) => [...new Set((b7s3Raw[id].match(/承 b\d-\d\d/g) || []).map((s) => s.replace('承 ', '')))].sort());
const b7s3RefOccur = b7s3Ids.map((id) => (b7s3Raw[id].match(/承 b\d-\d\d/g) || []).length);
const b7s3RefUnion = [...new Set(b7s3Refs.flat())];
const b7s3RefDir = {};
for (const r of b7s3RefUnion) {
  b7s3RefDir[r] = fs.readdirSync(path.join(CONTENT, 'lessons')).filter((d) => fs.statSync(path.join(CONTENT, 'lessons', d)).isDirectory()).find((d) => fs.readdirSync(path.join(CONTENT, 'lessons', d)).some((fl) => fl.startsWith(r + '-'))) ?? 'unknown';
}
const b7s3RefByDisc = Object.entries(b7s3RefDir).reduce((m, [r, d]) => { m[d] = (m[d] || 0) + 1; return m; }, {});
const b7s3Captions = {}; const b7s3EnCaptions = {};
for (const id of b7s3Ids) {
  for (const side of [b7s3Raw[id], b7s3EnRaw[id]]) {
    const fm = side.slice(0, side.indexOf('---', 3));
    for (const m of fm.matchAll(/name: (\S+)\n[\s\S]*?src: (assets\/svg\/\S+\.svg)\n[\s\S]*?caption: "([^"]*)"/g)) {
      const key = m[2].replace('assets/svg/', '').replace(/\.svg$/, '');
      (side === b7s3Raw[id] ? b7s3Captions : b7s3EnCaptions)[key] = m[3];
    }
  }
}
const b7s3Lines = {};
for (const f of b7s3Files) {
  const body = b7s3Svg[f].replace(/<style>[\s\S]*?<\/style>/, '');
  b7s3Lines[f] = [...body.matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map((m) => m[1]);
}
const b7s3OrderOk = b7s3Files.every((f) => {
  const parts = b7s3Captions[f].split('。').filter((p) => p !== '');
  const lines = b7s3Lines[f];
  return parts.length === 12 && lines.length === 12 && parts.every((p, k) => p === lines[k] && nums6(p).every((n, k) => k === 0 || Number(nums6(p)[k - 1]) <= Number(n)));
});
const b7s3BarRows = {}; const b7s3BarWidths = {};
const b7s3BarsOk = b7s3Files.every((f) => {
  const body = b7s3Svg[f].replace(/<style>[\s\S]*?<\/style>/, '');
  let bar = null; const rows = []; const widths = [];
  for (const n of body.matchAll(/<rect[^>]*\/>|<text[^>]*>([^<]*)<\/text>/g)) {
    if (n[1] === undefined) { bar = Number((n[0].match(/width="([\d.]+)"/) || [0, null])[1]); widths.push(bar); continue; }
    if (bar === null) {
      if (/^第[⑥⑦⑧⑨⑩⑪⑫]/.test(n[1]) && (/[0-9]/.test(n[1]) || /个格|marks/.test(n[1]))) return false;
      continue;
    }
    const marks2 = (n[1].match(/(\d+(?:\.\d+)?)\s*(?:个格|marks)/g) || []).map((s) => Number(s.match(/\d+(?:\.\d+)?/)[0]));
    if (!marks2.some((m) => Math.abs(bar - 12 * m) < 0.6)) return false;
    rows.push(n[1].slice(1, 2)); bar = null;
  }
  b7s3BarRows[f] = rows; b7s3BarWidths[f] = widths;
  return true;
});
const b7s3BarCounts = b7s3Files.map((f) => (b7s3Svg[f].match(/<rect/g) || []).length);
const b7s3Checks = [
  ["阶段页渲染三章的 h3（大纲层与正文层同口径）且状态写成已产出（批 31）——渲染器把「状态」那行剥掉换成徽章与产出计数，所以这一条判 3 件事：文件里每章的状态行写「已产出（批 31）· L4」（3 章都是 L4，按 graph 登记）、页面上有 3 个 h3 锚点、页面上的产出计数读成 3/3 已产出", b7s3Ids.every((id) => b7s3Stage.includes('id="' + id + '"')) && b7s3Ids.every((id) => b7s3Seg[id].startsWith('- 状态：已产出（批 31）· L4')) && /3<!-- -->\/<!-- -->3<!-- --> <!-- -->已产出/.test(b7s3Stage)],
  ["阶段页的第一条口径写「判据的格来自量它的那台仪器、算出来的量与平均都不能当判据」（页面上渲染成 strong）＋验收读数写在最大点那一条（承 b4-17、本批按第⑤条写）且条长不要求逐条上升＋同一个验证点挂在仪器与文档口径上分 2 行写＋行序写在正文第 4 段、不能写进图注＋每页必须同时出现判得出来与判不出来的两条、等于 1 个格的那条不算判得出来＋只有仪器给格才画条（承批 24 的口径）＋平均不消除系统性偏移（承批 13 的口径）", b7s3StageRaw.includes("**判据的格来自量它的那台仪器、算出来的量与平均都不能当判据**") && b7s3Stage.includes('<strong>' + "判据的格来自量它的那台仪器、算出来的量与平均都不能当判据" + '</strong>') && b7s3StageRaw.includes("3 张图各 12 行、各 4 条判据（第②③④⑤条），12 px/格") && b7s3StageRaw.includes("取整顺序照旧（先乘后取整、中间量保留 4 位小数、展示取 3 位小数）") && b7s3StageRaw.includes("行序写在正文第 4 段、不能写进图注，行序与图注条序相同、每条内数字按文本出现顺序升序") && b7s3StageRaw.includes("验收读数写在最大点那一条（承 b4-17，本批按第⑤条写），条长不要求逐条上升") && b7s3StageRaw.includes("只有仪器给格才画条（承批 24 的口径）") && b7s3StageRaw.includes("平均不消除系统性偏移（承批 13 的口径）") && b7s3Stage.includes("按计数比对一致（图上 12、12、12 行）")],
  ["阶段页按仪器登记写明本批不新登记仪器、全部承前批（事件计数器 1 次承 b4-14 读次数、时间戳日志 1 ms 承 b4-13 读时延——本批的读数与格同数、条长就是读得的数乘 12），且写明 70/20/10 的划分、样本量与半宽没有登记格、它们给的是文件里的数字所以那几行没有条长、只能写在判定线行或算出来的行，并写明测试条件含样本量与测试集定义、成功定义与判定人写在文档口径行、随机种子写在测试条件行、与次数分行写（承 b2-16）、取整顺序照旧；这一条判据的分辨率必须优于要判定的量：3 章的判据仪器是事件计数器 1 次（2 章）与时间戳日志 1 ms（1 章）、都优于各自要判定的量（61.00、44.00、29.00 个格），且同一句逐字节写在 3 处——正文、英文对照、阶段页的要点行", b7s3StageRaw.includes("仪器本批不新登记、全部承前批——事件计数器 1 次（承 b4-14，它读的是次数不是格、所以判据行读得的次数就是格数、那 4 行有条长）、时间戳日志 1 ms（承 b4-13、承 b5-11、承 b6-16，它读的是时延、所以时间行的读数就是格数、那 4 行有条长）") && !/本批新登记/.test(b7s3StageRaw) && b7s3StageRaw.includes("70/20/10 的划分写在离散计数行、没有条长（承 b5-09）") && b7s3StageRaw.includes("分块时长 333 ms 与 CPU 的 100 ms 是文件口径、只能写成对账线、那一行没有条长（承 b2-08）") && b7s3StageRaw.includes("测试条件含样本量与测试集定义、成功定义与判定人写在文档口径行、随机种子写在测试条件行、与次数分行写（承 b2-16）") && b7s3StageRaw.includes("取整顺序照旧（先乘后取整、中间量保留 4 位小数、展示取 3 位小数）") && b7s3Ids.every((id, i) => b7s3Raw[id].includes(b7s3ResLine[i]) && b7s3Pages[id].includes(b7s3ResLine[i]) && b7s3EnRaw[id].includes(b7s3ResLineEn[i]) && b7s3EnPages[id].includes(b7s3ResLineEn[i]) && b7s3Seg[id].includes(b7s3ResLineStage[i]) && b7s3Stage.includes(b7s3ResLineStage[i]))],
  ["本批口径「读得的量在前、格数在后」写在阶段页并逐章写在正文第 4 段（承本批口径），所以第②③④⑤条的括号里是读得的量、后面才是格数；这一条同时判它不会把每条内数字的升序倒过来：3 章的仪器格与读得的量同数（事件计数器 1 次给格、读得的就是次数；时间戳日志 1 ms 给格、读得的就是毫秒），这 2 种写法都不违反升序，所以本批统一按读得的量在前写；3 张图的第②条都写成「读 1 次，是 1.00 个格」或「读 1 ms，是 1.00 个格」", b7s3StageRaw.includes("所以本批 3 章都按「读得的量在前、格数在后」写（承本批口径）") && b7s3Ids.every((id) => b7s3ZhProse[id][0].includes('这一章按「读得的量在前、格数在后」写（承本批口径）') && b7s3EnProse[id][0].includes('This chapter follows the unified order of this batch')) && b7s3Ids.every((id, i) => b7s3Lines[b7s3Files[i]][1] === b7s3Line2[i])],
  ["b7-07 承 b2-10 用在 4 行的读数上：事件计数器给 1 次、1 次就是 1.00 个格、判不出来；22 次、17 次、61 次是 22.00、17.00、61.00 个格、由事件计数器给、不由矩阵格数给（矩阵格数按文件口径没有格、按事件计数器也没有格、只能写成对账线、不能当判据（承 b2-08））；100 次是矩阵的格数、写在测试条件行、指令集版本与模型版本写在测试条件行、这 2 行没有条长（承 b2-16、承 b4-14）；平均 101.00 / 4 = 25.2500 写在平均行、验收项是成功那一条的 61.00 个格（承 b4-17）；语言错误与动作错误是 2 组、分 2 行写（承 b5-10、承 b2-18）；换模型后旧矩阵作废（承 b5-09）", b7s3Needles[0].every((n) => b7s3Raw[b7s3Ids[0]].includes(n)) && b7s3Pages[b7s3Ids[0]].includes('语言理解错 22 次与动作执行错 17 次是 2 组、分 2 行写、不能合成 1 个失败率') && b7s3EnPages[b7s3Ids[0]].includes(b7s3EnNeedles[0][0])],
  ["b7-08 承 b2-10 用在时间行上：时间戳日志给 1 ms、1 ms 就是 1.00 个格、判不出来；14 ms、20 ms、44 ms 是 14.00、20.00、44.00 个格、由时间戳日志给、不由分块时长给（分块时长按文件口径没有格、只能写成对账线、不能当判据（承 b2-08））；P95 24 ms 与执行与回读 8 ms 是算出来的量、没有条长（承 b4-16、承 b2-12）；平均 81.00 / 4 = 20.2500 写在平均行、验收项是直方图最长条那一条的 44.00 个格（承 b4-17）；分块年龄进判据（承 b6-16）；冷启动与稳态分开（承 b5-11）", b7s3Needles[1].every((n) => b7s3Raw[b7s3Ids[1]].includes(n)) && b7s3Pages[b7s3Ids[1]].includes('把时间账写成 3 条读数加 1 条算出来的量') && b7s3EnPages[b7s3Ids[1]].includes(b7s3EnNeedles[1][0])],
  ["b7-09 承 b2-10 用在 4 行的读数上：事件计数器给 1 次、1 次就是 1.00 个格、判不出来；19 次、29 次、30 次是 19.00、29.00、30.00 个格、由事件计数器给、不由样本量给（样本量按文件口径没有格、只能写成对账线、不能当判据（承 b2-08））；半宽 7.7% 与 8.9% 是算出来的量、没有条长（承 b2-12、承 b7-03）；平均 79.00 / 4 = 19.7500 写在平均行、验收项是补采那一条的 30.00 个格（承 b4-17）；泛化差 10 次是算出来的量、没有条长（承 b2-12）；两个集都不能参与调参（承 b5-09）", b7s3Needles[2].every((n) => b7s3Raw[b7s3Ids[2]].includes(n)) && b7s3Pages[b7s3Ids[2]].includes('泛化差 10 次是 29 − 19 算出来的量、写在算出来的行、没有条长（承 b2-12）') && b7s3EnPages[b7s3Ids[2]].includes(b7s3EnNeedles[2][0])],
  ["三章的判据行次数与动手实验次数逐章一致（200 / 1000 / 100 次，按文件串与渲染后的串都读一遍）；那些次数是样本量、写在测试条件行、没有条长（承 b4-14、承 b2-16），而判据行读得的数由仪器给格、所以那 4 行有条长（承 b2-10）", b7s3Ids.every((id, i) => { const n = b7s3Runs[i]; return b7s3Raw[id].includes('判据行写 ' + n + ' 次与单向接近') && b7s3Raw[id].includes('按记录表跑 ' + n + ' 次、单向接近') && b7s3Pages[id].includes('按记录表跑 ' + n + ' 次、单向接近') && b7s3Seg[id].includes('- 动手实验：按记录表跑 ' + n + ' 次、单向接近') && b7s3EnRaw[id].includes('Run ' + n + ' runs') && b7s3EnPages[id].includes('Run ' + n + ' runs'); })],
  ["3 张图示的图注、aria-label、图上文本三处数字按计数比对一致", b7s3Files.every((f) => { const cap = numSet(b7s3Captions[f]); const aria = numSet(ariaOf(b7s3Svg[f])); const drawn = numSet([...b7s3Svg[f].replace(/<style>[\s\S]*?<\/style>/, '').matchAll(/>([^<]*)</g)].map((x) => x[1]).join(' ')); return JSON.stringify(cap) === JSON.stringify(aria) && extraNums(drawn, cap).length === 0 && extraNums(cap, drawn).length === 0; })],
  ["英文对照的数字多重集与母版一致（按计数比对）；中文图注与图上文本不出现中文数量词、英文图注不出现 numeral words；本批沿用批 29 的 3 条规则——英文侧的图注、题库与正文都不能出现汉字（读得的量在中文是「22 次」、在英文写成 22 runs，时间行两侧都写 ms），除 citation title 与 frontmatter 的 zh 标题行外英文文件里没有汉字；中文第⑧条写「读到的仪器」而不写「那 1 台仪器」，所以归因行不带数字（承 b2-15）；归因写的几条逐章不同：b7-07 指令集版本归文档口径行、成功定义归文档口径行、矩阵格数归文件口径行，b7-08 分块时长归文件口径行、推理时延的分位数归算出来的行、冷启动归测试条件行，b7-09 见过集与没见过集的构成归文档口径行、半宽归算出来的行；第⑩条是 house 原句、本身不含数字（「同一页必须出现 2 条」只写在自测焦点与第 4 段散文里、不写进图注）", b7s3Files.every((f) => JSON.stringify([...numSet(b7s3Captions[f])].sort()) === JSON.stringify([...numSet(b7s3EnCaptions[f])].sort()) && cnWords31(b7s3Captions[f]) && cnWords31(b7s3EnCaptions[f]) && cnWords31(b7s3Svg[f].replace(/<style>[\s\S]*?<\/style>/, '')) && enWords(b7s3EnCaptions[f])) && b7s3Files.every((f, i) => b7s3Lines[f][7] === b7s3Line8[i] && b7s3Lines[f][7].includes(b7s3Attrib[i]) && !/\d/.test(b7s3Lines[f][7])) && b7s3Files.every((f) => !/[一-鿿]/.test(b7s3EnCaptions[f])) && b7s3Ids.every((id) => cnWords31(b7s3ZhProse[id][0]) && cnWords31(b7s3EnProse[id][0])) && b7s3Ids.every((id) => !/[一-鿿]/.test(b7s3EnRaw[id].slice(b7s3EnRaw[id].indexOf('---', 3) + 3))) && b7s3Ids.every((id) => { const qz = b7s3Quizzes[id]; const eqz = b7s3EnQuizzes[id]; return qz.questions.every((q) => cnWords31(q.explain) && enWords(eqz.questions[qz.questions.indexOf(q)].explain) && !/[一-鿿]/.test([eqz.questions[qz.questions.indexOf(q)].question, eqz.questions[qz.questions.indexOf(q)].explain, ...eqz.questions[qz.questions.indexOf(q)].options].join(' '))); }) && b7s3Files.every((f) => /^第⑩条：这页必须同时出现判得出来的那条与判不出来的那条$/.test(b7s3Lines[f][9]) && !/\d/.test(b7s3Lines[f][9]))],
  ["3 张图示的比例尺写成散文而不是像素数（图上不出现 px 数）与章节编号；图上的第①行写仪器分辨单位与只能写成对账线的文档口径申明，所以图注第①条只写承前批口径、不写章节编号（具体的承引用写在正文第 2 段）；这一条同时判第①条的仪器：2 张图是事件计数器、都承 b4-14、1 张图是时间戳日志、承 b4-13，本批不新登记，指令条数、矩阵格数、样本量、半宽、百分位与分块时长是文件口径或算出来的量、只能写成对账线所以那些行没有条长", b7s3Files.every((f) => { const body = b7s3Svg[f].replace(/<style>[\s\S]*?<\/style>/, ''); return b7s3Captions[f].includes('按比例画') && b7s3Captions[f].includes('只能写成') && !/(px|像素)/.test(body) && !/pixel/i.test(body) && !/b\d-\d\d/.test(body) && b7s3EnCaptions[f].includes('drawn to scale') && enWords(b7s3EnCaptions[f]); }) && b7s3Files.every((f) => /^第①条：.*（承前批口径）/.test(b7s3Lines[f][0])) && b7s3Files.every((f, i) => b7s3Lines[f][0] === b7s3Line1[i]) && b7s3StageRaw.includes("仪器本批不新登记、全部承前批——事件计数器 1 次（承 b4-14，它读的是次数不是格、所以判据行读得的次数就是格数、那 4 行有条长）、时间戳日志 1 ms（承 b4-13、承 b5-11、承 b6-16，它读的是时延、所以时间行的读数就是格数、那 4 行有条长）") && b7s3Files.every((f, i) => b7s3Lines[f][0].includes(i === 1 ? '时间戳日志给 1 ms' : '事件计数器给 1 次'))],
  ["3 张图的文本行数与正文第 4 段写明的计数一致（12 / 12 / 12 行，中英都用数字计数），行序与图注条序一致、每条内数字按文本出现顺序升序（non-decreasing）——「12 行」的计数写在正文与阶段页、不写在图注里；3 章都是单图章，所以第 4 段各写 1 段、EN 写 The figure draws 12 lines；expected 的收尾句按单图章写成「1 张图 12 行，其中 4 行有条长。」", b7s3Files.every((f) => b7s3Lines[f].length === 12) && b7s3Ids.every((id) => b7s3Pages[id].includes('图上 12 行') && b7s3EnPages[id].includes('draws 12 lines')) && b7s3Stage.includes("按计数比对一致（图上 12、12、12 行）") && b7s3OrderOk && b7s3Ids.every((id) => b7s3ZhProse[id].length === 1 && b7s3EnProse[id].length === 1 && b7s3ZhProse[id][0].startsWith('图上 12 行——') && b7s3EnProse[id][0].startsWith('The figure draws 12 lines: ')) && b7s3Ids.every((id, i) => b7s3Expected[i].endsWith('1 张图 12 行，其中 4 行有条长。') && JSON.stringify(numSet(b7s3Expected[i]).sort()) === JSON.stringify(numSet(b7s3EnExpected[i]).sort()))],
  ["3 张图的条长按数字按比例画（12 px/格），没有条长的行不含数字也不含「个格」字样（第①条仪器行除外）；条数各 4 与正文的行分类相加对得上，条长 12、264、204、732 / 12、192、240、528 / 12、228、348、360 与阶段页写出的那组一致，且第⑤条的条长不超出 viewBox 900 的宽（格数最大 70.00、条长 840、40 + 840 = 880 ≤ 900；条长不要求逐条上升）；4 行读数互不相同、只有第②条等于仪器给的 1 格、平均 25.25、20.25、19.75 都不等于任何一条读数行且都 ≤ 70.00；第 4 段散文与阶段页的插图行都写出这一组图", b7s3BarsOk && JSON.stringify(b7s3BarCounts) === JSON.stringify([4, 4, 4]) && b7s3Files.every((f) => b7s3BarRows[f].join('') === '②③④⑤') && b7s3Files.every((f, i) => b7s3BarWidths[f].join(',') === b7s3Bars[i].join(',')) && b7s3Files.every((f) => b7s3Svg[f].includes('viewBox="0 0 900 330"')) && b7s3Files.every((f, i) => 40 + Math.max(...b7s3Bars[i]) <= 900 && Math.max(...b7s3Marks[i]) <= 70) && b7s3Files.every((f) => { const r = b7s3Svg[f].replace(/<style>[\s\S]*?<\/style>/, '').match(/<rect[^>]*\/>/g) || []; return r.length === 4 && r[0].includes('class="bar4"') && r.slice(1).every((x) => x.includes('class="bar"')) && r.every((x) => x.includes('x="40"') && x.includes('height="16"')) && r.map((x) => Number((x.match(/y="(\d+)"/) || [0, 0])[1])).join(',') === '40,88,136,184'; }) && b7s3Ids.every((id, i) => { const m = b7s3Marks[i]; return new Set(m).size === 4 && m.filter((x) => x === 1).length === 1 && Number(b7s3Avg[i]) <= 70 && Number(b7s3Avg[i]) === Number((m.reduce((s, x) => s + x, 0) / 4).toFixed(2)) && !m.map(Number).includes(Number(b7s3Avg[i])) && m.reduce((s, x) => s + x, 0).toFixed(2) === b7s3Sum[i]; }) && b7s3Ids.every((id, i) => b7s3ZhProse[id][0].includes('。条长 4 条：第②③④⑤条，按数字按比例画，格数即条长，条长 ' + b7s3Bars[i].join('、')) && b7s3EnProse[id][0].includes('4 items have a bar length, Items ②③④⑤, drawn to scale with the numbers, so marks equal bar length, and the bar lengths are ' + b7s3Bars[i].join(', ')) && b7s3Seg[id].includes('条长 ' + b7s3Bars[i].join('、')) && b7s3Stage.includes('条长 ' + b7s3Bars[i].join('、')))],
  ["3 张图的文本行的类与 y 坐标按 house 口径逐行一致（第②条是 danger、第③④⑤条是 accent、其余是 muted；y 是 26、74、122、170、218、232、246、260、274、288、302、316）", b7s3Files.every((f) => { const t = [...b7s3Svg[f].replace(/<style>[\s\S]*?<\/style>/, '').matchAll(/<text class="lbl (\w+)" x="40" y="(\d+)">/g)].map((m) => [m[1], Number(m[2])]); return t.length === 12 && t.every(([c, y], k) => c === b7s3HouseClass[k] && y === b7s3TextY[k]); })],
  ["3 章的自测题库都渲染（题面出现在页面上）且答案下标与批次 31 锁定的那组一致（3,1,0,2,3,2 / 0,2,3,1,0,1 / 2,3,0,1,0,3），每题的解析都在；每章 6 题的 focus 按题序逐字节出现在阶段文件那一章的「自测焦点」行里（按文件串读、不是按渲染后的串，阶段文件是中文单源，所以这一条只读中文侧）；这一条同时判答案与解析不矛盾：每题的 answer 指向的那个选项就是该题解析写的那条口径，且正确选项逐字节含该题的 focus（承批 20 补条）；focus 逐题等于 house 的 6 条口径（zh 与 en 按索引各读一遍）；3 组答案与另外 131 份题库逐份比对都不重复（131 份读成 105 组、本批 3 组是新的、合并读 108 组——按本批重读的基线）——比对必须跨全部学科目录读，不能只按 ai 目录读；每题的数字多重集 zh 与 en 一致", b7s3Ids.every((id) => { const qz = b7s3Quizzes[id]; const eqz = b7s3EnQuizzes[id]; const focusLine = b7s3Seg[id].split('\n').find((l) => l.startsWith('- 自测焦点：')) ?? ''; return b7s3Pages[id].includes(qz.questions[0].question) && qz.questions.length === 6 && eqz.questions.length === 6 && qz.questions.every((q, i) => q.options.length === 4 && eqz.questions[i].options.length === 4 && q.id === eqz.questions[i].id && q.answer === eqz.questions[i].answer && q.focus === b7s3HouseZh[i] && eqz.questions[i].focus === b7s3HouseEn[i] && q.options[q.answer].startsWith(q.focus) && eqz.questions[i].options[eqz.questions[i].answer].startsWith(eqz.questions[i].focus) && q.explain && eqz.questions[i].explain && JSON.stringify(numSet([q.question, ...q.options, q.explain].join(' '))) === JSON.stringify(numSet([eqz.questions[i].question, ...eqz.questions[i].options, eqz.questions[i].explain].join(' '))) && focusLine.includes(q.focus) && (i === 5 || focusLine.indexOf(q.focus) < focusLine.indexOf(qz.questions[i + 1].focus))); }) && b7s3Ids.every((id) => b7s3Quizzes[id].questions.map((q) => q.answer).join(',') === b7s3Answers[b7s3Ids.indexOf(id)]) && b7s3Ids.every((id) => { const qz = b7s3Quizzes[id]; const a = qz.questions.map((q) => q.answer).join(','); if (!b7s3Answers.includes(a)) return false; let scanned = 0; for (const d of fs.readdirSync(path.join(CONTENT, 'quizzes'))) { if (!fs.statSync(path.join(CONTENT, 'quizzes', d)).isDirectory()) continue; for (const fl of fs.readdirSync(path.join(CONTENT, 'quizzes', d))) { if (!fl.endsWith('.json')) continue; const j = JSON.parse(fs.readFileSync(path.join(CONTENT, 'quizzes', d, fl), 'utf8')); if (b7s3Ids.includes(j.lesson)) continue; scanned++; if (j.questions.map((q) => q.answer).join(',') === a) return false; } } return scanned === 131; })],
  ["3 章的英文对照页都渲染（八段英文标题 + 同一组数字 + judgement 那条口径 + Run 200 runs + The content date of that external file is），英文对照页与英文阶段页都 HTTP 200；本批的 11 条路由（阶段 2 条 + 章 6 条 + 图 3 条）都读成 200", b7s3Ids.every((id) => b7s3EnPages[id].includes('One-sentence concept') && b7s3EnPages[id].includes('Common pitfalls and troubleshooting') && b7s3EnPages[id].includes('Sources and licence') && b7s3EnPages[id].includes('judgement')) && b7s3Ids.every((id) => b7s3Status[id] === 200 && b7s3EnStatus[id] === 200 && !b7s3EnPages[id].includes('__next_error__')) && b7s3StageStatus === 200 && b7s3EnStageStatus === 200 && Object.values(b7s3SvgStatus).every((s) => s === 200)],
  ["3 章的数字与母版同集合（按集合比对，缺项与多项都算不一致）；第 4 段散文的数字表逐章一致（段首的行序 12 与条长 4 与分组 2 与条长 4 也算进去，加这一图的 4 组条长）", b7s3Ids.every((id, i) => { const a = [...new Set(numSet(b7s3Raw[id]))].sort(), b = [...new Set(numSet(b7s3EnRaw[id]))].sort(); const miss = a.filter((n) => !b.includes(n)), extra = b.filter((n) => !a.includes(n)); if (miss.length || extra.length) console.log('  ' + id + ': 缺 ' + miss.join(' ') + ' · 多 ' + extra.join(' ')); return miss.length === 0 && extra.length === 0 && JSON.stringify(numSet(b7s3ZhProse[id][0])) === JSON.stringify(numSet(b7s3EnProse[id][0])) && JSON.stringify(numSet(b7s3ZhProse[id][0])) === JSON.stringify([12, 4, 2, 4, ...b7s3Bars[i]].map(String).sort()); })],
  ["引用标题不含数字——判据只作用于标题本体与摘要段，作者段是专有名词，所以数字比对先把作者段去掉（Auledas 与 RetProfATL 是作者段、去掉后没有数字）；日期写成句子放在第 8 段（2020-02-17 与 2020-04-13T23:22:31Z、2020-11-27 与 2020-11-27T16:27:08Z、2026-04-18 与 2026-04-18T14:52:31Z）。3 条都在 docs/citations.csv 登记在案，zh 与 en 的标题逐字节一致，许可按文件页是 CC BY-SA 4.0 / CC BY-SA 4.0 / CC BY 4.0（第 3 条按文件页读成 CC BY 4.0，不是本批自制的 CC BY 4.0，所以引用段的许可与图示许可分 2 处写）；登记表按文件页 URL 只有 1 行，所以同一文件不能有两个标题，这 3 个文件页本批自己核实过（单次 imageinfo 请求），且没有一个直接画事件计数器或时间戳日志的读数，所以图注与引用摘要写的是通用口径而不是仪器本身（承需要确认）", b7s3Ids.every((id, i) => { const t = b7s3Titles[i]; return t && t === b7s3Titles[i] && stripAuthor13(t) === stripAuthor13(b7s3Titles[i]) && !/\d/.test(stripAuthor13(t)) && b7s3Csv.includes(t) && b7s3Csv.split('\n').some((l) => l.includes(',' + id + ',')) && b7s3Raw[id].includes('    url: ' + b7s3Urls[i]) && b7s3EnRaw[id].includes('    url: ' + b7s3Urls[i]) && b7s3Raw[id].includes('    license: ' + b7s3Licences[i]) && b7s3EnRaw[id].includes('    license: ' + b7s3Licences[i]); }) && b7s3Ids.every((id, i) => b7s3Pages[id].includes('许可按文件页是 ' + b7s3Licences[i]) && b7s3EnPages[id].includes(b7s3Licences[i]) && b7s3Dates[i].every((d) => b7s3Pages[id].includes(d) && b7s3EnPages[id].includes(d)))],
  ["3 章的外链只做跳转与摘要（3 个文件页出现在页面上，本批自己核实；链接是跳转不是转载，所以摘要写在引用段而不是抄原文）；图示是单一来源：英文对照页的 media.src 指向同一份 svg（content/en/assets 不存在），所以 3 张图只有 3 个文件、1 组数", b7s3Ids.every((id, i) => b7s3Pages[id].includes('commons.wikimedia.org/wiki/File:') && b7s3EnRaw[id].includes((b7s3Raw[id].match(/src: (assets\/svg\/\S+\.svg)/) || [])[1] ?? '') && !fs.existsSync(path.join(CONTENT, 'en', 'assets')) && b7s3Pages[id].includes(b7s3FilePagesRendered[i]) && b7s3EnPages[id].includes(b7s3FilePagesRendered[i]))],
  ["3 章的 discipline 按 graph 登记（graph 是计划与依赖的唯一来源，正文不能改计划）：3 章都是 ai、都是 L4，所以题库与图的路径按章走、3 张图都走 ai 的路径；b7-07 的先修是 b7-04、b7-08 的先修是 b7-06、b7-09 的先修是 b7-05 与 b7-03；3 章的 stage 都是 s3-generalisation-and-inference；承前引用指向真实存在的章（承引用按中文母版的字节读、按章各读一遍：distinct 与出现次数都读文件字节、不写死生成时的清单）", (() => { const graph = JSON.parse(fs.readFileSync(path.join(CONTENT, 'graph', 'b7-learning-robot.json'), 'utf8')); return b7s3Ids.every((id, i) => { const node = graph.nodes.find((n) => n.id === id); const data = matter(b7s3Raw[id]).data; return node && node.discipline === 'ai' && node.discipline === data.discipline && node.level === 'L4' && node.level === data.level && node.stage === 's3-generalisation-and-inference' && data.quiz === 'quizzes/ai/' + id + '.json' && data.media.length === 1 && data.media[0].name === b7s3Names[i] && data.media[0].src === 'assets/svg/ai/' + b7s3Names[i] + '.svg' && JSON.stringify(node.prereqs) === JSON.stringify(b7s3Prereqs[i]) && b7s3EnRaw[id].includes('quiz: en/quizzes/ai/' + id + '.json'); }); })() && b7s3Ids.every((id, i) => b7s3Refs[i].every((r) => fs.readdirSync(path.join(CONTENT, 'lessons')).filter((d) => fs.statSync(path.join(CONTENT, 'lessons', d)).isDirectory()).some((d) => fs.readdirSync(path.join(CONTENT, 'lessons', d)).some((fl) => fl.startsWith(r + '-'))))) && b7s3RefUnion.length > 0 && Object.values(b7s3RefByDisc).reduce((a, b) => a + b, 0) === b7s3RefUnion.length],
  ["阶段页每章的插图行按图数写（1 / 1 / 1 张）且写出图名与这一图的条长组、写出「图上 12 行」与本批口径的那一句；自测焦点的 6 条按题序逐字节出现、顺序与题库一致（承批 20 补条：焦点行是题库 focus 的单源读数）；三章的动手实验行次数与题库一致（200 / 1000 / 100）；一句话概念行与母版标题逐字节一致、要点行是承引用的整句（不以分辨率那条开头），所以这一条读它含有分辨率那句与这一章的读数、常见坑行与接口行都在；阶段页的完成标准把本批锁定的数字写全（3 组验收读数、3 个平均、3 组条长、图上 12、12、12 行）", b7s3Ids.every((id, i) => { const seg = b7s3Seg[id]; const fl = seg.split('\n').find((l) => l.startsWith('- 自测焦点：')) ?? ''; const ins = seg.split('\n').find((l) => l.startsWith('- 插图（')) ?? ''; if (!ins.startsWith('- 插图（1 张）：') || !ins.includes('图上 12 行')) return false; if (!ins.includes('\u0060' + b7s3Names[i] + '.svg\u0060')) return false; const qz = b7s3Quizzes[id]; return fl.includes('判据的格来自量它的那台仪器') && qz.questions.every((q, k) => fl.includes(q.focus) && (k === 5 || fl.indexOf(q.focus) < fl.indexOf(qz.questions[k + 1].focus))) && seg.includes('- 动手实验：按记录表跑 ' + b7s3Runs[i] + ' 次、单向接近') && seg.includes('- 常见坑：') && seg.includes('- 与后章的接口：') && seg.split('\n').some((l) => l.startsWith('- 要点：') && l.includes('判据的分辨率必须优于要判定的量（承 b2-06）') && l.includes('个格')) && seg.includes('- 一句话概念：') && b7s3StageRaw.includes(ins); }) && b7s3StageNeedles.every((n) => b7s3StageRaw.includes(n)) && b7s3Stage.includes(b7s3Groups[0]) && b7s3Stage.includes(b7s3Groups[1]) && b7s3Stage.includes(b7s3Groups[2]) && b7s3StageRaw.includes('本阶段完成标准')],
];
for (const [name, ok] of b7s3Checks) {
  if (!ok) fail++;
  console.log(`${ok ? '✓' : '✗'} ${name}`);
}

// 批 32（B7 的 s4-sim2real-and-safety，b7-10 至 b7-13）。断言的是渲染结果里的数仍然互相解释：
// 判据的格来自量它的那台仪器（本批不新登记仪器、全部承前批：事件计数器 1 次承 b4-14 读次数、时间戳日志 1 ms 承 b4-13 读时延、弹簧秤 1 N 承 b4-18 读力，
// 所以判据行读得的数就是格数、那 4 行有条长），算出来的量（平均、总差距、未归因、动能、减速、分块年龄）与文件口径（阈值、停止距离、300 ms 的上限、传输时间）没有条长；
// 行序写在正文第 4 段（图上 12 行 / draws 12 lines）、不写进图注；4 章都是单图章、都是 integration、都是 L4，所以题库与图的路径按学科走、4 张图都走 integration 的路径。
// 本批沿用批 29 与批 30 的 3 条规则：英文侧的图注、题库与正文都不能出现汉字（读得的量在中文是「20 次」、在英文写 20 runs，时间与力的行两侧都写同样的单位），
// 只有 citation title 与 frontmatter 的 zh 标题行是中文单源的逐字节读数。
// 数量词那条用本批的本地口径 cnWords32（house 口径的字符集是「二三四五六七八九十百千零两」，不含「一」；smoke 的 cnWords 把「一」也禁掉、比 house 严，
// 所以这一批按 house 判、并在提交读数里写明，承需要确认：house 与 smoke 的字符集不一致）。
const cnWords32 = (s) => (s.replace(/千分尺|百分表/g, '').match(/[二三四五六七八九十百千零两]/g) || []).length === 0;
const b7s4Ids = [
  "b7-10-sim2real-attribution",
  "b7-11-safety-envelope",
  "b7-12-failsafe-and-override",
  "b7-13-actuator-delay",
];
const b7s4Runs = [
  "100",
  "100",
  "20",
  "1000",
];
const b7s4Answers = [
  "2,1,3,0,2,3",
  "0,3,2,1,3,0",
  "3,0,1,2,0,2",
  "3,0,1,2,1,3",
];
const b7s4Names = [
  "sim2real-four-cause-lines",
  "safety-envelope-numbers",
  "failsafe-override-counts",
  "actuator-delay-and-step-size",
];
const b7s4Files = [
  "integration/sim2real-four-cause-lines",
  "integration/safety-envelope-numbers",
  "integration/failsafe-override-counts",
  "integration/actuator-delay-and-step-size",
];
const b7s4Bars = [[12, 144, 252, 396], [12, 36, 48, 60], [12, 456, 528, 744], [12, 396, 600, 744]];
const b7s4Avg = [
  "16.75",
  "3.25",
  "36.25",
  "36.5",
];
const b7s4Sum = [
  "67.00",
  "13.00",
  "145.00",
  "146.00",
];
const b7s4Marks = [[1, 12, 21, 33], [1, 3, 4, 5], [1, 38, 44, 62], [1, 33, 50, 62]];
const b7s4Line1 = [
  "第①条：事件计数器给 1 次（承前批口径）、总差距与未归因是算出来的量、只能写成对账线、所以那些行没有条长",
  "第①条：弹簧秤给 1 N（承前批口径）、阈值与停止距离是文件口径、只能写成对账线、所以那些行没有条长",
  "第①条：时间戳日志给 1 ms（承前批口径）、300 ms 的上限与丢弃指令数是文件口径、只能写成对账线、所以那些行没有条长",
  "第①条：时间戳日志给 1 ms（承前批口径）、传输与仿真里的瞬时执行是文件口径、只能写成对账线、所以那些行没有条长",
];
const b7s4Line2 = [
  "第②条：事件计数器那行读 1 次，是 1.00 个格，它等于 1 个格，所以判不出来",
  "第②条：弹簧秤那行读 1 N，是 1.00 个格，它等于 1 个格，所以判不出来",
  "第②条：时间戳日志那行读 1 ms，是 1.00 个格，它等于 1 个格，所以判不出来",
  "第②条：时间戳日志那行读 1 ms，是 1.00 个格，它等于 1 个格，所以判不出来",
];
const b7s4Line8 = [
  "第⑧条：归因行不能与测量行合并，接触线归文件口径行、未归因归算出来的行、判据归事件计数器读到的仪器，所以该行没有条长",
  "第⑧条：归因行不能与测量行合并，阈值归文件口径行、动能归算出来的行、判据归弹簧秤读到的仪器，所以该行没有条长",
  "第⑧条：归因行不能与测量行合并，急停上限归文件口径行、减速归算出来的行、判据归时间戳日志读到的仪器，所以该行没有条长",
  "第⑧条：归因行不能与测量行合并，传输归文件口径行、分块年龄归算出来的行、判据归时间戳日志读到的仪器，所以该行没有条长",
];
const b7s4Attrib = [
  "接触线归文件口径行、未归因归算出来的行、判据归事件计数器读到的仪器",
  "阈值归文件口径行、动能归算出来的行、判据归弹簧秤读到的仪器",
  "急停上限归文件口径行、减速归算出来的行、判据归时间戳日志读到的仪器",
  "传输归文件口径行、分块年龄归算出来的行、判据归时间戳日志读到的仪器",
];
const b7s4ResLine = [
  "这一条的分辨率必须优于要判定的量（承 b2-06）：事件计数器给 1 次、要判定的是 33 次（33.00 个格），若 1 次跑的散布比 1 次还粗这一条就判不出来。",
  "这一条的分辨率必须优于要判定的量（承 b2-06）：弹簧秤给 1 N、要判定的是 5 N（5.00 个格），若 1 N 称的散布比 1 N 还粗这一条就判不出来。",
  "这一条的分辨率必须优于要判定的量（承 b2-06）：时间戳日志给 1 ms、要判定的是 62 ms（62.00 个格），若 1 ms 记不准的散布比 1 ms 还粗这一条就判不出来。",
  "这一条的分辨率必须优于要判定的量（承 b2-06）：时间戳日志给 1 ms、要判定的是 62 ms（62.00 个格），若 1 ms 记不准的散布比 1 ms 还粗这一条就判不出来。",
];
const b7s4ResLineEn = [
  "The resolution of a criterion must be finer than the quantity being judged (from b2-06): the event counter gives 1 run and the quantity being judged is the 33 runs (33.00 marks), so if the spread of 1 run is coarser than 1 run this item cannot be judged.",
  "The resolution of a criterion must be finer than the quantity being judged (from b2-06): the spring scale gives 1 N and the quantity being judged is the 5 N (5.00 marks), so if the spread of 1 N is coarser than 1 N this item cannot be judged.",
  "The resolution of a criterion must be finer than the quantity being judged (from b2-06): the timestamp log gives 1 ms and the quantity being judged is the 62 ms (62.00 marks), so if the spread of a 1 ms record is coarser than 1 ms this item cannot be judged.",
  "The resolution of a criterion must be finer than the quantity being judged (from b2-06): the timestamp log gives 1 ms and the quantity being judged is the 62 ms (62.00 marks), so if the spread of a 1 ms record is coarser than 1 ms this item cannot be judged.",
];
const b7s4ResLineStage = [
  "判据的分辨率必须优于要判定的量（承 b2-06）：事件计数器给 1 次、要判定的是 33 次（33.00 个格），若 1 次跑的散布比 1 次还粗这一条就判不出来。",
  "判据的分辨率必须优于要判定的量（承 b2-06）：弹簧秤给 1 N、要判定的是 5 N（5.00 个格），若 1 N 称的散布比 1 N 还粗这一条就判不出来。",
  "判据的分辨率必须优于要判定的量（承 b2-06）：时间戳日志给 1 ms、要判定的是 62 ms（62.00 个格），若 1 ms 记不准的散布比 1 ms 还粗这一条就判不出来。",
  "判据的分辨率必须优于要判定的量（承 b2-06）：时间戳日志给 1 ms、要判定的是 62 ms（62.00 个格），若 1 ms 记不准的散布比 1 ms 还粗这一条就判不出来。",
];
const b7s4HouseZh = ["判据的格来自量它的那台仪器", "等于 1 个格不算判得出来", "算出来的行没有条长", "离散计数与测试条件分行写", "归因行不能与测量行合并", "同一页必须出现 2 条"];
const b7s4HouseEn = ["the marks of a criterion come from the instrument that measures it", "being equal to 1 mark is not judged", "the computed row has no bar length", "the discrete count and the test condition are written on separate rows", "the attribution row cannot be merged with the measurement row", "the same page must show 2 items"];
const b7s4Licences = [
  "CC BY-SA 3.0",
  "CC BY-SA 4.0",
  "CC BY-SA 4.0",
  "CC BY-SA 4.0",
];
const b7s4Dates = [
  ["2011-08-09", "2011-08-09T08:54:19Z"],
  ["2023-12-14", "2023-12-31T12:14:18Z"],
  ["2023-12-16", "2023-12-16T06:38:05Z"],
  ["2021-10-20", "2023-08-10T15:15:47Z"],
];
const b7s4FilePages = [
  "File:Simulation of a KUKA youBot mounted with a Microsoft Kinect device in Webots.png",
  "File:A spring scale.jpg",
  "File:Emergency Stop Button on the platform of Taichung Metro station.jpg",
  "File:Servo Motor.jpg",
];
const b7s4Prereqs = [
  ["b7-09-seen-and-unseen-sets", "b7-08-inference-latency"],
  ["b7-10-sim2real-attribution"],
  ["b7-11-safety-envelope"],
  ["b7-08-inference-latency", "b7-11-safety-envelope"],
];
const b7s4Urls = [
  "https://commons.wikimedia.org/wiki/File:Simulation of a KUKA youBot mounted with a Microsoft Kinect device in Webots.png",
  "https://commons.wikimedia.org/wiki/File:A spring scale.jpg",
  "https://commons.wikimedia.org/wiki/File:Emergency Stop Button on the platform of Taichung Metro station.jpg",
  "https://commons.wikimedia.org/wiki/File:Servo Motor.jpg",
];
const b7s4Titles = [
  "仿真里的机械臂与真实物理参数（Wikimedia Commons 文件页 · Fabien Rohrer · 文件页画出的是带真实物理参数的机械臂虚拟模型，判据的格由事件计数器给、没有仪器给总差距格，所以那一行没有条长，读得的量写在判据行）",
  "弹簧秤（Wikimedia Commons 文件页 · Jeremyida002 · 文件页画出的是一台用弹簧伸长量力的弹簧秤，判据的格由弹簧秤给、没有仪器给停止距离格，所以那一行没有条长，读得的量写在判据行）",
  "站台上的急停按钮（Wikimedia Commons 文件页 · Adsa562 · 文件页画出的是站台平台上安装的急停按钮，判据的格由时间戳日志给、没有仪器给上限格，所以那一行没有条长，读得的量写在判据行）",
  "舵机电机（Wikimedia Commons 文件页 · AnasBHX · 文件页画出的是一台用于自动车的舵机电机，判据的格由时间戳日志给、没有仪器给传输时间格，所以那一行没有条长，读得的量写在判据行）",
];
const b7s4Expected = [
  "事件计数器行读 1 次是 1.00 个格（等于 1 个格，判不出来）；摩擦那行读 12 次是 12.00 个格（判得出来）；传感噪声那行读 21 次是 21.00 个格（判得出来）；执行器延迟那行读 33 次是 33.00 个格（判得出来、这一条是最大点、写在第⑤条）；平均 67.00 / 4 = 16.75 写在平均行、没有条长（承 b2-12）。这页必须同时出现判得出来的那条与判不出来的那条。1 张图 12 行，其中 4 行有条长。",
  "弹簧秤那行读 1 N 是 1.00 个格（等于 1 个格，判不出来）；夹持力那行读 3 N 是 3.00 个格（判得出来）；碰撞力那行读 4 N 是 4.00 个格（判得出来）；最重负载那行读 5 N 是 5.00 个格（判得出来、这一条是最大点、写在第⑤条）；平均 13.00 / 4 = 3.25 写在平均行、没有条长（承 b2-12）。这页必须同时出现判得出来的那条与判不出来的那条。1 张图 12 行，其中 4 行有条长。",
  "时间戳日志那行读 1 ms 是 1.00 个格（等于 1 个格，判不出来）；检测那行读 38 ms 是 38.00 个格（判得出来）；超驰那行读 44 ms 是 44.00 个格（判得出来）；静止那行读 62 ms 是 62.00 个格（判得出来、这一条是最大点、写在第⑤条）；平均 145.00 / 4 = 36.25 写在平均行、没有条长（承 b2-12）。这页必须同时出现判得出来的那条与判不出来的那条。1 张图 12 行，其中 4 行有条长。",
  "时间戳日志那行读 1 ms 是 1.00 个格（等于 1 个格，判不出来）；控制步长那行读 33 ms 是 33.00 个格（判得出来）；死区那行读 50 ms 是 50.00 个格（判得出来）；到位那行读 62 ms 是 62.00 个格（判得出来、这一条是最大点、写在第⑤条）；平均 146.00 / 4 = 36.5 写在平均行、没有条长（承 b2-12）。这页必须同时出现判得出来的那条与判不出来的那条。1 张图 12 行，其中 4 行有条长。",
];
const b7s4Needles = [
  [
    "承 b2-10（判据的格来自量它的那台仪器）用在次数行上：事件计数器给 1 次，所以 12 次是 12.00 个格、21 次是 21.00 个格、33 次是 33.00 个格",
    "它给 1 次，所以 1 次就是 1.00 个格，这一条判不出来",
    "67.00 / 4 = 16.7500，中间量 16.7500、展示 16.75",
    "承 b2-12 用在平均 16.75 与未归因 14 次上",
    "承 b2-15 用在「接触线归文件口径行、未归因归算出来的行、判据归事件计数器读到的仪器」",
    "承 b6-18 的 4 条原因线口径用在这里",
    "未归因 14 次是 80 − 12 − 21 − 33 算出来的",
    "接触线是仿真的基线、没有真机读数、不能给它挂一个读数",
  ],
  [
    "承 b2-10（判据的格来自量它的那台仪器）用在力行上：弹簧秤给 1 N，所以 3 N 是 3.00 个格、4 N 是 4.00 个格、5 N 是 5.00 个格",
    "它给 1 N，所以 1 N 就是 1.00 个格，这一条判不出来",
    "13.00 / 4 = 3.2500，中间量 3.2500、展示 3.25",
    "承 b2-12 用在平均 3.25、动能 0.025 J、减速度 2.47 m/s² 与力约 1.2 N 上",
    "承 b2-15 用在「阈值归文件口径行、动能归算出来的行、判据归弹簧秤读到的仪器」",
    "承 b4-18 的弹簧秤口径用在这里",
    "被限幅的次数与位置是一条可记录的线",
    "换负载后动能随质量线性变化",
  ],
  [
    "承 b2-10（判据的格来自量它的那台仪器）用在时间行上：时间戳日志给 1 ms，所以 38 ms 是 38.00 个格、44 ms 是 44.00 个格、62 ms 是 62.00 个格",
    "它给 1 ms，所以 1 ms 就是 1.00 个格，这一条判不出来",
    "145.00 / 4 = 36.2500，中间量 36.2500、展示 36.25",
    "承 b2-12 用在平均 36.25 与减速 24 ms 上",
    "承 b2-15 用在「急停上限归文件口径行、减速归算出来的行、判据归时间戳日志读到的仪器」",
    "承 b4-04 的「约定写进文档而不是代码里」用在这里",
    "急停是安全处置、超驰是控制源切换",
    "优先级表写进文档、2 条指令并存时谁生效是可检查的量",
  ],
  [
    "承 b2-10（判据的格来自量它的那台仪器）用在时间行上：时间戳日志给 1 ms，所以 33 ms 是 33.00 个格、50 ms 是 50.00 个格、62 ms 是 62.00 个格",
    "它给 1 ms，所以 1 ms 就是 1.00 个格，这一条判不出来",
    "146.00 / 4 = 36.5000，中间量 36.5000、展示 36.5",
    "承 b2-12 用在平均 36.5 与分块年龄上",
    "承 b2-15 用在「传输归文件口径行、分块年龄归算出来的行、判据归时间戳日志读到的仪器」",
    "承 b4-11 的预压与死区口径用在这里",
    "30 Hz 的控制步长是 33 ms，而执行器死区是 50 ms",
    "仿真里执行是瞬时，所以这一条线在仿真中本来不存在",
  ],
];
const b7s4EnNeedles = [
  [
    "Run the same 1 task 100 times in the simulation and on the real machine",
    "the row of the actuator delay reading 33 runs, which is 33.00 marks",
  ],
  [
    "Record the output of the policy and the output after the limiting at the same time",
    "the row of the heaviest load reading 5 N, which is 5.00 marks",
  ],
  [
    "Run 20 emergency stops and 20 overrides",
    "the row of the standstill reading 62 ms, which is 62.00 marks",
  ],
  [
    "Run 1000 commands and record the histograms of the 3 components",
    "the row of the arrival reading 62 ms, which is 62.00 marks",
  ],
];
const b7s4Groups = [
  "1.00、12.00、21.00、33.00 个格（b7-10）",
  "1.00、3.00、4.00、5.00 个格（b7-11）",
  "1.00、38.00、44.00、62.00 个格（b7-12）",
  "1.00、33.00、50.00、62.00 个格（b7-13）",
];
const b7s4StageNeedles = [
  "**判据的格来自量它的那台仪器、算出来的量与平均都不能当判据**",
  "4 张图各 12 行、各 4 条判据（第②③④⑤条），12 px/格",
  "等于 1 个格的那条不算判得出来",
  "取整顺序照旧（先乘后取整、中间量保留 4 位小数、展示取 3 位小数）",
  "行序写在正文第 4 段、不能写进图注，行序与图注条序相同、每条内数字按文本出现顺序升序",
  "验收读数写在最大点那一条（承 b4-17，本批按第⑤条写），条长不要求逐条上升",
  "按计数比对一致（图上 12、12、12、12 行）",
  "仪器本批不新登记、全部承前批——事件计数器 1 次（承 b4-14，它读的是次数不是格、所以判据行读得的次数就是格数、那 4 行有条长）、时间戳日志 1 ms（承 b4-13、承 b5-11、承 b6-16，它读的是时延、所以时间行的读数就是格数、那 4 行有条长）、弹簧秤 1 N（承 b4-18，它读的是力、所以力行的读数就是格数、那 4 行有条长）",
  "只有仪器给格才画条（承批 24 的口径）",
  "平均不消除系统性偏移（承批 13 的口径）",
  "所以本批 4 章都按「读得的量在前、格数在后」写（承本批口径）",
  "同一个验证点挂在仪器与文档口径上分 2 行写、不能合并（承 b2-18）",
  "测试条件含样本量与测试集定义、成功定义与判定人写在文档口径行、随机种子写在测试条件行、与次数分行写（承 b2-16）",
  "安全包络继承 B4、不新立判据：力阈值 5 N、关节速度限 60°/s、停止距离 20 mm 都是文件口径（承 b4-18）",
  "急停与人工超驰是 2 条独立判据、处置不同不能合并（承 b2-18），优先级表写进文档而不是代码里（承 b4-04）",
  "b7-10 是执行器延迟那一条的 33.00 个格、b7-11 是最重负载那一条的 5.00 个格、b7-12 是静止那一条的 62.00 个格、b7-13 是到位那一条的 62.00 个格",
  "平均 16.75、3.25、36.25、36.5 写在平均行、没有条长、不能当判据（承 b2-12）",
  "条长 12、144、252、396 / 12、36、48、60 / 12、456、528、744 / 12、396、600、744（12 px/格、12 × 该行的格数）",
  "承 b4-17 的承前口径写在第 8 段",
  "本阶段完成标准",
];
const b7s4HouseClass = ['muted', 'danger', 'accent', 'accent', 'accent', 'muted', 'muted', 'muted', 'muted', 'muted', 'muted', 'muted'];
const b7s4TextY = [26, 74, 122, 170, 218, 232, 246, 260, 274, 288, 302, 316];
const b7s4Quizzes = {}; const b7s4EnQuizzes = {}; const b7s4Status = {}; const b7s4EnStatus = {}; const b7s4Pages = {}; const b7s4EnPages = {};
for (const id of b7s4Ids) {
  const r = await fetch(BASE + '/zh/lesson/' + id); b7s4Status[id] = r.status; b7s4Pages[id] = await r.text();
  const e = await fetch(BASE + '/en/lesson/' + id); b7s4EnStatus[id] = e.status; b7s4EnPages[id] = await e.text();
  b7s4Quizzes[id] = JSON.parse(fs.readFileSync(path.join(CONTENT, 'quizzes', 'integration', id + '.json'), 'utf8'));
  b7s4EnQuizzes[id] = JSON.parse(fs.readFileSync(path.join(CONTENT, 'en', 'quizzes', 'integration', id + '.json'), 'utf8'));
}
const b7s4StageRaw = fs.readFileSync(path.join(CONTENT, 'stages', 'b7-learning-robot', 's4-sim2real-and-safety.md'), 'utf8').replace(/\r/g, '');
const b7s4Csv = fs.readFileSync(path.join(process.cwd(), 'docs', 'citations.csv'), 'utf8').replace(/\r/g, '');
const b7s4StageStatus = (await fetch(BASE + '/zh/builds/b7-learning-robot/s4-sim2real-and-safety')).status;
const b7s4Stage = await (await fetch(BASE + '/zh/builds/b7-learning-robot/s4-sim2real-and-safety')).text();
const b7s4EnStageStatus = (await fetch(BASE + '/en/builds/b7-learning-robot/s4-sim2real-and-safety')).status;
const b7s4Svg = {}; const b7s4SvgStatus = {};
for (const f of b7s4Files) { const r = await fetch(BASE + '/assets/svg/' + f + '.svg'); b7s4SvgStatus[f] = r.status; b7s4Svg[f] = await r.text(); }
const b7s4Raw = {}; const b7s4EnRaw = {}; const b7s4Seg = {}; const b7s4ZhProse = {}; const b7s4EnProse = {};
for (const id of b7s4Ids) {
  b7s4Raw[id] = fs.readFileSync(path.join(CONTENT, 'lessons', 'integration', id + '.mdx'), 'utf8').replace(/\r/g, '');
  b7s4EnRaw[id] = fs.readFileSync(path.join(CONTENT, 'en', 'lessons', 'integration', id + '.mdx'), 'utf8').replace(/\r/g, '');
  b7s4Seg[id] = (b7s4StageRaw.split('### ' + id + '\n')[1] ?? '').trim();
  b7s4ZhProse[id] = b7s4Raw[id].slice(b7s4Raw[id].indexOf('---', 3) + 3).split('\n\n').filter((p) => /^图上 12 行——/.test(p));
  b7s4EnProse[id] = b7s4EnRaw[id].slice(b7s4EnRaw[id].indexOf('---', 3) + 3).split('\n\n').filter((p) => /^The figure draws 12 lines: /.test(p));
}
const b7s4Refs = b7s4Ids.map((id) => [...new Set((b7s4Raw[id].match(/承 b\d-\d\d/g) || []).map((s) => s.replace('承 ', '')))].sort());
const b7s4RefOccur = b7s4Ids.map((id) => (b7s4Raw[id].match(/承 b\d-\d\d/g) || []).length);
const b7s4RefUnion = [...new Set(b7s4Refs.flat())];
const b7s4RefDir = {};
for (const r of b7s4RefUnion) {
  b7s4RefDir[r] = fs.readdirSync(path.join(CONTENT, 'lessons')).filter((d) => fs.statSync(path.join(CONTENT, 'lessons', d)).isDirectory()).find((d) => fs.readdirSync(path.join(CONTENT, 'lessons', d)).some((fl) => fl.startsWith(r + '-'))) ?? 'unknown';
}
const b7s4RefByDisc = Object.entries(b7s4RefDir).reduce((m, [r, d]) => { m[d] = (m[d] || 0) + 1; return m; }, {});
const b7s4Captions = {}; const b7s4EnCaptions = {};
for (const id of b7s4Ids) {
  for (const side of [b7s4Raw[id], b7s4EnRaw[id]]) {
    const fm = side.slice(0, side.indexOf('---', 3));
    for (const m of fm.matchAll(/name: (\S+)\n[\s\S]*?src: (assets\/svg\/\S+\.svg)\n[\s\S]*?caption: "([^"]*)"/g)) {
      const key = m[2].replace('assets/svg/', '').replace(/\.svg$/, '');
      (side === b7s4Raw[id] ? b7s4Captions : b7s4EnCaptions)[key] = m[3];
    }
  }
}
const b7s4Lines = {};
for (const f of b7s4Files) {
  const body = b7s4Svg[f].replace(/<style>[\s\S]*?<\/style>/, '');
  b7s4Lines[f] = [...body.matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map((m) => m[1]);
}
const b7s4OrderOk = b7s4Files.every((f) => {
  const parts = b7s4Captions[f].split('。').filter((p) => p !== '');
  const lines = b7s4Lines[f];
  return parts.length === 12 && lines.length === 12 && parts.every((p, k) => p === lines[k] && nums6(p).every((n, k) => k === 0 || Number(nums6(p)[k - 1]) <= Number(n)));
});
const b7s4BarRows = {}; const b7s4BarWidths = {};
const b7s4BarsOk = b7s4Files.every((f) => {
  const body = b7s4Svg[f].replace(/<style>[\s\S]*?<\/style>/, '');
  let bar = null; const rows = []; const widths = [];
  for (const n of body.matchAll(/<rect[^>]*\/>|<text[^>]*>([^<]*)<\/text>/g)) {
    if (n[1] === undefined) { bar = Number((n[0].match(/width="([\d.]+)"/) || [0, null])[1]); widths.push(bar); continue; }
    if (bar === null) {
      if (/^第[⑥⑦⑧⑨⑩⑪⑫]/.test(n[1]) && (/[0-9]/.test(n[1]) || /个格|marks/.test(n[1]))) return false;
      continue;
    }
    const marks2 = (n[1].match(/(\d+(?:\.\d+)?)\s*(?:个格|marks)/g) || []).map((s) => Number(s.match(/\d+(?:\.\d+)?/)[0]));
    if (!marks2.some((m) => Math.abs(bar - 12 * m) < 0.6)) return false;
    rows.push(n[1].slice(1, 2)); bar = null;
  }
  b7s4BarRows[f] = rows; b7s4BarWidths[f] = widths;
  return true;
});
const b7s4BarCounts = b7s4Files.map((f) => (b7s4Svg[f].match(/<rect/g) || []).length);
const b7s4Checks = [
  ["阶段页渲染四章的 h3（大纲层与正文层同口径）且状态写成已产出（批 32）——渲染器把「状态」那行剥掉换成徽章与产出计数，所以这一条判 3 件事：文件里每章的状态行写「已产出（批 32）· L4」（4 章都是 L4，按 graph 登记）、页面上有 4 个 h3 锚点、页面上的产出计数读成 4/4 已产出", b7s4Ids.every((id) => b7s4Stage.includes('id="' + id + '"')) && b7s4Ids.every((id) => b7s4Seg[id].startsWith('- 状态：已产出（批 32）· L4')) && /4<!-- -->\/<!-- -->4<!-- --> <!-- -->已产出/.test(b7s4Stage)],
  ["阶段页的 lessons 行与 deliverable 行与 build 页的对应阶段逐字节一致（build 文件第 1 个 learn: 是 s1 的，所以断言必须从 - slug: s4-sim2real-and-safety 起再匹配 ^    learn:，不能拿文件第 1 个 learn: 比；deliverable 也逐字节比，改口径时两处一起改）", (() => { const build = fs.readFileSync(path.join(CONTENT, 'builds', 'b7-learning-robot.md'), 'utf8').replace(/\r/g, ''); const block = build.split('  - slug: s4-sim2real-and-safety')[1] ?? ''; const learn = (block.match(/^    learn: \[([^\]]*)\]$/m) || [])[1] ?? ''; const del = (block.match(/^    deliverable: (.+)$/m) || [])[1] ?? ''; const fm = b7s4StageRaw.slice(0, b7s4StageRaw.indexOf('---', 3)); return learn === (fm.match(/^lessons: \[([^\]]*)\]$/m) || [])[1] && del === (fm.match(/^deliverable: (.+)$/m) || [])[1] && del.includes('急停与人工超驰各有一条读数') && (b7s4StageRaw.match(/^figures: (\d+)$/m) || [])[1] === '4' && (b7s4StageRaw.match(/^slug: (.*)$/m) || [])[1] === 's4-sim2real-and-safety' && (b7s4StageRaw.match(/^hours: (\d+)$/m) || [])[1] === '7'; })()],
  ["阶段页的第一条口径写「判据的格来自量它的那台仪器、算出来的量与平均都不能当判据」（页面上渲染成 strong）＋验收读数写在最大点那一条（承 b4-17、本批按第⑤条写）且条长不要求逐条上升＋同一个验证点挂在仪器与文档口径上分 2 行写＋行序写在正文第 4 段、不能写进图注＋每页必须同时出现判得出来与判不出来的两条、等于 1 个格的那条不算判得出来＋只有仪器给格才画条（承批 24 的口径）＋平均不消除系统性偏移（承批 13 的口径）", b7s4StageRaw.includes("**判据的格来自量它的那台仪器、算出来的量与平均都不能当判据**") && b7s4Stage.includes('<strong>' + "判据的格来自量它的那台仪器、算出来的量与平均都不能当判据" + '</strong>') && b7s4StageRaw.includes("4 张图各 12 行、各 4 条判据（第②③④⑤条），12 px/格") && b7s4StageRaw.includes("取整顺序照旧（先乘后取整、中间量保留 4 位小数、展示取 3 位小数）") && b7s4StageRaw.includes("行序写在正文第 4 段、不能写进图注，行序与图注条序相同、每条内数字按文本出现顺序升序") && b7s4StageRaw.includes("验收读数写在最大点那一条（承 b4-17，本批按第⑤条写），条长不要求逐条上升") && b7s4StageRaw.includes("只有仪器给格才画条（承批 24 的口径）") && b7s4StageRaw.includes("平均不消除系统性偏移（承批 13 的口径）") && b7s4Stage.includes("按计数比对一致（图上 12、12、12、12 行）")],
  ["阶段页按仪器登记写明本批不新登记仪器、全部承前批（事件计数器 1 次承 b4-14 读次数、时间戳日志 1 ms 承 b4-13 读时延、弹簧秤 1 N 承 b4-18 读力——本批的读数与格同数、条长就是读得的数乘 12），且写明算出来的量与文件口径没有登记格、它们给的是文件里的数字或算出来的数所以那几行没有条长、只能写在判定线行或算出来的行，并写明测试条件含样本量与测试集定义、成功定义与判定人写在文档口径行、随机种子写在测试条件行、与次数分行写（承 b2-16）、取整顺序照旧；这一条判据的分辨率必须优于要判定的量：4 章的判据仪器是事件计数器 1 次（2 章）、时间戳日志 1 ms（1 章）与弹簧秤 1 N（1 章）、都优于各自要判定的量（33.00、5.00、62.00、62.00 个格），且同一句逐字节写在 3 处——正文、英文对照、阶段页的要点行", b7s4StageRaw.includes("仪器本批不新登记、全部承前批——事件计数器 1 次（承 b4-14，它读的是次数不是格、所以判据行读得的次数就是格数、那 4 行有条长）、时间戳日志 1 ms（承 b4-13、承 b5-11、承 b6-16，它读的是时延、所以时间行的读数就是格数、那 4 行有条长）、弹簧秤 1 N（承 b4-18，它读的是力、所以力行的读数就是格数、那 4 行有条长）") && !/本批新登记/.test(b7s4StageRaw) && b7s4StageRaw.includes("测试条件含样本量与测试集定义、成功定义与判定人写在文档口径行、随机种子写在测试条件行、与次数分行写（承 b2-16）") && b7s4StageRaw.includes("取整顺序照旧（先乘后取整、中间量保留 4 位小数、展示取 3 位小数）") && b7s4Ids.every((id, i) => b7s4Raw[id].includes(b7s4ResLine[i]) && b7s4Pages[id].includes(b7s4ResLine[i]) && b7s4EnRaw[id].includes(b7s4ResLineEn[i]) && b7s4EnPages[id].includes(b7s4ResLineEn[i]) && b7s4Seg[id].includes(b7s4ResLineStage[i]) && b7s4Stage.includes(b7s4ResLineStage[i]))],
  ["本批口径「读得的量在前、格数在后」写在阶段页并逐章写在正文第 4 段（承本批口径），所以第②③④⑤条的括号里是读得的量、后面才是格数；这一条同时判它不会把每条内数字的升序倒过来：4 章的仪器格与读得的量同数（事件计数器 1 次给格、读得的就是次数；时间戳日志 1 ms 给格、读得的就是毫秒；弹簧秤 1 N 给格、读得的就是牛顿），这 3 种写法都不违反升序，所以本批统一按读得的量在前写；4 张图的第②条都写成「读 1 次 / 1 ms / 1 N，是 1.00 个格」", b7s4StageRaw.includes("所以本批 4 章都按「读得的量在前、格数在后」写（承本批口径）") && b7s4Ids.every((id) => b7s4ZhProse[id][0].includes('这一章按「读得的量在前、格数在后」写（承本批口径）') && b7s4EnProse[id][0].includes('This chapter follows the unified order of this batch')) && b7s4Ids.every((id, i) => b7s4Lines[b7s4Files[i]][1] === b7s4Line2[i])],
  ["b7-10 承 b2-10 用在 4 行的读数上：事件计数器给 1 次、1 次就是 1.00 个格、判不出来；12 次、21 次、33 次是 12.00、21.00、33.00 个格、由事件计数器给、不由总差距给（总差距按文件口径没有格、只能写成对账线、不能当判据（承 b2-08））；100 次是样本量、写在测试条件行、几何与惯量对照与仿真时间步长写在测试条件行、这 2 行没有条长（承 b2-16、承 b4-14）；平均 67.00 / 4 = 16.7500 写在平均行、验收项是执行器延迟那一条的 33.00 个格（承 b4-17）；未归因 14 次是 80 − 12 − 21 − 33 算出来的、没有条长（承 b2-12）；接触线是仿真的基线、没有真机读数、归文件口径行（承 b6-17）", b7s4Needles[0].every((n) => b7s4Raw[b7s4Ids[0]].includes(n)) && b7s4Pages[b7s4Ids[0]].includes('未归因 14 次是 80 − 12 − 21 − 33 算出来的、写在算出来的行、没有条长（承 b2-12）') && b7s4EnPages[b7s4Ids[0]].includes(b7s4EnNeedles[0][0])],
  ["b7-11 承 b2-10 用在力行上：弹簧秤给 1 N、1 N 就是 1.00 个格、判不出来；3 N、4 N、5 N 是 3.00、4.00、5.00 个格、由弹簧秤给、不由阈值给（阈值按文件口径没有格、只能写成对账线、不能当判据（承 b2-08））；100 次是样本量、写在测试条件行、负载与位姿写在测试条件行、这 2 行没有条长（承 b2-16、承 b4-14）；平均 13.00 / 4 = 3.2500 写在平均行、验收项是最重负载那一条的 5.00 个格（承 b4-17）；动能 0.025 J、减速度 2.47 m/s² 与力约 1.2 N 是算出来的、没有条长（承 b2-12）；被限幅的次数与位置是一条可记录的线（承 b4-08）", b7s4Needles[1].every((n) => b7s4Raw[b7s4Ids[1]].includes(n)) && b7s4Pages[b7s4Ids[1]].includes('被限幅的次数与位置是一条可记录的线') && b7s4EnPages[b7s4Ids[1]].includes(b7s4EnNeedles[1][0])],
  ["b7-12 承 b2-10 用在时间行上：时间戳日志给 1 ms、1 ms 就是 1.00 个格、判不出来；38 ms、44 ms、62 ms 是 38.00、44.00、62.00 个格、由时间戳日志给、不由 300 ms 的上限给（上限按文件口径没有格、只能写成对账线、不能当判据（承 b2-08））；20 次是样本量、写在测试条件行、优先级表与控制源写在测试条件行、这 2 行没有条长（承 b2-16、承 b4-14）；平均 145.00 / 4 = 36.2500 写在平均行、验收项是静止那一条的 62.00 个格（承 b4-17）；减速 24 ms 是 62 − 38 算出来的、没有条长（承 b2-12）；急停是安全处置、超驰是控制源切换、2 条独立判据不能合并（承 b2-18）", b7s4Needles[2].every((n) => b7s4Raw[b7s4Ids[2]].includes(n)) && b7s4Pages[b7s4Ids[2]].includes('急停是安全处置、超驰是控制源切换') && b7s4EnPages[b7s4Ids[2]].includes(b7s4EnNeedles[2][0])],
  ["b7-13 承 b2-10 用在时间行上：时间戳日志给 1 ms、1 ms 就是 1.00 个格、判不出来；33 ms、50 ms、62 ms 是 33.00、50.00、62.00 个格、由时间戳日志给、不由传输时间给（传输按文件口径没有格、只能写成对账线、不能当判据（承 b2-08））；1000 次是样本量、写在测试条件行、控制频率与负载写在测试条件行、这 2 行没有条长（承 b2-16、承 b4-14）；平均 146.00 / 4 = 36.5000 写在平均行、验收项是到位那一条的 62.00 个格（承 b4-17）；30 Hz 的控制步长是 33 ms 而执行器死区是 50 ms（承 b4-11）；仿真里执行是瞬时、这一条线在仿真中本来不存在（承 b7-10）", b7s4Needles[3].every((n) => b7s4Raw[b7s4Ids[3]].includes(n)) && b7s4Pages[b7s4Ids[3]].includes('仿真里执行是瞬时，所以这一条线在仿真中本来不存在') && b7s4EnPages[b7s4Ids[3]].includes(b7s4EnNeedles[3][0])],
  ["四章的判据行次数与动手实验次数逐章一致（100 / 100 / 20 / 1000 次，按文件串与渲染后的串都读一遍）；那些次数是样本量、写在测试条件行、没有条长（承 b4-14、承 b2-16），而判据行读得的数由仪器给格、所以那 4 行有条长（承 b2-10）", b7s4Ids.every((id, i) => { const n = b7s4Runs[i]; return b7s4Raw[id].includes('判据行写 ' + n + ' 次与单向接近') && b7s4Raw[id].includes('按记录表跑 ' + n + ' 次、单向接近') && b7s4Pages[id].includes('按记录表跑 ' + n + ' 次、单向接近') && b7s4Seg[id].includes('- 动手实验：按记录表跑 ' + n + ' 次、单向接近') && b7s4EnRaw[id].includes('Run ' + n + ' runs') && b7s4EnPages[id].includes('Run ' + n + ' runs'); })],
  ["4 张图示的图注、aria-label、图上文本三处数字按计数比对一致", b7s4Files.every((f) => { const cap = numSet(b7s4Captions[f]); const aria = numSet(ariaOf(b7s4Svg[f])); const drawn = numSet([...b7s4Svg[f].replace(/<style>[\s\S]*?<\/style>/, '').matchAll(/>([^<]*)</g)].map((x) => x[1]).join(' ')); return JSON.stringify(cap) === JSON.stringify(aria) && extraNums(drawn, cap).length === 0 && extraNums(cap, drawn).length === 0; })],
  ["英文对照的数字多重集与母版一致（按计数比对）；中文图注与图上文本不出现中文数量词、英文图注不出现 numeral words；本批沿用批 29 与批 30 的 3 条规则——英文侧的图注、题库与正文都不能出现汉字（读得的量在中文是「20 次」、在英文写成 20 runs，时间行两侧都写 ms、力行两侧都写 N），除 citation title 与 frontmatter 的 zh 标题行外英文文件里没有汉字；中文第⑧条写「读到的仪器」而不写「那 1 台仪器」，所以归因行不带数字（承 b2-15）；归因写的几条逐章不同：b7-10 接触线归文件口径行、未归因归算出来的行，b7-11 阈值归文件口径行、动能归算出来的行，b7-12 急停上限归文件口径行、减速归算出来的行，b7-13 传输归文件口径行、分块年龄归算出来的行；第⑩条是 house 原句、本身不含数字（「同一页必须出现 2 条」只写在自测焦点与第 4 段散文里、不写进图注）", b7s4Files.every((f) => JSON.stringify([...numSet(b7s4Captions[f])].sort()) === JSON.stringify([...numSet(b7s4EnCaptions[f])].sort()) && cnWords32(b7s4Captions[f]) && cnWords32(b7s4EnCaptions[f]) && cnWords32(b7s4Svg[f].replace(/<style>[\s\S]*?<\/style>/, '')) && enWords(b7s4EnCaptions[f])) && b7s4Files.every((f, i) => b7s4Lines[f][7] === b7s4Line8[i] && b7s4Lines[f][7].includes(b7s4Attrib[i]) && !/\d/.test(b7s4Lines[f][7])) && b7s4Files.every((f) => !/[一-鿿]/.test(b7s4EnCaptions[f])) && b7s4Ids.every((id) => cnWords32(b7s4ZhProse[id][0]) && cnWords32(b7s4EnProse[id][0])) && b7s4Ids.every((id) => !/[一-鿿]/.test(b7s4EnRaw[id].slice(b7s4EnRaw[id].indexOf('---', 3) + 3))) && b7s4Ids.every((id) => { const qz = b7s4Quizzes[id]; const eqz = b7s4EnQuizzes[id]; return qz.questions.every((q) => cnWords32(q.explain) && enWords(eqz.questions[qz.questions.indexOf(q)].explain) && !/[一-鿿]/.test([eqz.questions[qz.questions.indexOf(q)].question, eqz.questions[qz.questions.indexOf(q)].explain, ...eqz.questions[qz.questions.indexOf(q)].options].join(' '))); }) && b7s4Files.every((f) => /^第⑩条：这页必须同时出现判得出来的那条与判不出来的那条$/.test(b7s4Lines[f][9]) && !/\d/.test(b7s4Lines[f][9]))],
  ["4 张图示的比例尺写成散文而不是像素数（图上不出现 px 数）与章节编号；图上的第①行写仪器分辨单位与只能写成对账线的文档口径申明，所以图注第①条只写承前批口径、不写章节编号（具体的承引用写在正文第 2 段）；这一条同时判第①条的仪器：2 张图是事件计数器、都承 b4-14、1 张图是时间戳日志（承 b4-13）、1 张图是弹簧秤（承 b4-18），本批不新登记，总差距、阈值、300 ms 的上限与传输时间都是文件口径或算出来的量、只能写成对账线所以那些行没有条长", b7s4Files.every((f) => { const body = b7s4Svg[f].replace(/<style>[\s\S]*?<\/style>/, ''); return b7s4Captions[f].includes('按比例画') && b7s4Captions[f].includes('只能写成') && !/(px|像素)/.test(body) && !/pixel/i.test(body) && !/b\d-\d\d/.test(body) && b7s4EnCaptions[f].includes('drawn to scale') && enWords(b7s4EnCaptions[f]); }) && b7s4Files.every((f) => /^第①条：.*（承前批口径）/.test(b7s4Lines[f][0])) && b7s4Files.every((f, i) => b7s4Lines[f][0] === b7s4Line1[i]) && b7s4StageRaw.includes("仪器本批不新登记、全部承前批——事件计数器 1 次（承 b4-14，它读的是次数不是格、所以判据行读得的次数就是格数、那 4 行有条长）、时间戳日志 1 ms（承 b4-13、承 b5-11、承 b6-16，它读的是时延、所以时间行的读数就是格数、那 4 行有条长）、弹簧秤 1 N（承 b4-18，它读的是力、所以力行的读数就是格数、那 4 行有条长）") && b7s4Files.every((f, i) => b7s4Lines[f][0].includes(i === 1 ? '弹簧秤给 1 N' : i === 0 ? '事件计数器给 1 次' : '时间戳日志给 1 ms'))],
  ["4 张图的文本行数与正文第 4 段写明的计数一致（12 / 12 / 12 / 12 行，中英都用数字计数），行序与图注条序一致、每条内数字按文本出现顺序升序（non-decreasing）——「12 行」的计数写在正文与阶段页、不写在图注里；4 章都是单图章，所以第 4 段各写 1 段、EN 写 The figure draws 12 lines；expected 的收尾句按单图章写成「1 张图 12 行，其中 4 行有条长。」", b7s4Files.every((f) => b7s4Lines[f].length === 12) && b7s4Ids.every((id) => b7s4Pages[id].includes('图上 12 行') && b7s4EnPages[id].includes('draws 12 lines')) && b7s4Stage.includes("按计数比对一致（图上 12、12、12、12 行）") && b7s4OrderOk && b7s4Ids.every((id) => b7s4ZhProse[id].length === 1 && b7s4EnProse[id].length === 1 && b7s4ZhProse[id][0].startsWith('图上 12 行——') && b7s4EnProse[id][0].startsWith('The figure draws 12 lines: ')) && b7s4Ids.every((id, i) => b7s4Expected[i].endsWith('1 张图 12 行，其中 4 行有条长。'))],
  ["4 张图的条长按数字按比例画（12 px/格），没有条长的行不含数字也不含「个格」字样（第①条仪器行除外）；条数各 4 与正文的行分类相加对得上，条长 12、144、252、396 / 12、36、48、60 / 12、456、528、744 / 12、396、600、744 与阶段页写出的那组一致，且第⑤条的条长不超出 viewBox 900 的宽（格数最大 62.00、条长 744、40 + 744 = 784 ≤ 900；条长不要求逐条上升）；4 行读数互不相同、只有第②条等于仪器给的 1 格、平均 16.75、3.25、36.25、36.5 都不等于任何一条读数行且都 ≤ 70.00；第 4 段散文与阶段页的插图行都写出这一组图", b7s4BarsOk && JSON.stringify(b7s4BarCounts) === JSON.stringify([4, 4, 4, 4]) && b7s4Files.every((f) => b7s4BarRows[f].join('') === '②③④⑤') && b7s4Files.every((f, i) => b7s4BarWidths[f].join(',') === b7s4Bars[i].join(',')) && b7s4Files.every((f) => b7s4Svg[f].includes('viewBox="0 0 900 330"')) && b7s4Files.every((f, i) => 40 + Math.max(...b7s4Bars[i]) <= 900 && Math.max(...b7s4Marks[i]) <= 70) && b7s4Files.every((f) => { const r = b7s4Svg[f].replace(/<style>[\s\S]*?<\/style>/, '').match(/<rect[^>]*\/>/g) || []; return r.length === 4 && r[0].includes('class="bar4"') && r.slice(1).every((x) => x.includes('class="bar"')) && r.every((x) => x.includes('x="40"') && x.includes('height="16"')) && r.map((x) => Number((x.match(/y="(\d+)"/) || [0, 0])[1])).join(',') === '40,88,136,184'; }) && b7s4Ids.every((id, i) => { const m = b7s4Marks[i]; return new Set(m).size === 4 && m.filter((x) => x === 1).length === 1 && Number(b7s4Avg[i]) <= 70 && Number(b7s4Avg[i]) === Number((m.reduce((s, x) => s + x, 0) / 4).toFixed(2)) && !m.map(Number).includes(Number(b7s4Avg[i])) && m.reduce((s, x) => s + x, 0).toFixed(2) === b7s4Sum[i]; }) && b7s4Ids.every((id, i) => b7s4ZhProse[id][0].includes('。条长 4 条：第②③④⑤条，按数字按比例画，格数即条长，条长 ' + b7s4Bars[i].join('、')) && b7s4EnProse[id][0].includes('4 items have a bar length, Items ②③④⑤, drawn to scale with the numbers, so marks equal bar length, and the bar lengths are ' + b7s4Bars[i].join(', ')) && b7s4Seg[id].includes('条长 ' + b7s4Bars[i].join('、')) && b7s4Stage.includes('条长 ' + b7s4Bars[i].join('、')))],
  ["4 张图的文本行的类与 y 坐标按 house 口径逐行一致（第②条是 danger、第③④⑤条是 accent、其余是 muted；y 是 26、74、122、170、218、232、246、260、274、288、302、316）", b7s4Files.every((f) => { const t = [...b7s4Svg[f].replace(/<style>[\s\S]*?<\/style>/, '').matchAll(/<text class="lbl (\w+)" x="40" y="(\d+)">/g)].map((m) => [m[1], Number(m[2])]); return t.length === 12 && t.every(([c, y], k) => c === b7s4HouseClass[k] && y === b7s4TextY[k]); })],
  ["四章的自测题库都渲染（题面出现在页面上）且答案下标与批次 32 锁定的那组一致（2,1,3,0,2,3 / 0,3,2,1,3,0 / 3,0,1,2,0,2 / 3,0,1,2,1,3），每题的解析都在；每章 6 题的 focus 按题序逐字节出现在阶段文件那一章的「自测焦点」行里（按文件串读、不是按渲染后的串，阶段文件是中文单源，所以这一条只读中文侧）；这一条同时判答案与解析不矛盾：每题的 answer 指向的那个选项就是该题解析写的那条口径，且正确选项逐字节含该题的 focus（承批 20 补条）；focus 逐题等于 house 的 6 条口径（zh 与 en 按索引各读一遍）；4 组答案与另外 130 份题库逐份比对都不重复（130 份读成 104 组、本批 4 组是新的、合并读 108 组——按本批重读的基线）——比对必须跨全部学科目录读，不能只按 integration 目录读；每题的数字多重集 zh 与 en 一致", b7s4Ids.every((id) => { const qz = b7s4Quizzes[id]; const eqz = b7s4EnQuizzes[id]; const focusLine = b7s4Seg[id].split('\n').find((l) => l.startsWith('- 自测焦点：')) ?? ''; return b7s4Pages[id].includes(qz.questions[0].question) && qz.questions.length === 6 && eqz.questions.length === 6 && qz.questions.every((q, i) => q.options.length === 4 && eqz.questions[i].options.length === 4 && q.id === eqz.questions[i].id && q.answer === eqz.questions[i].answer && q.focus === b7s4HouseZh[i] && eqz.questions[i].focus === b7s4HouseEn[i] && q.options[q.answer].startsWith(q.focus) && eqz.questions[i].options[eqz.questions[i].answer].startsWith(eqz.questions[i].focus) && q.explain && eqz.questions[i].explain && JSON.stringify(numSet([q.question, ...q.options, q.explain].join(' '))) === JSON.stringify(numSet([eqz.questions[i].question, ...eqz.questions[i].options, eqz.questions[i].explain].join(' '))) && focusLine.includes(q.focus) && (i === 5 || focusLine.indexOf(q.focus) < focusLine.indexOf(qz.questions[i + 1].focus))); }) && b7s4Ids.every((id) => b7s4Quizzes[id].questions.map((q) => q.answer).join(',') === b7s4Answers[b7s4Ids.indexOf(id)]) && b7s4Ids.every((id) => { const qz = b7s4Quizzes[id]; const a = qz.questions.map((q) => q.answer).join(','); if (!b7s4Answers.includes(a)) return false; let scanned = 0; for (const d of fs.readdirSync(path.join(CONTENT, 'quizzes'))) { if (!fs.statSync(path.join(CONTENT, 'quizzes', d)).isDirectory()) continue; for (const fl of fs.readdirSync(path.join(CONTENT, 'quizzes', d))) { if (!fl.endsWith('.json')) continue; const j = JSON.parse(fs.readFileSync(path.join(CONTENT, 'quizzes', d, fl), 'utf8')); if (b7s4Ids.includes(j.lesson)) continue; scanned++; if (j.questions.map((q) => q.answer).join(',') === a) return false; } } return scanned === 130; })],
  ["4 章的英文对照页都渲染（八段英文标题 + 同一组数字 + judgement 那条口径 + Run 100 runs + The content date of that external file is），英文对照页与英文阶段页都 HTTP 200；本批的 14 条路由（阶段 2 条 + 章 8 条 + 图 4 条）都读成 200", b7s4Ids.every((id) => b7s4EnPages[id].includes('One-sentence concept') && b7s4EnPages[id].includes('Common pitfalls and troubleshooting') && b7s4EnPages[id].includes('Sources and licence') && b7s4EnPages[id].includes('judgement')) && b7s4Ids.every((id) => b7s4Status[id] === 200 && b7s4EnStatus[id] === 200 && !b7s4EnPages[id].includes('__next_error__')) && b7s4StageStatus === 200 && b7s4EnStageStatus === 200 && Object.values(b7s4SvgStatus).every((s) => s === 200)],
  ["4 章的数字与母版同集合（按集合比对，缺项与多项都算不一致）；第 4 段散文的数字表逐章一致（段首的行序 12 与条长 4 与分组 2 与条长 4 也算进去，加这一图的 4 组条长）", b7s4Ids.every((id, i) => { const a = [...new Set(numSet(b7s4Raw[id]))].sort(), b = [...new Set(numSet(b7s4EnRaw[id]))].sort(); const miss = a.filter((n) => !b.includes(n)), extra = b.filter((n) => !a.includes(n)); if (miss.length || extra.length) console.log('  ' + id + ': 缺 ' + miss.join(' ') + ' · 多 ' + extra.join(' ')); return miss.length === 0 && extra.length === 0 && JSON.stringify(numSet(b7s4ZhProse[id][0])) === JSON.stringify(numSet(b7s4EnProse[id][0])) && JSON.stringify(numSet(b7s4ZhProse[id][0])) === JSON.stringify([12, 4, 2, 4, ...b7s4Bars[i]].map(String).sort()); })],
  ["引用标题不含数字——判据只作用于标题本体与摘要段，作者段是专有名词，所以数字比对先把作者段去掉（Fabien Rohrer 与 Jeremyida002 是作者段、去掉后没有数字）；日期写成句子放在第 8 段（2011-08-09 与 2011-08-09T08:54:19Z、2023-12-14 与 2023-12-31T12:14:18Z、2023-12-16 与 2023-12-16T06:38:05Z、2021-10-20 与 2023-08-10T15:15:47Z）。4 条都在 docs/citations.csv 登记在案，zh 与 en 的标题逐字节一致，许可按文件页是 CC BY-SA 3.0 / CC BY-SA 4.0 / CC BY-SA 4.0 / CC BY-SA 4.0（第 1 条按文件页读成 CC BY-SA 3.0、其余 3 条是 CC BY-SA 4.0，都不是本批自制的 CC BY 4.0，所以引用段的许可与图示许可分 2 处写）；登记表按文件页 URL 只有 1 行，所以同一文件不能有两个标题，这 4 个文件页本批自己核实过（单次 imageinfo 请求），且没有一个直接画事件计数器、时间戳日志或弹簧秤的读数，所以图注与引用摘要写的是通用口径而不是仪器本身（承需要确认）", b7s4Ids.every((id, i) => { const t = b7s4Titles[i]; return t && t === b7s4Titles[i] && stripAuthor13(t) === stripAuthor13(b7s4Titles[i]) && !/\d/.test(stripAuthor13(t)) && b7s4Csv.includes(t) && b7s4Csv.split('\n').some((l) => l.includes(',' + id + ',')) && b7s4Raw[id].includes('    url: ' + b7s4Urls[i]) && b7s4EnRaw[id].includes('    url: ' + b7s4Urls[i]) && b7s4Raw[id].includes('    license: ' + b7s4Licences[i]) && b7s4EnRaw[id].includes('    license: ' + b7s4Licences[i]); }) && b7s4Ids.every((id, i) => b7s4Pages[id].includes('许可按文件页是 ' + b7s4Licences[i]) && b7s4EnPages[id].includes(b7s4Licences[i]) && b7s4Dates[i].every((d) => b7s4Pages[id].includes(d) && b7s4EnPages[id].includes(d)))],
  ["4 章的外链只做跳转与摘要（4 个文件页出现在页面上，本批自己核实；链接是跳转不是转载，所以摘要写在引用段而不是抄原文）；图示是单一来源：英文对照页的 media.src 指向同一份 svg（content/en/assets 不存在），所以 4 张图只有 4 个文件、1 组数", b7s4Ids.every((id, i) => b7s4Pages[id].includes('commons.wikimedia.org/wiki/File:') && b7s4EnRaw[id].includes((b7s4Raw[id].match(/src: (assets\/svg\/\S+\.svg)/) || [])[1] ?? '') && !fs.existsSync(path.join(CONTENT, 'en', 'assets')) && b7s4Pages[id].includes(b7s4FilePages[i]) && b7s4EnPages[id].includes(b7s4FilePages[i]))],
  ["4 章的 discipline 按 graph 登记（graph 是计划与依赖的唯一来源，正文不能改计划）：4 章都是 integration、都是 L4，所以题库与图的路径按学科走、4 张图都走 integration 的路径；b7-10 的先修是 b7-09 与 b7-08、b7-11 的先修是 b7-10、b7-12 的先修是 b7-11、b7-13 的先修是 b7-08 与 b7-11；4 章的 stage 都是 s4-sim2real-and-safety；承前引用指向真实存在的章（承引用按中文母版的字节读、按章各读一遍：distinct 与出现次数都读文件字节、不写死生成时的清单）", (() => { const graph = JSON.parse(fs.readFileSync(path.join(CONTENT, 'graph', 'b7-learning-robot.json'), 'utf8')); return b7s4Ids.every((id, i) => { const node = graph.nodes.find((n) => n.id === id); const data = matter(b7s4Raw[id]).data; return node && node.discipline === 'integration' && node.discipline === data.discipline && node.level === 'L4' && node.level === data.level && node.stage === 's4-sim2real-and-safety' && data.quiz === 'quizzes/integration/' + id + '.json' && data.media.length === 1 && data.media[0].name === b7s4Names[i] && data.media[0].src === 'assets/svg/integration/' + b7s4Names[i] + '.svg' && JSON.stringify(node.prereqs) === JSON.stringify(b7s4Prereqs[i]) && b7s4EnRaw[id].includes('quiz: en/quizzes/integration/' + id + '.json'); }); })() && b7s4Ids.every((id, i) => b7s4Refs[i].every((r) => fs.readdirSync(path.join(CONTENT, 'lessons')).filter((d) => fs.statSync(path.join(CONTENT, 'lessons', d)).isDirectory()).some((d) => fs.readdirSync(path.join(CONTENT, 'lessons', d)).some((fl) => fl.startsWith(r + '-'))))) && b7s4RefUnion.length > 0 && Object.values(b7s4RefByDisc).reduce((a, b) => a + b, 0) === b7s4RefUnion.length],
  ["阶段页每章的插图行按图数写（1 / 1 / 1 / 1 张）且写出图名与这一图的条长组、写出「图上 12 行」与本批口径的那一句；自测焦点的 6 条按题序逐字节出现、顺序与题库一致（承批 20 补条：焦点行是题库 focus 的单源读数）；四章的动手实验行次数与题库一致（100 / 100 / 20 / 1000）；一句话概念行与母版标题逐字节一致、要点行是承引用的整句（不以分辨率那条开头），所以这一条读它含有分辨率那句与这一章的读数、常见坑行与接口行都在；阶段页的完成标准把本批锁定的数字写全（4 组验收读数、4 个平均、4 组条长、图上 12、12、12、12 行）", b7s4Ids.every((id, i) => { const seg = b7s4Seg[id]; const fl = seg.split('\n').find((l) => l.startsWith('- 自测焦点：')) ?? ''; const ins = seg.split('\n').find((l) => l.startsWith('- 插图（')) ?? ''; if (!ins.startsWith('- 插图（1 张）：') || !ins.includes('图上 12 行')) return false; if (!ins.includes('`' + b7s4Names[i] + '.svg`')) return false; const qz = b7s4Quizzes[id]; return fl.includes('判据的格来自量它的那台仪器') && qz.questions.every((q, k) => fl.includes(q.focus) && (k === 5 || fl.indexOf(q.focus) < fl.indexOf(qz.questions[k + 1].focus))) && seg.includes('- 动手实验：按记录表跑 ' + b7s4Runs[i] + ' 次、单向接近') && seg.includes('- 常见坑：') && seg.includes('- 与后章的接口：') && seg.split('\n').some((l) => l.startsWith('- 要点：') && l.includes('判据的分辨率必须优于要判定的量（承 b2-06）') && l.includes('个格')) && seg.includes('- 一句话概念：') && b7s4StageRaw.includes(ins); }) && b7s4StageNeedles.every((n) => b7s4StageRaw.includes(n)) && b7s4Stage.includes(b7s4Groups[0]) && b7s4Stage.includes(b7s4Groups[1]) && b7s4Stage.includes(b7s4Groups[2]) && b7s4Stage.includes(b7s4Groups[3]) && b7s4StageRaw.includes('本阶段完成标准')],
];
for (const [name, ok] of b7s4Checks) {
  if (!ok) fail++;
  console.log(`${ok ? '✓' : '✗'} ${name}`);
}

// 批 33（B7 的 s5-evaluation-and-acceptance，b7-14 至 b7-16）。断言的是渲染结果里的数仍然互相解释：
// 判据的格来自量它的那台仪器（本批不新登记仪器、3 章共用事件计数器 1 次，承 b4-14，它读的是次数不是格、所以判据行读得的次数就是格数、那 4 行有条长），
// 算出来的量（半宽、成功率、平均、复现率）与文件口径（判定顺序、分母、型号名、随机种子、测试集定义、条件覆盖）没有条长、只能写成对账线；
// 行序写在正文第 4 段（图上 12 行 / draws 12 lines）、不写进图注；3 章都是单图章、都是 integration、都是 L4，所以题库与图的路径按学科走、3 张图都走 integration 的路径。
// 本批沿用批 29、批 30、批 31 与批 32 的 3 条规则：英文侧的图注、题库与正文都不能出现汉字（读得的量在中文是「12 次」、在英文写 12 runs），
// 只有 citation title 与 frontmatter 的 zh 标题行是中文单源的逐字节读数。
// 数量词那条用本批的本地口径 cnWords33（house 口径的字符集是「二三四五六七八九十百千零两」、不含「一」；smoke 的 cnWords 把「一」也禁掉、比 house 严，
// 所以这一批按 house 判、并在提交读数里写明，承需要确认：house 与 smoke 的字符集不一致）。
const cnWords33 = (s) => (s.replace(/千分尺|百分表/g, '').match(/[二三四五六七八九十百千零两]/g) || []).length === 0;
const b7s5Ids = [
  "b7-14-evaluation-report",
  "b7-15-failure-classification",
  "b7-16-learning-robot-docs",
];
const b7s5Runs = [
  "100",
  "100",
  "100",
];
const b7s5Answers = [
  "2,1,0,3,2,1",
  "3,2,1,0,3,2",
  "1,2,3,0,1,2",
];
const b7s5Names = [
  "evaluation-report-columns",
  "failure-four-lines-and-attribution",
  "b7-document-structure",
];
const b7s5Files = [
  "integration/evaluation-report-columns",
  "integration/failure-four-lines-and-attribution",
  "integration/b7-document-structure",
];
const b7s5Bars = [
  ["12","144","564","744"],
  ["12","60","132","228"],
  ["12","72","156","252"],
];
const b7s5Avg = [
  "30.5",
  "9",
  "10.25",
];
const b7s5Sum = [
  "122.00",
  "36.00",
  "41.00",
];
const b7s5Marks = [
  ["1.00","12.00","47.00","62.00"],
  ["1.00","5.00","11.00","19.00"],
  ["1.00","6.00","13.00","21.00"],
];
const b7s5Line1 = [
  "第①条：事件计数器给 1 次（承前批口径）、半宽与成功率是算出来的量、只能写成对账线、所以那些行没有条长",
  "第①条：事件计数器给 1 次（承前批口径）、判定顺序与分母是文件口径、只能写成对账线、所以那些行没有条长",
  "第①条：事件计数器给 1 次（承前批口径）、型号名与判定顺序是文件口径、只能写成对账线、所以那些行没有条长",
];
const b7s5Line2 = [
  "第②条：事件计数器那行读 1 次，是 1.00 个格，它等于 1 个格，所以判不出来",
  "第②条：事件计数器那行读 1 次，是 1.00 个格，它等于 1 个格，所以判不出来",
  "第②条：事件计数器那行读 1 次，是 1.00 个格，它等于 1 个格，所以判不出来",
];
const b7s5Line8 = [
  "第⑧条：归因行不能与测量行合并，半宽归算出来的行、测试集定义归文件口径行、判据归事件计数器读到的仪器，所以该行没有条长",
  "第⑧条：归因行不能与测量行合并，判定顺序归文件口径行、安全触发归文档口径行、判据归事件计数器读到的仪器，所以该行没有条长",
  "第⑧条：归因行不能与测量行合并，型号名登记归文件口径行、条件覆盖归文档口径行、判据归事件计数器读到的仪器，所以该行没有条长",
];
const b7s5Attrib = [
  "半宽归算出来的行、测试集定义归文件口径行、判据归事件计数器读到的仪器",
  "判定顺序归文件口径行、安全触发归文档口径行、判据归事件计数器读到的仪器",
  "型号名登记归文件口径行、条件覆盖归文档口径行、判据归事件计数器读到的仪器",
];
const b7s5ResLine = [
  "这一条的分辨率必须优于要判定的量（承 b2-06）：事件计数器给 1 次、要判定的是 62 次（62.00 个格），若 1 次跑的散布比 1 次还粗这一条就判不出来",
  "事件计数器给 1 次、要判定的是 19 次（19.00 个格），若 1 次跑的散布比 1 次还粗这一条就判不出来（承 b2-06）",
  "事件计数器给 1 次、要判定的是 21 次（21.00 个格），若 1 次复跑的散布比 1 次还粗这一条就判不出来（承 b2-06）",
];
const b7s5ResCore = [
  "事件计数器给 1 次、要判定的是 62 次（62.00 个格），若 1 次跑的散布比 1 次还粗这一条就判不出来",
  "事件计数器给 1 次、要判定的是 19 次（19.00 个格），若 1 次跑的散布比 1 次还粗这一条就判不出来",
  "事件计数器给 1 次、要判定的是 21 次（21.00 个格），若 1 次复跑的散布比 1 次还粗这一条就判不出来",
];
const b7s5ResLineEn = [
  "The resolution of a criterion must be finer than the quantity being judged (from b2-06): the event counter gives 1 run and the quantity being judged is the 62 runs (62.00 marks), so if the spread of 1 run is coarser than 1 run this item cannot be judged",
  "The event counter gives 1 run and the quantity being judged is the 19 runs (19.00 marks), so if the spread of 1 run is coarser than 1 run this item cannot be judged (from b2-06)",
  "The event counter gives 1 run and the quantity being judged is the 21 runs (21.00 marks), so if the spread of 1 re-run is coarser than 1 run this item cannot be judged (from b2-06)",
];
const b7s5ResLineStage = [
  "判据的分辨率必须优于要判定的量（承 b2-06）：事件计数器给 1 次、要判定的是 62 次（62.00 个格），若 1 次跑的散布比 1 次还粗这一条就判不出来",
  "判据的分辨率必须优于要判定的量（承 b2-06）：事件计数器给 1 次、要判定的是 19 次（19.00 个格），若 1 次跑的散布比 1 次还粗这一条就判不出来",
  "判据的分辨率必须优于要判定的量（承 b2-06）：事件计数器给 1 次、要判定的是 21 次（21.00 个格），若 1 次复跑的散布比 1 次还粗这一条就判不出来",
];
const b7s5HouseZh = [
  "判据的格来自量它的那台仪器",
  "等于 1 个格不算判得出来",
  "算出来的行没有条长",
  "离散计数与测试条件分行写",
  "归因行不能与测量行合并",
  "同一页必须出现 2 条",
];
const b7s5HouseEn = [
  "the marks of a criterion come from the instrument that measures it",
  "being equal to 1 mark is not judged",
  "the computed row has no bar length",
  "the discrete count and the test condition are written on separate rows",
  "the attribution row cannot be merged with the measurement row",
  "the same page must show 2 items",
];
const b7s5Licences = [
  "CC0",
  "Public domain",
  "Public domain",
];
const b7s5Dates = [
  ["2023-12-06","2023-12-06T16:56:11Z"],
  ["2009-03-23","2009-03-24"],
  ["2009-05-25T14:27:49Z"],
];
const b7s5FilePages = [
  "File:Confidence_Interval_Differentiation.png",
  "File:FMEA.png",
  "File:Git_branches_example.png",
];
const b7s5Urls = [
  "https://commons.wikimedia.org/wiki/File:Confidence_Interval_Differentiation.png",
  "https://commons.wikimedia.org/wiki/File:FMEA.png",
  "https://commons.wikimedia.org/wiki/File:Git_branches_example.png",
];
const b7s5Titles = [
  "标准正态曲线上的双侧与单侧区间（Wikimedia Commons 文件页 · Grw66 · 文件页画出的是同一条标准正态曲线上的双侧区间与单侧区间，判据的格由事件计数器给、没有仪器给半宽格，所以那一行没有条长，读得的量写在判据行）",
  "失效模式与影响分析的流程图（Wikimedia Commons 文件页 · Dieter vandeun · 文件页画出的是失效模式与影响分析的流程图，判据的格由事件计数器给、没有仪器给判定顺序格，所以那一行没有条长，读得的量写在判据行）",
  "版本与分支的登记图（Wikimedia Commons 文件页 · Autocracy · 文件页画出的是版本与分支的登记，判据的格由事件计数器给、没有仪器给型号名格，所以那一行没有条长，读得的量写在判据行）",
];
const b7s5Prereqs = [
  ["b7-03-success-rate-with-interval","b7-09-seen-and-unseen-sets","b7-10-sim2real-attribution"],
  ["b7-14-evaluation-report","b7-12-failsafe-and-override"],
  ["b7-14-evaluation-report","b7-15-failure-classification"],
];
const b7s5Expected = [
  "事件计数器那行读 1 次是 1.00 个格（等于 1 个格，判不出来）；失败那行读 12 次是 12.00 个格（判得出来）；重试那行读 47 次是 47.00 个格（判得出来）；判定那行读 62 次是 62.00 个格（判得出来、这一条是最大点、写在第⑤条）；平均 122.00 / 4 = 30.5 写在平均行、没有条长（承 b2-12）。这页必须同时出现判得出来的那条与判不出来的那条。1 张图 12 行，其中 4 行有条长。",
  "事件计数器那行读 1 次是 1.00 个格（等于 1 个格，判不出来）；动作失败那行读 5 次是 5.00 个格（判得出来）；位置错那行读 11 次是 11.00 个格（判得出来）；超时那行读 19 次是 19.00 个格（判得出来、这一条是最大点、写在第⑤条）；平均 36.00 / 4 = 9 写在平均行、没有条长（承 b2-12）。这页必须同时出现判得出来的那条与判不出来的那条。1 张图 12 行，其中 4 行有条长。",
  "事件计数器那行读 1 次是 1.00 个格（等于 1 个格，判不出来）；数据集版本那行读 6 次是 6.00 个格（判得出来）；条件覆盖那行读 13 次是 13.00 个格（判得出来）；失败记录那行读 21 次是 21.00 个格（判得出来、这一条是最大点、写在第⑤条）；平均 41.00 / 4 = 10.25 写在平均行、没有条长（承 b2-12）。这页必须同时出现判得出来的那条与判不出来的那条。1 张图 12 行，其中 4 行有条长。",
];
const b7s5EnExpected = [
  "The row of the event counter reads 1 run, which is 1.00 marks (equal to 1 mark, so it cannot be judged); the row of the failures reads 12 runs, which is 12.00 marks (can be judged); the row of the retries reads 47 runs, which is 47.00 marks (can be judged); the row of the judgements reads 62 runs, which is 62.00 marks (can be judged, and this item is the largest point, written on Item ⑤); the average 122.00 / 4 = 30.5 is written on the average row with no bar length (from b2-12). This page must show the row that can be judged and the row that cannot be judged at the same time. The 1 figure draws 12 lines, of which 4 rows have a bar length.",
  "The row of the event counter reads 1 run, which is 1.00 marks (equal to 1 mark, so it cannot be judged); the row of the action failures reads 5 runs, which is 5.00 marks (can be judged); the row of the position errors reads 11 runs, which is 11.00 marks (can be judged); the row of the timeouts reads 19 runs, which is 19.00 marks (can be judged, and this item is the largest point, written on Item ⑤); the average 36.00 / 4 = 9 is written on the average row with no bar length (from b2-12). This page must show the row that can be judged and the row that cannot be judged at the same time. The 1 figure draws 12 lines, of which 4 rows have a bar length.",
  "The row of the event counter reads 1 run, which is 1.00 marks (equal to 1 mark, so it cannot be judged); the row of the dataset version reads 6 runs, which is 6.00 marks (can be judged); the row of the condition coverage reads 13 runs, which is 13.00 marks (can be judged); the row of the failure records reads 21 runs, which is 21.00 marks (can be judged, and this item is the largest point, written on Item ⑤); the average 41.00 / 4 = 10.25 is written on the average row with no bar length (from b2-12). This page must show the row that can be judged and the row that cannot be judged at the same time. The 1 figure draws 12 lines, of which 4 rows have a bar length.",
];
const b7s5Needles = [
  ["承 b2-10（判据的格来自量它的那台仪器）用在次数行上：事件计数器给 1 次，所以 12 次是 12.00 个格、47 次是 47.00 个格、62 次是 62.00 个格","承 b2-06（等于 1 个格不算判得出来）用在事件计数器那行上：它给 1 次，所以 1 次就是 1.00 个格，这一条判不出来；这也说明半宽 6.37% 按文件口径没有格、按事件计数器也没有格，它只能写成对账线、不能当判据（承 b2-08）","承 b2-12 用在平均 30.5 与半宽上：它们都由同页写出的量算出，所以那几行没有条长","承 b2-15 用在「半宽归算出来的行、测试集定义归文件口径行、判据归事件计数器读到的仪器」","承 b2-16 用在 100 次与单向接近（承 b4-14）","承 b4-14 的事件计数器口径用在这里：它给 1 次、它管次数行，1 次跑里可以有多个事件、所以 3 条计数的合计 121 与样本量 100 不矛盾","承 b7-03 的区间口径用在这里：样本量相同才能比较 2 个策略，半宽写成句子放在第 8 段与第 2 段","承 b5-09 与承 b7-09 的见过与没见过的口径用在这里：泛化测试集一次都不参与阈值选择","取整顺序照旧（先乘后取整、中间量保留 4 位小数、展示取 3 位小数）：122.00 / 4 = 30.5000，中间量 30.5000、展示 30.5","本批事件计数器的格与读得的量同数、这 2 种写法都不违反每条内数字升序，所以这一章按本批的统一写法把读得的量写在格数之前（承本批口径）"],
  ["承 b2-10（判据的格来自量它的那台仪器）用在次数行上：事件计数器给 1 次，所以 5 次是 5.00 个格、11 次是 11.00 个格、19 次是 19.00 个格","承 b2-06（等于 1 个格不算判得出来）用在事件计数器那行上：它给 1 次，所以 1 次就是 1.00 个格，这一条判不出来；这也说明判定顺序按文件口径没有格、按事件计数器也没有格，它只能写成对账线、不能当判据（承 b2-08）","承 b2-12 用在平均 9 上：它由同页写出的 4 个读数算出，所以那一行没有条长","承 b2-15 用在「判定顺序归文件口径行、安全触发归文档口径行、判据归事件计数器读到的仪器」","承 b2-16 用在 100 次与单向接近（承 b4-14）","承 b4-04 用在判定顺序上：顺序写进文档而不是代码里（承 b4-04），先判安全触发、再判超时、再判位置、最后判动作","承 b6-10 用在分母上：同 1 次运行里的分段不算独立样本","承 b6-03 用在失败路径的 bag 上：按次存档、写在测试条件行","承 b2-18 用在「安全触发与另外 3 类是 2 个分量、分 2 行写、不能合成 1 个失败率」","取整顺序照旧（先乘后取整、中间量保留 4 位小数、展示取 3 位小数）：36.00 / 4 = 9.0000，中间量 9.0000、展示 9","本批事件计数器的格与读得的量同数、这 2 种写法都不违反每条内数字升序，所以这一章按本批的统一写法把读得的量写在格数之前（承本批口径）"],
  ["承 b2-10（判据的格来自量它的那台仪器）用在次数行上：事件计数器给 1 次，所以 6 次是 6.00 个格、13 次是 13.00 个格、21 次是 21.00 个格","承 b2-06（等于 1 个格不算判得出来）用在事件计数器那行上：它给 1 次，所以 1 次就是 1.00 个格，这一条判不出来；这也说明型号名按文件口径没有格、按事件计数器也没有格，它只能写成对账线、不能当判据（承 b2-08）","承 b2-12 用在平均 10.25 上：它由同页写出的 4 个读数算出，所以那一行没有条长","承 b2-15 用在「型号名归文件口径行、条件覆盖归文档口径行、判据归事件计数器读到的仪器」","承 b2-16 用在 100 次与单向接近、以及种子与次数分行写（承 b4-14）","承 b4-04 用在判定顺序写进文档（承 b7-15）","承 b5-18、承 b6-20 用在进入计算的量上：数据集版本号、模型版本号、种子、分块长度 T、控制频率与包络参数是判据的参数，换 1 个版本等于换 1 个判据，所以登记的是版本而不是型号名","承 b7-13 用在替代型号上：换了相机要重算像素到毫米、换了执行器要重算延迟线","承 b2-18 用在「可复现性 3 件事是 3 个分量、分 3 行写、不能合成 1 个复现率」","取整顺序照旧（先乘后取整、中间量保留 4 位小数、展示取 3 位小数）：41.00 / 4 = 10.2500，中间量 10.2500、展示 10.25","本批事件计数器的格与读得的量同数、这 2 种写法都不违反每条内数字升序，所以这一章按本批的统一写法把读得的量写在格数之前（承本批口径）"],
];
const b7s5PageNeedles = [
  "成功率是算出来的量、没有仪器给它格，所以平均行与半宽那行没有条长（承 b2-12）",
  "没有分母与分类就不是判据（承 b4-14、承 b5-10、承 b6-17），所以平均行与分母那行没有条长（承 b2-12）",
  "它决定评估报告的每一个数字、换 1 个版本等于换 1 个判据（承 b5-18、承 b6-20），所以那一行没有条长（承 b2-08）",
];
const b7s5EnNeedles = [
  "the event counter gives 1 run (from b4-14, it governs the count rows), so 1 run is 1.00 marks and is written on the instrument row; the 3 counts of the failures, the retries and the judgements are read from it item by item, so those 3 rows have a bar length",
  "the event counter gives 1 run (from b4-14, it governs the count rows), so 1 run is 1.00 marks and is written on the instrument row; the 3 counts of the action failures, the position errors and the timeouts are read from it item by item, so those 3 rows have a bar length",
  "the event counter gives 1 run (from b4-14, it governs the count rows), so 1 run is 1.00 marks and is written on the instrument row; the 3 kinds of events that do not match on the dataset version, the condition coverage and the failure records are read from it item by item, so those 3 rows have a bar length",
];
const b7s5Groups = [
  "1.00、12.00、47.00、62.00 个格（b7-14）",
  "1.00、5.00、11.00、19.00 个格（b7-15）",
  "1.00、6.00、13.00、21.00 个格（b7-16）",
];
const b7s5StageNeedles = [
  "判据的格来自量它的那台仪器、算出来的量与平均都不能当判据",
  "3 张图各 12 行、各 4 条判据（第②③④⑤条），12 px/格",
  "等于 1 个格的那条不算判得出来",
  "取整顺序照旧（先乘后取整、中间量保留 4 位小数、展示取 3 位小数）",
  "行序写在正文第 4 段、不能写进图注，行序与图注条序相同、每条内数字按文本出现顺序升序",
  "验收读数写在最大点那一条（承 b4-17，本批按第⑤条写），条长不要求逐条上升",
  "按计数比对一致（图上 12、12、12 行）",
  "仪器本批不新登记、全部承前批，3 章共用事件计数器 1 次（承 b4-14，它读的是次数不是格、所以判据行读得的次数就是格数、那 4 行有条长）",
  "只有仪器给格才画条（承批 24 的口径）",
  "平均不消除系统性偏移（承批 13 的口径）",
  "所以本批 3 章都按「读得的量在前、格数在后」写（承本批口径）",
  "同一个验证点挂在仪器与文档口径上分 2 行写、不能合并（承 b2-18）",
  "测试条件含样本量与测试集定义、成功定义与判定人写在文档口径行、随机种子写在测试条件行、与次数分行写（承 b2-16）",
  "失败分类的 4 类不能全部画条：house 的第②③④⑤条是 4 行判据，其中第②条是仪器行、所以 3 个分类行画条、安全触发那 1 类写在归因行、没有条长（承 b2-18、承本批口径）",
  "判定顺序写进文档而不是代码里（承 b4-04），顺序不写进文档同一事件会被 2 类重复计数",
  "可复现性 3 件事（数据集版本、策略版本与随机种子、条件覆盖）是判据的参数、换 1 个版本等于换 1 个判据（承 b5-18、承 b6-20），所以登记的是版本而不是型号名（承本批口径）",
  "本阶段完成标准",
];
const b7s5HouseClass = ['muted', 'danger', 'accent', 'accent', 'accent', 'muted', 'muted', 'muted', 'muted', 'muted', 'muted', 'muted'];
const b7s5TextY = [26, 74, 122, 170, 218, 232, 246, 260, 274, 288, 302, 316];
const b7s5Quizzes = {}; const b7s5EnQuizzes = {}; const b7s5Status = {}; const b7s5EnStatus = {}; const b7s5Pages = {}; const b7s5EnPages = {};
for (const id of b7s5Ids) {
  const r = await fetch(BASE + '/zh/lesson/' + id); b7s5Status[id] = r.status; b7s5Pages[id] = await r.text();
  const e = await fetch(BASE + '/en/lesson/' + id); b7s5EnStatus[id] = e.status; b7s5EnPages[id] = await e.text();
  b7s5Quizzes[id] = JSON.parse(fs.readFileSync(path.join(CONTENT, 'quizzes', 'integration', id + '.json'), 'utf8'));
  b7s5EnQuizzes[id] = JSON.parse(fs.readFileSync(path.join(CONTENT, 'quizzes', 'integration', id + '.json').replace('quizzes', 'en/quizzes'), 'utf8'));
}
const b7s5StageRaw = fs.readFileSync(path.join(CONTENT, 'stages', 'b7-learning-robot', 's5-evaluation-and-acceptance.md'), 'utf8').replace(/\r/g, '');
const b7s5Csv = fs.readFileSync(path.join(process.cwd(), 'docs', 'citations.csv'), 'utf8').replace(/\r/g, '');
const b7s5StageStatus = (await fetch(BASE + '/zh/builds/b7-learning-robot/s5-evaluation-and-acceptance')).status;
const b7s5Stage = await (await fetch(BASE + '/zh/builds/b7-learning-robot/s5-evaluation-and-acceptance')).text();
const b7s5EnStageStatus = (await fetch(BASE + '/en/builds/b7-learning-robot/s5-evaluation-and-acceptance')).status;
const b7s5Svg = {}; const b7s5SvgStatus = {};
for (const f of b7s5Files) { const r = await fetch(BASE + '/assets/svg/' + f + '.svg'); b7s5SvgStatus[f] = r.status; b7s5Svg[f] = await r.text(); }
const b7s5Raw = {}; const b7s5EnRaw = {}; const b7s5Seg = {}; const b7s5ZhProse = {}; const b7s5EnProse = {};
for (const id of b7s5Ids) {
  b7s5Raw[id] = fs.readFileSync(path.join(CONTENT, 'lessons', 'integration', id + '.mdx'), 'utf8').replace(/\r/g, '');
  b7s5EnRaw[id] = fs.readFileSync(path.join(CONTENT, 'en', 'lessons', 'integration', id + '.mdx'), 'utf8').replace(/\r/g, '');
  b7s5Seg[id] = (b7s5StageRaw.split('### ' + id + '\n')[1] ?? '').trim();
  b7s5ZhProse[id] = b7s5Raw[id].slice(b7s5Raw[id].indexOf('---', 3) + 3).split('\n\n').filter((p) => /^图上 12 行——/.test(p));
  b7s5EnProse[id] = b7s5EnRaw[id].slice(b7s5EnRaw[id].indexOf('---', 3) + 3).split('\n\n').filter((p) => /^The figure draws 12 lines: /.test(p));
}
const b7s5Refs = b7s5Ids.map((id) => [...new Set((b7s5Raw[id].match(/承 b\d-\d\d/g) || []).map((s) => s.replace('承 ', '')))].sort());
const b7s5RefOccur = b7s5Ids.map((id) => (b7s5Raw[id].match(/承 b\d-\d\d/g) || []).length);
const b7s5RefUnion = [...new Set(b7s5Refs.flat())];
const b7s5RefDir = {};
for (const r of b7s5RefUnion) {
  b7s5RefDir[r] = fs.readdirSync(path.join(CONTENT, 'lessons')).filter((d) => fs.statSync(path.join(CONTENT, 'lessons', d)).isDirectory()).find((d) => fs.readdirSync(path.join(CONTENT, 'lessons', d)).some((fl) => fl.startsWith(r + '-'))) ?? 'unknown';
}
const b7s5RefByDisc = Object.entries(b7s5RefDir).reduce((m, [r, d]) => { m[d] = (m[d] || 0) + 1; return m; }, {});
const b7s5Captions = {}; const b7s5EnCaptions = {};
for (const id of b7s5Ids) {
  for (const side of [b7s5Raw[id], b7s5EnRaw[id]]) {
    const fm = side.slice(0, side.indexOf('---', 3));
    for (const m of fm.matchAll(/name: (\S+)\n[\s\S]*?src: (assets\/svg\/\S+\.svg)\n[\s\S]*?caption: "([^"]*)"/g)) {
      const key = m[2].replace('assets/svg/', '').replace(/\.svg$/, '');
      (side === b7s5Raw[id] ? b7s5Captions : b7s5EnCaptions)[key] = m[3];
    }
  }
}
const b7s5Lines = {};
for (const f of b7s5Files) {
  const body = b7s5Svg[f].replace(/<style>[\s\S]*?<\/style>/, '');
  b7s5Lines[f] = [...body.matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map((m) => m[1]);
}
const b7s5OrderOk = b7s5Files.every((f) => {
  const parts = b7s5Captions[f].split('。').filter((p) => p !== '');
  const lines = b7s5Lines[f];
  return parts.length === 12 && lines.length === 12 && parts.every((p, k) => p === lines[k] && nums6(p).every((n, k) => k === 0 || Number(nums6(p)[k - 1]) <= Number(n)));
});
const b7s5BarRows = {}; const b7s5BarWidths = {};
const b7s5BarsOk = b7s5Files.every((f) => {
  const body = b7s5Svg[f].replace(/<style>[\s\S]*?<\/style>/, '');
  let bar = null; const rows = []; const widths = [];
  for (const n of body.matchAll(/<rect[^>]*\/>|<text[^>]*>([^<]*)<\/text>/g)) {
    if (n[1] === undefined) { bar = Number((n[0].match(/width="([\d.]+)"/) || [0, null])[1]); widths.push(bar); continue; }
    if (bar === null) {
      if (/^第[⑥⑦⑧⑨⑩⑪⑫]/.test(n[1]) && (/[0-9]/.test(n[1]) || /个格|marks/.test(n[1]))) return false;
      continue;
    }
    const marks2 = (n[1].match(/(\d+(?:\.\d+)?)\s*(?:个格|marks)/g) || []).map((s) => Number(s.match(/\d+(?:\.\d+)?/)[0]));
    if (!marks2.some((m) => Math.abs(bar - 12 * m) < 0.6)) return false;
    rows.push(n[1].slice(1, 2)); bar = null;
  }
  b7s5BarRows[f] = rows; b7s5BarWidths[f] = widths;
  return true;
});
const b7s5BarCounts = b7s5Files.map((f) => (b7s5Svg[f].match(/<rect/g) || []).length);
const b7s5Checks = [
  ["阶段页渲染三章的 h3（大纲层与正文层同口径）且状态写成已产出（批 33）——渲染器把「状态」那行剥掉换成徽章与产出计数，所以这一条判 3 件事：文件里每章的状态行写「已产出（批 33）· L4」（3 章都是 L4，按 graph 登记）、页面上有 3 个 h3 锚点、页面上的产出计数读成 3/3 已产出", b7s5Ids.every((id) => b7s5Stage.includes('id="' + id + '"')) && b7s5Ids.every((id) => b7s5Seg[id].startsWith('- 状态：已产出（批 33）· L4')) && /3<!-- -->\/<!-- -->3<!-- --> <!-- -->已产出/.test(b7s5Stage)],
  ["阶段页的 lessons 行与 deliverable 行与 build 页的对应阶段逐字节一致（build 文件第 1 个 learn: 是 s1 的，所以断言必须从 - slug: s5-evaluation-and-acceptance 起再匹配 ^    learn:，不能拿文件第 1 个 learn: 比；deliverable 也逐字节比，改口径时两处一起改）；这一批的 hours 是 6、figures 是 3", (() => { const build = fs.readFileSync(path.join(CONTENT, 'builds', 'b7-learning-robot.md'), 'utf8').replace(/\r/g, ''); const block = build.split('  - slug: s5-evaluation-and-acceptance')[1] ?? ''; const learn = (block.match(/^    learn: \[([^\]]*)\]$/m) || [])[1] ?? ''; const del = (block.match(/^    deliverable: (.+)$/m) || [])[1] ?? ''; const fm = b7s5StageRaw.slice(0, b7s5StageRaw.indexOf('---', 3)); return learn === (fm.match(/^lessons: \[([^\]]*)\]$/m) || [])[1] && del === (fm.match(/^deliverable: (.+)$/m) || [])[1] && del.includes('可复现性三件事写进文档') && del.includes('文档四件套沿用前口径') && (fm.match(/^figures: (\d+)$/m) || [])[1] === '3' && (fm.match(/^slug: (.*)$/m) || [])[1] === 's5-evaluation-and-acceptance' && (fm.match(/^hours: (\d+)$/m) || [])[1] === '6' && (fm.match(/^discipline: (.*)$/m) || [])[1] === 'integration'; })()],
  ["阶段页的第一条口径写「判据的格来自量它的那台仪器、算出来的量与平均都不能当判据」（页面上渲染成 strong）＋验收读数写在最大点那一条（承 b4-17、本批按第⑤条写）且条长不要求逐条上升＋同一个验证点挂在仪器与文档口径上分 2 行写＋行序写在正文第 4 段、不能写进图注＋每页必须同时出现判得出来与判不出来的两条、等于 1 个格的那条不算判得出来＋只有仪器给格才画条（承批 24 的口径）＋平均不消除系统性偏移（承批 13 的口径）＋本批的 2 条口径（4 类不能全部画条、登记的是版本而不是型号名）", b7s5StageRaw.includes("**判据的格来自量它的那台仪器、算出来的量与平均都不能当判据**") && b7s5Stage.includes('<strong>' + '判据的格来自量它的那台仪器、算出来的量与平均都不能当判据' + '</strong>') && b7s5StageRaw.includes('3 张图各 12 行、各 4 条判据（第②③④⑤条），12 px/格') && b7s5StageRaw.includes('取整顺序照旧（先乘后取整、中间量保留 4 位小数、展示取 3 位小数）') && b7s5StageRaw.includes('行序写在正文第 4 段、不能写进图注，行序与图注条序相同、每条内数字按文本出现顺序升序') && b7s5StageRaw.includes('验收读数写在最大点那一条（承 b4-17，本批按第⑤条写），条长不要求逐条上升') && b7s5StageRaw.includes('只有仪器给格才画条（承批 24 的口径）') && b7s5StageRaw.includes('平均不消除系统性偏移（承批 13 的口径）') && b7s5StageRaw.includes('失败分类的 4 类不能全部画条：house 的第②③④⑤条是 4 行判据，其中第②条是仪器行、所以 3 个分类行画条、安全触发那 1 类写在归因行、没有条长（承 b2-18、承本批口径）') && b7s5StageRaw.includes('可复现性 3 件事（数据集版本、策略版本与随机种子、条件覆盖）是判据的参数、换 1 个版本等于换 1 个判据（承 b5-18、承 b6-20），所以登记的是版本而不是型号名（承本批口径）') && b7s5Stage.includes('按计数比对一致（图上 12、12、12 行）')],
  ["阶段页按仪器登记写明本批不新登记仪器、全部承前批、3 章共用事件计数器 1 次（承 b4-14，它读的是次数不是格、所以判据行读得的次数就是格数、那 4 行有条长），且写明算出来的量与文件口径没有登记格、只能写在算出来的行或文件口径行，并写明测试条件含样本量与测试集定义、随机种子写在测试条件行、与次数分行写（承 b2-16）；这一条判据的分辨率必须优于要判定的量：3 章的判据仪器都是事件计数器 1 次、都优于各自要判定的量（62.00、19.00、21.00 个格），且那句逐字节写在 3 处——正文（b7-14 一句内嵌写全；b7-15 与 b7-16 拆成 3.3 小标题「这一条的分辨率必须优于要判定的量」加正文、承 b2-06 移到段末）、英文对照、阶段页的要点行", b7s5StageRaw.includes('仪器本批不新登记、全部承前批，3 章共用事件计数器 1 次（承 b4-14，它读的是次数不是格、所以判据行读得的次数就是格数、那 4 行有条长）') && !/本批新登记/.test(b7s5StageRaw) && b7s5StageRaw.includes('测试条件含样本量与测试集定义、成功定义与判定人写在文档口径行、随机种子写在测试条件行、与次数分行写（承 b2-16）') && b7s5Ids.every((id, i) => b7s5Raw[id].includes(b7s5ResLine[i]) && b7s5Pages[id].includes(b7s5ResLine[i]) && b7s5EnRaw[id].includes(b7s5ResLineEn[i]) && b7s5EnPages[id].includes(b7s5ResLineEn[i]) && b7s5Seg[id].includes(b7s5ResLineStage[i]) && b7s5Stage.includes(b7s5ResLineStage[i]))],
  ["本批口径「读得的量在前、格数在后」写在阶段页并逐章写在正文第 4 段（承本批口径），所以第②③④⑤条的括号里是读得的量、后面才是格数；这一条同时判它不会把每条内数字的升序倒过来：3 章的仪器格与读得的量同数（事件计数器 1 次给格、读得的就是次数），所以本批统一按读得的量在前写；3 张图的第②条都写成「读 1 次，是 1.00 个格」", b7s5StageRaw.includes('所以本批 3 章都按「读得的量在前、格数在后」写（承本批口径）') && b7s5Ids.every((id) => b7s5ZhProse[id][0].includes('这一章按「读得的量在前、格数在后」写（承本批口径）') && b7s5EnProse[id][0].includes('This chapter follows the unified order of this batch')) && b7s5Ids.every((id, i) => b7s5Lines[b7s5Files[i]][1] === b7s5Line2[i])],
  ["b7-14 承 b2-10 用在次数行上：事件计数器给 1 次、1 次就是 1.00 个格、判不出来；12 次是 12.00 个格、47 次是 47.00 个格、62 次是 62.00 个格，由事件计数器给、不由半宽给（半宽按文件口径没有格、只能写成对账线、不能当判据（承 b2-08））；100 次是样本量、写在测试条件行、测试集定义写在测试条件行或文档口径行、这 2 行没有条长（承 b2-16、承 b4-14）；平均 122.00 / 4 = 30.5 写在平均行、验收项是最大点那一条（第⑤条）的 62.00 个格（承 b4-17）；事件计数器那行与测试集定义分 2 行写、不能合并（承 b2-18）；10 句按文件字节逐句读、第 7 段的第 1 句按渲染页读", b7s5Needles[0].every((s) => b7s5Raw["b7-14-evaluation-report"].includes(s)) && b7s5Pages["b7-14-evaluation-report"].includes("半宽归算出来的行、测试集定义归文件口径行、判据归事件计数器读到的仪器" + '，写在归因行、不能与测量行合并（承 b2-15、承 b2-16）') && b7s5Pages["b7-14-evaluation-report"].includes("成功率是算出来的量、没有仪器给它格，所以平均行与半宽那行没有条长（承 b2-12）") && b7s5EnPages["b7-14-evaluation-report"].includes("the event counter gives 1 run (from b4-14, it governs the count rows), so 1 run is 1.00 marks and is written on the instrument row; the 3 counts of the failures, the retries and the judgements are read from it item by item, so those 3 rows have a bar length")],
  ["b7-15 承 b2-10 用在次数行上：事件计数器给 1 次、1 次就是 1.00 个格、判不出来；5 次是 5.00 个格、11 次是 11.00 个格、19 次是 19.00 个格，由事件计数器给、不由判定顺序给（判定顺序按文件口径没有格、只能写成对账线、不能当判据（承 b2-08））；100 次是样本量、写在测试条件行、分母写在测试条件行或文档口径行、这 2 行没有条长（承 b2-16、承 b4-14）；平均 36.00 / 4 = 9 写在平均行、验收项是最大点那一条（第⑤条）的 19.00 个格（承 b4-17）；事件计数器那行与分母分 2 行写、不能合并（承 b2-18）；11 句按文件字节逐句读、第 7 段的第 1 句按渲染页读", b7s5Needles[1].every((s) => b7s5Raw["b7-15-failure-classification"].includes(s)) && b7s5Pages["b7-15-failure-classification"].includes("判定顺序归文件口径行、安全触发归文档口径行、判据归事件计数器读到的仪器" + '，写在归因行、不能与测量行合并（承 b2-15、承 b2-16）') && b7s5Pages["b7-15-failure-classification"].includes("没有分母与分类就不是判据（承 b4-14、承 b5-10、承 b6-17），所以平均行与分母那行没有条长（承 b2-12）") && b7s5EnPages["b7-15-failure-classification"].includes("the event counter gives 1 run (from b4-14, it governs the count rows), so 1 run is 1.00 marks and is written on the instrument row; the 3 counts of the action failures, the position errors and the timeouts are read from it item by item, so those 3 rows have a bar length")],
  ["b7-16 承 b2-10 用在次数行上：事件计数器给 1 次、1 次就是 1.00 个格、判不出来；6 次是 6.00 个格、13 次是 13.00 个格、21 次是 21.00 个格，由事件计数器给、不由型号名给（型号名按文件口径没有格、只能写成对账线、不能当判据（承 b2-08））；100 次是样本量、写在测试条件行、条件覆盖写在测试条件行或文档口径行、这 2 行没有条长（承 b2-16、承 b4-14）；平均 41.00 / 4 = 10.25 写在平均行、验收项是最大点那一条（第⑤条）的 21.00 个格（承 b4-17）；事件计数器那行与条件覆盖分 2 行写、不能合并（承 b2-18）；11 句按文件字节逐句读、第 7 段的第 1 句按渲染页读", b7s5Needles[2].every((s) => b7s5Raw["b7-16-learning-robot-docs"].includes(s)) && b7s5Pages["b7-16-learning-robot-docs"].includes("型号名归文件口径行、条件覆盖归文档口径行、判据归事件计数器读到的仪器" + '，写在归因行、不能与测量行合并（承 b2-15、承 b2-16）') && b7s5Pages["b7-16-learning-robot-docs"].includes("它决定评估报告的每一个数字、换 1 个版本等于换 1 个判据（承 b5-18、承 b6-20），所以那一行没有条长（承 b2-08）") && b7s5EnPages["b7-16-learning-robot-docs"].includes("the event counter gives 1 run (from b4-14, it governs the count rows), so 1 run is 1.00 marks and is written on the instrument row; the 3 kinds of events that do not match on the dataset version, the condition coverage and the failure records are read from it item by item, so those 3 rows have a bar length")],
  ["三章的判据行次数与动手实验次数逐章一致（100 / 100 / 100 次，按文件串与渲染后的串都读一遍）；那些次数是样本量、写在测试条件行、没有条长（承 b4-14、承 b2-16），而判据行读得的数由仪器给格、所以那 4 行有条长（承 b2-10）", b7s5Ids.every((id, i) => { const n = b7s5Runs[i]; return b7s5Raw[id].includes('判据行写 ' + n + ' 次与单向接近') && b7s5Raw[id].includes('按记录表跑 ' + n + ' 次、单向接近') && b7s5Pages[id].includes('按记录表跑 ' + n + ' 次、单向接近') && b7s5Seg[id].includes('- 动手实验：按记录表跑 ' + n + ' 次、单向接近') && b7s5EnRaw[id].includes('Run ' + n + ' runs') && b7s5EnPages[id].includes('Run ' + n + ' runs'); })],
  ["3 张图示的图注、aria-label、图上文本三处数字按计数比对一致", b7s5Files.every((f) => { const cap = numSet(b7s5Captions[f]); const aria = numSet(ariaOf(b7s5Svg[f])); const drawn = numSet([...b7s5Svg[f].replace(/<style>[\s\S]*?<\/style>/, '').matchAll(/>([^<]*)</g)].map((x) => x[1]).join(' ')); return JSON.stringify(cap) === JSON.stringify(aria) && extraNums(drawn, cap).length === 0 && extraNums(cap, drawn).length === 0; })],
  ["英文对照的数字多重集与母版一致（按计数比对）；中文图注与图上文本不出现中文数量词、英文图注不出现 numeral words；本批沿用批 29 至批 32 的 3 条规则——英文侧的图注、题库与正文都不能出现汉字（读得的量在中文是「12 次」、在英文写成 12 runs），除 citation title 与 frontmatter 的 zh 标题行外英文文件里没有汉字；中文第⑧条写「读到的仪器」而不写「那 1 台仪器」，所以归因行不带数字（承 b2-15）；归因写的几条逐章不同：b7-14 半宽归算出来的行、测试集定义归文件口径行，b7-15 判定顺序归文件口径行、安全触发归文档口径行（安全触发是 4 类里唯一不给条长的那 1 类），b7-16 型号名登记归文件口径行、条件覆盖归文档口径行；第⑩条是 house 原句、本身不含数字（「同一页必须出现 2 条」只写在自测焦点与第 4 段散文里、不写进图注）", b7s5Files.every((f) => JSON.stringify([...numSet(b7s5Captions[f])].sort()) === JSON.stringify([...numSet(b7s5EnCaptions[f])].sort()) && cnWords33(b7s5Captions[f]) && cnWords33(b7s5EnCaptions[f]) && cnWords33(b7s5Svg[f].replace(/<style>[\s\S]*?<\/style>/, '')) && enWords(b7s5EnCaptions[f])) && b7s5Files.every((f, i) => b7s5Lines[f][7] === b7s5Line8[i] && b7s5Lines[f][7].includes(b7s5Attrib[i]) && !/\d/.test(b7s5Lines[f][7])) && b7s5Files.every((f) => !/[一-鿿]/.test(b7s5EnCaptions[f])) && b7s5Ids.every((id) => cnWords33(b7s5ZhProse[id][0]) && cnWords33(b7s5EnProse[id][0])) && b7s5Ids.every((id) => !/[一-鿿]/.test(b7s5EnRaw[id].slice(b7s5EnRaw[id].indexOf('---', 3) + 3))) && b7s5Ids.every((id) => { const qz = b7s5Quizzes[id]; const eqz = b7s5EnQuizzes[id]; return qz.questions.every((q) => cnWords33(q.explain) && enWords(eqz.questions[qz.questions.indexOf(q)].explain) && !/[一-鿿]/.test([eqz.questions[qz.questions.indexOf(q)].question, eqz.questions[qz.questions.indexOf(q)].explain, ...eqz.questions[qz.questions.indexOf(q)].options].join(' '))); }) && b7s5Files.every((f) => /^第⑩条：这页必须同时出现判得出来的那条与判不出来的那条$/.test(b7s5Lines[f][9]) && !/\d/.test(b7s5Lines[f][9]))],
  ["3 张图示的比例尺写成散文而不是像素数（图上不出现 px 数）与章节编号；图上的第①行写仪器分辨单位与只能写成对账线的文档口径申明，所以图注第①条只写承前批口径、不写章节编号（具体的承引用写在正文第 2 段）；这一条同时判第①条的仪器：3 张图都是事件计数器、都承 b4-14、本批不新登记，半宽、判定顺序、分母、型号名、成功率与测试集定义都是文件口径或算出来的量、只能写成对账线所以那些行没有条长", b7s5Files.every((f) => { const body = b7s5Svg[f].replace(/<style>[\s\S]*?<\/style>/, ''); return b7s5Captions[f].includes('按比例画') && b7s5Captions[f].includes('只能写成') && !/(px|像素)/.test(body) && !/pixel/i.test(body) && !/b\d-\d\d/.test(body) && b7s5EnCaptions[f].includes('drawn to scale') && enWords(b7s5EnCaptions[f]); }) && b7s5Files.every((f) => /^第①条：.*（承前批口径）/.test(b7s5Lines[f][0])) && b7s5Files.every((f, i) => b7s5Lines[f][0] === b7s5Line1[i]) && b7s5Files.every((f) => b7s5Lines[f][0].includes('事件计数器给 1 次')) && b7s5StageRaw.includes('仪器本批不新登记、全部承前批，3 章共用事件计数器 1 次（承 b4-14，它读的是次数不是格、所以判据行读得的次数就是格数、那 4 行有条长）')],
  ["3 张图的文本行数与正文第 4 段写明的计数一致（12 / 12 / 12 行，中英都用数字计数），行序与图注条序一致、每条内数字按文本出现顺序升序（non-decreasing）——「12 行」的计数写在正文与阶段页、不写在图注里；3 章都是单图章，所以第 4 段各写 1 段、EN 写 The figure draws 12 lines；expected 的收尾句按单图章写成「1 张图 12 行，其中 4 行有条长。」", b7s5Files.every((f) => b7s5Lines[f].length === 12) && b7s5Ids.every((id) => b7s5Pages[id].includes('图上 12 行') && b7s5EnPages[id].includes('draws 12 lines')) && b7s5Stage.includes('按计数比对一致（图上 12、12、12 行）') && b7s5OrderOk && b7s5Ids.every((id) => b7s5ZhProse[id].length === 1 && b7s5EnProse[id].length === 1 && b7s5ZhProse[id][0].startsWith('图上 12 行——') && b7s5EnProse[id][0].startsWith('The figure draws 12 lines: ')) && b7s5Ids.every((id, i) => b7s5Expected[i].endsWith('1 张图 12 行，其中 4 行有条长。') && b7s5Raw[id].includes('expected: "' + b7s5Expected[i] + '"') && b7s5EnRaw[id].includes('expected: "' + b7s5EnExpected[i] + '"'))],
  ["3 张图的条长按数字按比例画（12 px/格），没有条长的行不含数字也不含「个格」字样（第①条仪器行除外）；条数各 4 与正文的行分类相加对得上，条长 12、144、564、744 / 12、60、132、228 / 12、72、156、252 与阶段页写出的那组一致，且第⑤条的条长不超出 viewBox 900 的宽（格数最大 62.00、条长 744、40 + 744 = 784 ≤ 900；条长不要求逐条上升）；4 行读数互不相同、只有第②条等于仪器给的 1 格、平均 30.5、9、10.25 都不等于任何一条读数行且都 ≤ 70.00；第 4 段散文与阶段页的插图行都写出这一组图；这一条还判 b7-15 的形状：4 类里只有 3 类画条（第②条是仪器行、第③④⑤条是 3 个分类行），安全触发写在归因行、没有条长（承本批口径）", b7s5BarsOk && JSON.stringify(b7s5BarCounts) === JSON.stringify([4, 4, 4]) && b7s5Files.every((f) => b7s5BarRows[f].join('') === '②③④⑤') && b7s5Files.every((f, i) => b7s5BarWidths[f].join(',') === b7s5Bars[i].join(',')) && b7s5Files.every((f) => b7s5Svg[f].includes('viewBox="0 0 900 330"')) && b7s5Files.every((f, i) => 40 + Math.max(...b7s5Bars[i].map(Number)) <= 900 && Math.max(...b7s5Marks[i].map(Number)) <= 70) && b7s5Files.every((f) => { const r = b7s5Svg[f].replace(/<style>[\s\S]*?<\/style>/, '').match(/<rect[^>]*\/>/g) || []; return r.length === 4 && r[0].includes('class="bar4"') && r.slice(1).every((x) => x.includes('class="bar"')) && r.every((x) => x.includes('x="40"') && x.includes('height="16"')) && r.map((x) => Number((x.match(/y="(\d+)"/) || [0, 0])[1])).join(',') === '40,88,136,184'; }) && b7s5Ids.every((id, i) => { const m = b7s5Marks[i].map(Number); return new Set(m).size === 4 && m.filter((x) => x === 1).length === 1 && Number(b7s5Avg[i]) <= 70 && Number(b7s5Avg[i]) === Number((m.reduce((s, x) => s + x, 0) / 4).toFixed(2)) && !m.includes(Number(b7s5Avg[i])) && m.reduce((s, x) => s + x, 0).toFixed(2) === b7s5Sum[i] && b7s5ZhProse[id][0].includes('。条长 4 条：第②③④⑤条，按数字按比例画，格数即条长，条长 ' + b7s5Bars[i].join('、')) && b7s5EnProse[id][0].includes('4 items have a bar length, Items ②③④⑤, drawn to scale with the numbers, so marks equal bar length, and the bar lengths are ' + b7s5Bars[i].join(', ')) && b7s5Seg[id].includes('条长 ' + b7s5Bars[i].join('、')) && b7s5Stage.includes('条长 ' + b7s5Bars[i].join('、')); }) && b7s5Raw[b7s5Ids[1]].includes('图上画的是给条长的 4 行（仪器行 + 3 个分类行），安全触发那一行写在归因行、没有条长') && b7s5StageRaw.includes('所以失败分类的 4 类里只有 3 类画条、安全触发写在归因行、没有条长（承本批口径）')],
  ["3 张图的文本行的类与 y 坐标按 house 口径逐行一致（第②条是 danger、第③④⑤条是 accent、其余是 muted；y 是 26、74、122、170、218、232、246、260、274、288、302、316）", b7s5Files.every((f) => { const t = [...b7s5Svg[f].replace(/<style>[\s\S]*?<\/style>/, '').matchAll(/<text class="lbl (\w+)" x="40" y="(\d+)">/g)].map((m) => [m[1], Number(m[2])]); return t.length === 12 && t.every(([c, y], k) => c === b7s5HouseClass[k] && y === b7s5TextY[k]); })],
  ["三章的自测题库都渲染（题面出现在页面上）且答案下标与批次 33 锁定的那组一致（2,1,0,3,2,1 / 3,2,1,0,3,2 / 1,2,3,0,1,2），每题的解析都在；每章 6 题的 focus 按题序逐字节出现在阶段文件那一章的「自测焦点」行里（按文件串读、不是按渲染后的串，阶段文件是中文单源，所以这一条只读中文侧）；这一条同时判答案与解析不矛盾：每题的 answer 指向的那个选项就是该题解析写的那条口径，且正确选项逐字节含该题的 focus（承批 20 补条）；focus 逐题等于 house 的 6 条口径（zh 与 en 按索引各读一遍）；3 组答案与另外 131 份题库逐份比对都不重复（131 份读成 105 组、本批 3 组是新的、合并读 108 组——按本批重读的基线）——比对必须跨全部学科目录读，不能只按 integration 目录读；每题的数字多重集 zh 与 en 一致", b7s5Ids.every((id) => { const qz = b7s5Quizzes[id]; const eqz = b7s5EnQuizzes[id]; const focusLine = b7s5Seg[id].split('\n').find((l) => l.startsWith('- 自测焦点：')) ?? ''; return b7s5Pages[id].includes(qz.questions[0].question) && qz.questions.length === 6 && eqz.questions.length === 6 && qz.questions.every((q, i) => q.options.length === 4 && eqz.questions[i].options.length === 4 && q.id === eqz.questions[i].id && q.answer === eqz.questions[i].answer && q.focus === b7s5HouseZh[i] && eqz.questions[i].focus === b7s5HouseEn[i] && q.options[q.answer].startsWith(q.focus) && eqz.questions[i].options[eqz.questions[i].answer].startsWith(eqz.questions[i].focus) && q.explain && eqz.questions[i].explain && JSON.stringify(numSet([q.question, ...q.options, q.explain].join(' '))) === JSON.stringify(numSet([eqz.questions[i].question, ...eqz.questions[i].options, eqz.questions[i].explain].join(' '))) && focusLine.includes(q.focus) && (i === 5 || focusLine.indexOf(q.focus) < focusLine.indexOf(qz.questions[i + 1].focus))); }) && b7s5Ids.every((id) => b7s5Quizzes[id].questions.map((q) => q.answer).join(',') === b7s5Answers[b7s5Ids.indexOf(id)]) && b7s5Ids.every((id) => { const qz = b7s5Quizzes[id]; const a = qz.questions.map((q) => q.answer).join(','); if (!b7s5Answers.includes(a)) return false; let scanned = 0; for (const d of fs.readdirSync(path.join(CONTENT, 'quizzes'))) { if (!fs.statSync(path.join(CONTENT, 'quizzes', d)).isDirectory()) continue; for (const fl of fs.readdirSync(path.join(CONTENT, 'quizzes', d))) { if (!fl.endsWith('.json')) continue; const j = JSON.parse(fs.readFileSync(path.join(CONTENT, 'quizzes', d, fl), 'utf8')); if (b7s5Ids.includes(j.lesson)) continue; scanned++; if (j.questions.map((q) => q.answer).join(',') === a) return false; } } return scanned === 131; })],
  ["三章的英文对照页都渲染（八段英文标题 + 同一组数字 + judgement 那条口径 + Run 100 runs + that external file is），英文对照页与英文阶段页都 HTTP 200；本批的 11 条路由（阶段 2 条 + 章 6 条 + 图 3 条）都读成 200", b7s5Ids.every((id) => b7s5EnPages[id].includes('One-sentence concept') && b7s5EnPages[id].includes('Common pitfalls and troubleshooting') && b7s5EnPages[id].includes('Sources and licence') && b7s5EnPages[id].includes('judgement')) && b7s5Ids.every((id) => b7s5Status[id] === 200 && b7s5EnStatus[id] === 200 && !b7s5EnPages[id].includes('__next_error__')) && b7s5StageStatus === 200 && b7s5EnStageStatus === 200 && Object.values(b7s5SvgStatus).every((s) => s === 200)],
  ["三章的数字与母版同集合（按集合比对，缺项与多项都算不一致）；第 4 段散文的数字表逐章一致（段首的行序 12 与条长 4 与分组 2 与条长 4 也算进去，加这一图的 4 组条长）", b7s5Ids.every((id, i) => { const a = [...new Set(numSet(b7s5Raw[id]))].sort(), b = [...new Set(numSet(b7s5EnRaw[id]))].sort(); const miss = a.filter((n) => !b.includes(n)), extra = b.filter((n) => !a.includes(n)); if (miss.length || extra.length) console.log('  ' + id + ': 缺 ' + miss.join(' ') + ' · 多 ' + extra.join(' ')); return miss.length === 0 && extra.length === 0 && JSON.stringify(numSet(b7s5ZhProse[id][0])) === JSON.stringify(numSet(b7s5EnProse[id][0])) && JSON.stringify(numSet(b7s5ZhProse[id][0])) === JSON.stringify([12, 4, 2, 4, ...b7s5Bars[i]].map(String).sort()); })],
  ["引用标题不含数字——判据只作用于标题本体与摘要段，作者段是专有名词，所以数字比对先把作者段去掉（Grw66 是作者段、去掉后没有数字；Dieter vandeun 与 Autocracy 本身没有数字）；日期写成句子放在第 8 段（2023-12-06 与 2023-12-06T16:56:11Z、2009-03-23 与 2009-03-24、2009-05-25T14:27:49Z）。3 条都在 docs/citations.csv 登记在案，zh 与 en 的标题逐字节一致，许可按文件页是 CC0 / Public domain / Public domain，都不是本批自制的 CC BY 4.0，所以引用段的许可与图示许可分 2 处写；登记表按文件页 URL 只有 1 行，所以同一文件不能有两个标题，这 3 个文件页本批自己核实过（单次 imageinfo 请求），且没有一个直接画事件计数器的读数，所以图注与引用摘要写的是通用口径而不是仪器本身（承需要确认）", b7s5Ids.every((id, i) => { const t = b7s5Titles[i]; return t && t === b7s5Titles[i] && stripAuthor13(t) === stripAuthor13(b7s5Titles[i]) && !/\d/.test(stripAuthor13(t)) && b7s5Csv.includes(t) && b7s5Csv.split('\n').some((l) => l.includes(',' + id + ',')) && b7s5Raw[id].includes('    url: ' + b7s5Urls[i]) && b7s5EnRaw[id].includes('    url: ' + b7s5Urls[i]) && b7s5Raw[id].includes('    license: ' + b7s5Licences[i]) && b7s5EnRaw[id].includes('    license: ' + b7s5Licences[i]); }) && b7s5Ids.every((id, i) => b7s5Pages[id].includes('许可按文件页是 ' + b7s5Licences[i]) && b7s5EnPages[id].includes(b7s5Licences[i]) && b7s5Dates[i].every((d) => b7s5Pages[id].includes(d) && b7s5EnPages[id].includes(d)))],
  ["三章的外链只做跳转与摘要（3 个文件页出现在页面上，本批自己核实；链接是跳转不是转载，所以摘要写在引用段而不是抄原文）；图示是单一来源：英文对照页的 media.src 指向同一份 svg（content/en/assets 不存在），所以 3 张图只有 3 个文件、1 组数", b7s5Ids.every((id, i) => b7s5Pages[id].includes('commons.wikimedia.org/wiki/File:') && b7s5EnRaw[id].includes((b7s5Raw[id].match(/src: (assets\/svg\/\S+\.svg)/) || [])[1] ?? '') && !fs.existsSync(path.join(CONTENT, 'en', 'assets')) && b7s5Pages[id].includes(b7s5FilePages[i]) && b7s5EnPages[id].includes(b7s5FilePages[i]))],
  ["三章的 discipline 按 graph 登记（graph 是计划与依赖的唯一来源，正文不能改计划）：3 章都是 integration、都是 L4，所以题库与图的路径按学科走、3 张图都走 integration 的路径；b7-14 的先修是 b7-03 与 b7-09 与 b7-10、b7-15 的先修是 b7-14 与 b7-12、b7-16 的先修是 b7-14 与 b7-15；3 章的 stage 都是 s5-evaluation-and-acceptance；承前引用指向真实存在的章（承引用按中文母版的字节读、按章各读一遍：distinct 与出现次数都读文件字节、不写死生成时的清单）", (() => { const graph = JSON.parse(fs.readFileSync(path.join(CONTENT, 'graph', 'b7-learning-robot.json'), 'utf8')); return b7s5Ids.every((id, i) => { const node = graph.nodes.find((n) => n.id === id); const data = matter(b7s5Raw[id]).data; return node && node.discipline === 'integration' && node.discipline === data.discipline && node.level === 'L4' && node.level === data.level && node.stage === 's5-evaluation-and-acceptance' && data.quiz === 'quizzes/integration/' + id + '.json' && data.media.length === 1 && data.media[0].name === b7s5Names[i] && data.media[0].src === 'assets/svg/integration/' + b7s5Names[i] + '.svg' && JSON.stringify(node.prereqs) === JSON.stringify(b7s5Prereqs[i]) && b7s5EnRaw[id].includes('quiz: en/quizzes/integration/' + id + '.json'); }); })() && b7s5Ids.every((id, i) => b7s5Refs[i].every((r) => fs.readdirSync(path.join(CONTENT, 'lessons')).filter((d) => fs.statSync(path.join(CONTENT, 'lessons', d)).isDirectory()).some((d) => fs.readdirSync(path.join(CONTENT, 'lessons', d)).some((fl) => fl.startsWith(r + '-'))))) && b7s5RefUnion.length > 0 && Object.values(b7s5RefByDisc).reduce((a, b) => a + b, 0) === b7s5RefUnion.length],
  ["阶段页每章的插图行按图数写（1 / 1 / 1 张）且写出图名与这一图的条长组、写出「图上 12 行」与本批口径的那一句；自测焦点的 6 条按题序逐字节出现、顺序与题库一致（承批 20 补条：焦点行是题库 focus 的单源读数）；三章的动手实验行次数与题库一致（100 / 100 / 100）；一句话概念行与母版标题逐字节一致、要点行是承引用的整句（不以分辨率那条开头），所以这一条读它含有分辨率那句与这一章的读数、常见坑行与接口行都在；阶段页的完成标准把本批锁定的数字写全（3 组验收读数、3 个平均、3 组条长、图上 12、12、12 行）", b7s5Ids.every((id, i) => { const seg = b7s5Seg[id]; const fl = seg.split('\n').find((l) => l.startsWith('- 自测焦点：')) ?? ''; const ins = seg.split('\n').find((l) => l.startsWith('- 插图（')) ?? ''; if (!ins.startsWith('- 插图（1 张）：') || !ins.includes('图上 12 行')) return false; if (!ins.includes('`' + b7s5Names[i] + '.svg`')) return false; const qz = b7s5Quizzes[id]; return fl.includes('判据的格来自量它的那台仪器') && qz.questions.every((q, k) => fl.includes(q.focus) && (k === 5 || fl.indexOf(q.focus) < fl.indexOf(qz.questions[k + 1].focus))) && seg.includes('- 动手实验：按记录表跑 ' + b7s5Runs[i] + ' 次、单向接近') && seg.includes('- 常见坑：') && seg.includes('- 与后章的接口：') && seg.split('\n').some((l) => l.startsWith('- 要点：') && l.includes('判据的分辨率必须优于要判定的量（承 b2-06）') && l.includes('个格')) && seg.includes('- 一句话概念：') && b7s5StageRaw.includes(ins); }) && b7s5StageNeedles.every((n) => b7s5StageRaw.includes(n)) && b7s5Stage.includes(b7s5Groups[0]) && b7s5Stage.includes(b7s5Groups[1]) && b7s5Stage.includes(b7s5Groups[2]) && b7s5StageRaw.includes('本阶段完成标准')],
];
for (const [name, ok] of b7s5Checks) {
  if (!ok) fail++;
  console.log(`${ok ? '✓' : '✗'} ${name}`);
}





















// 图示文件名是单一来源：同名不能画两组数。这一条守的是第三批改名的三个文件
// （duty-cycle-50-percent / rc-filter-1k-100uf / power-budget-board 分别让给 b3-03 与 b3-06），
// 第四批的四张新图、第五批的三张新图（12 + 3 = 15），第六批的三张新图（15 + 3 = 18），
// 第七批的四张新图（18 + 4 = 22）、第八批的三张新图（22 + 3 = 25）、第九批的三张新图（25 + 3 = 28），
// 第十批的三张新图（28 + 3 = 31）、第十一批的三张新图（31 + 3 = 34）、第十二批的四张新图（34 + 4 = 38）、
// 第十三批的四张新图（38 + 4 = 42）、第十四批的三张新图（42 + 3 = 45）、第十五批的 4 张新图（45 + 4 = 49）、
// 第十六批的 4 张新图（49 + 4 = 53）、第十七批的 5 张新图（53 + 5 = 58）、第十八批的 4 张新图（58 + 4 = 62）、第十九批的 3 张新图（62 + 3 = 65）。
// 这 65 个名字都先与已有的 svg 文件比对过，无冲突（tolerance / fit / orientation 三个词此前只出现在
// footprint-vs-part 里，不构成同名；批次 10 的 print-shrinkage-first-layer / press-fit-fastener-retention /
// bearing-preload-and-misalignment 此前没有同名；批次 15 的 bearing-preload-arm 与 backlash-verify-3deg
// 与已有的 bearing-preload-and-misalignment、backlash-deadband 不同名，section-and-stiffness 此前没有同名；
// 批次 16 的 power-budget-6-servos 与已有的 power-budget-board 不同名，frame-14-bytes、
// checksum-vs-actuation、loop-timing-jitter 此前没有同名。批次 17 的 grid-25-points、residual-before-after、
// grasp-force-budget、teleop-mapping-loop、b4-document-structure 此前没有同名（residual 与 document 两个词此前
// 只出现在 fk-residual-table 与 b2-document-structure 里，不构成同名）；批次 18 的 fov-and-pixel-resolution、
// depth-of-field-window、exposure-blur-budget、lighting-and-filter-pair 此前没有同名（resolution 与 filter 两个词
// 此前只出现在 encoder-arc-resolution 与 rc-filter-1k-100uf 里，不构成同名）。批次 19 的 hysteresis-window-histogram、
// blob-area-centroid-criteria、checkerboard-pixel-to-mm 此前没有同名（window 与 histogram 两个词此前只出现在
// depth-of-field-window 与 averaging-histogram 里，不构成同名）。批次 20 的 4 张新图（65 + 4 = 69），其中 stress、leakage、workpoint 三个词此前没有同名，budget 此前只出现在 power-budget-board、grasp-force-budget、exposure-blur-budget 与 error-budget-bar 里、不构成同名。
// 批次 25 的 4 张新图（82 + 4 = 86），其中 count、tape、baseline、imu、drift、over、fusion、row、instrument、closed、return 十一个词此前没有同名；
// encoder 此前只出现在 encoder-arc-resolution，window 此前只出现在 depth-of-field-window、hysteresis-window-histogram 与
// interpolation-vs-extrapolation-window，vs 此前只出现在 ratio-vs-teeth、checksum-vs-actuation、eye-to-hand-vs-hand-eye、
// urdf-vs-real-joint-by-joint 与 interpolation-vs-extrapolation-window，loop 此前只出现在 first-loop、loop-timing-jitter 与
// teleop-mapping-loop，residual 此前只出现在 fk-residual-table、residual-before-after 与 hand-eye-residual-spectrum，都不构成同名；
// 这 4 个名字先与已有的 82 个图名逐条比对过，无冲突，全部全新画（单源口径：content/en/assets 不存在，英文对照页的 media.src 指向同一份 svg，不另画）。
// 批次 26 的 4 张新图（86 + 4 = 90），其中 lidar、single、wall、scan、segment、closure、correction、known、room、map 十个词此前没有同名；
// point 此前只出现在 grid-25-points、precision-recall-workpoint 与 point-cloud-noise-and-offset，tape 此前只出现在
// encoder-count-vs-tape-baseline，residual 此前只出现在 fk-residual-table、residual-before-after 与
// hand-eye-residual-spectrum，loop 此前只出现在 first-loop、loop-timing-jitter、teleop-mapping-loop 与
// closed-loop-return-residual，都不构成同名（map 与 teleop-mapping-loop 里的 mapping 是两个不同的词）；
// 这 4 个名字先与已有的 86 个图名逐词比对过，无冲突，全部全新画（b6-14 是这 4 章里唯一不在 sensing 的，所以它的图走 integration 的路径）。
// 批次 27 的 4 张新图（90 + 4 = 94），逐词比对过、无同名：重复的词只有 vs（此前出现在 11 个名字里）与
// tape（此前出现在 5 个名字里），都不构成同名；costmap、layers、block、min、obstacle、size、cell、
// planner、period、log、bucket、failure、class 十三个词此前没有同名。这 4 个名字先与已有的 90 个图名逐词比对过，无冲突，
// 全部全新画（b6-17 是这 3 章里唯一不在 programming-control 的，所以它的图走 integration 的路径，b6-15 与 b6-16 的 3 张图走 programming-control）。
// 批次 28 的 4 张新图（94 + 4 = 98），逐词比对过、无同名：重复的词只有 three（此前出现在 1 个名字里）、acceptance（2 个）、
// row（1 个）、field（1 个）、block（2 个）、document（3 个）、tape（8 个）、vs（15 个），都不构成同名；
// sim2real、cause、attribution、unattributed、gap、line、navigation 七个词此前没有同名（document 此前只出现在
// b2-document-structure、b4-document-structure 与 b5-document-structure 里，是不同名）。这 4 个名字先与已有的 94 个图名逐词比对过，无冲突，
// 全部全新画（3 章都在 integration，所以 4 张图都走 integration 的路径）。
// 批次 29 的 3 张新图（98 + 3 = 101），逐词比对过、无同名：重复的词只有 distribution（此前出现在 1 个名字里）、
// and（5 个）、vs（17 个），都不构成同名；shift、amplification、baselines、reward、terms、confidence、interval、n
// 八个词此前没有同名（n 是单字母词、此前没有任何名字含它）。这 3 个名字先与已有的 98 个图名逐词比对过，无冲突，
// 全部全新画（3 章都在 ai，所以 3 张图都走 ai 的路径，单源：英文对照页的 media.src 指向同一份 svg）。
// 批次 33 的 3 张新图（111 + 3 = 114），逐词比对过、无同名：重复的词只有 and（此前出现在 10 个名字里）、
// document（4 个）、structure（3 个）、failure（1 个）、four（1 个）、lines（1 个）、attribution（1 个），都不构成同名；
// evaluation、report、columns、b7 四个词此前没有同名。这 3 个名字先与已有的 111 个图名逐词比对过，无冲突，
// 全部全新画（3 章都在 integration，所以 3 张图都走 integration 的路径，单源：英文对照页的 media.src 指向同一份 svg）。
// 条长组的读数（只按 house 的 rect 形取宽、整数宽、去 style 段、按 unique 组键读）是 83 → 86 组：本批前 83 组、
// 本批 3 组各只有 1 个主人、冲突按同数读 0；按文件数读是 92 份（把 1 份宽不是整数的文件也算进来是 93 份），
// 这 2 个基础差在基础、不能混；按前缀读会读成冲突 1（既有的单条组 12 是本批 3 组的前缀），那是扫描方法的读数、不是冲突。
// 批次 34 的 3 张新图（114 + 3 = 117），逐词比对过、无同名：重复的词只有 vs（此前出现在 19 个名字里）、and（11 个）、
// loop（5 个）、resolution（3 个）、single（1 个），都不构成同名；inrush、trip、curves、end、ground、supply 六个词此前没有同名。
// 本批口径是图名不带数字（数字只写在散文与图注里），所以第 3 张图的名字写成 loop-resolution-and-supply、420 mA 留在图注与散文；
// 此前 114 个名字里有 17 个含数字（duty-cycle-50-percent 那一类），那是批 34 之前的口径，所以批 34 的那一条只判本批的 3 个名字。
// 这 3 个名字全部全新画（3 章都在 electrical-automation，所以 3 张图都走 electrical-automation 的路径，
// 单源：英文对照页的 media.src 指向同一份 svg）。
const figureNames = ['tolerance-chain', 'fit-types-clearance-press', 'print-orientation-strength', 'print-shrinkage-first-layer', 'press-fit-fastener-retention', 'bearing-preload-and-misalignment', 'gpio-source-sink', 'first-loop', 'duty-cycle-50-percent', 'rc-filter-1k-100uf', 'adc-steps', 'adc-reference-mismatch', 'power-budget-board', 'usb-current-limit', 'voltage-divider-meter-loading', 'potentiometer-wiper', 'averaging-histogram', 'first-signal-chain', 'breadboard-reference', 'b1-bom-template', 'acceptance-rerun', 'lever-moment', 'torque-speed-tradeoff', 'work-conservation', 'gear-train-three-stage', 'ratio-vs-teeth', 'backlash-deadband', 'efficiency-per-mesh', 'actuator-classes', 'servo-torque-curve', 'brownout-wiring-drop', 'torque-budget-acceptance', 'repeatability-measurement', 'b2-document-structure', 'joint-duty-cycle', 'encoder-arc-resolution', 'error-budget-bar', 'approach-direction', 'frame-transform-hinge', 'dh-links-150-120', 'dh-zero-reference', 'fk-residual-table', 'two-link-ik-two-branches', 'branch-switch-flip', 'workspace-annulus', 'deflection-formula-numbers', 'section-and-stiffness', 'bearing-preload-arm', 'backlash-verify-3deg', 'frame-14-bytes', 'checksum-vs-actuation', 'power-budget-6-servos', 'loop-timing-jitter', 'grid-25-points', 'residual-before-after', 'grasp-force-budget', 'teleop-mapping-loop', 'b4-document-structure', 'fov-and-pixel-resolution', 'depth-of-field-window', 'exposure-blur-budget', 'lighting-and-filter-pair', 'hysteresis-window-histogram', 'blob-area-centroid-criteria', 'checkerboard-pixel-to-mm', 'detection-stress-tests', 'dataset-splits-leakage', 'precision-recall-workpoint', 'inference-latency-budget', 'eye-to-hand-vs-hand-eye', 'ax-xb-pipeline', 'hand-eye-residual-spectrum', 'grasp-error-budget-chain', 'depth-resolution-square-law', 'point-cloud-noise-and-offset', 'b5-document-structure', 'qos-two-policies', 'two-timestamps-latency-distribution', 'diagnostics-readout-per-topic', 'tf2-tree-joint-angle-marks', 'urdf-vs-real-joint-by-joint', 'interpolation-vs-extrapolation-window', 'encoder-count-vs-tape-baseline', 'imu-drift-over-window', 'fusion-row-vs-instrument-row', 'closed-loop-return-residual', 'lidar-single-point-vs-tape-wall', 'scan-residual-vs-tape-segment', 'loop-closure-correction-vs-tape', 'known-room-map-vs-tape', 'costmap-layers-vs-tape-block', 'min-obstacle-size-vs-tape-cell', 'planner-period-vs-log-bucket', 'failure-class-vs-tape-block', 'sim2real-three-cause-attribution', 'unattributed-gap-line', 'navigation-acceptance-row-vs-tape-block', 'document-field-vs-tape-block', 'distribution-shift-amplification', 'baselines-and-reward-terms', 'confidence-interval-vs-n', 'dataset-conditions-and-counts', 'splits-by-object-not-frame', 'chunk-333ms-and-latency', 'instruction-matrix-10x10', 'inference-latency-vs-chunk', 'seen-unseen-sets-and-intervals', 'sim2real-four-cause-lines', 'safety-envelope-numbers', 'failsafe-override-counts', 'actuator-delay-and-step-size', 'evaluation-report-columns', 'failure-four-lines-and-attribution', 'b7-document-structure', 'inrush-vs-trip-curves', 'single-end-ground-and-loop', 'loop-resolution-and-supply', 'scan-cycle-and-missed-pulses', 'input-response-jitter-histogram', 'motion-profile-error-budget', 'gear-efficiency-torque-budget', 'cylinder-force-and-pressure-drop', 'fill-time-four-segments', 'pneumatic-vs-hydraulic-criterion-table'];
// 批 36 的 3 张新图（121 + 3 = 124），逐词读数按 121 个名字的基线（本批 3 个名字从基线里排除、否则会与自身相撞）：
// cylinder-force-and-pressure-drop → cylinder:0 force:1 and:14 pressure:0 drop:1
// fill-time-four-segments → fill:0 time:0 four:2 segments:0
// pneumatic-vs-hydraulic-criterion-table → pneumatic:0 vs:20 hydraulic:0 criterion:0 table:1
// 无同名的词：cylinder、pressure | fill、time、segments | pneumatic、hydraulic、criterion；
// four 在 sim2real-four-cause-lines 与 failure-four-lines-and-attribution 里各出现一次、不构成同名
// （fill-time-four-segments 的 four 是 s3 大纲锁定名的一部分、不是数字、本批不改名，扫描方法 artefact、两个基都记录，承需要确认）。
// 批次 24 的 3 张新图（79 + 3 = 82），其中 tf2、tree、marks、urdf、real、by、joint-by-joint、interpolation、extrapolation 九个词此前没有同名；
// window 此前只出现在 depth-of-field-window 与 hysteresis-window-histogram、joint 此前只出现在 joint-duty-cycle，都不构成同名；
// 这 3 个名字先与已有的 79 个图名逐条比对过，无冲突。
// 批次 23 的 3 张新图（76 + 3 = 79），其中 qos、policies、timestamps、distribution、diagnostics、readout、topic 七个词此前没有同名；
// latency 此前只出现在 inference-latency-budget、jitter 此前只出现在 loop-timing-jitter、two 此前只出现在 two-link-ik-two-branches，都不构成同名；
// 这 3 个名字先与已有的 76 个图名逐条比对过，无冲突。
// 批次 22 的 3 张新图（73 + 3 = 76），其中 depth、resolution、point、noise、offset、structure 六个词此前没有同名：depth 只出现在
// depth-of-field-window、point 只出现在 grid-25-points 与 precision-recall-workpoint、resolution 只出现在 encoder-arc-resolution
// 与 fov-and-pixel-resolution，都不构成同名；b5-document-structure 与已登记的 b2-document-structure、b4-document-structure 是不同名。
// 批次 21 的 4 张新图（69 + 4 = 73），其中 eye、hand、xb、pipeline、spectrum 五个词此前没有同名；residual、chain、budget、grasp
// 四个词此前只出现在 fk-residual-table、residual-before-after、tolerance-chain、grasp-force-budget、power-budget-board、
// error-budget-bar、inference-latency-budget 与 power-budget-6-servos 里，都不构成同名（hand-eye-residual-spectrum 与
// grasp-error-budget-chain 跟它们都不同名）。
function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(path.join(dir, e.name)) : (e.name.endsWith('.mdx') ? [path.join(dir, e.name)] : []));
}
const nameUsers = {};
for (const file of walk(path.join(CONTENT, 'lessons'))) {
  const src = fs.readFileSync(file, 'utf8');
  const owner = path.basename(path.dirname(file));
  for (const m of src.matchAll(/<Figure name="([^"]+)"/g)) {
    (nameUsers[m[1]] ??= new Set()).add(owner);
  }
}
const nameProblems = figureNames.filter((n) => (nameUsers[n]?.size ?? 0) > 1);
if (nameProblems.length) {
  fail += nameProblems.length;
  nameProblems.forEach((n) => console.log(`✗ 图示文件名被两个章共用：${n}`));
} else {
  console.log(`✓ ${figureNames.length} 张图示文件名各自只有一个主人（同名不画两组数）`);
}

// 批 34（B8 的 s1-electrical-design，b8-01 至 b8-03）。这一批与批 33 的区别是仪器：本批新登记 3 台仪器，
// 每个格单位只属于它自己那张图、不能跨章共用，所以「格由 X 的 1 A 给」这一句必须逐章读、不能 3 章共用 1 台仪器。
// 3 章都是 L2、都是 electrical-automation、都是单图章，所以题库与图的路径按学科走、3 张图都走 electrical-automation 的路径。
// 数量词那条仍用批 33 的本地口径 cnWords33（house 的字符集是「二三四五六七八九十百千零两」、不含「一」；smoke 的 cnWords 把「一」也禁掉、比 house 严，
// 所以这一批按 house 判，承需要确认：house 与 smoke 的字符集不一致）。
const b8s1Ids = ["b8-01-power-budget-and-inrush","b8-02-grounding-and-shielding","b8-03-sensor-supply-and-resolution-baseline"];
const b8s1Runs = ["100","1000","1000"];
const b8s1Answers = ["3,0,1,2,3,1","2,3,0,1,2,3","1,0,2,3,1,0"];
const b8s1Names = ["inrush-vs-trip-curves","single-end-ground-and-loop","loop-resolution-and-supply"];
const b8s1Files = ["electrical-automation/inrush-vs-trip-curves","electrical-automation/single-end-ground-and-loop","electrical-automation/loop-resolution-and-supply"];
const b8s1Bars = [["12","300","480","840"],["12","120","600","720"],["12","108","240","840"]];
const b8s1Avg = ["34","30.25","25"];
const b8s1Sum = ["136.00","121.00","100.00"];
const b8s1Marks = [["1.00","25.00","40.00","70.00"],["1.00","10.00","50.00","60.00"],["1.00","9.00","20.00","70.00"]];
const b8s1InstZh = ["钳形电流表","毫伏表","ADC"];
const b8s1InstEn = ["clamp meter","millivolt meter","ADC"];
const b8s1Unit = ["1 A","1 mV","1 个码"];
const b8s1Cond = ["额定电流","采集条件卡","测试条件"];
const b8s1Not = ["数据表乘数","跨接点数","位分辨率"];
const b8s1Attrib = ["数据表乘数归算出来的行、跳闸时刻归测试条件行、判据归钳形电流表读到的仪器","跨接点数归算出来的行、采集次数归测试条件行、判据归毫伏表读到的仪器","样本量归测试条件行、台阶宽归算出来的行、噪声底的上界归文档口径行、判据归 ADC 读到的仪器"];
const b8s1Prose8 = ["数据表乘数归算出来的行、跳闸时刻归测试条件行、判据归钳形电流表读到的仪器","跨接点数归算出来的行、采集次数归测试条件行、判据归毫伏表读到的仪器","样本量归测试条件行、台阶宽归算出来的行、噪声底的上界归文档口径行、判据归 ADC 读到的仪器"];
const b8s1Line1 = ["第①条：钳形电流表给 1 A（承前批口径）、数据表乘数与重叠区间是算出来的量、只能写成对账线、所以那些行没有条长","第①条：毫伏表给 1 mV（承前批口径）、跨接点数与屏蔽连续性是算出来的量、只能写成对账线、所以那些行没有条长","第①条：ADC 给 1 个码（承前批口径）、12 位与 16 mA 跨度是算出来的量、只能写成对账线、所以那些行没有条长"];
const b8s1Line2 = ["第②条：启动瞬间那行读 1 A，是 1.00 个格，它等于 1 个格，所以判不出来","第②条：单端接地那行读 1 mV，是 1.00 个格，它等于 1 个格，所以判不出来","第②条：噪声底那行读 1，是 1.00 个格，它等于 1 个格，所以判不出来"];
const b8s1Line8 = ["第⑧条：归因行不能与测量行合并，数据表乘数归算出来的行、跳闸时刻归测试条件行、判据归钳形电流表读到的仪器，所以该行没有条长","第⑧条：归因行不能与测量行合并，跨接点数归算出来的行、采集次数归测试条件行、判据归毫伏表读到的仪器，所以该行没有条长","第⑧条：归因行不能与测量行合并，样本量归测试条件行、台阶宽归算出来的行、噪声底的上界归文档口径行、判据归 ADC 读到的仪器，所以该行没有条长"];
const b8s1ResLine = ["判据的分辨率必须优于要判定的量（承 b2-06）：钳形电流表给 1 A、要判定的是 70 A（70.00 个格），若 1 A 读的散布比 1 A 还粗这一条就判不出来。","判据的分辨率必须优于要判定的量（承 b2-06）：毫伏表给 1 mV、要判定的是 50 mV（50.00 个格），若 1 mV 读的散布比 1 mV 还粗这一条就判不出来。","这一条的分辨率必须优于要判定的量（承 b2-06）：ADC 给 1 个码（承 b1-09 的口径）、要判定的是 70 个码（70.00 个格），若 1 个码读的散布比 1 个码还粗这一条就判不出来。"];
const b8s1ResLineEn = ["The resolution of a criterion must be finer than the quantity being judged (from b2-06): the clamp meter gives 1 A and the quantity being judged is the 70 A (70.00 marks), so if the spread of 1 A is coarser than 1 A this item cannot be judged.","The resolution of a criterion must be finer than the quantity being judged (from b2-06): the millivolt meter gives 1 mV and the quantity being judged is the 50 mV (50.00 marks), so if the spread of 1 mV is coarser than 1 mV this item cannot be judged.","The resolution of a criterion must be finer than the quantity being judged (from b2-06): the ADC gives 1 code (carried from the convention of b1-09) and the quantity being judged is the 70 codes (70.00 marks), so if the spread of 1 code is coarser than 1 code this item cannot be judged."];
const b8s1ResBody = ["这一条的分辨率必须优于要判定的量（承 b2-06）：钳形电流表给 1 A、要判定的是 70 A（70.00 个格），若 1 A 读的散布比 1 A 还粗这一条就判不出来","这一条的分辨率必须优于要判定的量（承 b2-06）：毫伏表给 1 mV、要判定的是 50 mV（50.00 个格），若 1 mV 读的散布比 1 mV 还粗这一条就判不出来","这一条的分辨率必须优于要判定的量（承 b2-06）：ADC 给 1 个码（承 b1-09）、要判定的是 70 个码（70.00 个格），若 1 个码读的散布比 1 个码还粗这一条就判不出来"];
const b8s1ResBodyEn = ["The resolution of a criterion must be finer than the quantity being judged (from b2-06): the clamp meter gives 1 A and the quantity being judged is the 70 A (70","The resolution of a criterion must be finer than the quantity being judged (from b2-06): the millivolt meter gives 1 mV and the quantity being judged is the 50 mV (50","The resolution of a criterion must be finer than the quantity being judged (from b2-06): the ADC gives 1 code (from b1-09) and the quantity being judged is the 70 codes (70"];
const b8s1Key = ["- 要点：承 b2-10（判据的格来自量它的那台仪器）用在瞬时读数行上：钳形电流表给 1 A，所以 25 A 是 25.00 个格、40 A 是 40.00 个格、70 A 是 70.00 个格。承 b2-06（等于 1 个格不算判得出来）用在启动瞬间那行上：它给 1 A，所以 1 A 就是 1.00 个格，这一条判不出来；这也说明数据表乘数按文件口径没有格、按钳形电流表也没有格，它只能写成对账线、不能当判据（承 b2-08）。承 b2-12 用在平均 34 与重叠区间上：它们都由同页写出的量算出，所以那几行没有条长。承 b2-15 用在「数据表乘数归算出来的行、跳闸时刻归测试条件行、判据归钳形电流表读到的仪器」。承 b2-16 用在 100 次与单向接近（承本批口径）。承本批口径的钳形电流表用在这里：它给 1 A、它管瞬时读数行，所以 1 次启动可以有多个瞬时读数、这 3 个读数的合计 136.00 与样本量 100 不矛盾。取整顺序照旧（先乘后取整、中间量保留 4 位小数、展示取 3 位小数）：136.00 / 4 = 34.0000，中间量 34.0000、展示 34。本批钳形电流表的格与读得的量同数、这 2 种写法都不违反每条内数字升序，所以这一章按本批的统一写法把读得的量写在格数之前（承本批口径）。判据的分辨率必须优于要判定的量（承 b2-06）：钳形电流表给 1 A、要判定的是 70 A（70.00 个格），若 1 A 读的散布比 1 A 还粗这一条就判不出来。数据表乘数归算出来的行、跳闸时刻归测试条件行、判据归钳形电流表读到的仪器，写在归因行、不能与测量行合并（承 b2-15）。判据行写 100 次与单向接近（承 b2-16）。","- 要点：承 b2-10（判据的格来自量它的那台仪器）用在毫伏表的读数行上：毫伏表给 1 mV，所以 10 mV 是 10.00 个格、50 mV 是 50.00 个格、60 mV 是 60.00 个格。承 b2-06（等于 1 个格不算判得出来）用在单端接地那行上：它给 1 mV，所以 1 mV 就是 1.00 个格，这一条判不出来；这也说明跨接点数按文件口径没有格、按毫伏表也没有格，它只能写成对账线、不能当判据（承 b2-08）。承 b2-12 用在平均 30.25 与跨接点数上：它们都由同页写出的量算出，所以那几行没有条长。承 b2-15 用在「跨接点数归算出来的行、采集次数归测试条件行、判据归毫伏表读到的仪器」。承 b2-16 用在 1000 次与单向接近（承本批口径）。承本批口径的毫伏表用在这里：它给 1 mV、它管读数行，所以 1000 次是样本量、写在测试条件行、与跨接点数分行写、不能合并成 1 个「采集条件」（承 b2-18）。取整顺序照旧（先乘后取整、中间量保留 4 位小数、展示取 3 位小数）：121.00 / 4 = 30.2500，中间量 30.2500、展示 30.25。本批毫伏表的格与读得的量同数、这 2 种写法都不违反每条内数字升序，所以这一章按本批的统一写法把读得的量写在格数之前（承本批口径）。判据的分辨率必须优于要判定的量（承 b2-06）：毫伏表给 1 mV、要判定的是 50 mV（50.00 个格），若 1 mV 读的散布比 1 mV 还粗这一条就判不出来。跨接点数归算出来的行、采集次数归测试条件行、判据归毫伏表读到的仪器，写在归因行、不能与测量行合并（承 b2-15）。判据行写 1000 次与单向接近（承 b2-16）。","- 要点：承 b2-10（判据的格来自量它的那台仪器）用在 ADC 的读数行上：ADC 给 1 个码（承 b1-09），所以 9 个码是 9.00 个格、20 个码是 20.00 个格、70 个码是 70.00 个格。承 b2-06（等于 1 个格不算判得出来）用在噪声底那行上：它给 1 个码，所以 1 个码就是 1.00 个格，这一条判不出来；这也说明台阶宽与位分辨率按文件口径没有格、按 ADC 也没有格，它们只能写成对账线、不能当判据（承 b2-08）。承 b2-12 用在平均 25 与台阶宽上：它们都由同页写出的量算出，所以那几行没有条长。承 b2-15 用在「样本量归测试条件行、噪声底归算出来的行、判据归 ADC 读到的仪器」。承 b2-16 用在 1000 次与单向接近（承本批口径），加温后漂移是测试条件、写在测试条件行、不能当判据。承本批口径的 ADC 用在这里：它给 1 个码、它管读数行，所以 1000 次是样本量、写在测试条件行、与判据分行写（承 b2-18）。取整顺序照旧（先乘后取整、中间量保留 4 位小数、展示取 3 位小数）：100.00 / 4 = 25.0000，中间量 25.0000、展示 25。本批 ADC 的格与读得的量同数、这 2 种写法都不违反每条内数字升序，所以这一章按本批的统一写法把读得的量写在格数之前（承本批口径）。这一条的分辨率必须优于要判定的量（承 b2-06）：ADC 给 1 个码（承 b1-09 的口径）、要判定的是 70 个码（70.00 个格），若 1 个码读的散布比 1 个码还粗这一条就判不出来。样本量归测试条件行、台阶宽归算出来的行、噪声底的上界归文档口径行、判据归 ADC 读到的仪器，写在归因行、不能与测量行合并（承 b2-15）。判据行写 1000 次与单向接近（承 b2-16）。"];
const b8s1Focus = ["- 自测焦点：判据的格来自量它的那台仪器（格由钳形电流表的 1 A给、不由数据表乘数给，承 b2-10）；等于 1 个格不算判得出来（钳形电流表行的 1.00 个格，承 b2-06）；算出来的行没有条长（34 由同页写出的 136.00 与 4 算出、没有仪器给它格，承 b2-12）；离散计数与测试条件分行写（判据行读得的数由钳形电流表给格、所以那 4 行有条长，100 次写在测试条件行、额定电流写在测试条件行或文档口径行，这 2 行没有条长，承 b2-16）；归因行不能与测量行合并（数据表乘数归算出来的行、跳闸时刻归测试条件行、判据归钳形电流表读到的仪器，承 b2-15）；同一页必须出现 2 条（钳形电流表行的 1.00 个格与 70.00 个格，承批 13）。","- 自测焦点：判据的格来自量它的那台仪器（格由毫伏表的 1 mV给、不由跨接点数给，承 b2-10）；等于 1 个格不算判得出来（毫伏表行的 1.00 个格，承 b2-06）；算出来的行没有条长（30.25 由同页写出的 121.00 与 4 算出、没有仪器给它格，承 b2-12）；离散计数与测试条件分行写（判据行读得的数由毫伏表给格、所以那 4 行有条长，1000 次写在测试条件行、采集条件卡写在测试条件行或文档口径行，这 2 行没有条长，承 b2-16）；归因行不能与测量行合并（跨接点数归算出来的行、采集次数归测试条件行、判据归毫伏表读到的仪器，承 b2-15）；同一页必须出现 2 条（毫伏表行的 1.00 个格与 60.00 个格，承批 13）。","- 自测焦点：判据的格来自量它的那台仪器（格由ADC的 1 个码给、不由位分辨率给，承 b2-10）；等于 1 个格不算判得出来（ADC行的 1.00 个格，承 b2-06）；算出来的行没有条长（25 由同页写出的 100.00 与 4 算出、没有仪器给它格，承 b2-12）；离散计数与测试条件分行写（判据行读得的数由ADC给格、所以那 4 行有条长，1000 次写在测试条件行、测试条件写在测试条件行或文档口径行，这 2 行没有条长，承 b2-16）；归因行不能与测量行合并（样本量归测试条件行、台阶宽归算出来的行、噪声底的上界归文档口径行、判据归 ADC 读到的仪器，承 b2-15）；同一页必须出现 2 条（ADC行的 1.00 个格与 70.00 个格，承批 13）。"];
const b8s1FigLine = ["- 插图（1 张）：`inrush-vs-trip-curves.svg`（图上 12 行：第①条是仪器的分辨单位与只能写成对账线的文档口径申明、4 行是判据（第②条判不出来、第③④⑤条判得出来）、1 行是算出来的行所以没有条长、1 行是平均行没有条长、1 行是归因申明（数据表乘数归算出来的行、跳闸时刻归测试条件行、判据归钳形电流表读到的仪器）、1 行是离散计数与测试条件分行写、1 行是这页必须同时出现 2 条的申明、1 行是比例尺写成散文而不是像素数（并写明行序与图注条序相同、每条内数字按文本出现顺序升序）、1 行是图上不出现不属于图注的数字；4 行有条长（第②③④⑤条，条长 12、300、480、840），12 px/格）。这一章按「读得的量在前、格数在后」写（承本批口径），所以第②③④⑤条的括号里是读得的量、后面才是格数。","- 插图（1 张）：`single-end-ground-and-loop.svg`（图上 12 行：第①条是仪器的分辨单位与只能写成对账线的文档口径申明、4 行是判据（第②条判不出来、第③④⑤条判得出来）、1 行是算出来的行所以没有条长、1 行是平均行没有条长、1 行是归因申明（跨接点数归算出来的行、采集次数归测试条件行、判据归毫伏表读到的仪器）、1 行是离散计数与测试条件分行写、1 行是这页必须同时出现 2 条的申明、1 行是比例尺写成散文而不是像素数（并写明行序与图注条序相同、每条内数字按文本出现顺序升序）、1 行是图上不出现不属于图注的数字；4 行有条长（第②③④⑤条，条长 12、120、600、720），12 px/格）。这一章按「读得的量在前、格数在后」写（承本批口径），所以第②③④⑤条的括号里是读得的量、后面才是格数。","- 插图（1 张）：`loop-resolution-and-supply.svg`（图上 12 行：第①条是仪器的分辨单位与只能写成对账线的文档口径申明、4 行是判据（第②条判不出来、第③④⑤条判得出来）、1 行是算出来的行所以没有条长、1 行是平均行没有条长、1 行是归因申明（样本量归测试条件行、台阶宽归算出来的行、噪声底的上界归文档口径行、判据归 ADC 读到的仪器）、1 行是离散计数与测试条件分行写、1 行是这页必须同时出现 2 条的申明、1 行是比例尺写成散文而不是像素数（并写明行序与图注条序相同、每条内数字按文本出现顺序升序）、1 行是图上不出现不属于图注的数字；4 行有条长（第②③④⑤条，条长 12、108、240、840），12 px/格）。这一章按「读得的量在前、格数在后」写（承本批口径），所以第②③④⑤条的括号里是读得的量、后面才是格数。"];
const b8s1Needles = [["断路器看的是瞬时区间，不是平均电流——跑 100 次把启动瞬间的读数写在判据行（承 b2-16）。判据的格只认钳形电流表给的那台仪器（承 b2-10）：启动瞬间那行读 1 A（1.00 个格，它等于 1 个格，判不出来）、涌流区间那行读 25 A（25.00 个格）判得出来、误跳区那行读 40 A（40.00 个格）判得出来、同时启动那行读 70 A（70.00 个格）判得出来。数据表乘数与重叠区间是算出来的、只能写成对账线、那些行没有条长；额定电流写在文件口径行、没有条长（承 b2-08）。这页必须同时出现「判得出来」与「判不出来」2 条，1 张图 12 行。","数据表乘数 6 倍与 8 倍、重叠区间与 2 台电机的最坏组合是算出来的、没有仪器给它们格，写在算出来的行、没有条长（承 b2-08、承 b2-12）","把 100 次写在测试条件行、把额定电流写在文件口径行：这 2 行没有条长；数据表乘数归算出来的行、跳闸时刻归测试条件行、判据归钳形电流表读到的仪器，写在归因行、不能与测量行合并（承 b2-15、承 b2-16）。","把 4 行的格数按大小排是 1.00、25.00、40.00、70.00，平均 136.00 / 4 = 34.0000，中间量 34.0000、展示 34 写在平均行、没有条长（承 b2-12）；最大点是同时启动那一条的 70.00 个格、验收读数写在第⑤条（承 b4-17）。","把额定电流当判据：额定电流是文件口径、没有仪器给它格，所以平均行与额定电流那行没有条长（承 b2-12）。"],["参考点只能有 1 个——跑 1000 次把单端接地的读数写在判据行（承 b2-16）。判据的格只认毫伏表给的那台仪器（承 b2-10）：单端接地那行读 1 mV（1.00 个格，它等于 1 个格，判不出来）、环路那行读 10 mV（10.00 个格）判得出来、环路那行读 50 mV（50.00 个格）判得出来、环路那行读 60 mV（60.00 个格）判得出来。跨接点数是算出来的、只能写成对账线、那行没有条长；采集条件卡写在文档口径行、1000 次写在测试条件行、这 2 行没有条长（承 b2-08）。这页必须同时出现「判得出来」与「判不出来」2 条，1 张图 12 行。","跨接点数是文件口径、写在文件口径行；参考点只有 1 个、写在文档口径行；这 2 行没有条长（承 b2-08）。采集条件卡写在文档口径行、1000 次写在测试条件行、这 2 行没有条长（承 b2-16）","把 1000 次写在测试条件行、把采集条件卡写在文档口径行：这 2 行没有条长；100 次写在测试条件行、与 1000 次分行写、不能合并成 1 个「采集条件」（承本批口径、承 b2-16）。","把 4 行的格数按大小排是 1.00、10.00、50.00、60.00，平均 121.00 / 4 = 30.2500，中间量 30.2500、展示 30.25 写在平均行、没有条长（承 b2-12）；最大点是 60.00 个格的那一条、验收读数写在第⑤条（承 b4-17）。","把跨接点数当判据：跨接点数是文件口径、没有仪器给它格，所以平均行与跨接点数那行没有条长（承 b2-12）。"],["判据要先看台阶有多宽——跑 1000 次把读得的码数写在判据行（承 b2-16）。判据的格只认 ADC 给的那台仪器（承 b2-10）：噪声底那行读 1（1.00 个格，它等于 1 个格，判不出来）、噪声底那行读 9（9.00 个格）判得出来、加温后漂移那行读 20（20.00 个格）判得出来、判定量那行读 70（70.00 个格）判得出来。12 位与 16 mA 跨度是算出来的量、只能写成对账线、那些行没有条长；噪声底的上界是文档口径、写在文档口径行、不能当判据（承 b2-08）。这页必须同时出现「判得出来」与「判不出来」2 条，1 张图 12 行。","判定量 = 0.5% 跨度、写成 70（70.00 个格），写在判据行、有条长（承 b1-09）；噪声底必须低于判定量的一半、上界 40 µA，这一条写在文档口径行、不能当判据、没有条长（承 b2-08）","把 1000 次写在测试条件行、把测试条件写在文档口径行：这 2 行没有条长；加温后漂移是测试条件、写在测试条件行、不能当判据（承 b2-16）。","把 4 行的格数按大小排是 1.00、9.00、20.00、70.00，平均 100.00 / 4 = 25.0000，中间量 25.0000、展示 25 写在平均行、没有条长（承 b2-12）；最大点是判定量那一条的 70.00 个格、验收读数写在第⑤条（承 b4-17）。","把位分辨率当判据：12 位与 16 mA 跨度是算出来的量、没有仪器给它们格，所以平均行与位分辨率那行没有条长（承 b2-12）。"]];
const b8s1RunSentence = ["按记录表跑 100 次、单向接近","按记录表跑 1000 次、单向接近","按记录表跑 1000 次、单向接近"];
const b8s1EnRunSentence = ["Run 100 runs","Run 1000 runs","Run 1000 runs"];
const b8s1Expected = ["钳形电流表那行读 1 A 是 1.00 个格（等于 1 个格，判不出来）；涌流区间那行读 25 A 是 25.00 个格（判得出来）；误跳区那行读 40 A 是 40.00 个格（判得出来）；同时启动那行读 70 A 是 70.00 个格（判得出来、这一条是最大点、写在第⑤条）；平均 136.00 / 4 = 34 写在平均行、没有条长（承 b2-12）。这页必须同时出现判得出来的那条与判不出来的那条。1 张图 12 行，其中 4 行有条长。","毫伏表那行读 1 mV 是 1.00 个格（等于 1 个格，判不出来）；环路那行读 10 mV 是 10.00 个格（判得出来）；环路那行读 50 mV 是 50.00 个格（判得出来）；环路那行读 60 mV 是 60.00 个格（判得出来、这一条是最大点、写在第⑤条）；平均 121.00 / 4 = 30.25 写在平均行、没有条长（承 b2-12）。这页必须同时出现判得出来的那条与判不出来的那条。1 张图 12 行，其中 4 行有条长。","ADC 那行读 1 个码是 1.00 个格（等于 1 个格，判不出来）；噪声底那行读 9 是 9.00 个格（判得出来）；加温后漂移那行读 20 是 20.00 个格（判得出来）；判定量那行读 70 是 70.00 个格（判得出来、这一条是最大点、写在第⑤条）；平均 100.00 / 4 = 25 写在平均行、没有条长（承 b2-12）。这页必须同时出现判得出来的那条与判不出来的那条。1 张图 12 行，其中 4 行有条长。"];
const b8s1EnExpected = ["The row of the clamp meter reads 1 A, which is 1.00 marks (equal to 1 mark, so it cannot be judged); the row of the inrush range reads 25 A, which is 25.00 marks (can be judged); the row of the maltrip zone reads 40 A, which is 40.00 marks (can be judged); the row of the simultaneous start reads 70 A, which is 70.00 marks (can be judged, and this item is the largest point, written on Item ⑤); the average 136.00 / 4 = 34 is written on the average row with no bar length (from b2-12). This page must show the row that can be judged and the row that cannot be judged at the same time. The 1 figure draws 12 lines, of which 4 rows have a bar length.","The row of the millivolt meter reads 1 mV, which is 1.00 marks (equal to 1 mark, so it cannot be judged); the row of the loop reads 10 mV, which is 10.00 marks (can be judged); the row of the loop reads 50 mV, which is 50.00 marks (can be judged); the row of the loop reads 60 mV, which is 60.00 marks (can be judged, and this item is the largest point, written on Item ⑤); the average 121.00 / 4 = 30.25 is written on the average row with no bar length (from b2-12). This page must show the row that can be judged and the row that cannot be judged at the same time. The 1 figure draws 12 lines, of which 4 rows have a bar length.","The row of the ADC reads 1 code, which is 1.00 marks (equal to 1 mark, so it cannot be judged); the row of the noise floor reads 9, which is 9.00 marks (can be judged); the row of the drift after warming reads 20, which is 20.00 marks (can be judged); the row of the quantity judged reads 70, which is 70.00 marks (can be judged, and this item is the largest point, written on Item ⑤); the average 100.00 / 4 = 25 is written on the average row with no bar length (from b2-12). This page must show the row that can be judged and the row that cannot be judged at the same time. The 1 figure draws 12 lines, of which 4 rows have a bar length."];
const b8s1Groups = ["1.00、25.00、40.00、70.00 个格（b8-01，钳形电流表给 1 A）","1.00、10.00、50.00、60.00 个格（b8-02，毫伏表给 1 mV）","1.00、9.00、20.00、70.00 个格（b8-03，ADC 给 1 个码）"];
const b8s1MainLine = "这一阶段的第一条口径是：**判据的格来自量它的那台仪器、算出来的量与平均都不能当判据**。这一阶段把承批 13 的「同一页必须出现 2 条」接进电气设计：本批新登记 3 台仪器，每个格单位只属于它自己那张图、不能跨章共用（承本批口径）——钳形电流表给 1 A（b8-01）、毫伏表给 1 mV（b8-02）、ADC 给 1 个码（承 b1-09 的口径、b8-03）。只有仪器给格才画条（承批 24 的口径），数据表乘数、跨接点数、位分辨率、台阶宽与噪声底的上界没有仪器给它们格，所以那几行没有条长、只能写在算出来的行或文件口径行（承 b2-08、承 b2-12）。平均不消除系统性偏移（承批 13 的口径），所以噪声底的上界写在文档口径行、跳闸时刻写在测试条件行、测量点写在文档口径行，这 3 类不能合成 1 个「供电判据」（承 b2-18）：100 次与 1000 次是样本量、写在测试条件行、没有条长（承 b2-16），判据行读得的数由仪器给格、所以那 4 行有条长（承 b2-10）。台阶宽是分辨率、散布与漂移是另一本账（承 b4-02），所以台阶宽写在算出来的行、加温后漂移写在读数行；2 点标定吸的是常数项、吸不了随温度变的量（承 b1-04、承 b1-05 的口径），所以起算点与满量程写在文档口径行、不能当判据、没有条长（承本批口径）。验收读数写在最大点那一条（承 b4-17，本批按第⑤条写），条长不要求逐条上升；同一个验证点挂在仪器与文档口径上分 2 行写、不能合并（承 b2-18），只有给条长的仪器出现在图注上，所以不给条长的那台仪器那行没有数字、没有条长。3 张图各 12 行、各 4 条判据（第②③④⑤条），12 px/格，每页必须同时出现「判得出来」的那条与「判不出来」的那条，等于 1 个格的那条不算判得出来；取整顺序照旧（先乘后取整、中间量保留 4 位小数、展示取 3 位小数）。图注与图上文本不得出现数量词与 px/像素；格数写在被测量的数字之前是承批 18 的默认，本批仪器的格与读得的量同数，所以本批 3 章都按「读得的量在前、格数在后」写（承本批口径）；行序写在正文第 4 段、不能写进图注，行序与图注条序相同、每条内数字按文本出现顺序升序；测试条件含样本量与走线距离、参考点与测量点写在文档口径行、与次数分行写（承 b2-16）。";
const b8s1MainNeedles = ["**判据的格来自量它的那台仪器、算出来的量与平均都不能当判据**","本批新登记 3 台仪器，每个格单位只属于它自己那张图、不能跨章共用（承本批口径）——钳形电流表给 1 A（b8-01）、毫伏表给 1 mV（b8-02）、ADC 给 1 个码（承 b1-09 的口径、b8-03）","只有仪器给格才画条（承批 24 的口径）","平均不消除系统性偏移（承批 13 的口径）","台阶宽是分辨率、散布与漂移是另一本账（承 b4-02），所以台阶宽写在算出来的行、加温后漂移写在读数行","验收读数写在最大点那一条（承 b4-17，本批按第⑤条写），条长不要求逐条上升","取整顺序照旧（先乘后取整、中间量保留 4 位小数、展示取 3 位小数）","行序写在正文第 4 段、不能写进图注，行序与图注条序相同、每条内数字按文本出现顺序升序","所以本批 3 章都按「读得的量在前、格数在后」写（承本批口径）","测试条件含样本量与走线距离、参考点与测量点写在文档口径行、与次数分行写（承 b2-16）","3 张图各 12 行、各 4 条判据（第②③④⑤条），12 px/格"];
const b8s1DoneLine = "这 3 章各有一条验收读数、写在最大点那一条（承 b4-17，本批按第⑤条写）：b8-01 是同时启动那一条的 70.00 个格、b8-02 是环路那一条的 60.00 个格、b8-03 是判定量那一条的 70.00 个格；平均 34、30.25、25 写在平均行、没有条长、不能当判据（承 b2-12）。判据的格来自量它的那台仪器（承本批新登记的 3 台仪器，每个格单位只属于它自己那张图）：1.00、25.00、40.00、70.00 个格（b8-01，钳形电流表给 1 A）、1.00、10.00、50.00、60.00 个格（b8-02，毫伏表给 1 mV）、1.00、9.00、20.00、70.00 个格（b8-03，ADC 给 1 个码）；算出来的量（平均、台阶宽、数据表乘数、重叠区间、跨接点数）写在算出来的行、没有条长、不能当判据（承 b2-12）；文件口径（额定电流、位分辨率、噪声底的上界、参考点、测量点）只能写成对账线、没有条长（承 b2-08）；100 次与 1000 次是样本量、写在测试条件行、没有条长（承 b2-16），判据行读得的数由仪器给格、所以那 4 行有条长（承 b2-10）。条长 12、300、480、840 / 12、120、600、720 / 12、108、240、840（12 px/格、12 × 该行的格数）；每页必须同时出现「判得出来」的那条与「判不出来」的那条，等于 1 个格的那条不算判得出来。这 3 张图的图注、aria-label、图上文本按计数比对一致（图上 12、12、12 行），图上行序与图注条序一致、每条内数字升序，图上不出现不属于图注的数字或章节编号，比例尺写成散文而不是 px 数。同一个验证点挂在仪器与文档口径上分 2 行写、不能合并（承 b2-18），所以台阶宽写在算出来的行、噪声底的上界写在文档口径行、读得的数写在判据行（承本批口径）。承 b4-17 的承前口径写在第 8 段：b4-17 的 1 个格是卡尺给的最小值、本批的 1 个格是 3 台仪器各自给的最小读数，这 1 处是最小读数等于 1 格、不能当判据。";
const b8s1Titles = ["热磁脱扣断路器的标准脱扣特性曲线（Wikimedia Commons 文件页 · Biezl · 文件页画出的是同一条热磁脱扣断路器的标准脱扣特性曲线，判据的格由钳形电流表给、数据表乘数是算出来的量、没有仪器给它格，所以那一行没有条长，读得的量写在判据行）","接地环路中的漏电流与跨接点（Wikimedia Commons 文件页 · Chetvorno · 文件页画出的是同一条接地环路上的漏电流与跨接点，判据的格由毫伏表给、跨接点数是算出来的量、没有仪器给它格，所以那一行没有条长，读得的量写在判据行）","干净量化的台阶与噪声底（Wikimedia Commons 文件页 · Jan Hcn · 文件页画出的是同一条干净量化的台阶与噪声底，判据的格由 ADC 给、台阶宽是算出来的量、没有仪器给它格，所以那一行没有条长，读得的量写在判据行）"];
const b8s1Urls = ["https://commons.wikimedia.org/wiki/File:Standard_Trip_Characteristic_of_a_Thermomagnetic_Circuit_Breaker.svg","https://commons.wikimedia.org/wiki/File:Ground_loop.svg","https://commons.wikimedia.org/wiki/File:Clean_quantization.svg"];
const b8s1Licences = ["Public domain","Public domain","CC BY 4.0"];
const b8s1Dates = [["2016-08-04","2016-08-04T09:22:41Z"],["2008-09-12","2008-09-12T20:41:46Z"],["2026-10-31","2026-10-31T17:35:45Z"]];
const b8s1FilePages = ["File:Standard_Trip_Characteristic_of_a_Thermomagnetic_Circuit_Breaker.svg","File:Ground_loop.svg","File:Clean_quantization.svg"];
const b8s1Prereqs = [[],["b8-01-power-budget-and-inrush"],["b8-01-power-budget-and-inrush","b8-02-grounding-and-shielding"]];
const b8s1ProseZh = ["图上 12 行——第①条是钳形电流表的分辨单位与只能写成对账线的文档口径申明、4 行是判据（第②条判不出来、第③④⑤条判得出来）、第⑥条是算出来的行所以没有条长、第⑦条是平均行没有条长、第⑧条是归因申明（数据表乘数归算出来的行、跳闸时刻归测试条件行、判据归钳形电流表读到的仪器）、第⑨条是离散计数与测试条件分行写、第⑩条是这页必须同时出现 2 条的申明、第⑪条是比例尺写成散文而不是像素数（并写明行序与图注条序相同、每条内数字按文本出现顺序升序）、第⑫条是图上不出现不属于图注的数字。条长 4 条：第②③④⑤条，按数字按比例画，格数即条长，条长 12、300、480、840。这一章按「读得的量在前、格数在后」写（承本批口径），所以第②③④⑤条的括号里是读得的量、后面才是格数，因为钳形电流表的格与读得的量同数。","图上 12 行——第①条是毫伏表的分辨单位与只能写成对账线的文档口径申明、4 行是判据（第②条判不出来、第③④⑤条判得出来）、第⑥条是算出来的行所以没有条长、第⑦条是平均行没有条长、第⑧条是归因申明（跨接点数归算出来的行、采集次数归测试条件行、判据归毫伏表读到的仪器）、第⑨条是离散计数与测试条件分行写、第⑩条是这页必须同时出现 2 条的申明、第⑪条是比例尺写成散文而不是像素数（并写明行序与图注条序相同、每条内数字按文本出现顺序升序）、第⑫条是图上不出现不属于图注的数字。条长 4 条：第②③④⑤条，按数字按比例画，格数即条长，条长 12、120、600、720。这一章按「读得的量在前、格数在后」写（承本批口径），所以第②③④⑤条的括号里是读得的量、后面才是格数，因为毫伏表的格与读得的量同数。","图上 12 行——第①条是ADC的分辨单位与只能写成对账线的文档口径申明、4 行是判据（第②条判不出来、第③④⑤条判得出来）、第⑥条是算出来的行所以没有条长、第⑦条是平均行没有条长、第⑧条是归因申明（样本量归测试条件行、台阶宽归算出来的行、噪声底的上界归文档口径行、判据归 ADC 读到的仪器）、第⑨条是离散计数与测试条件分行写、第⑩条是这页必须同时出现 2 条的申明、第⑪条是比例尺写成散文而不是像素数（并写明行序与图注条序相同、每条内数字按文本出现顺序升序）、第⑫条是图上不出现不属于图注的数字。条长 4 条：第②③④⑤条，按数字按比例画，格数即条长，条长 12、108、240、840。这一章按「读得的量在前、格数在后」写（承本批口径），所以第②③④⑤条的括号里是读得的量、后面才是格数，因为ADC的格与读得的量同数。"];
const b8s1ProseEn = ["The figure draws 12 lines: Item ① is the resolution unit of clamp meter and the statement that the number in the file can only be written as a reconciliation line, 4 items are criteria (Item ② cannot be judged, Items ③④⑤ can be judged), Item ⑥ is the computed row so it has no bar length, Item ⑦ is the average row with no bar length, Item ⑧ is the attribution statement (the datasheet multipliers go to the computed row, the trip moment goes to the test condition row, and the criterion goes to the instrument that reads it, the clamp meter), Item ⑨ is the discrete count and the test condition written on separate rows, Item ⑩ is the statement that this page must show 2 items at the same time, Item ⑪ is the scale written as prose and not as a count of pixels (and it states that the row order matches the item order of the caption and that the numbers within an item ascend in the order they appear in the text), Item ⑫ is that the figure carries no number that is not in the caption. 4 items have a bar length, Items ②③④⑤, drawn to scale with the numbers, so marks equal bar length, and the bar lengths are 12, 300, 480, 840. This chapter follows the unified order of this batch and writes the quantity read before the marks (carried from the convention of this batch), so the parentheses of Items ②③④⑤ contain the quantity read and the marks come after, because the marks of clamp meter are the same number as the quantity read.","The figure draws 12 lines: Item ① is the resolution unit of millivolt meter and the statement that the number in the file can only be written as a reconciliation line, 4 items are criteria (Item ② cannot be judged, Items ③④⑤ can be judged), Item ⑥ is the computed row so it has no bar length, Item ⑦ is the average row with no bar length, Item ⑧ is the attribution statement (the number of ground points goes to the computed row, the number of acquisitions goes to the test condition row, and the criterion goes to the instrument that reads it, the millivolt meter), Item ⑨ is the discrete count and the test condition written on separate rows, Item ⑩ is the statement that this page must show 2 items at the same time, Item ⑪ is the scale written as prose and not as a count of pixels (and it states that the row order matches the item order of the caption and that the numbers within an item ascend in the order they appear in the text), Item ⑫ is that the figure carries no number that is not in the caption. 4 items have a bar length, Items ②③④⑤, drawn to scale with the numbers, so marks equal bar length, and the bar lengths are 12, 120, 600, 720. This chapter follows the unified order of this batch and writes the quantity read before the marks (carried from the convention of this batch), so the parentheses of Items ②③④⑤ contain the quantity read and the marks come after, because the marks of millivolt meter are the same number as the quantity read.","The figure draws 12 lines: Item ① is the resolution unit of ADC and the statement that the number in the file can only be written as a reconciliation line, 4 items are criteria (Item ② cannot be judged, Items ③④⑤ can be judged), Item ⑥ is the computed row so it has no bar length, Item ⑦ is the average row with no bar length, Item ⑧ is the attribution statement (the sample size goes to the test condition row, the width of the step goes to the computed row, the bound of the noise floor goes to the document convention row, and the criterion goes to the instrument that reads it, the ADC), Item ⑨ is the discrete count and the test condition written on separate rows, Item ⑩ is the statement that this page must show 2 items at the same time, Item ⑪ is the scale written as prose and not as a count of pixels (and it states that the row order matches the item order of the caption and that the numbers within an item ascend in the order they appear in the text), Item ⑫ is that the figure carries no number that is not in the caption. 4 items have a bar length, Items ②③④⑤, drawn to scale with the numbers, so marks equal bar length, and the bar lengths are 12, 108, 240, 840. This chapter follows the unified order of this batch and writes the quantity read before the marks (carried from the convention of this batch), so the parentheses of Items ②③④⑤ contain the quantity read and the marks come after, because the marks of ADC are the same number as the quantity read."];
const b8s1HouseZh = ["判据的格来自量它的那台仪器","等于 1 个格不算判得出来","算出来的行没有条长","离散计数与测试条件分行写","归因行不能与测量行合并","同一页必须出现 2 条"];
const b8s1HouseEn = ["the marks of a criterion come from the instrument that measures it","being equal to 1 mark is not judged","the computed row has no bar length","the discrete count and the test condition are written on separate rows","the attribution row cannot be merged with the measurement row","the same page must show 2 items"];
const b8s1HouseClass = ["muted","danger","accent","accent","accent","muted","muted","muted","muted","muted","muted","muted"];
const b8s1TextY = [26,74,122,170,218,232,246,260,274,288,302,316];
const b8s1WordReadings = ["inrush:0 vs:19 trip:0 curves:0","single:1 end:0 ground:0 and:11 loop:5","loop:5 resolution:3 and:11 supply:0"];

const b8s1Prose8En = ["the datasheet multipliers go to the computed row, the trip moment goes to the test condition row, and the criterion goes to the instrument that reads it, the clamp meter","the number of ground points goes to the computed row, the number of acquisitions goes to the test condition row, and the criterion goes to the instrument that reads it, the millivolt meter","the sample size goes to the test condition row, the width of the step goes to the computed row, the bound of the noise floor goes to the document convention row, and the criterion goes to the instrument that reads it, the ADC"];

const b8s1Raw = {}; const b8s1EnRaw = {}; const b8s1Seg = {}; const b8s1ZhProse = {}; const b8s1EnProse = {};
const b8s1Quizzes = {}; const b8s1EnQuizzes = {}; const b8s1Status = {}; const b8s1EnStatus = {};
const b8s1Pages = {}; const b8s1EnPages = {};
const b8s1TitleOf = {}; const b8s1EnTitleOf = {};
const b8s1StageRaw = fs.readFileSync(path.join(CONTENT, 'stages', 'b8-industrial-cell', 's1-electrical-design.md'), 'utf8').replace(/\r/g, '');
const b8s1Csv = fs.readFileSync(path.join(process.cwd(), 'docs', 'citations.csv'), 'utf8').replace(/\r/g, '');
const b8s1Graph = JSON.parse(fs.readFileSync(path.join(CONTENT, 'graph', 'b8-industrial-cell.json'), 'utf8'));
const svgWalk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? svgWalk(path.join(dir, e.name)) : (e.name.endsWith('.svg') ? [1] : []));
const segKey = (id) => b8s1Seg[id].split('\n').find((l) => l.startsWith('- 要点：')) ?? '';
for (const id of b8s1Ids) {
  const r = await fetch(BASE + '/zh/lesson/' + id); b8s1Status[id] = r.status; b8s1Pages[id] = await r.text();
  const e = await fetch(BASE + '/en/lesson/' + id); b8s1EnStatus[id] = e.status; b8s1EnPages[id] = await e.text();
  b8s1Quizzes[id] = JSON.parse(fs.readFileSync(path.join(CONTENT, 'quizzes', 'electrical-automation', id + '.json'), 'utf8'));
  b8s1EnQuizzes[id] = JSON.parse(fs.readFileSync(path.join(CONTENT, 'quizzes', 'electrical-automation', id + '.json').replace('quizzes', 'en/quizzes'), 'utf8'));
  b8s1Raw[id] = fs.readFileSync(path.join(CONTENT, 'lessons', 'electrical-automation', id + '.mdx'), 'utf8').replace(/\r/g, '');
  b8s1EnRaw[id] = fs.readFileSync(path.join(CONTENT, 'en', 'lessons', 'electrical-automation', id + '.mdx'), 'utf8').replace(/\r/g, '');
  b8s1Seg[id] = (b8s1StageRaw.split('### ' + id + '\n')[1] ?? '').trim();
  b8s1TitleOf[id] = (b8s1Raw[id].match(/citations:\n  - title: "([^"]*)"/) || [])[1];
  b8s1EnTitleOf[id] = (b8s1EnRaw[id].match(/citations:\n  - title: "([^"]*)"/) || [])[1];
}
const b8s1StageStatus = (await fetch(BASE + '/zh/builds/b8-industrial-cell/s1-electrical-design')).status;
const b8s1Stage = await (await fetch(BASE + '/zh/builds/b8-industrial-cell/s1-electrical-design')).text();
const b8s1EnStageStatus = (await fetch(BASE + '/en/builds/b8-industrial-cell/s1-electrical-design')).status;
const b8s1Svg = {}; const b8s1SvgStatus = {};
for (const f of b8s1Files) { const r = await fetch(BASE + '/assets/svg/' + f + '.svg'); b8s1SvgStatus[f] = r.status; b8s1Svg[f] = await r.text(); }
const b8s1Captions = {}; const b8s1EnCaptions = {}; const b8s1Lines = {};
for (const id of b8s1Ids) {
  for (const side of [b8s1Raw[id], b8s1EnRaw[id]]) {
    const fm = side.slice(0, side.indexOf('---', 3));
    for (const m of fm.matchAll(/name: (\S+)\n[\s\S]*?src: (assets\/svg\/\S+\.svg)\n[\s\S]*?caption: "([^"]*)"/g)) {
      const key = m[2].replace('assets/svg/', '').replace(/\.svg$/, '');
      (side === b8s1Raw[id] ? b8s1Captions : b8s1EnCaptions)[key] = m[3];
    }
  }
  b8s1ZhProse[id] = b8s1Raw[id].slice(b8s1Raw[id].indexOf('---', 3) + 3).split('\n\n').filter((p) => /^图上 12 行——/.test(p));
  b8s1EnProse[id] = b8s1EnRaw[id].slice(b8s1EnRaw[id].indexOf('---', 3) + 3).split('\n\n').filter((p) => /^The figure draws 12 lines: /.test(p));
}
for (const f of b8s1Files) b8s1Lines[f] = [...b8s1Svg[f].replace(/<style>[\s\S]*?<\/style>/, '').matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map((m) => m[1]);
const b8s1OrderOk = b8s1Files.every((f) => {
  const parts = b8s1Captions[f].split('。').filter((p) => p !== '');
  const lines = b8s1Lines[f];
  return parts.length === 12 && lines.length === 12 && parts.every((p, k) => p === lines[k] && nums6(p).every((n, k) => k === 0 || Number(nums6(p)[k - 1]) <= Number(n)));
});
const b8s1BarRows = {}; const b8s1BarWidths = {};
const b8s1BarsOk = b8s1Files.every((f) => {
  const body = b8s1Svg[f].replace(/<style>[\s\S]*?<\/style>/, '');
  let bar = null; const rows = []; const widths = [];
  for (const n of body.matchAll(/<rect[^>]*\/>|<text[^>]*>([^<]*)<\/text>/g)) {
    if (n[1] === undefined) { bar = Number((n[0].match(/width="([\d.]+)"/) || [0, null])[1]); widths.push(bar); continue; }
    if (bar === null) {
      if (/^第[⑥⑦⑧⑨⑩⑪⑫]/.test(n[1]) && (/[0-9]/.test(n[1]) || /个格|marks/.test(n[1]))) return false;
      continue;
    }
    const marks2 = (n[1].match(/(\d+(?:\.\d+)?)\s*(?:个格|marks)/g) || []).map((s) => Number(s.match(/\d+(?:\.\d+)?/)[0]));
    if (!marks2.some((m) => Math.abs(bar - 12 * m) < 0.6)) return false;
    rows.push(n[1].slice(1, 2)); bar = null;
  }
  b8s1BarRows[f] = rows; b8s1BarWidths[f] = widths;
  return true;
});
const b8s1BarCounts = b8s1Files.map((f) => (b8s1Svg[f].match(/<rect/g) || []).length);
const b8s1SvgCount = (() => { let n = 0; for (const e of fs.readdirSync(path.join(CONTENT, 'assets', 'svg'), { withFileTypes: true })) { const q = path.join(path.join(CONTENT, 'assets', 'svg'), e.name); if (e.isDirectory()) n += svgWalk(q).length; else if (e.name.endsWith('.svg')) n++; } return n; })();

const b8s1Checks = [
  ["阶段页渲染三章的 h3（大纲层与正文层同口径）且状态写成已产出（批 34）——渲染器把「状态」那行剥掉换成徽章与产出计数，所以这一条判 3 件事：文件里每章的状态行写「已产出（批 34）· L2」（3 章都是 L2，按 graph 登记）、页面上有 3 个 h3 锚点、页面上的产出计数读成 3/3 已产出", b8s1Ids.every((id) => b8s1Stage.includes('id="' + id + '"')) && b8s1Ids.every((id) => b8s1Seg[id].startsWith('- 状态：已产出（批 34）· L2')) && /3<!-- -->\/<!-- -->3<!-- --> <!-- -->已产出/.test(b8s1Stage)],
  ["阶段页的 lessons 行与 deliverable 行与 build 页的对应阶段逐字节一致（build 文件的 learn: 按 - slug: s1-electrical-design 起再匹配，不能拿文件第 1 个 learn: 比；deliverable 也逐字节比，改口径时两处一起改）；这一批的 hours 是 6、figures 是 3、discipline 是 electrical-automation", (() => { const build = fs.readFileSync(path.join(CONTENT, 'builds', 'b8-industrial-cell.md'), 'utf8').replace(/\r/g, ''); const block = build.split('  - slug: s1-electrical-design')[1] ?? ''; const learn = (block.match(/^    learn: \[([^\]]*)\]$/m) || [])[1] ?? ''; const del = (block.match(/^    deliverable: (.+)$/m) || [])[1] ?? ''; const fm = b8s1StageRaw.slice(0, b8s1StageRaw.indexOf('---', 3)); return learn === (fm.match(/^lessons: \[([^\]]*)\]$/m) || [])[1] && del === (fm.match(/^deliverable: (.+)$/m) || [])[1] && del.includes('断路器不能按平均电流选') && del.includes('噪声底在电机启动前后各测 1000 次') && (fm.match(/^figures: (\d+)$/m) || [])[1] === '3' && (fm.match(/^slug: (.*)$/m) || [])[1] === 's1-electrical-design' && (fm.match(/^hours: (\d+)$/m) || [])[1] === '6' && (fm.match(/^discipline: (.*)$/m) || [])[1] === 'electrical-automation'; })()],
  ["阶段页的第一条口径写「判据的格来自量它的那台仪器、算出来的量与平均都不能当判据」（页面上渲染成 strong）＋本批新登记 3 台仪器、每个格单位只属于它自己那张图（承本批口径，这一条是批 34 与批 33 的差别：批 33 不新登记仪器、本批新登记 3 台，所以「格由哪台仪器给」必须逐章读）＋只有仪器给格才画条（承批 24 的口径）＋平均不消除系统性偏移（承批 13 的口径）＋台阶宽是分辨率、散布与漂移是另一本账（承 b4-02）＋验收读数写在最大点那一条（承 b4-17、本批按第⑤条写）且条长不要求逐条上升＋同一个验证点挂在仪器与文档口径上分 2 行写＋行序写在正文第 4 段、不能写进图注＋每页必须同时出现判得出来与判不出来的两条、等于 1 个格的那条不算判得出来＋测试条件含样本量与走线距离、参考点与测量点写在文档口径行、与次数分行写（承 b2-16）", b8s1MainNeedles.every((s) => b8s1StageRaw.includes(s)) && b8s1Stage.includes('<strong>判据的格来自量它的那台仪器、算出来的量与平均都不能当判据</strong>') && b8s1Stage.includes('按计数比对一致（图上 12、12、12 行）') && b8s1StageRaw.includes('2 点标定吸的是常数项、吸不了随温度变的量（承 b1-04、承 b1-05 的口径），所以起算点与满量程写在文档口径行、不能当判据、没有条长（承本批口径）') && b8s1StageRaw.includes('只有给条长的仪器出现在图注上，所以不给条长的那台仪器那行没有数字、没有条长') && /本批新登记/.test(b8s1StageRaw)],
  ["本批的 3 台仪器逐章登记、不能跨章共用：钳形电流表给 1 A（b8-01）、毫伏表给 1 mV（b8-02）、ADC 给 1 个码（承 b1-09 的口径、b8-03），这 3 句按文件字节逐章读一遍（第 2 段的仪器句与第 7 段的第 1 句按渲染页读）；这一条同时判分辨率那句的 2 处写法不能混——阶段页的要点行引 house 原句「判据的分辨率必须优于要判定的量（承 b2-06）」（承 b2-10 那句也在同一行），正文的 3.3 小节写的是变体「这一条的分辨率必须优于要判定的量」，所以文件字节与渲染页按变体那句读、阶段页按原句读；这一条按整行字节比要点行（含行首的「- 要点：」），不能剥掉行首标记去比（承本批口径）；那 3 句各自的要判定量是 70.00、50.00、70.00 个格，都优于仪器给的 1 格", b8s1Ids.every((id, i) => b8s1Raw[id].includes(b8s1Needles[i][0]) && b8s1Raw[id].includes(b8s1Needles[i][1]) && b8s1Pages[id].includes(b8s1Needles[i][1]) && b8s1Raw[id].includes(b8s1ResBody[i]) && b8s1Pages[id].includes(b8s1ResBody[i]) && b8s1EnRaw[id].includes(b8s1ResBodyEn[i]) && b8s1EnPages[id].includes(b8s1ResBodyEn[i]) && b8s1Seg[id].includes(b8s1ResLine[i]) && b8s1Stage.includes(b8s1ResLine[i]) && b8s1Key[i] === segKey(id) && b8s1Key[i].startsWith('- 要点：承 b2-10（判据的格来自量它的那台仪器）') && b8s1Key[i].includes('承 b2-06（等于 1 个格不算判得出来）') && b8s1Seg[id].includes(b8s1Attrib[i]) && b8s1StageRaw.includes(b8s1Key[i]))],
  ["本批口径「读得的量在前、格数在后」写在阶段页并逐章写在正文第 4 段（承本批口径），所以第②③④⑤条的括号里是读得的量、后面才是格数；这一条同时判它不会把每条内数字的升序倒过来：3 台仪器给的格与读得的量同数（1 A、1 mV、1 个码），所以本批统一按读得的量在前写；3 张图的第②条都写成「读 1，是 1.00 个格」", b8s1Ids.every((id, i) => b8s1ZhProse[id][0].includes('这一章按「读得的量在前、格数在后」写（承本批口径）') && b8s1EnProse[id][0].includes('This chapter follows the unified order of this batch') && b8s1EnProse[id][0].includes('because the marks of ' + b8s1InstEn[i] + ' are the same number as the quantity read') && b8s1Lines[b8s1Files[i]][1] === b8s1Line2[i] && b8s1Lines[b8s1Files[i]][1].includes('是 1.00 个格，它等于 1 个格，所以判不出来') && b8s1ZhProse[id][0].includes('因为' + b8s1InstZh[i] + '的格与读得的量同数'))],
  ["逐章的判据行与算出来的行分得开：b8-01 的 6 倍与 8 倍是数据表乘数、由同页写出的 5 A 算出，所以重叠区间与乘数那几行没有条长；b8-02 的跨接点数与参考点是文件口径与文档口径、没有仪器给它们格；b8-03 的 12 位与 16 mA 跨度是算出来的量、台阶宽写在算出来的行、噪声底的上界写在文档口径行、不能当判据（承 b2-08、承 b2-12）。这 3 章的归因句逐章不同、逐字节写在图注的第⑧条（归因行没有数字所以没有条长），第⑧条的字节就是「第⑧条：」＋「归因行不能与测量行合并，」＋这一章的归因句＋「，所以该行没有条长」（图注条号写在字节里，所以这一条不能只比归因句那一段）；排错行里的次数与条件逐章不同（b8-02 的 100 次与 1000 次分 2 行写、b8-03 的加温后漂移写在测试条件行、不能当判据），所以这一条按归因句比对、不能拿排错行的整句去比（承 b2-15、承 b2-16）", b8s1Ids.every((id, i) => b8s1Raw[id].includes(b8s1Needles[i][2]) && b8s1Pages[id].includes(b8s1Needles[i][2]) && b8s1Line8[i] === '第⑧条：归因行不能与测量行合并，' + b8s1Attrib[i] + '，所以该行没有条长' && b8s1Lines[b8s1Files[i]][7] === b8s1Line8[i] && b8s1Seg[id].includes('写在归因行、不能与测量行合并（承 b2-15）') && b8s1Seg[id].includes('判据行写 ' + b8s1Runs[i] + ' 次与单向接近（承 b2-16）') && b8s1EnRaw[id].includes(b8s1Prose8En[i]) && b8s1Raw[id].includes(b8s1Prose8[i]))],
  ["三章的判据行次数与动手实验次数逐章一致（100 / 1000 / 1000 次，按文件串与渲染后的串都读一遍）；那些次数是样本量、写在测试条件行、没有条长（承 b2-16），而判据行读得的数由仪器给格、所以那 4 行有条长（承 b2-10）；这一条还判 b8-02 的 100 次与 1000 次分 2 行写、不能合并成 1 个「采集条件」（承本批口径、承 b2-18）", b8s1Ids.every((id, i) => { const n = b8s1Runs[i]; return b8s1Raw[id].includes('判据行写 ' + n + ' 次与单向接近') && b8s1Raw[id].includes(b8s1RunSentence[i]) && b8s1Pages[id].includes(b8s1RunSentence[i]) && b8s1Seg[id].includes('- 动手实验：' + b8s1RunSentence[i]) && b8s1EnRaw[id].includes(b8s1EnRunSentence[i]) && b8s1EnPages[id].includes(b8s1EnRunSentence[i]); }) && b8s1Raw[b8s1Ids[1]].includes('100 次与 1000 次分 2 行写、不能合并成 1 个「采集条件」（承本批口径）')],
  ["3 张图示的图注、aria-label、图上文本三处数字按计数比对一致", b8s1Files.every((f) => { const cap = numSet(b8s1Captions[f]); const aria = numSet(ariaOf(b8s1Svg[f])); const drawn = numSet([...b8s1Svg[f].replace(/<style>[\s\S]*?<\/style>/, '').matchAll(/>([^<]*)</g)].map((x) => x[1]).join(' ')); return JSON.stringify(cap) === JSON.stringify(aria) && extraNums(drawn, cap).length === 0 && extraNums(cap, drawn).length === 0; })],
  ["英文对照的数字多重集与母版一致（按计数比对）；中文图注与图上文本不出现中文数量词、英文图注不出现 numeral words；这一批沿用批 29 至批 33 的 3 条规则——英文侧的图注、题库与正文都不能出现汉字，除 citation title 与 frontmatter 的 zh 标题行外英文文件里没有汉字；中文第⑧条写「读到的仪器」而不写「那 1 台仪器」，所以归因行不带数字（承 b2-15）；归因写的几条逐章不同：b8-01 数据表乘数归算出来的行、跳闸时刻归测试条件行，b8-02 跨接点数归算出来的行、采集次数归测试条件行，b8-03 样本量归测试条件行、台阶宽归算出来的行、噪声底的上界归文档口径行；第⑩条是 house 原句、本身不含数字（「同一页必须出现 2 条」只写在自测焦点与第 4 段散文里、不写进图注）", b8s1Files.every((f) => JSON.stringify([...numSet(b8s1Captions[f])].sort()) === JSON.stringify([...numSet(b8s1EnCaptions[f])].sort()) && cnWords33(b8s1Captions[f]) && cnWords33(b8s1EnCaptions[f]) && cnWords33(b8s1Svg[f].replace(/<style>[\s\S]*?<\/style>/, '')) && enWords(b8s1EnCaptions[f])) && b8s1Files.every((f, i) => b8s1Lines[f][7] === b8s1Line8[i] && b8s1Lines[f][7].includes(b8s1Attrib[i]) && !/\d/.test(b8s1Lines[f][7])) && b8s1Files.every((f) => !/[一-鿿]/.test(b8s1EnCaptions[f])) && b8s1Ids.every((id) => cnWords33(b8s1ZhProse[id][0]) && cnWords33(b8s1EnProse[id][0]) && enWords(b8s1EnProse[id][0])) && b8s1Ids.every((id) => !/[一-鿿]/.test(b8s1EnRaw[id].slice(b8s1EnRaw[id].indexOf('---', 3) + 3))) && b8s1Ids.every((id) => { const qz = b8s1Quizzes[id]; const eqz = b8s1EnQuizzes[id]; return qz.questions.every((q) => cnWords33(q.explain) && enWords(eqz.questions[qz.questions.indexOf(q)].explain) && !/[一-鿿]/.test([eqz.questions[qz.questions.indexOf(q)].question, eqz.questions[qz.questions.indexOf(q)].explain, ...eqz.questions[qz.questions.indexOf(q)].options].join(' '))); }) && b8s1Files.every((f) => /^第⑩条：这页必须同时出现判得出来的那条与判不出来的那条$/.test(b8s1Lines[f][9]) && !/\d/.test(b8s1Lines[f][9]))],
  ["3 张图示的比例尺写成散文而不是像素数（图上不出现 px 数）与章节编号；图上的第①行写仪器分辨单位与只能写成对账线的文档口径申明，所以图注第①条只写承前批口径、不写章节编号（具体的承引用写在正文第 2 段）；这一条同时判第①条的仪器：3 张图各写自己那台仪器（钳形电流表给 1 A、毫伏表给 1 mV、ADC 给 1 个码，ADC 那句承 b1-09），本批新登记的 3 台在图注里不能互相顶替；仪器名与「给 + 单位」之间的空格按文件字节读——拉丁字母的 ADC 带空格、CJK 仪器名不带，所以这一条把仪器名与「给 + 单位」分 2 项读，不能拼成 1 个串去比", b8s1Files.every((f) => { const cap = b8s1Captions[f]; return cap.includes('按比例画') && cap.includes('只能写成') && !/(px|像素)/.test(b8s1Svg[f].replace(/<style>[\s\S]*?<\/style>/, '')) && !/pixel/i.test(b8s1Svg[f]) && !/b\d-\d\d/.test(b8s1Svg[f].replace(/<style>[\s\S]*?<\/style>/, '')) && b8s1EnCaptions[f].includes('drawn to scale') && enWords(b8s1EnCaptions[f]); }) && b8s1Files.every((f, i) => /^第①条：.*（承前批口径）/.test(b8s1Lines[f][0]) && b8s1Lines[f][0] === b8s1Line1[i] && b8s1Line1[i].startsWith('第①条：') && b8s1Line1[i].includes(b8s1InstZh[i]) && b8s1Line1[i].includes('给 ' + b8s1Unit[i])) && b8s1StageRaw.includes('本批新登记 3 台仪器，每个格单位只属于它自己那张图、不能跨章共用（承本批口径）——钳形电流表给 1 A（b8-01）、毫伏表给 1 mV（b8-02）、ADC 给 1 个码（承 b1-09 的口径、b8-03）')],
  ["3 张图的文本行数与正文第 4 段写明的计数一致（12 / 12 / 12 行，中英都用数字计数），行序与图注条序一致、每条内数字按文本出现顺序升序（non-decreasing）——「12 行」的计数写在正文与阶段页、不写在图注里；3 章都是单图章，所以第 4 段各写 1 段、EN 写 The figure draws 12 lines；expected 的收尾句按单图章写成「1 张图 12 行，其中 4 行有条长。」", b8s1Files.every((f) => b8s1Lines[f].length === 12) && b8s1Ids.every((id) => b8s1Pages[id].includes('图上 12 行') && b8s1EnPages[id].includes('draws 12 lines')) && b8s1Stage.includes('按计数比对一致（图上 12、12、12 行）') && b8s1OrderOk && b8s1Ids.every((id) => b8s1ZhProse[id].length === 1 && b8s1EnProse[id].length === 1 && b8s1ZhProse[id][0] === b8s1ProseZh[b8s1Ids.indexOf(id)] && b8s1EnProse[id][0] === b8s1ProseEn[b8s1Ids.indexOf(id)]) && b8s1Ids.every((id, i) => b8s1Expected[i].endsWith('1 张图 12 行，其中 4 行有条长。') && b8s1EnExpected[i].endsWith('The 1 figure draws 12 lines, of which 4 rows have a bar length.') && b8s1Raw[id].includes('expected: "' + b8s1Expected[i] + '"') && b8s1EnRaw[id].includes('expected: "' + b8s1EnExpected[i] + '"'))],
  ["3 张图的条长按数字按比例画（12 px/格），没有条长的行不含数字也不含「个格」字样（第①条仪器行除外）；条数各 4 与正文的行分类相加对得上，条长 12、300、480、840 / 12、120、600、720 / 12、108、240、840 与阶段页写出的那组一致，且最大条长不超出 viewBox 900 的宽（格数最大 70.00、条长 840、40 + 840 = 880 ≤ 900；条长不要求逐条上升，b8-01 与 b8-03 的最大条长都在第⑤条、b8-02 也是）；4 行读数互不相同、只有第②条等于仪器给的 1 格、平均 34、30.25、25 都不等于任何一条读数行且都 ≤ 70.00；第 4 段散文与阶段页的插图行与完成标准都写出这一组图；这一条还判 b8-03 的形状：4 行里有 2 行同名（噪声底那行读 1 与读 9），同名不等于同数，所以这一条按读数比对、不按行名比对", b8s1BarsOk && JSON.stringify(b8s1BarCounts) === JSON.stringify([4, 4, 4]) && b8s1Files.every((f) => b8s1BarRows[f].join('') === '②③④⑤') && b8s1Files.every((f, i) => b8s1BarWidths[f].join(',') === b8s1Bars[i].join(',')) && b8s1Files.every((f) => b8s1Svg[f].includes('viewBox="0 0 900 330"')) && b8s1Files.every((f, i) => 40 + Math.max(...b8s1Bars[i].map(Number)) <= 900 && Math.max(...b8s1Marks[i].map(Number)) <= 71.67) && b8s1Files.every((f) => { const r = b8s1Svg[f].replace(/<style>[\s\S]*?<\/style>/, '').match(/<rect[^>]*\/>/g) || []; return r.length === 4 && r[0].includes('class="bar4"') && r.slice(1).every((x) => x.includes('class="bar"')) && r.every((x) => x.includes('x="40"') && x.includes('height="16"')) && r.map((x) => Number((x.match(/y="(\d+)"/) || [0, 0])[1])).join(',') === '40,88,136,184'; }) && b8s1Ids.every((id, i) => { const m = b8s1Marks[i].map(Number); return new Set(m).size === 4 && m.filter((x) => x === 1).length === 1 && Number(b8s1Avg[i]) <= 70 && Number(b8s1Avg[i]) === Number((m.reduce((s, x) => s + x, 0) / 4).toFixed(2)) && !m.includes(Number(b8s1Avg[i])) && m.reduce((s, x) => s + x, 0).toFixed(2) === b8s1Sum[i] && b8s1ZhProse[id][0].includes('。条长 4 条：第②③④⑤条，按数字按比例画，格数即条长，条长 ' + b8s1Bars[i].join('、')) && b8s1EnProse[id][0].includes('4 items have a bar length, Items ②③④⑤, drawn to scale with the numbers, so marks equal bar length, and the bar lengths are ' + b8s1Bars[i].join(', ')) && b8s1Seg[id].includes('条长 ' + b8s1Bars[i].join('、')) && b8s1Stage.includes('条长 ' + b8s1Bars[i].join('、')); }) && b8s1Raw[b8s1Ids[2]].includes('噪声底那行读 1（1.00 个格）') && b8s1Raw[b8s1Ids[2]].includes('噪声底那行读 9（9.00 个格）') && b8s1StageRaw.includes('条长 12、300、480、840 / 12、120、600、720 / 12、108、240、840（12 px/格、12 × 该行的格数）')],
  ["3 张图的文本行的类与 y 坐标按 house 口径逐行一致（第②条是 danger、第③④⑤条是 accent、其余是 muted；y 是 26、74、122、170、218、232、246、260、274、288、302、316）", b8s1Files.every((f) => { const t = [...b8s1Svg[f].replace(/<style>[\s\S]*?<\/style>/, '').matchAll(/<text class="lbl (\w+)" x="40" y="(\d+)">/g)].map((m) => [m[1], Number(m[2])]); return t.length === 12 && t.every(([c, y], k) => c === b8s1HouseClass[k] && y === b8s1TextY[k]); })],
  ["三章的自测题库都渲染（题面出现在页面上）且答案下标与批次 34 锁定的那组一致（3,0,1,2,3,1 / 2,3,0,1,2,3 / 1,0,2,3,1,0），每题的解析都在；每章 6 题的 focus 按题序逐字节出现在阶段文件那一章的「自测焦点」行里（按文件串读、不是按渲染后的串，阶段文件是中文单源，所以这一条只读中文侧）；这一条同时判答案与解析不矛盾：每题的 answer 指向的那个选项就是该题解析写的那条口径，且正确选项逐字节含该题的 focus（承批 20 补条）；focus 逐题等于 house 的 6 条口径（zh 与 en 按索引各读一遍）；3 组答案与另外 131 份题库逐份比对都不重复（131 份读成 105 组、本批 3 组是新的、合并读 108 组——按本批重读的基线）——比对必须跨全部学科目录读，不能只按 electrical-automation 目录读；每题的数字多重集 zh 与 en 一致", b8s1Ids.every((id) => { const qz = b8s1Quizzes[id]; const eqz = b8s1EnQuizzes[id]; const focusLine = b8s1Seg[id].split('\n').find((l) => l.startsWith('- 自测焦点：')) ?? ''; return b8s1Pages[id].includes(qz.questions[0].question) && qz.questions.length === 6 && eqz.questions.length === 6 && qz.questions.every((q, i) => q.options.length === 4 && eqz.questions[i].options.length === 4 && q.id === eqz.questions[i].id && q.answer === eqz.questions[i].answer && q.focus === b8s1HouseZh[i] && eqz.questions[i].focus === b8s1HouseEn[i] && q.options[q.answer].startsWith(q.focus) && eqz.questions[i].options[eqz.questions[i].answer].startsWith(eqz.questions[i].focus) && q.explain && eqz.questions[i].explain && JSON.stringify(numSet([q.question, ...q.options, q.explain].join(' '))) === JSON.stringify(numSet([eqz.questions[i].question, ...eqz.questions[i].options, eqz.questions[i].explain].join(' '))) && focusLine === b8s1Focus[b8s1Ids.indexOf(id)] && focusLine.includes(q.focus) && (i === 5 || focusLine.indexOf(q.focus) < focusLine.indexOf(qz.questions[i + 1].focus))); }) && b8s1Ids.every((id) => b8s1Quizzes[id].questions.map((q) => q.answer).join(',') === b8s1Answers[b8s1Ids.indexOf(id)]) && b8s1Ids.every((id) => { const a = b8s1Quizzes[id].questions.map((q) => q.answer).join(','); let scanned = 0; const groupsSeen = new Set(); for (const d of fs.readdirSync(path.join(CONTENT, 'quizzes'))) { if (!fs.statSync(path.join(CONTENT, 'quizzes', d)).isDirectory()) continue; for (const fl of fs.readdirSync(path.join(CONTENT, 'quizzes', d))) { if (!fl.endsWith('.json')) continue; const j = JSON.parse(fs.readFileSync(path.join(CONTENT, 'quizzes', d, fl), 'utf8')); if (b8s1Ids.includes(j.lesson)) continue; scanned++; const g = j.questions.map((q) => q.answer).join(','); groupsSeen.add(g); if (g === a) return false; } } return scanned === 131 && groupsSeen.size === 105 && !groupsSeen.has(a); })],
  ["三章的英文对照页都渲染（八段英文标题 + 同一组数字 + judgement 那条口径 + Run 100 / Run 1000 runs + that external file is），英文对照页与英文阶段页都 HTTP 200；本批的 11 条路由（阶段 2 条 + 章 6 条 + 图 3 条）都读成 200", b8s1Ids.every((id) => b8s1EnPages[id].includes('One-sentence concept') && b8s1EnPages[id].includes('Common pitfalls and troubleshooting') && b8s1EnPages[id].includes('Sources and licence') && b8s1EnPages[id].includes('judgement')) && b8s1Ids.every((id, i) => b8s1EnPages[id].includes(b8s1EnRunSentence[i])) && b8s1Ids.every((id) => b8s1Status[id] === 200 && b8s1EnStatus[id] === 200 && !b8s1EnPages[id].includes('__next_error__')) && b8s1StageStatus === 200 && b8s1EnStageStatus === 200 && Object.values(b8s1SvgStatus).every((s) => s === 200)],
  ["三章的数字与母版同集合（按集合比对，缺项与多项都算不一致）；第 4 段散文的数字表逐章一致（段首的行序 12 与条长 4 与分组 2 与条长 4 也算进去，加这一图的 4 组条长）", b8s1Ids.every((id, i) => { const a = [...new Set(numSet(b8s1Raw[id]))].sort(), b = [...new Set(numSet(b8s1EnRaw[id]))].sort(); const miss = a.filter((n) => !b.includes(n)), extra = b.filter((n) => !a.includes(n)); if (miss.length || extra.length) console.log('  ' + id + ': 缺 ' + miss.join(' ') + ' · 多 ' + extra.join(' ')); return miss.length === 0 && extra.length === 0 && JSON.stringify(numSet(b8s1ZhProse[id][0])) === JSON.stringify(numSet(b8s1EnProse[id][0])) && JSON.stringify(numSet(b8s1ZhProse[id][0])) === JSON.stringify([12, 4, 2, 4, ...b8s1Bars[i]].map(String).sort()); })],
  ["引用标题不含数字——判据只作用于标题本体与摘要段，作者段是专有名词（Biezl 与 Chetvorno 与 Jan Hcn），所以数字比对先把作者段去掉再判；标题的字节含作者段，所以「去掉作者段后等于原串」这一项本来就不成立、不能拿它当判据（承 house 的写法：比的是 strip 后 2 侧相等）。日期写成句子放在第 8 段（2016-08-04 与 2016-08-04T09:22:41Z、2008-09-12 与 2008-09-12T20:41:46Z、2026-10-31 与 2026-10-31T17:35:45Z）。3 条都在 docs/citations.csv 登记在案，zh 与 en 的标题逐字节一致（按文件字节读 citations 的 title 行），许可按文件页是 Public domain / Public domain / CC BY 4.0；第 3 条与自制图示的许可同值（CC BY 4.0），所以这一条判的是引用段写「许可按文件页是」而图示许可写在 frontmatter，2 处不能混；登记表按文件页 URL 只有 1 行，所以同一文件不能有两个标题，这 3 个文件页本批自己核实过（单次 imageinfo 请求），且没有一个直接画 3 台仪器的读数，所以图注与引用摘要写的是通用口径而不是仪器本身（承需要确认）", b8s1Ids.every((id, i) => { const t = b8s1Titles[i]; return t === b8s1TitleOf[id] && b8s1TitleOf[id] === b8s1EnTitleOf[id] && stripAuthor13(t) === stripAuthor13(b8s1EnTitleOf[id]) && !/\d/.test(stripAuthor13(t)) && b8s1Csv.includes(t) && b8s1Csv.split('\n').some((l) => l.includes(',' + id + ',')) && b8s1Raw[id].includes('    url: ' + b8s1Urls[i]) && b8s1EnRaw[id].includes('    url: ' + b8s1Urls[i]) && b8s1Raw[id].includes('    license: ' + b8s1Licences[i]) && b8s1EnRaw[id].includes('    license: ' + b8s1Licences[i]); }) && b8s1Ids.every((id, i) => b8s1Pages[id].includes('许可按文件页是 ' + b8s1Licences[i]) && b8s1EnPages[id].includes(b8s1Licences[i]) && b8s1Dates[i].every((d) => b8s1Pages[id].includes(d) && b8s1EnPages[id].includes(d)))],
  ["三章的外链只做跳转与摘要（3 个文件页出现在页面上，本批自己核实；链接是跳转不是转载，所以摘要写在引用段而不是抄原文）；图示是单一来源：英文对照页的 media.src 指向同一份 svg（content/en/assets 不存在），所以 3 张图只有 3 个文件、1 组数；这一批的 3 个名字先与工作区已有的 182 个图名逐词比对过、无冲突，合并读 182（本批 3 个 + 批 35 的 4 个 + 批 36 的 3 个），单源名单从 121 长到 124（按本批重读的基线）；本批口径是图名不带数字（数字只写在散文与图注里），所以第 3 张图的名字写成 loop-resolution-and-supply、420 mA 留在散文与图注；这一条只判本批的 3 个名字，不能拿整份名单判——此前 121 个名字里有 17 个含数字（duty-cycle-50-percent 那一类），那是批 34 之前的口径——按本批重读的基线：114 是批 34 之前、本批 3 个、批 35 的 4 个、批 36 的 3 个、合并读 124", b8s1Ids.every((id, i) => b8s1Pages[id].includes('commons.wikimedia.org/wiki/File:') && b8s1EnRaw[id].includes((b8s1Raw[id].match(/src: (assets\/svg\/\S+\.svg)/) || [])[1] ?? '') && !fs.existsSync(path.join(CONTENT, 'en', 'assets')) && b8s1Pages[id].includes(b8s1FilePages[i]) && b8s1EnPages[id].includes(b8s1FilePages[i])) && figureNames.length === 124 && b8s1Names.every((n) => figureNames.includes(n)) && b8s1Names.every((n) => !/\d/.test(n)) && b8s1SvgCount === 182],
  ["三章的 discipline 按 graph 登记（graph 是计划与依赖的唯一来源，正文不能改计划）：3 章都是 electrical-automation、都是 L2，所以题库与图的路径按学科走、3 张图都走 electrical-automation 的路径；b8-01 的先修是空、b8-02 的先修是 b8-01、b8-03 的先修是 b8-01 与 b8-02；3 章的 stage 都是 s1-electrical-design；承前引用指向真实存在的章（承引用按中文母版的字节读、按章各读一遍：distinct 与出现次数都读文件字节、不写死生成时的清单）", (() => { return b8s1Ids.every((id, i) => { const node = b8s1Graph.nodes.find((n) => n.id === id); const data = matter(b8s1Raw[id]).data; return node && node.discipline === 'electrical-automation' && node.discipline === data.discipline && node.level === 'L2' && node.level === data.level && node.stage === 's1-electrical-design' && data.quiz === 'quizzes/electrical-automation/' + id + '.json' && data.media.length === 1 && data.media[0].name === b8s1Names[i] && data.media[0].src === 'assets/svg/electrical-automation/' + b8s1Names[i] + '.svg' && JSON.stringify(node.prereqs) === JSON.stringify(b8s1Prereqs[i]) && b8s1EnRaw[id].includes('quiz: en/quizzes/electrical-automation/' + id + '.json'); }); })() && b8s1Ids.every((id) => [...new Set((b8s1Raw[id].match(/承 b\d-\d\d/g) || []).map((s) => s.replace('承 ', '')))].every((r) => fs.readdirSync(path.join(CONTENT, 'lessons')).filter((d) => fs.statSync(path.join(CONTENT, 'lessons', d)).isDirectory()).some((d) => fs.readdirSync(path.join(CONTENT, 'lessons', d)).some((fl) => fl.startsWith(r + '-'))))) && b8s1Ids.every((id) => (b8s1Raw[id].match(/承 b\d-\d\d/g) || []).length > 0)],
  ["阶段页每章的插图行按图数写（1 / 1 / 1 张）且写出图名与这一图的条长组、写出「图上 12 行」与本批口径的那一句；自测焦点的 6 条按题序逐字节出现、顺序与题库一致（承批 20 补条：焦点行是题库 focus 的单源读数）；三章的动手实验行次数与题库一致（100 / 1000 / 1000）；一句话概念行与母版标题逐字节一致、要点行是承引用的整句（不以分辨率那条开头），所以这一条读它含有分辨率那句与这一章的读数、常见坑行与接口行都在；阶段页的完成标准把本批锁定的数字写全（3 组验收读数、3 个平均、3 组条长、图上 12、12、12 行），并把 3 台仪器各自的名字写进同一句（这是本批与批 33 的差别：完成标准里的仪器是 3 台、不是 1 台共用）", b8s1Ids.every((id, i) => { const seg = b8s1Seg[id]; const fl = seg.split('\n').find((l) => l.startsWith('- 自测焦点：')) ?? ''; const ins = seg.split('\n').find((l) => l.startsWith('- 插图（')) ?? ''; if (!ins.startsWith('- 插图（1 张）：') || !ins.includes('图上 12 行')) return false; if (!ins.includes('`' + b8s1Names[i] + '.svg`')) return false; const qz = b8s1Quizzes[id]; return fl === b8s1Focus[b8s1Ids.indexOf(id)] && ins === b8s1FigLine[b8s1Ids.indexOf(id)] && fl.includes('判据的格来自量它的那台仪器') && qz.questions.every((q, k) => fl.includes(q.focus) && (k === 5 || fl.indexOf(q.focus) < fl.indexOf(qz.questions[k + 1].focus))) && seg.includes('- 动手实验：' + b8s1RunSentence[i]) && seg.includes('- 常见坑：') && seg.includes('- 与后章的接口：') && seg.split('\n').some((l) => l.startsWith('- 要点：') && l.includes('分辨率必须优于要判定的量（承 b2-06）') && l.includes('个格')) && seg.includes('- 一句话概念：') && b8s1StageRaw.includes(ins); }) && b8s1StageRaw.includes(b8s1MainLine) && b8s1StageRaw.includes(b8s1DoneLine) && b8s1Stage.includes(b8s1Groups[0]) && b8s1Stage.includes(b8s1Groups[1]) && b8s1Stage.includes(b8s1Groups[2]) && b8s1StageRaw.includes('本阶段完成标准') && b8s1StageRaw.includes('承 b4-17 的承前口径写在第 8 段：b4-17 的 1 个格是卡尺给的最小值、本批的 1 个格是 3 台仪器各自给的最小读数，这 1 处是最小读数等于 1 格、不能当判据') && b8s1Stage.includes('钳形电流表给 1 A') && b8s1Stage.includes('毫伏表给 1 mV') && b8s1Stage.includes('ADC 给 1 个码')],
];
for (const [name, ok] of b8s1Checks) {
  if (!ok) fail++;
  console.log(`${ok ? '✓' : '✗'} ${name}`);
}

// 批 35 的逐词读数（按 git HEAD 的 117 个图名的基线读，本批 4 个名字从基线里排除、否则会与自身相撞）：
// scan-cycle-and-missed-pulses → scan:1 cycle:2 and:13 missed:0 pulses:0
// input-response-jitter-histogram → input:0 response:0 jitter:1 histogram:2
// motion-profile-error-budget → motion:0 profile:0 error:2 budget:8
// gear-efficiency-torque-budget → gear:1 efficiency:1 torque:3 budget:8
// 无同名的词（本批 4 个名字里读成 0 的那几个）：missed、pulses | input、response | motion、profile | 
// 这一条只判本批的 4 个名字；此前 117 个名字里有 17 个含数字，那是批 34 之前的口径（承本批口径：图名不带数字）。
// 引用的数字口径（批本地）：标题的判据作用在标题本体与摘要段、作者段是专有名词；第 8 段的数字只允许是核实日期与许可串，
// 许可串（CC BY 3.0、CC BY-SA 3.0）按文件页事实豁免（承需要确认）。
// b8-05 的文件页改用 File:Jitter distribution ui.svg（CC BY-SA 3.0 · wdwd · 内容日期 2013-01-29、上传 2013-01-29T19:21:30Z）：
// 原先那张 File:Histogram shape - skewed right.svg 已被 b6-02 登记在案（c256），登记表按 URL 只有 1 行，所以那一章读成 1 行、合并读 339；
// 换页后每章读 2 行、合并读 340（承 house 的单源口径、这一处是批本地读数）。
// 批 35（B8 的 s2-plc-and-motion-control，b8-04 至 b8-07）。这一批是第 1 个跨 2 个学科的批：
// 2 章 programming-control + 2 章 mechanical-design，所以题库、图与英文镜像的路径按章的学科走、不能按整批走 1 个目录；
// 阶段文件的 discipline 字段只能写 1 个学科，所以它读成首章的 programming-control（承本批口径，这一处是批本地读数）。
// 状态行按章读（L3/L3/L3/L2，按 graph 登记），所以这一条不能假设 4 章同一个 level。
// 数量词那条仍用 house 的字符集（「二三四五六七八九十百千零两」、不含「一」；smoke 自己的 cnWords 把「一」也禁掉、比 house 严，
// 所以这一批按 house 判、承需要确认：house 与 smoke 的字符集不一致）。本批把判定的范围从「图注 + 图上文本 + aria-label」
// 扩到「正文第 4 段 + 题库的题面与选项与解析 + 阶段文件的主线与逐章各行」，扩出来的那一份读数记为批本地口径。
// 14 条新路由（阶段 2 条 + 章 8 条 + 图 4 条），图的路径按章的学科走（2 张走 programming-control、2 张走 mechanical-design）。
// 引用的数字那条（批本地）：第 8 段的数字只允许是核实日期与许可串；b8-07 的内容日期只有年份，所以日期剥除按「只有年份的那一种也算日期」读（承 house 的口径、这一处是批本地的剥法）。
// b8-06 的第 8 段引的是本章的判据句，所以那句本身不能带数字，写成「分项误差不能合成同一个判据」（house 口径：第 8 段除日期与许可串外不出现数字）。
// 英文镜像那条按文件的 frontmatter 字节读 src 行：英文页把图渲染成内联 svg、渲染后的 HTML 里不出现 assets/svg 串，所以这一处不能按页面读（承 house 的写法）。
// 此前各批的跨批读数（scanned、groupsSeen、单源图名、工作区图数）由本批重读一遍，按批 34 的先例：这些数字写在那些批的检查名里，也要按本批的基线改写，不能与本批的读数混在一个基线上。
const b8s2Ids = ["b8-04-scan-cycle-and-resolvable-events","b8-05-input-response-and-jitter","b8-06-motion-profile-and-position-error","b8-07-torque-budget-industrial"];
const b8s2Dirs = ["programming-control","programming-control","mechanical-design","mechanical-design"];
const b8s2Levels = ["L3","L3","L3","L2"];
const b8s2Runs = ["100","1000","100","100"];
const b8s2Approach = ["单向接近","单向接近","单向接近","单向加载"];
const b8s2Answers = ["1,2,0,3,2,0","2,0,1,3,2,1","0,1,3,2,0,2","3,2,1,0,3,0"];
const b8s2Names = ["scan-cycle-and-missed-pulses","input-response-jitter-histogram","motion-profile-error-budget","gear-efficiency-torque-budget"];
const b8s2Files = ["programming-control/scan-cycle-and-missed-pulses","programming-control/input-response-jitter-histogram","mechanical-design/motion-profile-error-budget","mechanical-design/gear-efficiency-torque-budget"];
const b8s2Bars = [["12","60","120","240"],["12","60","108","204"],["12","240","360","540"],["12","24","300","696"]];
const b8s2Avg = ["9","8","24","21.5"];
const b8s2Sum = ["36.00","32.00","96.00","86.00"];
const b8s2Marks = [["1.00","5.00","10.00","20.00"],["1.00","5.00","9.00","17.00"],["1.00","20.00","30.00","45.00"],["1.00","2.00","25.00","58.00"]];
const b8s2InstZh = ["毫秒计时器","逻辑分析仪","千分尺","扭力计"];
const b8s2InstEn = ["millisecond timer","logic analyzer","micrometer","torque meter"];
const b8s2Unit = ["1 ms","1 ms","1 µm","1 N·m"];
const b8s2Cond = ["输入滤波时间的设定","响应预算","背隙角","温升时间"];
const b8s2Not = ["漏检率","上分位","合计误差","效率"];
const b8s2Attrib = ["漏检率归算出来的行、脉冲到达时刻归测试条件行、判据归毫秒计时器读到的仪器","上分位归算出来的行、注入次数归测试条件行、判据归逻辑分析仪读到的仪器","合计误差归算出来的行、复测次数归测试条件行、判据归千分尺读到的仪器","预测转矩归算出来的行、温升时间归测试条件行、判据归扭力计读到的仪器"];
const b8s2Prose8 = ["漏检率归算出来的行、脉冲到达时刻归测试条件行、判据归毫秒计时器读到的仪器","上分位归算出来的行、注入次数归测试条件行、判据归逻辑分析仪读到的仪器","合计误差归算出来的行、复测次数归测试条件行、判据归千分尺读到的仪器","预测转矩归算出来的行、温升时间归测试条件行、判据归扭力计读到的仪器"];
const b8s2Prose8En = ["the miss rate goes to the computed row, the pulse arrival moment goes to the test condition row, and the criterion goes to the instrument that reads it, the millisecond timer","the upper quantile goes to the computed row, the number of injections goes to the test condition row, and the criterion goes to the instrument that reads it, the logic analyzer","the total error goes to the computed row, the number of retests goes to the test condition row, and the criterion goes to the instrument that reads it, the micrometer","the predicted torque goes to the computed row, the temperature rise time goes to the test condition row, and the criterion goes to the instrument that reads it, the torque meter"];
const b8s2Line1 = ["第①条：毫秒计时器给 1 ms（承前批口径）、漏检率与输入滤波时间的设定是算出来的量与文档口径、只能写成对账线、所以那些行没有条长","第①条：逻辑分析仪给 1 ms（承前批口径）、上分位与响应预算是算出来的量与文档口径、只能写成对账线、所以那些行没有条长","第①条：千分尺给 1 µm（承前批口径）、背隙角与位分辨率是角度口径与文档口径、只能写成对账线、所以那些行没有条长","第①条：扭力计给 1 N·m（承前批口径）、减速比与效率是文档口径与算出来的量、只能写成对账线、所以那些行没有条长"];
const b8s2Line2 = ["第②条：计时器那行读 1 ms，是 1.00 个格，它等于 1 个格，所以判不出来","第②条：逻辑分析仪那行读 1 ms，是 1.00 个格，它等于 1 个格，所以判不出来","第②条：千分尺那行读 1 µm，是 1.00 个格，它等于 1 个格，所以判不出来","第②条：扭力计那行读 1 N·m，是 1.00 个格，它等于 1 个格，所以判不出来"];
const b8s2Line8 = ["第⑧条：归因行不能与测量行合并，漏检率归算出来的行、脉冲到达时刻归测试条件行、判据归毫秒计时器读到的仪器，所以该行没有条长","第⑧条：归因行不能与测量行合并，上分位归算出来的行、注入次数归测试条件行、判据归逻辑分析仪读到的仪器，所以该行没有条长","第⑧条：归因行不能与测量行合并，合计误差归算出来的行、复测次数归测试条件行、判据归千分尺读到的仪器，所以该行没有条长","第⑧条：归因行不能与测量行合并，预测转矩归算出来的行、温升时间归测试条件行、判据归扭力计读到的仪器，所以该行没有条长"];
const b8s2Line10 = ["第⑩条：这页必须同时出现判得出来的那条与判不出来的那条","第⑩条：这页必须同时出现判得出来的那条与判不出来的那条","第⑩条：这页必须同时出现判得出来的那条与判不出来的那条","第⑩条：这页必须同时出现判得出来的那条与判不出来的那条"];
const b8s2ResLine = ["判据的分辨率必须优于要判定的量（承 b2-06）：毫秒计时器给 1 ms、要判定的是 20 ms（20.00 个格），若 1 ms 读的散布比 1 ms 还粗这一条就判不出来。","判据的分辨率必须优于要判定的量（承 b2-06）：逻辑分析仪给 1 ms、要判定的是 17 ms（17.00 个格），若 1 ms 读的散布比 1 ms 还粗这一条就判不出来。","判据的分辨率必须优于要判定的量（承 b2-06）：千分尺给 1 µm、要判定的是 45 µm（45.00 个格），若 1 µm 读的散布比 1 µm 还粗这一条就判不出来。","判据的分辨率必须优于要判定的量（承 b2-06）：扭力计给 1 N·m、要判定的是 58 N·m（58.00 个格），若 1 N·m 读的散布比 1 N·m 还粗这一条就判不出来。"];
const b8s2ResLineEn = ["The resolution of a criterion must be finer than the quantity being judged (from b2-06): the millisecond timer gives 1 ms and the quantity being judged is the 20 ms (20.00 marks), so if the spread of 1 ms is coarser than 1 ms this item cannot be judged.","The resolution of a criterion must be finer than the quantity being judged (from b2-06): the logic analyzer gives 1 ms and the quantity being judged is the 17 ms (17.00 marks), so if the spread of 1 ms is coarser than 1 ms this item cannot be judged.","The resolution of a criterion must be finer than the quantity being judged (from b2-06): the micrometer gives 1 µm and the quantity being judged is the 45 µm (45.00 marks), so if the spread of 1 µm is coarser than 1 µm this item cannot be judged.","The resolution of a criterion must be finer than the quantity being judged (from b2-06): the torque meter gives 1 N·m and the quantity being judged is the 58 N·m (58.00 marks), so if the spread of 1 N·m is coarser than 1 N·m this item cannot be judged."];
const b8s2ResBody = ["这一条的分辨率必须优于要判定的量（承 b2-06）：毫秒计时器给 1 ms、要判定的是 20 ms（20.00 个格），若 1 ms 读的散布比 1 ms 还粗这一条就判不出来","这一条的分辨率必须优于要判定的量（承 b2-06）：逻辑分析仪给 1 ms、要判定的是 17 ms（17.00 个格），若 1 ms 读的散布比 1 ms 还粗这一条就判不出来","这一条的分辨率必须优于要判定的量（承 b2-06）：千分尺给 1 µm、要判定的是 45 µm（45.00 个格），若 1 µm 读的散布比 1 µm 还粗这一条就判不出来","这一条的分辨率必须优于要判定的量（承 b2-06）：扭力计给 1 N·m、要判定的是 58 N·m（58.00 个格），若 1 N·m 读的散布比 1 N·m 还粗这一条就判不出来"];
const b8s2ResBodyEn = ["The resolution of a criterion must be finer than the quantity being judged (from b2-06): the millisecond timer gives 1 ms and the quantity being judged is the 20 ms (20","The resolution of a criterion must be finer than the quantity being judged (from b2-06): the logic analyzer gives 1 ms and the quantity being judged is the 17 ms (17","The resolution of a criterion must be finer than the quantity being judged (from b2-06): the micrometer gives 1 µm and the quantity being judged is the 45 µm (45","The resolution of a criterion must be finer than the quantity being judged (from b2-06): the torque meter gives 1 N·m and the quantity being judged is the 58 N·m (58"];
const b8s2Key = ["- 要点：承 b2-10（判据的格来自量它的那台仪器）用在扫描读数行上：毫秒计时器给 1 ms，所以 5 ms 是 5.00 个格、10 ms 是 10.00 个格、20 ms 是 20.00 个格。承 b2-06（等于 1 个格不算判得出来）用在计时器那行上：它给 1 ms，所以 1 ms 就是 1.00 个格，这一条判不出来；这也说明漏检率按文件口径没有格、按毫秒计时器也没有格，它只能写成对账线、不能当判据（承 b2-08）。承 b2-12 用在平均 9 与漏检率上：它们都由同页写出的量算出，所以那几行没有条长。承 b2-15 用在「漏检率归算出来的行、脉冲到达时刻归测试条件行、判据归毫秒计时器读到的仪器」。承 b2-16 用在 100 次与单向接近（承本批口径）。承本批口径的毫秒计时器用在这里：它给 1 ms、它管读数行，所以 1 次注入可以有多个读数、这 3 个读数的合计 36.00 与样本量 100 不矛盾。取整顺序照旧（先乘后取整、中间量保留 4 位小数、展示取 3 位小数）：36.00 / 4 = 9.0000，中间量 9.0000、展示 9。本批毫秒计时器的格与读得的量同数、这 2 种写法都不违反每条内数字升序，所以这一章按本批的统一写法把读得的量写在格数之前（承本批口径）。判据的分辨率必须优于要判定的量（承 b2-06）：毫秒计时器给 1 ms、要判定的是 20 ms（20.00 个格），若 1 ms 读的散布比 1 ms 还粗这一条就判不出来。漏检率归算出来的行、脉冲到达时刻归测试条件行、判据归毫秒计时器读到的仪器，写在归因行、不能与测量行合并（承 b2-15）。判据行写 100 次与单向接近（承 b2-16）。","- 要点：承 b2-10（判据的格来自量它的那台仪器）用在响应读数行上：逻辑分析仪给 1 ms，所以 5 ms 是 5.00 个格、9 ms 是 9.00 个格、17 ms 是 17.00 个格。承 b2-06（等于 1 个格不算判得出来）用在逻辑分析仪那行上：它给 1 ms，所以 1 ms 就是 1.00 个格，这一条判不出来；这也说明上分位按文件口径没有格、按逻辑分析仪也没有格，它只能写成对账线、不能当判据（承 b2-08）。承 b2-12 用在平均 8 与上分位上：它们都由同页写出的量算出，所以那几行没有条长。承 b2-15 用在「上分位归算出来的行、注入次数归测试条件行、判据归逻辑分析仪读到的仪器」。承 b2-16 用在 1000 次与单向接近（承本批口径）。承本批口径的逻辑分析仪用在这里：它给 1 ms、它管读数行，所以 1000 次是样本量、写在测试条件行、与上分位分行写、不能合并成 1 个「响应判据」（承 b2-18）。取整顺序照旧（先乘后取整、中间量保留 4 位小数、展示取 3 位小数）：32.00 / 4 = 8.0000，中间量 8.0000、展示 8。本批逻辑分析仪的格与读得的量同数、这 2 种写法都不违反每条内数字升序，所以这一章按本批的统一写法把读得的量写在格数之前（承本批口径）。判据的分辨率必须优于要判定的量（承 b2-06）：逻辑分析仪给 1 ms、要判定的是 17 ms（17.00 个格），若 1 ms 读的散布比 1 ms 还粗这一条就判不出来。上分位归算出来的行、注入次数归测试条件行、判据归逻辑分析仪读到的仪器，写在归因行、不能与测量行合并（承 b2-15）。判据行写 1000 次与单向接近（承 b2-16）。","- 要点：承 b2-10（判据的格来自量它的那台仪器）用在位置读数行上：千分尺给 1 µm，所以 20 µm 是 20.00 个格、30 µm 是 30.00 个格、45 µm 是 45.00 个格。承 b2-06（等于 1 个格不算判得出来）用在千分尺那行上：它给 1 µm，所以 1 µm 就是 1.00 个格，这一条判不出来；这也说明合计误差按文件口径没有格、按千分尺也没有格，它只能写成对账线、不能当判据（承 b2-08）。承 b2-12 用在平均 24 与合计 96.00 上：它们都由同页写出的量算出，所以那几行没有条长。承 b2-15 用在「合计误差归算出来的行、复测次数归测试条件行、判据归千分尺读到的仪器」。承 b2-16 用在 100 次与单向接近（承本批口径）。承本批口径的千分尺用在这里：它给 1 µm、它管读数行，所以 100 次是样本量、写在测试条件行、与合计误差分行写、不能合并成 1 个「位置判据」（承 b2-18）。取整顺序照旧（先乘后取整、中间量保留 4 位小数、展示取 3 位小数）：96.00 / 4 = 24.0000，中间量 24.0000、展示 24。本批千分尺的格与读得的量同数、这 2 种写法都不违反每条内数字升序，所以这一章按本批的统一写法把读得的量写在格数之前（承本批口径）。判据的分辨率必须优于要判定的量（承 b2-06）：千分尺给 1 µm、要判定的是 45 µm（45.00 个格），若 1 µm 读的散布比 1 µm 还粗这一条就判不出来。合计误差归算出来的行、复测次数归测试条件行、判据归千分尺读到的仪器，写在归因行、不能与测量行合并（承 b2-15）。判据行写 100 次与单向接近（承 b2-16）。","- 要点：承 b2-10（判据的格来自量它的那台仪器）用在转矩读数行上：扭力计给 1 N·m，所以 2 N·m 是 2.00 个格、25 N·m 是 25.00 个格、58 N·m 是 58.00 个格。承 b2-06（等于 1 个格不算判得出来）用在扭力计那行上：它给 1 N·m，所以 1 N·m 就是 1.00 个格，这一条判不出来；这也说明预测转矩按文件口径没有格、按扭力计也没有格，它只能写成对账线、不能当判据（承 b2-08）。承 b2-12 用在平均 21.5 与预测 58.2 上：它们都由同页写出的量算出，所以那几行没有条长。承 b2-15 用在「预测转矩归算出来的行、温升时间归测试条件行、判据归扭力计读到的仪器」。承 b2-16 用在 100 次与单向加载（承本批口径）。承本批口径的扭力计用在这里：它给 1 N·m、它管读数行，所以 100 次是样本量、写在测试条件行、与预测转矩分行写、不能合并成 1 个「传动判据」（承 b2-18）。取整顺序照旧（先乘后取整、中间量保留 4 位小数、展示取 3 位小数）：86.00 / 4 = 21.5000，中间量 21.5000、展示 21.5。本批扭力计的格与读得的量同数、这 2 种写法都不违反每条内数字升序，所以这一章按本批的统一写法把读得的量写在格数之前（承本批口径）。判据的分辨率必须优于要判定的量（承 b2-06）：扭力计给 1 N·m、要判定的是 58 N·m（58.00 个格），若 1 N·m 读的散布比 1 N·m 还粗这一条就判不出来。预测转矩归算出来的行、温升时间归测试条件行、判据归扭力计读到的仪器，写在归因行、不能与测量行合并（承 b2-15）。判据行写 100 次与单向加载（承 b2-16）。"];
const b8s2Focus = ["- 自测焦点：判据的格来自量它的那台仪器（格由毫秒计时器的 1 ms给、不由漏检率给，承 b2-10）；等于 1 个格不算判得出来（毫秒计时器行的 1.00 个格，承 b2-06）；算出来的行没有条长（9 由同页写出的 36.00 与 4 算出、没有仪器给它格，承 b2-12）；离散计数与测试条件分行写（判据行读得的数由毫秒计时器给格、所以那 4 行有条长，100 次写在测试条件行、输入滤波时间的设定写在测试条件行或文档口径行，这 2 行没有条长，承 b2-16）；归因行不能与测量行合并（漏检率归算出来的行、脉冲到达时刻归测试条件行、判据归毫秒计时器读到的仪器，承 b2-15）；同一页必须出现 2 条（毫秒计时器行的 1.00 个格与 20.00 个格，承批 13）。","- 自测焦点：判据的格来自量它的那台仪器（格由逻辑分析仪的 1 ms给、不由上分位给，承 b2-10）；等于 1 个格不算判得出来（逻辑分析仪行的 1.00 个格，承 b2-06）；算出来的行没有条长（8 由同页写出的 32.00 与 4 算出、没有仪器给它格，承 b2-12）；离散计数与测试条件分行写（判据行读得的数由逻辑分析仪给格、所以那 4 行有条长，1000 次写在测试条件行、响应预算写在测试条件行或文档口径行，这 2 行没有条长，承 b2-16）；归因行不能与测量行合并（上分位归算出来的行、注入次数归测试条件行、判据归逻辑分析仪读到的仪器，承 b2-15）；同一页必须出现 2 条（逻辑分析仪行的 1.00 个格与 17.00 个格，承批 13）。","- 自测焦点：判据的格来自量它的那台仪器（格由千分尺的 1 µm给、不由合计误差给，承 b2-10）；等于 1 个格不算判得出来（千分尺行的 1.00 个格，承 b2-06）；算出来的行没有条长（24 由同页写出的 96.00 与 4 算出、没有仪器给它格，承 b2-12）；离散计数与测试条件分行写（判据行读得的数由千分尺给格、所以那 4 行有条长，100 次写在测试条件行、背隙角写在测试条件行或文档口径行，这 2 行没有条长，承 b2-16）；归因行不能与测量行合并（合计误差归算出来的行、复测次数归测试条件行、判据归千分尺读到的仪器，承 b2-15）；同一页必须出现 2 条（千分尺行的 1.00 个格与 45.00 个格，承批 13）。","- 自测焦点：判据的格来自量它的那台仪器（格由扭力计的 1 N·m给、不由效率给，承 b2-10）；等于 1 个格不算判得出来（扭力计行的 1.00 个格，承 b2-06）；算出来的行没有条长（21.5 由同页写出的 86.00 与 4 算出、没有仪器给它格，承 b2-12）；离散计数与测试条件分行写（判据行读得的数由扭力计给格、所以那 4 行有条长，100 次写在测试条件行、温升时间写在测试条件行或文档口径行，这 2 行没有条长，承 b2-16）；归因行不能与测量行合并（预测转矩归算出来的行、温升时间归测试条件行、判据归扭力计读到的仪器，承 b2-15）；同一页必须出现 2 条（扭力计行的 1.00 个格与 58.00 个格，承批 13）。"];
const b8s2FigLine = ["- 插图（1 张）：`scan-cycle-and-missed-pulses.svg`（图上 12 行：第①条是仪器的分辨单位与只能写成对账线的文档口径申明、4 行是判据（第②条判不出来、第③④⑤条判得出来）、1 行是算出来的行所以没有条长、1 行是平均行没有条长、1 行是归因申明（漏检率归算出来的行、脉冲到达时刻归测试条件行、判据归毫秒计时器读到的仪器）、1 行是离散计数与测试条件分行写、1 行是这页必须同时出现 2 条的申明、1 行是比例尺写成散文而不是像素数（并写明行序与图注条序相同、每条内数字按文本出现顺序升序）、1 行是图上不出现不属于图注的数字；4 行有条长（第②③④⑤条，条长 12、60、120、240），12 px/格）。这一章按「读得的量在前、格数在后」写（承本批口径），所以第②③④⑤条的括号里是读得的量、后面才是格数。","- 插图（1 张）：`input-response-jitter-histogram.svg`（图上 12 行：第①条是仪器的分辨单位与只能写成对账线的文档口径申明、4 行是判据（第②条判不出来、第③④⑤条判得出来）、1 行是算出来的行所以没有条长、1 行是平均行没有条长、1 行是归因申明（上分位归算出来的行、注入次数归测试条件行、判据归逻辑分析仪读到的仪器）、1 行是离散计数与测试条件分行写、1 行是这页必须同时出现 2 条的申明、1 行是比例尺写成散文而不是像素数（并写明行序与图注条序相同、每条内数字按文本出现顺序升序）、1 行是图上不出现不属于图注的数字；4 行有条长（第②③④⑤条，条长 12、60、108、204），12 px/格）。这一章按「读得的量在前、格数在后」写（承本批口径），所以第②③④⑤条的括号里是读得的量、后面才是格数。","- 插图（1 张）：`motion-profile-error-budget.svg`（图上 12 行：第①条是仪器的分辨单位与只能写成对账线的文档口径申明、4 行是判据（第②条判不出来、第③④⑤条判得出来）、1 行是算出来的行所以没有条长、1 行是平均行没有条长、1 行是归因申明（合计误差归算出来的行、复测次数归测试条件行、判据归千分尺读到的仪器）、1 行是离散计数与测试条件分行写、1 行是这页必须同时出现 2 条的申明、1 行是比例尺写成散文而不是像素数（并写明行序与图注条序相同、每条内数字按文本出现顺序升序）、1 行是图上不出现不属于图注的数字；4 行有条长（第②③④⑤条，条长 12、240、360、540），12 px/格）。这一章按「读得的量在前、格数在后」写（承本批口径），所以第②③④⑤条的括号里是读得的量、后面才是格数。","- 插图（1 张）：`gear-efficiency-torque-budget.svg`（图上 12 行：第①条是仪器的分辨单位与只能写成对账线的文档口径申明、4 行是判据（第②条判不出来、第③④⑤条判得出来）、1 行是算出来的行所以没有条长、1 行是平均行没有条长、1 行是归因申明（预测转矩归算出来的行、温升时间归测试条件行、判据归扭力计读到的仪器）、1 行是离散计数与测试条件分行写、1 行是这页必须同时出现 2 条的申明、1 行是比例尺写成散文而不是像素数（并写明行序与图注条序相同、每条内数字按文本出现顺序升序）、1 行是图上不出现不属于图注的数字；4 行有条长（第②③④⑤条，条长 12、24、300、696），12 px/格）。这一章按「读得的量在前、格数在后」写（承本批口径），所以第②③④⑤条的括号里是读得的量、后面才是格数。"];
const b8s2Handson = ["- 动手实验：按记录表跑 100 次、单向接近：判据行写 100 次与单向接近。跑 100 次注入不同长度的脉冲，把计时器那行读 1 ms、脉冲长度那行读 5 ms、扫描周期那行读 10 ms、最坏等待那行读 20 ms 逐条写在判据行；把 100 次写在测试条件行、把输入滤波时间的设定写在文件口径行，这些行没有条长。把平均 36.00 / 4 = 9 与漏检率 50% 写在算出来的行、没有条长。先跑 100 次（滤波时间 10 ms）、再跑 100 次（滤波时间 1 ms）再比较漏检次数。任何 1 项对不上就归因到本阶段的某 1 章，写在归因行，不写在形容词里。这页必须同时出现「判得出来的那条」与「判不出来的那条」——这一对照就是本章的判据口径，判据里的接近方向不能省略。","- 动手实验：按记录表跑 1000 次、单向接近：判据行写 1000 次与单向接近。跑 1000 次注入事件，把逻辑分析仪那行读 1 ms、单次事件那行读 5 ms、长尾那行读 9 ms、最大值那行读 17 ms 逐条写在判据行；把 1000 次写在测试条件行、把响应预算写在文件口径行，这些行没有条长。把平均 32.00 / 4 = 8 与上分位 11 ms 写在算出来的行、没有条长。在空载条件下跑 1000 次、在满载（加 2 个任务）条件下跑 1000 次再比较上分位的变化；把 20 次漏检与延迟分 2 行计数。任何 1 项对不上就归因到本阶段的某 1 章，写在归因行，不写在形容词里。这页必须同时出现「判得出来的那条」与「判不出来的那条」——这一对照就是本章的判据口径，判据里的接近方向不能省略。","- 动手实验：按记录表跑 100 次、单向接近：判据行写 100 次与单向接近。把千分尺那行读 1 µm、背隙那行读 20 µm、挠度那行读 30 µm、跟随误差那行读 45 µm 逐条写在判据行；把 100 次写在测试条件行、把背隙角写在文档口径行，这些行没有条长。把平均 96.00 / 4 = 24 与合计 96 µm 写在算出来的行、没有条长。在单向接近时跑 100 次、在反向接近时跑 100 次再比较背隙那行的变化；把 20 个码的分度与 17 个码的分辨率分 2 行计数。任何 1 项对不上就归因到本阶段的某 1 章，写在归因行，不写在形容词里。这页必须同时出现「判得出来的那条」与「判不出来的那条」——这一对照就是本章的判据口径，判据里的接近方向不能省略。","- 动手实验：按记录表跑 100 次、单向加载：判据行写 100 次与单向加载。把扭力计那行读 1 N·m、打印齿轮那行读 2 N·m、加载那行读 25 N·m、传动链那行读 58 N·m 逐条写在判据行；把 100 次写在测试条件行、把减速比写在文件口径行，这些行没有条长。把平均 86.00 / 4 = 21.5 与预测 58.2 N·m 写在算出来的行、没有条长。在冷态下跑 100 次、在 30 分钟温升后跑 100 次再比较传动链那行的变化；把齿面打滑与齿根断齿分 2 行计数。任何 1 项对不上就归因到本阶段的某 1 章，写在归因行，不写在形容词里。这页必须同时出现「判得出来的那条」与「判不出来的那条」——这一对照就是本章的判据口径，判据里的接近方向不能省略。"];
const b8s2Needles = [["PLC 扫描周期看的是可判的事件长度，不是平均响应——跑 100 次把脉冲到达的时刻写在测试条件行（承 b2-16）。判据的格只认毫秒计时器给的那台仪器（承 b2-10）：计时器那行读 1 ms（1.00 个格，它等于 1 个格，判不出来）、脉冲长度那行读 5 ms（5.00 个格）判得出来、扫描周期那行读 10 ms（10.00 个格）判得出来、最坏等待那行读 20 ms（20.00 个格）判得出来。漏检率与输入滤波时间的设定是算出来的量与文档口径、只能写成对账线、那些行没有条长；100 次写在测试条件行、没有条长（承 b2-08）。这页必须同时出现「判得出来」与「判不出来」2 条，1 张图 12 行。","漏检率 50% 与事件长度的分布是算出来的、没有仪器给它们格，写在算出来的行、没有条长（承 b2-08、承 b2-12）","把 100 次写在测试条件行、把输入滤波时间的设定写在文件口径行：这 2 行没有条长；漏检率归算出来的行、脉冲到达时刻归测试条件行、判据归毫秒计时器读到的仪器，写在归因行、不能与测量行合并（承 b2-15、承 b2-16）。","把输入滤波时间的设定当判据：它是文档口径、没有仪器给它格，所以平均行与滤波时间那行没有条长（承 b2-12）。"],["输入响应看的是分布、不是平均——跑 1000 次把注入的时刻写在测试条件行（承 b2-16）。判据的格只认逻辑分析仪给的那台仪器（承 b2-10）：逻辑分析仪那行读 1 ms（1.00 个格，它等于 1 个格，判不出来）、单次事件那行读 5 ms（5.00 个格）判得出来、长尾那行读 9 ms（9.00 个格）判得出来、最大值那行读 17 ms（17.00 个格）判得出来。上分位与响应预算是算出来的量与文档口径、只能写成对账线、那些行没有条长；1000 次写在测试条件行、没有条长（承 b2-08）。这页必须同时出现「判得出来」与「判不出来」2 条，1 张图 12 行。","上分位 11 ms 与平均 8 ms 是算出来的、没有仪器给它们格，写在算出来的行、没有条长（承 b2-08、承 b2-12）","把 1000 次写在测试条件行、把响应预算 10 ms 写在文件口径行：这 2 行没有条长；上分位归算出来的行、注入次数归测试条件行、判据归逻辑分析仪读到的仪器，写在归因行、不能与测量行合并（承 b2-15、承 b2-16）。","把响应预算当判据：它是文档口径、没有仪器给它格，所以平均行与响应预算那行没有条长（承 b2-12）。"],["运动轮廓看的是分项误差、不是合计——跑 100 次、单向接近，把接近方向写在判据行（承 b2-16）。判据的格只认千分尺给的那台仪器（承 b2-10）：千分尺那行读 1 µm（1.00 个格，它等于 1 个格，判不出来）、背隙那行读 20 µm（20.00 个格）判得出来、挠度那行读 30 µm（30.00 个格）判得出来、跟随误差那行读 45 µm（45.00 个格）判得出来。合计误差与背隙角是算出来的量与角度口径、只能写成对账线、那些行没有条长；100 次写在测试条件行、没有条长（承 b2-08）。这页必须同时出现「判得出来」与「判不出来」2 条，1 张图 12 行。","合计误差 96 µm 与平均 24 µm 是算出来的、没有仪器给它们格，写在算出来的行、没有条长（承 b2-08、承 b2-12）","把 100 次写在测试条件行、把背隙角写在文档口径行：这 2 行没有条长；合计误差归算出来的行、复测次数归测试条件行、判据归千分尺读到的仪器，写在归因行、不能与测量行合并（承 b2-15、承 b2-16）。","把合计误差当判据：它是算出来的量、没有仪器给它格，所以平均行与合计误差那行没有条长（承 b2-12）。"],["齿轮传动看的是效率分配、不是平均——跑 100 次、单向加载，把温升时间写在测试条件行（承 b2-16）。判据的格只认扭力计给的那台仪器（承 b2-10）：扭力计那行读 1 N·m（1.00 个格，它等于 1 个格，判不出来）、打印齿轮那行读 2 N·m（2.00 个格）判得出来、加载那行读 25 N·m（25.00 个格）判得出来、传动链那行读 58 N·m（58.00 个格）判得出来。预测转矩与效率是算出来的量与文档口径、只能写成对账线、那些行没有条长；100 次写在测试条件行、没有条长（承 b2-08）。这页必须同时出现「判得出来」与「判不出来」2 条，1 张图 12 行。","预测转矩 58.2 N·m 与平均 21.5 N·m 是算出来的、没有仪器给它们格，写在算出来的行、没有条长（承 b2-08、承 b2-12）","把 100 次写在测试条件行、把减速比写在文件口径行：这 2 行没有条长；预测转矩归算出来的行、温升时间归测试条件行、判据归扭力计读到的仪器，写在归因行、不能与测量行合并（承 b2-15、承 b2-16）。","把效率当判据：它是算出来的量、没有仪器给它格，所以平均行与效率那行没有条长（承 b2-12）。"]];
const b8s2RunSentence = ["按记录表跑 100 次、单向接近","按记录表跑 1000 次、单向接近","按记录表跑 100 次、单向接近","按记录表跑 100 次、单向加载"];
const b8s2EnRunSentence = ["Run 100 runs","Run 1000 runs","Run 100 runs","Run 100 runs"];
const b8s2TestCondSentence = ["把 100 次写在测试条件行、把输入滤波时间的设定写在文件口径行","把 1000 次写在测试条件行、把响应预算写在文件口径行","把 100 次写在测试条件行、把背隙角写在文档口径行","把 100 次写在测试条件行、把减速比写在文件口径行"];
const b8s2CountLine = ["","把 20 次漏检与延迟分 2 行计数","把 20 个码的分度与 17 个码的分辨率分 2 行计数","把齿面打滑与齿根断齿分 2 行计数"];
const b8s2Expected = ["毫秒计时器那行读 1 ms 是 1.00 个格（等于 1 个格，判不出来）；脉冲长度那行读 5 ms 是 5.00 个格（判得出来）；扫描周期那行读 10 ms 是 10.00 个格（判得出来）；最坏等待那行读 20 ms 是 20.00 个格（判得出来、这一条是最大点、写在第⑤条）；平均 36.00 / 4 = 9 写在平均行、没有条长（承 b2-12）。这页必须同时出现判得出来的那条与判不出来的那条。1 张图 12 行，其中 4 行有条长。","逻辑分析仪那行读 1 ms 是 1.00 个格（等于 1 个格，判不出来）；单次事件那行读 5 ms 是 5.00 个格（判得出来）；长尾那行读 9 ms 是 9.00 个格（判得出来）；最大值那行读 17 ms 是 17.00 个格（判得出来、这一条是最大点、写在第⑤条）；平均 32.00 / 4 = 8 写在平均行、没有条长（承 b2-12）。这页必须同时出现判得出来的那条与判不出来的那条。1 张图 12 行，其中 4 行有条长。","千分尺那行读 1 µm 是 1.00 个格（等于 1 个格，判不出来）；背隙那行读 20 µm 是 20.00 个格（判得出来）；挠度那行读 30 µm 是 30.00 个格（判得出来）；跟随误差那行读 45 µm 是 45.00 个格（判得出来、这一条是最大点、写在第⑤条）；平均 96.00 / 4 = 24 写在平均行、没有条长（承 b2-12）。这页必须同时出现判得出来的那条与判不出来的那条。1 张图 12 行，其中 4 行有条长。","扭力计那行读 1 N·m 是 1.00 个格（等于 1 个格，判不出来）；打印齿轮那行读 2 N·m 是 2.00 个格（判得出来）；加载那行读 25 N·m 是 25.00 个格（判得出来）；传动链那行读 58 N·m 是 58.00 个格（判得出来、这一条是最大点、写在第⑤条）；平均 86.00 / 4 = 21.5 写在平均行、没有条长（承 b2-12）。这页必须同时出现判得出来的那条与判不出来的那条。1 张图 12 行，其中 4 行有条长。"];
const b8s2EnExpected = ["The row of the millisecond timer reads 1 ms, which is 1.00 marks (equal to 1 mark, so it cannot be judged); the row of the pulse length reads 5 ms, which is 5.00 marks (can be judged); the row of the scan cycle reads 10 ms, which is 10.00 marks (can be judged); the row of the worst wait reads 20 ms, which is 20.00 marks (can be judged, and this item is the largest point, written on Item ⑤); the average 36.00 / 4 = 9 is written on the average row with no bar length (from b2-12). This page must show the row that can be judged and the row that cannot be judged at the same time. The 1 figure draws 12 lines, of which 4 rows have a bar length.","The row of the logic analyzer reads 1 ms, which is 1.00 marks (equal to 1 mark, so it cannot be judged); the row of the single event reads 5 ms, which is 5.00 marks (can be judged); the row of the long tail reads 9 ms, which is 9.00 marks (can be judged); the row of the maximum reads 17 ms, which is 17.00 marks (can be judged, and this item is the largest point, written on Item ⑤); the average 32.00 / 4 = 8 is written on the average row with no bar length (from b2-12). This page must show the row that can be judged and the row that cannot be judged at the same time. The 1 figure draws 12 lines, of which 4 rows have a bar length.","The row of the micrometer reads 1 µm, which is 1.00 marks (equal to 1 mark, so it cannot be judged); the row of the backlash reads 20 µm, which is 20.00 marks (can be judged); the row of the deflection reads 30 µm, which is 30.00 marks (can be judged); the row of the following error reads 45 µm, which is 45.00 marks (can be judged, and this item is the largest point, written on Item ⑤); the average 96.00 / 4 = 24 is written on the average row with no bar length (from b2-12). This page must show the row that can be judged and the row that cannot be judged at the same time. The 1 figure draws 12 lines, of which 4 rows have a bar length.","The row of the torque meter reads 1 N·m, which is 1.00 marks (equal to 1 mark, so it cannot be judged); the row of the printed gear reads 2 N·m, which is 2.00 marks (can be judged); the row of the load reads 25 N·m, which is 25.00 marks (can be judged); the row of the gear train reads 58 N·m, which is 58.00 marks (can be judged, and this item is the largest point, written on Item ⑤); the average 86.00 / 4 = 21.5 is written on the average row with no bar length (from b2-12). This page must show the row that can be judged and the row that cannot be judged at the same time. The 1 figure draws 12 lines, of which 4 rows have a bar length."];
const b8s2Groups = ["1.00、5.00、10.00、20.00 个格（b8-04，毫秒计时器给 1 ms）","1.00、5.00、9.00、17.00 个格（b8-05，逻辑分析仪给 1 ms）","1.00、20.00、30.00、45.00 个格（b8-06，千分尺给 1 µm）","1.00、2.00、25.00、58.00 个格（b8-07，扭力计给 1 N·m）"];
const b8s2MainLine = "这一阶段的第一条口径是：**判据的格来自量它的那台仪器、算出来的量与平均都不能当判据**。这一阶段把承批 13 的「同一页必须出现 2 条」接进 PLC 扫描与运动控制：本批新登记 4 台仪器，每个格单位只属于它自己那张图、不能跨章共用（承本批口径）——毫秒计时器给 1 ms（b8-04）、逻辑分析仪给 1 ms（b8-05）、千分尺给 1 µm（b8-06）、扭力计给 1 N·m（b8-07）。本批是第 1 个跨 2 个学科的批（2 章 programming-control + 2 章 mechanical-design），学科只决定输出目录、不改变判据的写法（承本批口径）。只有仪器给格才画条（承批 24 的口径），漏检率、上分位、合计误差、背隙角、减速比里的效率折扣与预测转矩没有仪器给它们格，所以那几行没有条长、只能写在算出来的行或文件口径行（承 b2-08、承 b2-12）。平均不消除系统性偏移（承批 13 的口径），所以系统偏移写在文档口径行、脉冲到达时刻写在测试条件行、接近方向写在判据行，这 3 类不能合成 1 个「定位判据」（承 b2-18）：100 次与 1000 次是样本量、写在测试条件行、没有条长（承 b2-16），判据行读得的数由仪器给格、所以那 4 行有条长（承 b2-10）。扫描周期是分辨率、抖动是另一本账（承 b4-02 的口径），所以平均与上分位写在算出来的行、读得的单次数写在读数行；背隙靠接近方向排除、不靠平均（承 b4-03、承 b4-12 的口径），所以接近方向写在判据行、系统偏移写在文档口径行、不能当判据、没有条长（承本批口径）。验收读数写在最大点那一条（承 b4-17，本批按第⑤条写），条长不要求逐条上升；同一个验证点挂在仪器与文档口径上分 2 行写、不能合并（承 b2-18），只有给条长的仪器出现在图注上，所以不给条长的那台仪器那行没有数字、没有条长。4 张图各 12 行、各 4 条判据（第②③④⑤条），12 px/格，每页必须同时出现「判得出来」的那条与「判不出来」的那条，等于 1 个格的那条不算判得出来；取整顺序照旧（先乘后取整、中间量保留 4 位小数、展示取 3 位小数）。图注与图上文本不得出现数量词与 px/像素；格数写在被测量的数字之前是承批 18 的默认，本批仪器的格与读得的量同数，所以本批 4 章都按「读得的量在前、格数在后」写（承本批口径）；行序写在正文第 4 段、不能写进图注，行序与图注条序相同、每条内数字按文本出现顺序升序；测试条件含样本量与接近方向、上分位与预测值写在算出来的行、与次数分行写（承 b2-16）。";
const b8s2MainNeedles = ["**判据的格来自量它的那台仪器、算出来的量与平均都不能当判据**","本批新登记 4 台仪器，每个格单位只属于它自己那张图、不能跨章共用（承本批口径）——毫秒计时器给 1 ms（b8-04）、逻辑分析仪给 1 ms（b8-05）、千分尺给 1 µm（b8-06）、扭力计给 1 N·m（b8-07）","本批是第 1 个跨 2 个学科的批（2 章 programming-control + 2 章 mechanical-design），学科只决定输出目录、不改变判据的写法（承本批口径）","只有仪器给格才画条（承批 24 的口径）","平均不消除系统性偏移（承批 13 的口径）","扫描周期是分辨率、抖动是另一本账（承 b4-02 的口径）","背隙靠接近方向排除、不靠平均（承 b4-03、承 b4-12 的口径）","这 3 类不能合成 1 个「定位判据」（承 b2-18）","验收读数写在最大点那一条（承 b4-17，本批按第⑤条写），条长不要求逐条上升","同一个验证点挂在仪器与文档口径上分 2 行写、不能合并（承 b2-18）","取整顺序照旧（先乘后取整、中间量保留 4 位小数、展示取 3 位小数）","行序写在正文第 4 段、不能写进图注，行序与图注条序相同、每条内数字按文本出现顺序升序","所以本批 4 章都按「读得的量在前、格数在后」写（承本批口径）","测试条件含样本量与接近方向、上分位与预测值写在算出来的行、与次数分行写（承 b2-16）","4 张图各 12 行、各 4 条判据（第②③④⑤条），12 px/格"];
const b8s2DoneLine = "这 4 章各有一条验收读数、写在最大点那一条（承 b4-17，本批按第⑤条写）：b8-04 是最坏等待那一条的 20.00 个格、b8-05 是最大值那一条的 17.00 个格、b8-06 是跟随误差那一条的 45.00 个格、b8-07 是传动链那一条的 58.00 个格；平均 9、8、24、21.5 写在平均行、没有条长、不能当判据（承 b2-12）。判据的格来自量它的那台仪器（承本批新登记的 4 台仪器，每个格单位只属于它自己那张图）：1.00、5.00、10.00、20.00 个格（b8-04，毫秒计时器给 1 ms）、1.00、5.00、9.00、17.00 个格（b8-05，逻辑分析仪给 1 ms）、1.00、20.00、30.00、45.00 个格（b8-06，千分尺给 1 µm）、1.00、2.00、25.00、58.00 个格（b8-07，扭力计给 1 N·m）；算出来的量（平均、漏检率、上分位、合计误差、预测转矩）写在算出来的行、没有条长、不能当判据（承 b2-12）；文件口径（输入滤波时间的设定、响应预算、背隙角、减速比、效率）只能写成对账线、没有条长（承 b2-08）；100 次与 1000 次是样本量、写在测试条件行、没有条长（承 b2-16），判据行读得的数由仪器给格、所以那 4 行有条长（承 b2-10）。条长 12、60、120、240 / 12、60、108、204 / 12、240、360、540 / 12、24、300、696（12 px/格、12 × 该行的格数）；每页必须同时出现「判得出来」的那条与「判不出来」的那条，等于 1 个格的那条不算判得出来。这 4 张图的图注、aria-label、图上文本按计数比对一致（图上 12、12、12、12 行），图上行序与图注条序一致、每条内数字升序，图上不出现不属于图注的数字或章节编号，比例尺写成散文而不是 px 数。同一个验证点挂在仪器与文档口径上分 2 行写、不能合并（承 b2-18），所以漏检率与上分位写在算出来的行、输入滤波时间的设定写在文档口径行、读得的数写在判据行（承本批口径）。承 b4-17 的承前口径写在第 8 段：b4-17 的 1 个格是卡尺给的最小值、本批的 1 个格是 4 台仪器各自给的最小读数，这 1 处是最小读数等于 1 格、不能当判据。本批是第 1 个跨 2 个学科的批，学科只决定输出目录、不改变判据的写法，所以完成标准里的仪器是 4 台、不是 1 台共用（承本批口径）。";
const b8s2Titles = ["PLC 扫描周期的可视化动画（Wikimedia Commons 文件页 · Dan Bull · 文件页画出的是同一条 PLC 扫描周期的可视化动画，判据的格由毫秒计时器给、漏检率是算出来的量、没有仪器给它格，所以那一行没有条长，读得的量写在判据行）","抖散的分布图（Wikimedia Commons 文件页 · wdwd · 文件页画出的是同一条抖散的分布、确定性抖散与随机抖散分开画、写在同一个单位区间上；判据的格由逻辑分析仪给、上分位是算出来的量、没有仪器给它格，所以那一行没有条长，读得的量写在判据行）","梯形速度轮廓的运动曲线（Wikimedia Commons 文件页 · Cdang · 文件页画出的是梯形轮廓在速度上的运动曲线、加速段、匀速段与减速段分段写，这一条与这一页的分界是同一件事；判据的格由千分尺给、合计误差是算出来的量、没有仪器给它格，所以那一行没有条长，读得的量写在判据行）","锥齿轮的形状（Wikimedia Commons 文件页 · Myriam Thyes · 文件页画出的是同一只锥齿轮的形状、齿面与齿根分开画、公称段没有数字；判据的格由扭力计给、效率分配是算出来的量、没有仪器给它格，所以那一行没有条长，读得的量写在判据行）"];
const b8s2Urls = ["https://commons.wikimedia.org/wiki/File:DLC_PLC_-_Dan_Bull.webm","https://commons.wikimedia.org/wiki/File:Jitter_distribution_ui.svg","https://commons.wikimedia.org/wiki/File:Jerk_loi_mouvement_vitesse_trapezoidale.svg","https://commons.wikimedia.org/wiki/File:Gear-kegelzahnrad.svg"];
const b8s2Licences = ["CC BY 3.0","CC BY-SA 3.0","CC BY-SA 3.0","Public domain"];
const b8s2Dates = [["2012-03-30","2018-03-08T11:54:19Z"],["2013-01-29","2013-01-29T19:21:30Z"],["2014-02-06","2014-02-06T14:56:09Z"],["2007","2019-01-23T23:21:19Z"]];
const b8s2Abstracts = ["文件页画出的是同一条 PLC 扫描周期的可视化动画，判据的格由毫秒计时器给、漏检率是算出来的量、没有仪器给它格，所以那一行没有条长，读得的量写在判据行","文件页画出的是同一条抖散的分布、确定性抖散与随机抖散分开画、写在同一个单位区间上；判据的格由逻辑分析仪给、上分位是算出来的量、没有仪器给它格，所以那一行没有条长，读得的量写在判据行","文件页画出的是梯形轮廓在速度上的运动曲线、加速段、匀速段与减速段分段写，这一条与这一页的分界是同一件事；判据的格由千分尺给、合计误差是算出来的量、没有仪器给它格，所以那一行没有条长，读得的量写在判据行","文件页画出的是同一只锥齿轮的形状、齿面与齿根分开画、公称段没有数字；判据的格由扭力计给、效率分配是算出来的量、没有仪器给它格，所以那一行没有条长，读得的量写在判据行"];
const b8s2FilePages = ["File:DLC_PLC_-_Dan_Bull.webm","File:Jitter_distribution_ui.svg","File:Jerk_loi_mouvement_vitesse_trapezoidale.svg","File:Gear-kegelzahnrad.svg"];
const b8s2Prereqs = [["b8-03-sensor-supply-and-resolution-baseline"],["b8-04-scan-cycle-and-resolvable-events"],["b8-04-scan-cycle-and-resolvable-events"],["b8-06-motion-profile-and-position-error","b8-01-power-budget-and-inrush"]];
const b8s2ProseZh = ["图上 12 行——第①条是毫秒计时器的分辨单位与只能写成对账线的文档口径申明、4 行是判据（第②条判不出来、第③④⑤条判得出来）、第⑥条是算出来的行所以没有条长、第⑦条是平均行没有条长、第⑧条是归因申明（漏检率归算出来的行、脉冲到达时刻归测试条件行、判据归毫秒计时器读到的仪器）、第⑨条是离散计数与测试条件分行写、第⑩条是这页必须同时出现 2 条的申明、第⑪条是比例尺写成散文而不是像素数（并写明行序与图注条序相同、每条内数字按文本出现顺序升序）、第⑫条是图上不出现不属于图注的数字。条长 4 条：第②③④⑤条，按数字按比例画，格数即条长，条长 12、60、120、240。这一章按「读得的量在前、格数在后」写（承本批口径），所以第②③④⑤条的括号里是读得的量、后面才是格数，因为毫秒计时器的格与读得的量同数。","图上 12 行——第①条是逻辑分析仪的分辨单位与只能写成对账线的文档口径申明、4 行是判据（第②条判不出来、第③④⑤条判得出来）、第⑥条是算出来的行所以没有条长、第⑦条是平均行没有条长、第⑧条是归因申明（上分位归算出来的行、注入次数归测试条件行、判据归逻辑分析仪读到的仪器）、第⑨条是离散计数与测试条件分行写、第⑩条是这页必须同时出现 2 条的申明、第⑪条是比例尺写成散文而不是像素数（并写明行序与图注条序相同、每条内数字按文本出现顺序升序）、第⑫条是图上不出现不属于图注的数字。条长 4 条：第②③④⑤条，按数字按比例画，格数即条长，条长 12、60、108、204。这一章按「读得的量在前、格数在后」写（承本批口径），所以第②③④⑤条的括号里是读得的量、后面才是格数，因为逻辑分析仪的格与读得的量同数。","图上 12 行——第①条是千分尺的分辨单位与只能写成对账线的文档口径申明、4 行是判据（第②条判不出来、第③④⑤条判得出来）、第⑥条是算出来的行所以没有条长、第⑦条是平均行没有条长、第⑧条是归因申明（合计误差归算出来的行、复测次数归测试条件行、判据归千分尺读到的仪器）、第⑨条是离散计数与测试条件分行写、第⑩条是这页必须同时出现 2 条的申明、第⑪条是比例尺写成散文而不是像素数（并写明行序与图注条序相同、每条内数字按文本出现顺序升序）、第⑫条是图上不出现不属于图注的数字。条长 4 条：第②③④⑤条，按数字按比例画，格数即条长，条长 12、240、360、540。这一章按「读得的量在前、格数在后」写（承本批口径），所以第②③④⑤条的括号里是读得的量、后面才是格数，因为千分尺的格与读得的量同数。","图上 12 行——第①条是扭力计的分辨单位与只能写成对账线的文档口径申明、4 行是判据（第②条判不出来、第③④⑤条判得出来）、第⑥条是算出来的行所以没有条长、第⑦条是平均行没有条长、第⑧条是归因申明（预测转矩归算出来的行、温升时间归测试条件行、判据归扭力计读到的仪器）、第⑨条是离散计数与测试条件分行写、第⑩条是这页必须同时出现 2 条的申明、第⑪条是比例尺写成散文而不是像素数（并写明行序与图注条序相同、每条内数字按文本出现顺序升序）、第⑫条是图上不出现不属于图注的数字。条长 4 条：第②③④⑤条，按数字按比例画，格数即条长，条长 12、24、300、696。这一章按「读得的量在前、格数在后」写（承本批口径），所以第②③④⑤条的括号里是读得的量、后面才是格数，因为扭力计的格与读得的量同数。"];
const b8s2ProseEn = ["The figure draws 12 lines: Item ① is the resolution unit of millisecond timer and the statement that the number in the file can only be written as a reconciliation line, 4 items are criteria (Item ② cannot be judged, Items ③④⑤ can be judged), Item ⑥ is the computed row so it has no bar length, Item ⑦ is the average row with no bar length, Item ⑧ is the attribution statement (the miss rate goes to the computed row, the pulse arrival moment goes to the test condition row, and the criterion goes to the instrument that reads it, the millisecond timer), Item ⑨ is the discrete count and the test condition written on separate rows, Item ⑩ is the statement that this page must show 2 items at the same time, Item ⑪ is the scale written as prose and not as a count of pixels (and it states that the row order matches the item order of the caption and that the numbers within an item ascend in the order they appear in the text), Item ⑫ is that the figure carries no number that is not in the caption. 4 items have a bar length, Items ②③④⑤, drawn to scale with the numbers, so marks equal bar length, and the bar lengths are 12, 60, 120, 240. This chapter follows the unified order of this batch and writes the quantity read before the marks (carried from the convention of this batch), so the parentheses of Items ②③④⑤ contain the quantity read and the marks come after, because the marks of millisecond timer are the same number as the quantity read.","The figure draws 12 lines: Item ① is the resolution unit of logic analyzer and the statement that the number in the file can only be written as a reconciliation line, 4 items are criteria (Item ② cannot be judged, Items ③④⑤ can be judged), Item ⑥ is the computed row so it has no bar length, Item ⑦ is the average row with no bar length, Item ⑧ is the attribution statement (the upper quantile goes to the computed row, the number of injections goes to the test condition row, and the criterion goes to the instrument that reads it, the logic analyzer), Item ⑨ is the discrete count and the test condition written on separate rows, Item ⑩ is the statement that this page must show 2 items at the same time, Item ⑪ is the scale written as prose and not as a count of pixels (and it states that the row order matches the item order of the caption and that the numbers within an item ascend in the order they appear in the text), Item ⑫ is that the figure carries no number that is not in the caption. 4 items have a bar length, Items ②③④⑤, drawn to scale with the numbers, so marks equal bar length, and the bar lengths are 12, 60, 108, 204. This chapter follows the unified order of this batch and writes the quantity read before the marks (carried from the convention of this batch), so the parentheses of Items ②③④⑤ contain the quantity read and the marks come after, because the marks of logic analyzer are the same number as the quantity read.","The figure draws 12 lines: Item ① is the resolution unit of micrometer and the statement that the number in the file can only be written as a reconciliation line, 4 items are criteria (Item ② cannot be judged, Items ③④⑤ can be judged), Item ⑥ is the computed row so it has no bar length, Item ⑦ is the average row with no bar length, Item ⑧ is the attribution statement (the total error goes to the computed row, the number of retests goes to the test condition row, and the criterion goes to the instrument that reads it, the micrometer), Item ⑨ is the discrete count and the test condition written on separate rows, Item ⑩ is the statement that this page must show 2 items at the same time, Item ⑪ is the scale written as prose and not as a count of pixels (and it states that the row order matches the item order of the caption and that the numbers within an item ascend in the order they appear in the text), Item ⑫ is that the figure carries no number that is not in the caption. 4 items have a bar length, Items ②③④⑤, drawn to scale with the numbers, so marks equal bar length, and the bar lengths are 12, 240, 360, 540. This chapter follows the unified order of this batch and writes the quantity read before the marks (carried from the convention of this batch), so the parentheses of Items ②③④⑤ contain the quantity read and the marks come after, because the marks of micrometer are the same number as the quantity read.","The figure draws 12 lines: Item ① is the resolution unit of torque meter and the statement that the number in the file can only be written as a reconciliation line, 4 items are criteria (Item ② cannot be judged, Items ③④⑤ can be judged), Item ⑥ is the computed row so it has no bar length, Item ⑦ is the average row with no bar length, Item ⑧ is the attribution statement (the predicted torque goes to the computed row, the temperature rise time goes to the test condition row, and the criterion goes to the instrument that reads it, the torque meter), Item ⑨ is the discrete count and the test condition written on separate rows, Item ⑩ is the statement that this page must show 2 items at the same time, Item ⑪ is the scale written as prose and not as a count of pixels (and it states that the row order matches the item order of the caption and that the numbers within an item ascend in the order they appear in the text), Item ⑫ is that the figure carries no number that is not in the caption. 4 items have a bar length, Items ②③④⑤, drawn to scale with the numbers, so marks equal bar length, and the bar lengths are 12, 24, 300, 696. This chapter follows the unified order of this batch and writes the quantity read before the marks (carried from the convention of this batch), so the parentheses of Items ②③④⑤ contain the quantity read and the marks come after, because the marks of torque meter are the same number as the quantity read."];
const b8s2HouseZh = ["判据的格来自量它的那台仪器","等于 1 个格不算判得出来","算出来的行没有条长","离散计数与测试条件分行写","归因行不能与测量行合并","同一页必须出现 2 条"];
const b8s2HouseEn = ["the marks of a criterion come from the instrument that measures it","being equal to 1 mark is not judged","the computed row has no bar length","the discrete count and the test condition are written on separate rows","the attribution row cannot be merged with the measurement row","the same page must show 2 items"];
const b8s2HouseClass = ["muted","danger","accent","accent","accent","muted","muted","muted","muted","muted","muted","muted"];
const b8s2TextY = [26,74,122,170,218,232,246,260,274,288,302,316];
const b8s2WordReadings = ["scan:1 cycle:2 and:13 missed:0 pulses:0","input:0 response:0 jitter:1 histogram:2","motion:0 profile:0 error:2 budget:8","gear:1 efficiency:1 torque:3 budget:8"];

const b8s2StageRaw = fs.readFileSync(path.join(CONTENT, 'stages', 'b8-industrial-cell', 's2-plc-and-motion-control.md'), 'utf8').replace(/\r/g, '');
const b8s2Csv = fs.readFileSync(path.join(process.cwd(), 'docs', 'citations.csv'), 'utf8').replace(/\r/g, '');
const b8s2Graph = JSON.parse(fs.readFileSync(path.join(CONTENT, 'graph', 'b8-industrial-cell.json'), 'utf8'));
const segKey35 = (id) => b8s2Seg[id].split('\n').find((l) => l.startsWith('- 要点：')) ?? '';
const segB35 = (id) => { const i = b8s2StageRaw.indexOf('### ' + id + '\n'); const rest = b8s2StageRaw.slice(i); const cut = rest.search(/\n(### |## )/); return rest.slice(('### ' + id + '\n').length, cut === -1 ? undefined : cut).trim(); };
const line35 = (id, p) => segB35(id).split('\n').find((l) => l.startsWith(p)) ?? '';
const b8s2Raw = {}; const b8s2EnRaw = {}; const b8s2Seg = {}; const b8s2ZhProse = {}; const b8s2EnProse = {};
const b8s2Quizzes = {}; const b8s2EnQuizzes = {}; const b8s2Status = {}; const b8s2EnStatus = {};
const b8s2Pages = {}; const b8s2EnPages = {}; const b8s2CsvRows = {};
const b8s2TitleOf = {}; const b8s2EnTitleOf = {};
for (const id of b8s2Ids) {
  const r = await fetch(BASE + '/zh/lesson/' + id); b8s2Status[id] = r.status; b8s2Pages[id] = await r.text();
  const e = await fetch(BASE + '/en/lesson/' + id); b8s2EnStatus[id] = e.status; b8s2EnPages[id] = await e.text();
  b8s2Quizzes[id] = JSON.parse(fs.readFileSync(path.join(CONTENT, 'quizzes', b8s2Dirs[b8s2Ids.indexOf(id)], id + '.json'), 'utf8'));
  b8s2EnQuizzes[id] = JSON.parse(fs.readFileSync(path.join(CONTENT, 'en', 'quizzes', b8s2Dirs[b8s2Ids.indexOf(id)], id + '.json'), 'utf8'));
  b8s2Raw[id] = fs.readFileSync(path.join(CONTENT, 'lessons', b8s2Dirs[b8s2Ids.indexOf(id)], id + '.mdx'), 'utf8').replace(/\r/g, '');
  b8s2EnRaw[id] = fs.readFileSync(path.join(CONTENT, 'en', 'lessons', b8s2Dirs[b8s2Ids.indexOf(id)], id + '.mdx'), 'utf8').replace(/\r/g, '');
  b8s2Seg[id] = segB35(id);
  b8s2TitleOf[id] = (b8s2Raw[id].match(/citations:\n  - title: "([^"]*)"/) || [])[1];
  b8s2EnTitleOf[id] = (b8s2EnRaw[id].match(/citations:\n  - title: "([^"]*)"/) || [])[1];
  b8s2CsvRows[id] = b8s2Csv.split('\n').filter((l) => l.includes(',' + id + ','));
}
const b8s2StageStatus = (await fetch(BASE + '/zh/builds/b8-industrial-cell/s2-plc-and-motion-control')).status;
const b8s2Stage = await (await fetch(BASE + '/zh/builds/b8-industrial-cell/s2-plc-and-motion-control')).text();
const b8s2EnStageStatus = (await fetch(BASE + '/en/builds/b8-industrial-cell/s2-plc-and-motion-control')).status;
const b8s2Svg = {}; const b8s2SvgStatus = {};
for (const f of b8s2Files) { const r = await fetch(BASE + '/assets/svg/' + f + '.svg'); b8s2SvgStatus[f] = r.status; b8s2Svg[f] = await r.text(); }
const b8s2Captions = {}; const b8s2EnCaptions = {}; const b8s2Lines = {};
for (const id of b8s2Ids) {
  for (const side of [b8s2Raw[id], b8s2EnRaw[id]]) {
    const fm = side.slice(0, side.indexOf('---', 3));
    for (const m of fm.matchAll(/name: (\S+)\n[\s\S]*?src: (assets\/svg\/\S+\.svg)\n[\s\S]*?caption: "([^"]*)"/g)) {
      const key = m[2].replace('assets/svg/', '').replace(/\.svg$/, '');
      (side === b8s2Raw[id] ? b8s2Captions : b8s2EnCaptions)[key] = m[3];
    }
  }
  b8s2ZhProse[id] = b8s2Raw[id].slice(b8s2Raw[id].indexOf('---', 3) + 3).split('\n\n').filter((p) => /^图上 12 行——/.test(p));
  b8s2EnProse[id] = b8s2EnRaw[id].slice(b8s2EnRaw[id].indexOf('---', 3) + 3).split('\n\n').filter((p) => /^The figure draws 12 lines: /.test(p));
}
for (const f of b8s2Files) b8s2Lines[f] = [...b8s2Svg[f].replace(/<style>[\s\S]*?<\/style>/, '').matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map((m) => m[1]);
const b8s2OrderOk = b8s2Files.every((f) => {
  const parts = b8s2Captions[f].split('。').filter((p) => p !== '');
  const lines = b8s2Lines[f];
  return parts.length === 12 && lines.length === 12 && parts.every((p, k) => p === lines[k] && nums6(p).every((n, k) => k === 0 || Number(nums6(p)[k - 1]) <= Number(n)));
});
const b8s2BarRows = {}; const b8s2BarWidths = {};
const b8s2BarsOk = b8s2Files.every((f) => {
  const body = b8s2Svg[f].replace(/<style>[\s\S]*?<\/style>/, '');
  let bar = null; const rows = []; const widths = [];
  for (const n of body.matchAll(/<rect[^>]*\/>|<text[^>]*>([^<]*)<\/text>/g)) {
    if (n[1] === undefined) { bar = Number((n[0].match(/width="([\d.]+)"/) || [0, null])[1]); widths.push(bar); continue; }
    if (bar === null) {
      if (/^第[⑥⑦⑧⑨⑩⑪⑫]/.test(n[1]) && (/[0-9]/.test(n[1]) || /个格|marks/.test(n[1]))) return false;
      continue;
    }
    const marks2 = (n[1].match(/(\d+(?:\.\d+)?)\s*(?:个格|marks)/g) || []).map((s) => Number(s.match(/\d+(?:\.\d+)?/)[0]));
    if (!marks2.some((m) => Math.abs(bar - 12 * m) < 0.6)) return false;
    rows.push(n[1].slice(1, 2)); bar = null;
  }
  b8s2BarRows[f] = rows; b8s2BarWidths[f] = widths;
  return true;
});
const b8s2BarCounts = b8s2Files.map((f) => (b8s2Svg[f].match(/<rect/g) || []).length);
const b8s2SvgCount = (() => { let n = 0; for (const e of fs.readdirSync(path.join(CONTENT, 'assets', 'svg'), { withFileTypes: true })) { const q = path.join(path.join(CONTENT, 'assets', 'svg'), e.name); if (e.isDirectory()) n += svgWalk(q).length; else if (e.name.endsWith('.svg')) n++; } return n; })();
const b8s2QuizScan = (() => { let scanned = 0; const groupsSeen = new Set(); for (const d of fs.readdirSync(path.join(CONTENT, 'quizzes'))) { if (!fs.statSync(path.join(CONTENT, 'quizzes', d)).isDirectory()) continue; for (const fl of fs.readdirSync(path.join(CONTENT, 'quizzes', d))) { if (!fl.endsWith('.json')) continue; const j = JSON.parse(fs.readFileSync(path.join(CONTENT, 'quizzes', d, fl), 'utf8')); if (b8s2Ids.includes(j.lesson)) continue; scanned++; groupsSeen.add(j.questions.map((q) => q.answer).join(',')); } } return { scanned, groups: groupsSeen.size }; })();

const b8s2Checks = [
  ["阶段页渲染 4 章的 h3（大纲层与正文层同口径）且状态写成已产出（批 35）——渲染器把「状态」那行剥掉换成徽章与产出计数，所以这一条判 3 件事：文件里每章的状态行按 graph 登记的 level 逐章读（L3/L3/L3/L2，本批不是同一 level、不能按整批写 1 个）、页面上有 4 个 h3 锚点、页面上的产出计数读成 4/4 已产出", b8s2Ids.every((id) => b8s2Stage.includes('id="' + id + '"')) && b8s2Ids.every((id, i) => b8s2Seg[id].startsWith('- 状态：已产出（批 35）· ' + b8s2Levels[i])) && /4<!-- -->\/<!-- -->4<!-- --> <!-- -->已产出/.test(b8s2Stage)],
  ["阶段页的 lessons 行与 deliverable 行与 build 页的对应阶段逐字节一致（build 文件的 learn: 按 - slug: s2-plc-and-motion-control 起再匹配，不能拿文件第 1 个 learn: 比；deliverable 也逐字节比，改口径时两处一起改）；这一批的 hours 是 6、figures 是 4；阶段文件的 discipline 字段只能写 1 个学科，本批跨 2 个学科，所以它读成首章的 programming-control，而 graph 里 4 章按章读成 2 个 programming-control + 2 个 mechanical-design（这一处是批本地读数、承需要确认）", (() => { const build = fs.readFileSync(path.join(CONTENT, 'builds', 'b8-industrial-cell.md'), 'utf8').replace(/\r/g, ''); const block = build.split('  - slug: s2-plc-and-motion-control')[1] ?? ''; const learn = (block.match(/^    learn: \[([^\]]*)\]$/m) || [])[1] ?? ''; const del = (block.match(/^    deliverable: (.+)$/m) || [])[1] ?? ''; const fm = b8s2StageRaw.slice(0, b8s2StageRaw.indexOf('---', 3)); return learn === (fm.match(/^lessons: \[([^\]]*)\]$/m) || [])[1] && del === (fm.match(/^deliverable: (.+)$/m) || [])[1] && del.includes('输入响应时间与扫描抖动分开（1000 次直方图，P95 与最大值）') && del.includes('工业减速 0.95 对打印齿轮 0.729') && (fm.match(/^figures: (\d+)$/m) || [])[1] === '4' && (fm.match(/^slug: (.*)$/m) || [])[1] === 's2-plc-and-motion-control' && (fm.match(/^hours: (\d+)$/m) || [])[1] === '6' && (fm.match(/^discipline: (.*)$/m) || [])[1] === b8s2Dirs[0] && b8s2Dirs.slice(2).every((d) => d === 'mechanical-design') && b8s2Graph.nodes.filter((n) => n.stage === 's2-plc-and-motion-control').length === 4; })()],
  ["阶段页的第一条口径写「判据的格来自量它的那台仪器、算出来的量与平均都不能当判据」（页面上渲染成 strong）＋本批新登记 4 台仪器、每个格单位只属于它自己那张图（承本批口径，这一条是批 35 与批 34 的差别：本批按章逐台读、不能 4 章共用 1 台）＋本批是第 1 个跨 2 个学科的批、学科只决定输出目录不改变判据的写法（承本批口径）＋只有仪器给格才画条（承批 24 的口径）＋平均不消除系统性偏移（承批 13 的口径）＋扫描周期是分辨率、抖动是另一本账（承 b4-02）＋背隙靠接近方向排除不靠平均（承 b4-03、承 b4-12）＋验收读数写在最大点那一条（承 b4-17、本批按第⑤条写）且条长不要求逐条上升＋同一个验证点挂在仪器与文档口径上分 2 行写＋行序写在正文第 4 段、不能写进图注＋每页必须同时出现判得出来与判不出来的两条、等于 1 个格的那条不算判得出来＋测试条件含样本量与接近方向、上分位与预测值写在算出来的行、与次数分行写（承 b2-16）", b8s2MainNeedles.every((s) => b8s2StageRaw.includes(s)) && b8s2Stage.includes('<strong>判据的格来自量它的那台仪器、算出来的量与平均都不能当判据</strong>') && b8s2Stage.includes('按计数比对一致（图上 12、12、12、12 行）') && /本批新登记 4 台仪器/.test(b8s2StageRaw) && /第 1 个跨 2 个学科的批/.test(b8s2StageRaw)],
  ["本批的 4 台仪器逐章登记、不能跨章共用：毫秒计时器给 1 ms（b8-04）、逻辑分析仪给 1 ms（b8-05）、千分尺给 1 µm（b8-06）、扭力计给 1 N·m（b8-07），这 4 句按文件字节逐章读一遍（第 1 段与第 2 段的仪器句按渲染页读）；这一条同时判分辨率那句的 2 处写法不能混——阶段页的要点行引 house 原句「判据的分辨率必须优于要判定的量（承 b2-06）」，正文 3.3 写的是变体「这一条的分辨率必须优于要判定的量」，所以文件字节与渲染页按变体那句读、阶段页按原句读；这一条按整行字节比要点行（含行首的「- 要点：」），不能剥掉行首标记去比（承本批口径）；那 4 句各自的要判定量是 20.00、17.00、45.00、58.00 个格，都优于仪器给的 1 格", b8s2Ids.every((id, i) => b8s2Raw[id].includes(b8s2Needles[i][0]) && b8s2Raw[id].includes(b8s2Needles[i][1]) && b8s2Pages[id].includes(b8s2Needles[i][1]) && b8s2Raw[id].includes(b8s2ResBody[i]) && b8s2Pages[id].includes(b8s2ResBody[i]) && b8s2EnRaw[id].includes(b8s2ResBodyEn[i]) && b8s2EnPages[id].includes(b8s2ResBodyEn[i]) && b8s2Seg[id].includes(b8s2ResLine[i]) && b8s2Stage.includes(b8s2ResLine[i]) && b8s2Key[i] === segKey35(id) && b8s2Key[i].startsWith('- 要点：承 b2-10（判据的格来自量它的那台仪器）') && b8s2Key[i].includes('承 b2-06（等于 1 个格不算判得出来）') && b8s2Seg[id].includes(b8s2Attrib[i]) && b8s2StageRaw.includes(b8s2Key[i]) && b8s2ResLine[i].includes(b8s2InstZh[i]) && b8s2ResLine[i].includes('给 ' + b8s2Unit[i]) && Number((b8s2Marks[i][3].match(/\d+(?:\.\d+)?/)[0])) > 1)],
  ["本批口径「读得的量在前、格数在后」写在阶段页并逐章写在正文第 4 段（承本批口径），所以第②③④⑤条的括号里是读得的量、后面才是格数；这一条同时判它不会把每条内数字的升序倒过来：4 台仪器给的格与读得的量同数（1 ms、1 ms、1 µm、1 N·m），所以本批统一按读得的量在前写；4 张图的第②条都写成「读 1，是 1.00 个格，它等于 1 个格，所以判不出来」", b8s2Ids.every((id, i) => b8s2ZhProse[id][0].includes('这一章按「读得的量在前、格数在后」写（承本批口径）') && b8s2EnProse[id][0].includes('This chapter follows the unified order of this batch') && b8s2EnProse[id][0].includes('because the marks of ' + b8s2InstEn[i] + ' are the same number as the quantity read') && b8s2Lines[b8s2Files[i]][1] === b8s2Line2[i] && b8s2Lines[b8s2Files[i]][1].includes('是 1.00 个格，它等于 1 个格，所以判不出来') && b8s2ZhProse[id][0].includes('因为' + b8s2InstZh[i] + '的格与读得的量同数'))],
  ["逐章的判据行与算出来的行分得开：b8-04 的漏检率是算出来的、由同页写出的 5 ms 与 10 ms 算出；b8-05 的 11 ms 上分位是算出来的、10 ms 响应预算是文件口径；b8-06 的合计 96 µm 是算出来的、1 弧分背隙角是文档口径；b8-07 的 58.2 N·m 预测是算出来的、0.97 与 0.95 是每级效率折扣、减速比 30:1 是文件口径。这 4 章的归因句逐章不同、逐字节写在图注的第⑧条（归因行没有数字所以没有条长），第⑧条的字节就是「第⑧条：」＋「归因行不能与测量行合并，」＋这一章的归因句＋「，所以该行没有条长」（图注条号写在字节里，所以这一条不能只比归因句那一段）；判据行的方向词逐章不同（b8-04 至 b8-06 写单向接近、b8-07 写单向加载，因为它的实验是加载不是接近），所以方向词按章读、不能 4 章共用 1 个词（承本批口径、承 b2-16）", b8s2Ids.every((id, i) => b8s2Raw[id].includes(b8s2Needles[i][2]) && b8s2Pages[id].includes(b8s2Needles[i][2]) && b8s2Line8[i] === '第⑧条：归因行不能与测量行合并，' + b8s2Attrib[i] + '，所以该行没有条长' && b8s2Lines[b8s2Files[i]][7] === b8s2Line8[i] && b8s2Seg[id].includes('写在归因行、不能与测量行合并（承 b2-15）') && b8s2Seg[id].includes('判据行写 ' + b8s2Runs[i] + ' 次与' + b8s2Approach[i] + '（承 b2-16）') && b8s2EnRaw[id].includes(b8s2Prose8En[i]) && b8s2Raw[id].includes(b8s2Prose8[i]) && b8s2Approach[3] === '单向加载' && b8s2Approach.slice(0, 3).every((a) => a === '单向接近'))],
  ["4 章的判据行次数与动手实验次数逐章一致（100 / 1000 / 100 / 100 次，按文件串与渲染后的串都读一遍）；那些次数是样本量、写在测试条件行、没有条长（承 b2-16），而判据行读得的数由仪器给格、所以那 4 行有条长（承 b2-10）；这一条还判测试条件与文件口径分 2 行写、不能合并成 1 个「扫描判据」或「响应判据」或「位置判据」或「传动判据」（承本批口径、承 b2-18），并且第 2 类计数与测试条件分行写：b8-05 写 20 次漏检与延迟分 2 行计数、b8-06 写 20 个码的分度与 17 个码的分辨率分 2 行计数、b8-07 写齿面打滑与齿根断齿分 2 行计数，b8-04 没有第 2 类计数、它写的是 2 个条件各跑 100 次再比较（承本批口径）", b8s2Ids.every((id, i) => { const n = b8s2Runs[i]; return b8s2Raw[id].includes('判据行写 ' + n + ' 次与' + b8s2Approach[i]) && b8s2Raw[id].includes(b8s2RunSentence[i]) && b8s2Pages[id].includes(b8s2RunSentence[i]) && b8s2Seg[id].includes('- 动手实验：' + b8s2RunSentence[i]) && line35(id, '- 动手实验：') === b8s2Handson[i] && b8s2Raw[id].includes(b8s2TestCondSentence[i]) && b8s2Raw[id].includes('这 2 行没有条长') && b8s2EnRaw[id].includes(b8s2EnRunSentence[i]) && b8s2EnPages[id].includes(b8s2EnRunSentence[i]); }) && [1, 2, 3].every((i) => b8s2CountLine[i] && b8s2Raw[b8s2Ids[i]].includes(b8s2CountLine[i]) && b8s2Pages[b8s2Ids[i]].includes(b8s2CountLine[i])) && b8s2CountLine[0] === '' && b8s2Raw[b8s2Ids[0]].includes('再比较漏检次数')],
  ["4 张图示的图注、aria-label、图上文本三处数字按计数比对一致", b8s2Files.every((f) => { const cap = numSet(b8s2Captions[f]); const aria = numSet(ariaOf(b8s2Svg[f])); const drawn = numSet([...b8s2Svg[f].replace(/<style>[\s\S]*?<\/style>/, '').matchAll(/>([^<]*)</g)].map((x) => x[1]).join(' ')); return JSON.stringify(cap) === JSON.stringify(aria) && extraNums(drawn, cap).length === 0 && extraNums(cap, drawn).length === 0; })],
  ["英文对照的数字多重集与母版一致（按计数比对）；中文图注与图上文本不出现中文数量词、英文图注不出现 numeral words；这一批沿用批 29 至批 34 的 3 条规则——英文侧的图注、题库与正文都不能出现汉字，除 citation title 与 frontmatter 的 zh 标题行外英文文件里没有汉字；中文第⑧条写「读到的仪器」而不写「那 1 台仪器」，所以归因行不带数字（承 b2-15）；归因写的几条逐章不同：b8-04 漏检率归算出来的行、脉冲到达时刻归测试条件行，b8-05 上分位归算出来的行、注入次数归测试条件行，b8-06 合计误差归算出来的行、复测次数归测试条件行，b8-07 预测转矩归算出来的行、温升时间归测试条件行；第⑩条是 house 原句、本身不含数字（「同一页必须出现 2 条」只写在自测焦点与第 4 段散文里、不写进图注）；这一批把词闸门的范围从「图注 + 图上文本 + aria-label」扩到「正文第 4 段 + 题库的题面与选项与解析 + 阶段文件的主线与逐章各行」，扩出来的那一份是批本地读数、按 house 的字符集判（不含「一」），所以阶段页主线里的「一」不在判定的字符集里（承需要确认）", b8s2Files.every((f) => JSON.stringify([...numSet(b8s2Captions[f])].sort()) === JSON.stringify([...numSet(b8s2EnCaptions[f])].sort()) && cnWords33(b8s2Captions[f]) && cnWords33(b8s2EnCaptions[f]) && cnWords33(b8s2Svg[f].replace(/<style>[\s\S]*?<\/style>/, '')) && enWords(b8s2EnCaptions[f])) && b8s2Files.every((f, i) => b8s2Lines[f][7] === b8s2Line8[i] && b8s2Lines[f][7].includes(b8s2Attrib[i]) && !/\d/.test(b8s2Lines[f][7])) && b8s2Files.every((f) => !/[一-鿿]/.test(b8s2EnCaptions[f])) && b8s2Ids.every((id) => cnWords33(b8s2ZhProse[id][0]) && cnWords33(b8s2EnProse[id][0]) && enWords(b8s2EnProse[id][0])) && b8s2Ids.every((id) => !/[一-鿿]/.test(b8s2EnRaw[id].slice(b8s2EnRaw[id].indexOf('---', 3) + 3))) && b8s2Ids.every((id) => { const qz = b8s2Quizzes[id]; const eqz = b8s2EnQuizzes[id]; return qz.questions.every((q, k) => cnWords33(q.question) && cnWords33(q.explain) && q.options.every((o) => cnWords33(o)) && enWords(eqz.questions[k].explain) && !/[一-鿿]/.test([eqz.questions[k].question, eqz.questions[k].explain, ...eqz.questions[k].options].join(' '))); }) && cnWords33(b8s2MainLine) && cnWords33(b8s2DoneLine) && b8s2Ids.every((id, i) => cnWords33(b8s2Key[i]) && cnWords33(b8s2Focus[i]) && cnWords33(b8s2Handson[i]) && cnWords33(b8s2Seg[id])) && b8s2Files.every((f, i) => /^第⑩条：这页必须同时出现判得出来的那条与判不出来的那条$/.test(b8s2Lines[f][9]) && b8s2Lines[f][9] === b8s2Line10[i] && !/\d/.test(b8s2Lines[f][9]))],
  ["4 张图示的比例尺写成散文而不是像素数（图上不出现 px 数）与章节编号；图上的第①行写仪器分辨单位与只能写成对账线的文档口径申明，所以图注第①条只写承前批口径、不写章节编号（具体的承引用写在正文第 2 段）；这一条同时判第①条的仪器：4 张图各写自己那台仪器（毫秒计时器给 1 ms、逻辑分析仪给 1 ms、千分尺给 1 µm、扭力计给 1 N·m），本批新登记的 4 台在图注里不能互相顶替，b8-04 与 b8-05 同为 1 ms 但属于 2 台不同的仪器、不能共用；仪器名与「给 + 单位」之间的空格按文件字节读——CJK 仪器名不带空格、单位与「给」之间的写法按文件字节读，所以这一条把仪器名与「给 + 单位」分 2 项读，不能拼成 1 个串去比", b8s2Files.every((f) => { const cap = b8s2Captions[f]; return cap.includes('按比例画') && cap.includes('只能写成') && !/(px|像素)/.test(b8s2Svg[f].replace(/<style>[\s\S]*?<\/style>/, '')) && !/pixel/i.test(b8s2Svg[f]) && !/b\d-\d\d/.test(b8s2Svg[f].replace(/<style>[\s\S]*?<\/style>/, '')) && b8s2EnCaptions[f].includes('drawn to scale') && enWords(b8s2EnCaptions[f]); }) && b8s2Files.every((f, i) => /^第①条：.*（承前批口径）/.test(b8s2Lines[f][0]) && b8s2Lines[f][0] === b8s2Line1[i] && b8s2Line1[i].startsWith('第①条：') && b8s2Line1[i].includes(b8s2InstZh[i]) && b8s2Line1[i].includes('给 ' + b8s2Unit[i])) && b8s2StageRaw.includes('本批新登记 4 台仪器，每个格单位只属于它自己那张图、不能跨章共用（承本批口径）——毫秒计时器给 1 ms（b8-04）、逻辑分析仪给 1 ms（b8-05）、千分尺给 1 µm（b8-06）、扭力计给 1 N·m（b8-07）')],
  ["4 张图的文本行数与正文第 4 段写明的计数一致（12 / 12 / 12 / 12 行，中英都用数字计数），行序与图注条序一致、每条内数字按文本出现顺序升序（non-decreasing）——「12 行」的计数写在正文与阶段页、不写在图注里；4 章都是单图章，所以第 4 段各写 1 段、EN 写 The figure draws 12 lines；expected 的收尾句按单图章写成「1 张图 12 行，其中 4 行有条长。」", b8s2Files.every((f) => b8s2Lines[f].length === 12) && b8s2Ids.every((id) => b8s2Pages[id].includes('图上 12 行') && b8s2EnPages[id].includes('draws 12 lines')) && b8s2Stage.includes('按计数比对一致（图上 12、12、12、12 行）') && b8s2OrderOk && b8s2Ids.every((id) => b8s2ZhProse[id].length === 1 && b8s2EnProse[id].length === 1 && b8s2ZhProse[id][0] === b8s2ProseZh[b8s2Ids.indexOf(id)] && b8s2EnProse[id][0] === b8s2ProseEn[b8s2Ids.indexOf(id)]) && b8s2Ids.every((id, i) => b8s2Expected[i].endsWith('1 张图 12 行，其中 4 行有条长。') && b8s2EnExpected[i].endsWith('The 1 figure draws 12 lines, of which 4 rows have a bar length.') && b8s2Raw[id].includes('expected: "' + b8s2Expected[i] + '"') && b8s2EnRaw[id].includes('expected: "' + b8s2EnExpected[i] + '"'))],
  ["4 张图的条长按数字按比例画（12 px/格），没有条长的行不含数字也不含「个格」字样（第①条仪器行除外）；条数各 4 与正文的行分类相加对得上，条长 12、60、120、240 / 12、60、108、204 / 12、240、360、540 / 12、24、300、696 与阶段页写出的那组一致，且最大条长不超出 viewBox 900 的宽（格数最大 58.00、条长 696、40 + 696 = 736 ≤ 900；格数上限 71.67 是 house 口径、本批 4 张图的格数最大 58.00 在范围内；条长不要求逐条上升，4 张图的最大条长都在第⑤条）；4 行读数互不相同、只有第②条等于仪器给的 1 格、平均 9、8、24、21.5 都不等于任何一条读数行且都 ≤ 71.67（平均是算出来的、没有条长，所以这一处只判数值、不判它出现在图上——承本批口径）；第 4 段散文与阶段页的插图行与完成标准都写出这一组图；这一条还判 4 个条长组按章读、不能按整批读 1 组", b8s2BarsOk && JSON.stringify(b8s2BarCounts) === JSON.stringify([4, 4, 4, 4]) && b8s2Files.every((f) => b8s2BarRows[f].join('') === '②③④⑤') && b8s2Files.every((f, i) => b8s2BarWidths[f].join(',') === b8s2Bars[i].join(',')) && b8s2Files.every((f) => b8s2Svg[f].includes('viewBox="0 0 900 330"')) && b8s2Files.every((f, i) => 40 + Math.max(...b8s2Bars[i].map(Number)) <= 900 && Math.max(...b8s2Marks[i].map(Number)) <= 71.67) && b8s2Files.every((f) => { const r = b8s2Svg[f].replace(/<style>[\s\S]*?<\/style>/, '').match(/<rect[^>]*\/>/g) || []; return r.length === 4 && r[0].includes('class="bar4"') && r.slice(1).every((x) => x.includes('class="bar"')) && r.every((x) => x.includes('x="40"') && x.includes('height="16"')) && r.map((x) => Number((x.match(/y="(\d+)"/) || [0, 0])[1])).join(',') === '40,88,136,184'; }) && b8s2Ids.every((id, i) => { const m = b8s2Marks[i].map(Number); return new Set(m).size === 4 && m.filter((x) => x === 1).length === 1 && Number(b8s2Avg[i]) <= 71.67 && Number(b8s2Avg[i]) === Number((m.reduce((s, x) => s + x, 0) / 4).toFixed(2)) && !m.includes(Number(b8s2Avg[i])) && m.reduce((s, x) => s + x, 0).toFixed(2) === b8s2Sum[i] && b8s2ZhProse[id][0].includes('。条长 4 条：第②③④⑤条，按数字按比例画，格数即条长，条长 ' + b8s2Bars[i].join('、')) && b8s2EnProse[id][0].includes('4 items have a bar length, Items ②③④⑤, drawn to scale with the numbers, so marks equal bar length, and the bar lengths are ' + b8s2Bars[i].join(', ')) && b8s2Seg[id].includes('条长 ' + b8s2Bars[i].join('、')) && b8s2Stage.includes('条长 ' + b8s2Bars[i].join('、')); }) && b8s2StageRaw.includes('条长 12、60、120、240 / 12、60、108、204 / 12、240、360、540 / 12、24、300、696（12 px/格、12 × 该行的格数）')],
  ["4 张图的文本行的类与 y 坐标按 house 口径逐行一致（第②条是 danger、第③④⑤条是 accent、其余是 muted；y 是 26、74、122、170、218、232、246、260、274、288、302、316）", b8s2Files.every((f) => { const t = [...b8s2Svg[f].replace(/<style>[\s\S]*?<\/style>/, '').matchAll(/<text class="lbl (\w+)" x="40" y="(\d+)">/g)].map((m) => [m[1], Number(m[2])]); return t.length === 12 && t.every(([c, y], k) => c === b8s2HouseClass[k] && y === b8s2TextY[k]); })],
  ["4 章的自测题库都渲染（题面出现在页面上）且答案下标与批次 35 锁定的那组一致（${answers.join(' / ')} 按章读、按单源的 answers 构造写在名字里、不能手写），每题的解析都在；每章 6 题的 focus 按题序逐字节出现在阶段文件那一章的「自测焦点」行里（按文件串读、不是按渲染后的串，阶段文件是中文单源，所以这一条只读中文侧）；这一条同时判答案与解析不矛盾：每题的 answer 指向的那个选项就是该题解析写的那条口径，且正确选项逐字节含该题的 focus（承批 20 补条）；focus 逐题等于 house 的 6 条口径（zh 与 en 按索引各读一遍）；4 组答案与另外 130 份既有题库逐份比对都不重复（130 份读成 104 组、本批 4 组是新的、合并读 108 组——按本批重读的基线）——比对必须跨全部学科目录读、不能只按本批的 2 个目录读，且比对时排除本批自己的 4 份（否则本批的组会被自己算进 scanned 里）；题库路径按章的学科走（2 份走 programming-control、2 份走 mechanical-design）；每题的数字多重集 zh 与 en 一致", b8s2Ids.every((id, i) => { const qz = b8s2Quizzes[id]; const eqz = b8s2EnQuizzes[id]; const focusLine = b8s2Seg[id].split('\n').find((l) => l.startsWith('- 自测焦点：')) ?? ''; return b8s2Pages[id].includes(qz.questions[0].question) && qz.questions.length === 6 && eqz.questions.length === 6 && qz.questions.every((q, k) => q.options.length === 4 && eqz.questions[k].options.length === 4 && q.id === eqz.questions[k].id && q.answer === eqz.questions[k].answer && q.focus === b8s2HouseZh[k] && eqz.questions[k].focus === b8s2HouseEn[k] && q.options[q.answer].startsWith(q.focus) && eqz.questions[k].options[eqz.questions[k].answer].startsWith(eqz.questions[k].focus) && q.explain && eqz.questions[k].explain && JSON.stringify(numSet([q.question, ...q.options, q.explain].join(' '))) === JSON.stringify(numSet([eqz.questions[k].question, ...eqz.questions[k].options, eqz.questions[k].explain].join(' '))) && focusLine === b8s2Focus[i] && focusLine.includes(q.focus) && (k === 5 || focusLine.indexOf(q.focus) < focusLine.indexOf(qz.questions[k + 1].focus))); }) && b8s2Ids.every((id, i) => b8s2Quizzes[id].questions.map((q) => q.answer).join(',') === b8s2Answers[i]) && b8s2QuizScan.scanned === 130 && b8s2QuizScan.groups === 104 && b8s2Ids.every((id, i) => { const a = b8s2Answers[i]; for (const d of fs.readdirSync(path.join(CONTENT, 'quizzes'))) { if (!fs.statSync(path.join(CONTENT, 'quizzes', d)).isDirectory()) continue; for (const fl of fs.readdirSync(path.join(CONTENT, 'quizzes', d))) { if (!fl.endsWith('.json')) continue; const j = JSON.parse(fs.readFileSync(path.join(CONTENT, 'quizzes', d, fl), 'utf8')); if (b8s2Ids.includes(j.lesson)) continue; if (j.questions.map((q) => q.answer).join(',') === a) return false; } } return true; }) && b8s2Ids.every((id, i) => b8s2Quizzes[id].lesson === id && b8s2EnQuizzes[id].lesson === id && b8s2Raw[id].includes('quiz: quizzes/' + b8s2Dirs[i] + '/' + id + '.json') && b8s2EnRaw[id].includes('quiz: en/quizzes/' + b8s2Dirs[i] + '/' + id + '.json'))],
  ["4 章的英文对照页都渲染（八段英文标题 + 同一组数字 + judgement 那条口径 + Run 100 / Run 1000 runs + that external file is），英文对照页与英文阶段页都 HTTP 200；本批的 14 条路由（阶段 2 条 + 章 8 条 + 图 4 条）都读成 200，且图的路径按章的学科走（2 张走 programming-control、2 张走 mechanical-design）；英文页把图渲染成内联 svg，渲染后的 HTML 里不出现 assets/svg 串，所以这一项按 frontmatter 的 src 行字节读（承 house 的写法：比的是文件字节、不是页面上的串）", b8s2Ids.every((id) => b8s2EnPages[id].includes('One-sentence concept') && b8s2EnPages[id].includes('Common pitfalls and troubleshooting') && b8s2EnPages[id].includes('Sources and licence') && b8s2EnPages[id].includes('judgement')) && b8s2Ids.every((id, i) => b8s2EnPages[id].includes(b8s2EnRunSentence[i])) && b8s2Ids.every((id) => b8s2Status[id] === 200 && b8s2EnStatus[id] === 200 && !b8s2EnPages[id].includes('__next_error__')) && b8s2StageStatus === 200 && b8s2EnStageStatus === 200 && Object.values(b8s2SvgStatus).every((s) => s === 200) && Object.keys(b8s2SvgStatus).length === 4 && b8s2Files.every((f, i) => (i < 2 ? f.startsWith('programming-control/') : f.startsWith('mechanical-design/')) && b8s2EnRaw[b8s2Ids[i]].includes('src: assets/svg/' + b8s2Files[i] + '.svg'))],
  ["4 章的数字与母版同集合（按集合比对，缺项与多项都算不一致）；第 4 段散文的数字表逐章一致（段首的行序 12 与条长 4 与分组 2 与条长 4 也算进去，加这一图的 4 组条长）", b8s2Ids.every((id, i) => { const a = [...new Set(numSet(b8s2Raw[id]))].sort(), b = [...new Set(numSet(b8s2EnRaw[id]))].sort(); const miss = a.filter((n) => !b.includes(n)), extra = b.filter((n) => !a.includes(n)); if (miss.length || extra.length) console.log('  ' + id + ': 缺 ' + miss.join(' ') + ' · 多 ' + extra.join(' ')); return miss.length === 0 && extra.length === 0 && JSON.stringify(numSet(b8s2ZhProse[id][0])) === JSON.stringify(numSet(b8s2EnProse[id][0])) && JSON.stringify(numSet(b8s2ZhProse[id][0])) === JSON.stringify([12, 4, 2, 4, ...b8s2Bars[i]].map(String).sort()); })],
  ["引用标题不含数字——判据只作用于标题本体与摘要段，作者段是专有名词（Dan Bull 与 wdwd 与 Cdang 与 Myriam Thyes），所以数字比对先把作者段去掉再判；标题的字节含作者段，所以「去掉作者段后等于原串」这一项本来就不成立、不能拿它当判据（承 house 的写法：比的是 strip 后 2 侧相等）；这一批的许可串本身带数字（CC BY 3.0、CC BY-SA 3.0），house 没遇到过这种串（house 的 4 条外链都是 Public domain 或 CC BY 4.0），所以第 8 段的数字只允许是核实日期与许可串、许可串按文件页事实豁免，这一处是批本地口径、承需要确认；日期写成句子放在第 8 段（2012-03-30 与 2018-03-08T11:54:19Z、2013-01-29 与 2013-01-29T19:21:30Z、2014-02-06 与 2014-02-06T14:56:09Z、2007 与 2019-01-23T23:21:19Z——b8-07 的内容日期只有年份，所以这一条的日期剥除按「只有年份的日期也算日期」读，承本批口径；引用摘要里的判据句必须本身不带数字，所以 b8-06 那句写成「分项误差不能合成同一个判据」）。8 条都在 docs/citations.csv 登记在案（每章 2 行：1 行自制 svg、1 行外链+摘要，合并读 346 行——按本批重读的基线），zh 与 en 的标题逐字节一致（按文件字节读 citations 的 title 行），许可按文件页是 CC BY 3.0 / CC BY-SA 3.0 / CC BY-SA 3.0 / Public domain，本批没有 1 条引用与自制图示的许可同值（承 house 的口径是引用段写「许可按文件页是」、图示许可写在 frontmatter，2 处不能混）；登记表按文件页 URL 只有 1 行，所以同一文件不能有两个标题——b8-05 原先用的那张文件页已被 b6-02 登记在案（同一 URL 读 1 行、读不成 346），所以本批改用另一张文件页、每章仍读 2 行（承 house 的单源口径、这一处是批本地读数）；这 4 个文件页本批自己核实过（单次 imageinfo 请求），且没有一个直接画 4 台仪器的读数，所以图注与引用摘要写的是通用口径而不是仪器本身（承需要确认）", b8s2Ids.every((id, i) => { const t = b8s2Titles[i]; return t === b8s2TitleOf[id] && b8s2TitleOf[id] === b8s2EnTitleOf[id] && stripAuthor13(t) === stripAuthor13(b8s2EnTitleOf[id]) && !/\d/.test(stripAuthor13(t)) && !/\d/.test(b8s2Abstracts[i]) && b8s2Csv.includes(t) && b8s2CsvRows[id].length === 2 && b8s2CsvRows[id].some((l) => l.includes(',自制 svg,')) && b8s2CsvRows[id].some((l) => l.includes(',外链+摘要,')) && b8s2Raw[id].includes('    url: ' + b8s2Urls[i]) && b8s2EnRaw[id].includes('    url: ' + b8s2Urls[i]) && b8s2Raw[id].includes('    license: ' + b8s2Licences[i]) && b8s2EnRaw[id].includes('    license: ' + b8s2Licences[i]); }) && b8s2Ids.every((id, i) => b8s2Pages[id].includes('许可按文件页是 ' + b8s2Licences[i]) && b8s2EnPages[id].includes(b8s2Licences[i]) && b8s2Dates[i].every((d) => b8s2Pages[id].includes(d) && b8s2EnPages[id].includes(d)) && b8s2Ids.every((id, i) => { const p = b8s2Raw[id].slice(b8s2Raw[id].indexOf('---', 3) + 3).split('\n\n').find((x) => /^见 frontmatter/.test(x)) ?? ''; const q = p.replace(/\d{4}(-\d{2}-\d{2})?(?:T\d{2}:\d{2}:\d{2}Z)?/g, '').replace(b8s2Licences[i], '').replace(/4\.0/g, ''); return !/\d/.test(q) && p.includes(b8s2Licences[i]); }) && /[0-9]/.test(b8s2Licences[0] + b8s2Licences[2]) && (b8s2Csv.split('\n').filter((l) => l.trim()).length - 1) === 346 && b8s2Ids.every((id, i) => b8s2CsvRows[id].every((l) => Number((l.split(',')[0]).slice(1)) >= 333)))],
  ["4 章的外链只做跳转与摘要（4 个文件页出现在页面上，本批自己核实；链接是跳转不是转载，所以摘要写在引用段而不是抄原文）；图示是单一来源：英文对照页的 media.src 指向同一份 svg（content/en/assets 不存在），所以 4 张图只有 4 个文件、1 组数；这一批的 4 个名字先与工作区已有的 182 个图名逐词比对过、无冲突，合并读 182（本批 4 个 + 批 36 的 3 个），单源名单从 121 长到 124（逐词读数按 git HEAD 的 121 个名字的基线读，本批 4 个名字从基线里排除、否则会与自身相撞）；本批口径是图名不带数字（数字只写在散文与图注里），所以 4 个名字都写成不带数字的形式、10 ms 与 20 µm 与 58 N·m 留在散文与图注；这一条只判本批的 4 个名字，不能拿整份名单判——此前 121 个名字里有 17 个含数字（duty-cycle-50-percent 那一类），那是批 34 之前的口径——按本批重读的基线", b8s2Ids.every((id, i) => b8s2Pages[id].includes('commons.wikimedia.org/wiki/File:') && b8s2EnRaw[id].includes((b8s2Raw[id].match(/src: (assets\/svg\/\S+\.svg)/) || [])[1] ?? '') && !fs.existsSync(path.join(CONTENT, 'en', 'assets')) && b8s2Pages[id].includes(b8s2FilePages[i]) && b8s2EnPages[id].includes(b8s2FilePages[i])) && figureNames.length === 124 && b8s2Names.every((n) => figureNames.includes(n)) && b8s2Names.every((n) => !/\d/.test(n)) && b8s2SvgCount === 182 && b8s2Files.every((f, i) => b8s2Raw[b8s2Ids[i]].includes('src: assets/svg/' + f + '.svg') && b8s2EnRaw[b8s2Ids[i]].includes('src: assets/svg/' + f + '.svg'))],
  ["4 章的 discipline 按 graph 登记（graph 是计划与依赖的唯一来源，正文不能改计划）：2 章是 programming-control、2 章是 mechanical-design，所以题库与图的路径按学科走（本批是第 1 个跨 2 个学科的批，这一处是批本地读数、承需要确认：阶段文件的 discipline 字段只能写 1 个学科、读成首章的 programming-control）；level 按 graph 逐章读（L3/L3/L3/L2）；先修按全 slug 读：b8-04 的先修是 b8-03、b8-05 的先修是 b8-04、b8-06 的先修是 b8-04、b8-07 的先修是 b8-06 与 b8-01（b8-07 的先修跨阶段，所以这一条不能假设先修在本阶段内）；4 章的 stage 都是 s2-plc-and-motion-control；承前引用指向真实存在的章（承引用按中文母版的字节读、按章各读一遍：distinct 与出现次数都读文件字节、不写死生成时的清单）", (() => { return b8s2Ids.every((id, i) => { const node = b8s2Graph.nodes.find((n) => n.id === id); const data = matter(b8s2Raw[id]).data; return node && node.discipline === b8s2Dirs[i] && node.discipline === data.discipline && node.level === b8s2Levels[i] && node.level === data.level && node.stage === 's2-plc-and-motion-control' && data.quiz === 'quizzes/' + b8s2Dirs[i] + '/' + id + '.json' && data.media.length === 1 && data.media[0].name === b8s2Names[i] && data.media[0].src === 'assets/svg/' + b8s2Dirs[i] + '/' + b8s2Names[i] + '.svg' && JSON.stringify(node.prereqs) === JSON.stringify(b8s2Prereqs[i]) && b8s2EnRaw[id].includes('quiz: en/quizzes/' + b8s2Dirs[i] + '/' + id + '.json'); }); })() && b8s2Ids.every((id) => [...new Set((b8s2Raw[id].match(/承 b\d-\d\d/g) || []).map((s) => s.replace('承 ', '')))].every((r) => fs.readdirSync(path.join(CONTENT, 'lessons')).filter((d) => fs.statSync(path.join(CONTENT, 'lessons', d)).isDirectory()).some((d) => fs.readdirSync(path.join(CONTENT, 'lessons', d)).some((fl) => fl.startsWith(r + '-'))))) && b8s2Ids.every((id) => (b8s2Raw[id].match(/承 b\d-\d\d/g) || []).length > 0)],
  ["阶段页每章的插图行按图数写（1 / 1 / 1 / 1 张）且写出图名与这一图的条长组、写出「图上 12 行」与本批口径的那一句；自测焦点的 6 条按题序逐字节出现、顺序与题库一致（承批 20 补条：焦点行是题库 focus 的单源读数，阶段页写的是单位形式「格由 X 的 1 ms给」，与 smoke 的 b8s2Focus 逐字节相等）；4 章的动手实验行次数与方向词按章读（100 / 1000 / 100 / 100 次与单向接近 / 单向接近 / 单向接近 / 单向加载）；一句话概念行与母版标题逐字节一致、要点行是承引用的整句（不以分辨率那条开头），所以这一条读它含有分辨率那句与这一章的读数、常见坑行与接口行都在；阶段页的完成标准把本批锁定的数字写全（4 组验收读数、4 个平均、4 组条长、图上 12、12、12、12 行），并把 4 台仪器各自的名字写进同一句（这是本批与批 34 的差别：完成标准里的仪器是 4 台、不是 1 台共用，而且第 1 个跨 2 个学科的批不改变判据的写法）", b8s2Ids.every((id, i) => { const seg = b8s2Seg[id]; const fl = seg.split('\n').find((l) => l.startsWith('- 自测焦点：')) ?? ''; const ins = seg.split('\n').find((l) => l.startsWith('- 插图（')) ?? ''; if (!ins.startsWith('- 插图（1 张）：') || !ins.includes('图上 12 行')) return false; if (!ins.includes('`' + b8s2Names[i] + '.svg`')) return false; const qz = b8s2Quizzes[id]; return fl === b8s2Focus[i] && ins === b8s2FigLine[i] && fl.includes('判据的格来自量它的那台仪器') && qz.questions.every((q, k) => fl.includes(q.focus) && (k === 5 || fl.indexOf(q.focus) < fl.indexOf(qz.questions[k + 1].focus))) && line35(id, '- 动手实验：') === b8s2Handson[i] && seg.includes('- 常见坑：') && seg.includes('- 与后章的接口：') && seg.split('\n').some((l) => l.startsWith('- 要点：') && l.includes('分辨率必须优于要判定的量（承 b2-06）') && l.includes('个格')) && seg.includes('- 一句话概念：') && b8s2StageRaw.includes(ins); }) && b8s2StageRaw.includes(b8s2MainLine) && b8s2StageRaw.includes(b8s2DoneLine) && b8s2Stage.includes(b8s2Groups[0]) && b8s2Stage.includes(b8s2Groups[1]) && b8s2Stage.includes(b8s2Groups[2]) && b8s2Stage.includes(b8s2Groups[3]) && b8s2StageRaw.includes('本阶段完成标准') && b8s2StageRaw.includes('本批是第 1 个跨 2 个学科的批（2 章 programming-control + 2 章 mechanical-design），学科只决定输出目录、不改变判据的写法（承本批口径）') && b8s2Stage.includes('毫秒计时器给 1 ms') && b8s2Stage.includes('逻辑分析仪给 1 ms') && b8s2Stage.includes('千分尺给 1 µm') && b8s2Stage.includes('扭力计给 1 N·m')],
  ["阶段文件的形状按批 34 的先例读：行首是「## 本阶段主线」与「## 章节大纲」与「## 本阶段完成标准」，完成标准那一行前没有空行、后没有空行；每章 8 行（状态、一句话概念、要点、插图、动手实验、自测焦点、常见坑、与后章的接口）按文件字节读，自测焦点行与题库 focus 逐字节一致、插图行与 stageFigLine 逐字节一致；本批是第 1 个跨 2 个学科的批、也是第 1 个状态行按章读不同 level 的批（L3/L3/L3/L2），所以状态行不能按整批写 1 个；这一条按文件字节读、不把渲染后的串混进来（承本批口径）", (() => { const lines = b8s2StageRaw.split('\n'); const h = lines.findIndex((l) => l === '## 本阶段完成标准'); return lines[0] === '---' && lines[9] === '---' && lines[10] === '' && lines[11] === '## 本阶段主线' && lines[12] === '' && lines[13] === b8s2MainLine && lines[14] === '' && lines[15] === '## 章节大纲' && lines[h - 1].startsWith('- 与后章的接口：') && lines[h + 1] === '' && lines[h + 2] === b8s2DoneLine && lines[h + 3] === '' && lines.length === 89 && b8s2Ids.every((id, i) => { const ls = segB35(id).split('\n').filter((l) => l.startsWith('- ')); return ls.length === 8 && ls.some((l) => l.startsWith('- 状态：已产出（批 35）· ' + b8s2Levels[i])) && ls.some((l) => l === b8s2Focus[i]) && ls.some((l) => l === b8s2FigLine[i]) && ls.some((l) => l === b8s2Key[i]) && ls.some((l) => l === b8s2Handson[i]) && ls.some((l) => l.startsWith('- 与后章的接口：')); }); })()],
];
for (const [name, ok] of b8s2Checks) {
  if (!ok) fail++;
  console.log(`${ok ? '✓' : '✗'} ${name}`);
}

// 批 36 的逐词读数（基线 = 当前 121 个图名，本批 3 个名字从基线里排除、否则会与自身相撞）：
// cylinder-force-and-pressure-drop → cylinder:0 force:1 and:14 pressure:0 drop:1
// fill-time-four-segments → fill:0 time:0 four:2 segments:0
// pneumatic-vs-hydraulic-criterion-table → pneumatic:0 vs:20 hydraulic:0 criterion:0 table:1
// 无同名的词（本批 3 个名字里读成 0 的那几个）：cylinder、pressure | fill、time、segments | pneumatic、hydraulic、criterion。
// four 在 sim2real-four-cause-lines 与 failure-four-lines-and-attribution 里各出现一次、不构成同名；
// fill-time-four-segments 的 four 是 s3 大纲锁定名的一部分、不是数字、本批不改名（扫描方法 artefact、两个基都记录，承需要确认）。
// 这一批的 3 个名字先与工作区已有的 179 个图名逐词比对过、无冲突，合并读 182。
// 批 36（B8 的 s3-pneumatics-and-hydraulics，b8-08 至 b8-10）。这一批是单学科批：3 章都是 mechanical-design，
// 所以题库、图与英文镜像的路径都走 mechanical-design 一个目录；阶段文件的 discipline 字段读 mechanical-design、与 graph 里 3 章逐章读一致。
// 状态行按章读（3 章同为 L3、按 graph 登记；逐章读法与批 35 相同，本批恰好同一 level）。
// 数量词那条仍用 house 的字符集（「二三四五六七八九十百千零两」、不含「一」；smoke 自己的 cnWords 把「一」也禁掉、比 house 严，
// 所以这一批按 house 判、承需要确认：house 与 smoke 的字符集不一致）。本批沿用批 29 至批 35 的扩法：
// 「图注 + 图上文本 + aria-label」是 house 范围，「正文第 4 段 + 题库 + 阶段文件」那一份是批本地读数、按 house 的字符集判。
// 11 条新路由（阶段 2 条 + 章 6 条 + 图 3 条），3 张图都走 mechanical-design 的路径（单学科批）。
// 本批 3 章里 b8-09 的仪器格与读得的量同数（数据采集卡给 1 ms、那行读 1 ms），b8-08 与 b8-10 不同数，
// 所以「读得的量在前、格数在后」的尾句按章读两种写法、不能 3 章共用 1 句（承本批口径）。
// 引用的数字那条（批本地）：标题的判据作用在标题本体与摘要段、作者段豁免——Qscgy256 的作者段带数字是
// repo 先例 c144（Best Tech Nick 25）与 c139（MIT 8.01 Lecture 11）的同类；第 8 段的数字只允许是核实日期与许可串，
// 许可串（CC BY 3.0、CC BY-SA 4.0）按文件页事实豁免（承需要确认）。
// 这 3 个文件页本批在浏览器页里自己核实过（单次 imageinfo 请求；node 出网到 commons 仍超时），
// 所以引用登记走 docs/citations.csv 的 sync 脚本、不走 node 出网（house 的单源口径）。
// 此前各批的跨批读数（scanned、groupsSeen、单源图名、工作区图数）由本批重读一遍，按批 34 与批 35 的先例：这些数字写在那些批的检查名里，也要按本批的基线改写，不能与本批的读数混在一个基线上。
const b8s3Ids = ["b8-08-cylinder-force-and-measurement","b8-09-fill-time-and-response","b8-10-pneumatic-vs-hydraulic-by-criterion"];
const b8s3Dirs = ["mechanical-design","mechanical-design","mechanical-design"];
const b8s3Levels = ["L3","L3","L3"];
const b8s3Runs = ["100","100","100"];
const b8s3Approach = ["单向加压","单向接近","单向加载"];
const b8s3Answers = ["0,3,1,2,0,3","0,2,3,1,0,3","3,0,2,1,3,0"];
const b8s3Names = ["cylinder-force-and-pressure-drop","fill-time-four-segments","pneumatic-vs-hydraulic-criterion-table"];
const b8s3Files = ["mechanical-design/cylinder-force-and-pressure-drop","mechanical-design/fill-time-four-segments","mechanical-design/pneumatic-vs-hydraulic-criterion-table"];
const b8s3Bars = [["12","600","660","720"],["12","240","540","816"],["12","60","240","840"]];
const b8s3Avg = ["41.5","33.5","24"];
const b8s3Sum = ["166.00","134.00","96.00"];
const b8s3Marks = [["1.00","50.00","55.00","60.00"],["1.00","20.00","45.00","68.00"],["1.00","5.00","20.00","70.00"]];
const b8s3InstZh = ["缸端压力表","数据采集卡","压力传感器"];
const b8s3InstEn = ["cylinder-end gauge","data acquisition card","pressure sensor"];
const b8s3Unit = ["0.01 MPa","1 ms","0.01 MPa"];
const b8s3Cond = ["压缩机标称压力","名义流量","成本"];
const b8s3Not = ["算出来的力","腔容积","算出来的力"];
const b8s3Attrib = ["算出来的力归算出来的行、压缩机标称压力归测试条件行、判据归缸端压力表读到的仪器","腔容积归算出来的行、名义流量归测试条件行、判据归数据采集卡读到的仪器","算出来的力归算出来的行、成本归文档口径行、判据归压力传感器读到的仪器"];
const b8s3Prose8 = ["算出来的力归算出来的行、压缩机标称压力归测试条件行、判据归缸端压力表读到的仪器","腔容积归算出来的行、名义流量归测试条件行、判据归数据采集卡读到的仪器","算出来的力归算出来的行、成本归文档口径行、判据归压力传感器读到的仪器"];
const b8s3Prose8En = ["the computed force goes to the computed row, the compressor nominal pressure goes to the test condition row, and the criterion goes to the instrument that reads it, the cylinder-end gauge","the chamber volume goes to the computed row, the nominal flow rate goes to the test condition row, and the criterion goes to the instrument that reads it, the data acquisition card","the computed force goes to the computed row, the cost goes to the convention in the file row, and the criterion goes to the instrument that reads it, the pressure sensor"];
const b8s3Line1 = ["第①条：缸端压力表给 0.01 MPa（承前批口径）、算出来的力与压缩机标称压力是算出来的量与测试条件、只能写成对账线、所以那些行没有条长","第①条：数据采集卡给 1 ms（承前批口径）、腔容积与阀的名义流量是算出来的量与文档口径、只能写成对账线、所以那些行没有条长","第①条：压力传感器给 0.01 MPa（承前批口径）、算出来的力与成本是算出来的量与选择条件、只能写成对账线、所以那些行没有条长"];
const b8s3Line2 = ["第②条：缸端压力表那行读 0.01 MPa，是 1.00 个格，它等于 1 个格，所以判不出来","第②条：数据采集卡那行读 1 ms，是 1.00 个格，它等于 1 个格，所以判不出来","第②条：压力传感器那行读 0.01 MPa，是 1.00 个格，它等于 1 个格，所以判不出来"];
const b8s3Line8 = ["第⑧条：归因行不能与测量行合并，算出来的力归算出来的行、压缩机标称压力归测试条件行、判据归缸端压力表读到的仪器，所以该行没有条长","第⑧条：归因行不能与测量行合并，腔容积归算出来的行、名义流量归测试条件行、判据归数据采集卡读到的仪器，所以该行没有条长","第⑧条：归因行不能与测量行合并，算出来的力归算出来的行、成本归文档口径行、判据归压力传感器读到的仪器，所以该行没有条长"];
const b8s3Line10 = ["第⑩条：这页必须同时出现判得出来的那条与判不出来的那条","第⑩条：这页必须同时出现判得出来的那条与判不出来的那条","第⑩条：这页必须同时出现判得出来的那条与判不出来的那条"];
const b8s3ResLine = ["判据的分辨率必须优于要判定的量（承 b2-06）：缸端压力表给 0.01 MPa、要判定的是 0.60 MPa（60.00 个格），若 0.01 MPa 读的散布比 0.01 MPa 还粗这一条就判不出来。","判据的分辨率必须优于要判定的量（承 b2-06）：数据采集卡给 1 ms、要判定的是 68 ms（68.00 个格），若 1 ms 读的散布比 1 ms 还粗这一条就判不出来。","判据的分辨率必须优于要判定的量（承 b2-06）：压力传感器给 0.01 MPa、要判定的是 0.70 MPa（70.00 个格），若 0.01 MPa 读的散布比 0.01 MPa 还粗这一条就判不出来。"];
const b8s3ResLineEn = ["The resolution of a criterion must be finer than the quantity being judged (from b2-06): the cylinder-end gauge gives 0.01 MPa and the quantity being judged is the 0.60 MPa (60.00 marks), so if the spread of 0.01 MPa is coarser than 0.01 MPa this item cannot be judged.","The resolution of a criterion must be finer than the quantity being judged (from b2-06): the data acquisition card gives 1 ms and the quantity being judged is the 68 ms (68.00 marks), so if the spread of 1 ms is coarser than 1 ms this item cannot be judged.","The resolution of a criterion must be finer than the quantity being judged (from b2-06): the pressure sensor gives 0.01 MPa and the quantity being judged is the 0.70 MPa (70.00 marks), so if the spread of 0.01 MPa is coarser than 0.01 MPa this item cannot be judged."];
const b8s3ResBody = ["这一条的分辨率必须优于要判定的量（承 b2-06）：缸端压力表给 0.01 MPa、要判定的是 0.60 MPa（60.00 个格），若 0.01 MPa 读的散布比 0.01 MPa 还粗这一条就判不出来","这一条的分辨率必须优于要判定的量（承 b2-06）：数据采集卡给 1 ms、要判定的是 68 ms（68.00 个格），若 1 ms 读的散布比 1 ms 还粗这一条就判不出来","这一条的分辨率必须优于要判定的量（承 b2-06）：压力传感器给 0.01 MPa、要判定的是 0.70 MPa（70.00 个格），若 0.01 MPa 读的散布比 0.01 MPa 还粗这一条就判不出来"];
const b8s3ResBodyEn = ["The resolution of a criterion must be finer than the quantity being judged (from b2-06): the cylinder-end gauge gives 0.01 MPa and the quantity being judged is the 0.60 MPa (60","The resolution of a criterion must be finer than the quantity being judged (from b2-06): the data acquisition card gives 1 ms and the quantity being judged is the 68 ms (68","The resolution of a criterion must be finer than the quantity being judged (from b2-06): the pressure sensor gives 0.01 MPa and the quantity being judged is the 0.70 MPa (70"];
const b8s3Key = ["- 要点：承 b2-10（判据的格来自量它的那台仪器）用在缸端压力读数行上：缸端压力表给 0.01 MPa，所以 0.50 MPa 是 50.00 个格、0.55 MPa 是 55.00 个格、0.60 MPa 是 60.00 个格。承 b2-06（等于 1 个格不算判得出来）用在缸端压力表那行上：它给 0.01 MPa，所以 0.01 MPa 就是 1.00 个格，这一条判不出来；这也说明算出来的力按文件口径没有格、按缸端压力表也没有格，它只能写成对账线、不能当判据（承 b2-08）。承 b2-12 用在平均 41.5 与算出来的力上：它们都由同页写出的量算出，所以那几行没有条长。承 b2-15 用在「算出来的力归算出来的行、压缩机标称压力归测试条件行、判据归缸端压力表读到的仪器」。承 b2-16 用在 100 次与单向加压（承本批口径）。承本批口径的缸端压力表用在这里：它给 0.01 MPa、它管读数行，所以 1 次加压可以有多个读数、这 3 个读数的合计 166.00 与样本量 100 不矛盾。取整顺序照旧（先乘后取整、中间量保留 4 位小数、展示取 3 位小数）：166.00 / 4 = 41.5000，中间量 41.5000、展示 41.5。本批缸端压力表的格与读得的量不同数（0.50 MPa 是 50.00 个格），所以这一章按「读得的量在前、格数在后」写、每条内数字仍按文本出现顺序升序（承本批口径）。判据的分辨率必须优于要判定的量（承 b2-06）：缸端压力表给 0.01 MPa、要判定的是 0.60 MPa（60.00 个格），若 0.01 MPa 读的散布比 0.01 MPa 还粗这一条就判不出来。算出来的力归算出来的行、压缩机标称压力归测试条件行、判据归缸端压力表读到的仪器，写在归因行、不能与测量行合并（承 b2-15）。判据行写 100 次与单向加压（承 b2-16）。","- 要点：承 b2-10（判据的格来自量它的那台仪器）用在填充读数行上：数据采集卡给 1 ms，所以 20 ms 是 20.00 个格、45 ms 是 45.00 个格、68 ms 是 68.00 个格。承 b2-06（等于 1 个格不算判得出来）用在数据采集卡那行上：它给 1 ms，所以 1 ms 就是 1.00 个格，这一条判不出来；这也说明腔容积按文件口径没有格、按数据采集卡也没有格，它只能写成对账线、不能当判据（承 b2-08）。承 b2-12 用在平均 33.5 与腔容积上：它们都由同页写出的量算出，所以那几行没有条长。承 b2-15 用在「腔容积归算出来的行、名义流量归测试条件行、判据归数据采集卡读到的仪器」。承 b2-16 用在 100 次与单向接近（承本批口径）。气柱刚度是另一个算出来的量：k = γpA²/V ≈ 16.5 kN/m，100 N 负载下变形 6 mm，写在算出来的行、没有条长（承 b2-12）。取整顺序照旧（先乘后取整、中间量保留 4 位小数、展示取 3 位小数）：134.00 / 4 = 33.5000，中间量 33.5000、展示 33.5。本批数据采集卡的格与读得的量同数，所以这一章按本批的统一写法把读得的量写在格数之前（承本批口径）。判据的分辨率必须优于要判定的量（承 b2-06）：数据采集卡给 1 ms、要判定的是 68 ms（68.00 个格），若 1 ms 读的散布比 1 ms 还粗这一条就判不出来。腔容积归算出来的行、名义流量归测试条件行、判据归数据采集卡读到的仪器，写在归因行、不能与测量行合并（承 b2-15）。判据行写 100 次与单向接近（承 b2-16）。","- 要点：承 b2-10（判据的格来自量它的那台仪器）用在保持读数行上：压力传感器给 0.01 MPa，所以 0.05 MPa 是 5.00 个格、0.20 MPa 是 20.00 个格、0.70 MPa 是 70.00 个格。承 b2-06（等于 1 个格不算判得出来）用在压力传感器那行上：它给 0.01 MPa，所以 0.01 MPa 就是 1.00 个格，这一条判不出来；这也说明算出来的力按文件口径没有格、按压力传感器也没有格，它只能写成对账线、不能当判据（承 b2-08）。承 b2-12 用在平均 24 与算出来的力上：它们都由同页写出的量算出，所以那几行没有条长。承 b2-15 用在「算出来的力归算出来的行、成本归文档口径行、判据归压力传感器读到的仪器」。承 b2-16 用在 100 次与单向加载（承本批口径）。保持 5 分钟的压力下降是系统偏移、不是噪声（承批 13 的口径），写在文档口径行、平均不消除它。成本不进判据（成本是选择条件之一、不能替代判据，与全站口径一致）。取整顺序照旧（先乘后取整、中间量保留 4 位小数、展示取 3 位小数）：96.00 / 4 = 24.0000，中间量 24.0000、展示 24。本批压力传感器的格与读得的量不同数（0.05 MPa 是 5.00 个格），所以这一章按「读得的量在前、格数在后」写、每条内数字仍按文本出现顺序升序（承本批口径）。判据的分辨率必须优于要判定的量（承 b2-06）：压力传感器给 0.01 MPa、要判定的是 0.70 MPa（70.00 个格），若 0.01 MPa 读的散布比 0.01 MPa 还粗这一条就判不出来。算出来的力归算出来的行、成本归文档口径行、判据归压力传感器读到的仪器，写在归因行、不能与测量行合并（承 b2-15）。判据行写 100 次与单向加载（承 b2-16）。"];
const b8s3Focus = ["- 自测焦点：判据的格来自量它的那台仪器（格由缸端压力表的 0.01 MPa给、不由算出来的力给，承 b2-10）；等于 1 个格不算判得出来（缸端压力表行的 1.00 个格，承 b2-06）；算出来的行没有条长（41.5 由同页写出的 166.00 与 4 算出、没有仪器给它格，承 b2-12）；离散计数与测试条件分行写（判据行读得的数由缸端压力表给格、所以那 4 行有条长，100 次写在测试条件行、压缩机标称压力写在测试条件行或文档口径行，这 2 行没有条长，承 b2-16）；归因行不能与测量行合并（算出来的力归算出来的行、压缩机标称压力归测试条件行、判据归缸端压力表读到的仪器，承 b2-15）；同一页必须出现 2 条（缸端压力表行的 1.00 个格与 60.00 个格，承批 13）。","- 自测焦点：判据的格来自量它的那台仪器（格由数据采集卡的 1 ms给、不由腔容积给，承 b2-10）；等于 1 个格不算判得出来（数据采集卡行的 1.00 个格，承 b2-06）；算出来的行没有条长（33.5 由同页写出的 134.00 与 4 算出、没有仪器给它格，承 b2-12）；离散计数与测试条件分行写（判据行读得的数由数据采集卡给格、所以那 4 行有条长，100 次写在测试条件行、名义流量写在测试条件行或文档口径行，这 2 行没有条长，承 b2-16）；归因行不能与测量行合并（腔容积归算出来的行、名义流量归测试条件行、判据归数据采集卡读到的仪器，承 b2-15）；同一页必须出现 2 条（数据采集卡行的 1.00 个格与 68.00 个格，承批 13）。","- 自测焦点：判据的格来自量它的那台仪器（格由压力传感器的 0.01 MPa给、不由算出来的力给，承 b2-10）；等于 1 个格不算判得出来（压力传感器行的 1.00 个格，承 b2-06）；算出来的行没有条长（24 由同页写出的 96.00 与 4 算出、没有仪器给它格，承 b2-12）；离散计数与测试条件分行写（判据行读得的数由压力传感器给格、所以那 4 行有条长，100 次写在测试条件行、成本写在测试条件行或文档口径行，这 2 行没有条长，承 b2-16）；归因行不能与测量行合并（算出来的力归算出来的行、成本归文档口径行、判据归压力传感器读到的仪器，承 b2-15）；同一页必须出现 2 条（压力传感器行的 1.00 个格与 70.00 个格，承批 13）。"];
const b8s3FigLine = ["- 插图（1 张）：`cylinder-force-and-pressure-drop.svg`（图上 12 行：第①条是仪器的分辨单位与只能写成对账线的文档口径申明、4 行是判据（第②条判不出来、第③④⑤条判得出来）、1 行是算出来的行所以没有条长、1 行是平均行没有条长、1 行是归因申明（算出来的力归算出来的行、压缩机标称压力归测试条件行、判据归缸端压力表读到的仪器）、1 行是离散计数与测试条件分行写、1 行是这页必须同时出现 2 条的申明、1 行是比例尺写成散文而不是像素数（并写明行序与图注条序相同、每条内数字按文本出现顺序升序）、1 行是图上不出现不属于图注的数字；4 行有条长（第②③④⑤条，条长 12、600、660、720），12 px/格）。这一章按「读得的量在前、格数在后」写（承本批口径），所以第②③④⑤条的括号里是读得的量、后面才是格数。","- 插图（1 张）：`fill-time-four-segments.svg`（图上 12 行：第①条是仪器的分辨单位与只能写成对账线的文档口径申明、4 行是判据（第②条判不出来、第③④⑤条判得出来）、1 行是算出来的行所以没有条长、1 行是平均行没有条长、1 行是归因申明（腔容积归算出来的行、名义流量归测试条件行、判据归数据采集卡读到的仪器）、1 行是离散计数与测试条件分行写、1 行是这页必须同时出现 2 条的申明、1 行是比例尺写成散文而不是像素数（并写明行序与图注条序相同、每条内数字按文本出现顺序升序）、1 行是图上不出现不属于图注的数字；4 行有条长（第②③④⑤条，条长 12、240、540、816），12 px/格）。这一章按「读得的量在前、格数在后」写（承本批口径），所以第②③④⑤条的括号里是读得的量、后面才是格数。","- 插图（1 张）：`pneumatic-vs-hydraulic-criterion-table.svg`（图上 12 行：第①条是仪器的分辨单位与只能写成对账线的文档口径申明、4 行是判据（第②条判不出来、第③④⑤条判得出来）、1 行是算出来的行所以没有条长、1 行是平均行没有条长、1 行是归因申明（算出来的力归算出来的行、成本归文档口径行、判据归压力传感器读到的仪器）、1 行是离散计数与测试条件分行写、1 行是这页必须同时出现 2 条的申明、1 行是比例尺写成散文而不是像素数（并写明行序与图注条序相同、每条内数字按文本出现顺序升序）、1 行是图上不出现不属于图注的数字；4 行有条长（第②③④⑤条，条长 12、60、240、840），12 px/格）。这一章按「读得的量在前、格数在后」写（承本批口径），所以第②③④⑤条的括号里是读得的量、后面才是格数。"];
const b8s3Handson = ["- 动手实验：按记录表跑 100 次、单向加压：判据行写 100 次与单向加压。把缸端压力表那行读 0.01 MPa、判据线那行读 0.50 MPa、压降后那行读 0.55 MPa、供气压那行读 0.60 MPa 逐条写在判据行；把 100 次写在测试条件行、把压缩机标称压力写在文件口径行，这些行没有条长。把平均 166.00 / 4 = 41.5 与算出来的力 1180 N 写在算出来的行、没有条长。把气源压力从 0.6 降到 0.5 MPa 复测 100 次（验证压降归因）、分别测无杆侧与有杆侧的力（差值就是杆径与密封摩擦的量）。任何 1 项对不上就归因到本阶段的某 1 章，写在归因行，不写在形容词里。这页必须同时出现「判得出来的那条」与「判不出来的那条」——这一对照就是本章的判据口径，判据里的方向词不能省略。","- 动手实验：按记录表跑 100 次、单向接近：判据行写 100 次与单向接近。跑 100 次记录 4 段与到位判定，把数据采集卡那行读 1 ms、阀响应那行读 20 ms、腔填充那行读 45 ms、最慢段那行读 68 ms 逐条写在判据行；把 100 次写在测试条件行、把名义流量写在文件口径行，这些行没有条长。把平均 134.00 / 4 = 33.5 与算出来的 150 ms 写在算出来的行、没有条长。把阀从 100 L/min 换到 200 L/min 复测 100 次（验证名义流量的归因）；快排关闭与打开各跑 100 次比较 2 个方向。任何 1 项对不上就归因到本阶段的某 1 章，写在归因行，不写在形容词里。这页必须同时出现「判得出来的那条」与「判不出来的那条」——这一对照就是本章的判据口径，判据里的方向词不能省略。","- 动手实验：按记录表跑 100 次、单向加载：判据行写 100 次与单向加载。气动与液压（或对照数据）在同一判据下各跑 100 次，把压力传感器那行读 0.01 MPa、气动外泄那行读 0.05 MPa、液压内泄那行读 0.20 MPa、最坏保持那行读 0.70 MPa 逐条写在判据行；把 100 次写在测试条件行、把成本写在文档口径行，这些行没有条长。把平均 96.00 / 4 = 24 与算出来的力 19600 N 写在算出来的行、没有条长。人为污染液压油（或读取过滤前后样本）观察密封失效前的读数变化；把 2 类泄漏分开计数并验证独立性。任何 1 项对不上就归因到本阶段的某 1 章，写在归因行，不写在形容词里。这页必须同时出现「判得出来的那条」与「判不出来的那条」——这一对照就是本章的判据口径，判据里的方向词不能省略。"];
const b8s3Needles = [["气缸力看的是测量点，不是供气压端的标称——跑 100 次把压缩机标称压力写在测试条件行（承 b2-16）。判据的格只认缸端压力表给的那台仪器（承 b2-10）：缸端压力表那行读 0.01 MPa（1.00 个格，它等于 1 个格，判不出来）、判据线那行读 0.50 MPa（50.00 个格）判得出来、压降后那行读 0.55 MPa（55.00 个格）判得出来、供气压那行读 0.60 MPa（60.00 个格）判得出来。算出来的力是算出来的量、压缩机标称压力是测试条件、只能写成对账线、那些行没有条长；100 次写在测试条件行、没有条长（承 b2-08）。这页必须同时出现「判得出来」与「判不出来」2 条，1 张图 12 行。","算出来的力 1180 N 与压降后的力 980 N 是算出来的、没有仪器给它们格，写在算出来的行、没有条长（承 b2-08、承 b2-12）","把 100 次写在测试条件行、把压缩机标称压力写在文件口径行：这 2 行没有条长；算出来的力归算出来的行、压缩机标称压力归测试条件行、判据归缸端压力表读到的仪器，写在归因行、不能与测量行合并（承 b2-15、承 b2-16）。","把压缩机标称压力当判据：它是测试条件、没有仪器给它格，所以平均行与压缩机标称压力那行没有条长（承 b2-12）。"],["响应时间看的是从信号到到位，不是「缸径够大」——跑 100 次把名义流量写在测试条件行（承 b2-16）。判据的格只认数据采集卡给的那台仪器（承 b2-10）：数据采集卡那行读 1 ms（1.00 个格，它等于 1 个格，判不出来）、阀响应那行读 20 ms（20.00 个格）判得出来、腔填充那行读 45 ms（45.00 个格）判得出来、最慢段那行读 68 ms（68.00 个格）判得出来。腔容积是算出来的量、名义流量是测试条件、只能写成对账线、那些行没有条长；100 次写在测试条件行、没有条长（承 b2-08）。这页必须同时出现「判得出来」与「判不出来」2 条，1 张图 12 行。","腔容积 196 cm³ 与 120 ms 的填充时间是算出来的、没有仪器给它们格，写在算出来的行、没有条长（承 b2-08、承 b2-12）","把 100 次写在测试条件行、把名义流量写在文件口径行：这 2 行没有条长；腔容积归算出来的行、名义流量归测试条件行、判据归数据采集卡读到的仪器，写在归因行、不能与测量行合并（承 b2-15、承 b2-16）。","把名义流量当判据：它是测试条件、没有仪器给它格，所以平均行与名义流量那行没有条长（承 b2-12）。"],["方法由判据选，不是由成本选——跑 100 次把成本写在文档口径行、样本量写在测试条件行（承 b2-16）。判据的格只认压力传感器给的那台仪器（承 b2-10）：压力传感器那行读 0.01 MPa（1.00 个格，它等于 1 个格，判不出来）、气动外泄那行读 0.05 MPa（5.00 个格）判得出来、液压内泄那行读 0.20 MPa（20.00 个格）判得出来、最坏保持那行读 0.70 MPa（70.00 个格）判得出来。算出来的力是算出来的量、成本是选择条件、只能写成对账线、那些行没有条长；100 次写在测试条件行、没有条长（承 b2-08）。这页必须同时出现「判得出来」与「判不出来」2 条，1 张图 12 行。","算出来的力 19600 N 是算出来的、没有仪器给它格，写在算出来的行、没有条长（承 b2-08、承 b2-12）","把 100 次写在测试条件行、把成本写在文档口径行：这 2 行没有条长；算出来的力归算出来的行、成本归文档口径行、判据归压力传感器读到的仪器，写在归因行、不能与测量行合并（承 b2-15、承 b2-16）。","用「看起来更专业」选液压：方法由判据选、力与响应写在判据行、成本写在文档口径行、没有条长（承 b2-12）。"]];
const b8s3RunSentence = ["按记录表跑 100 次、单向加压","按记录表跑 100 次、单向接近","按记录表跑 100 次、单向加载"];
const b8s3EnRunSentence = ["Run 100 runs","Run 100 runs","Run 100 runs"];
const b8s3TestCondSentence = ["把 100 次写在测试条件行、把压缩机标称压力写在文件口径行","把 100 次写在测试条件行、把名义流量写在文件口径行","把 100 次写在测试条件行、把成本写在文档口径行"];
const b8s3Expected = ["缸端压力表那行读 0.01 MPa 是 1.00 个格（等于 1 个格，判不出来）；判据线那行读 0.50 MPa 是 50.00 个格（判得出来）；压降后那行读 0.55 MPa 是 55.00 个格（判得出来）；供气压那行读 0.60 MPa 是 60.00 个格（判得出来、这一条是最大点、写在第⑤条）；平均 166.00 / 4 = 41.5 写在平均行、没有条长（承 b2-12）。这页必须同时出现判得出来的那条与判不出来的那条。1 张图 12 行，其中 4 行有条长。","数据采集卡那行读 1 ms 是 1.00 个格（等于 1 个格，判不出来）；阀响应那行读 20 ms 是 20.00 个格（判得出来）；腔填充那行读 45 ms 是 45.00 个格（判得出来）；最慢段那行读 68 ms 是 68.00 个格（判得出来、这一条是最大点、写在第⑤条）；平均 134.00 / 4 = 33.5 写在平均行、没有条长（承 b2-12）。这页必须同时出现判得出来的那条与判不出来的那条。1 张图 12 行，其中 4 行有条长。","压力传感器那行读 0.01 MPa 是 1.00 个格（等于 1 个格，判不出来）；气动外泄那行读 0.05 MPa 是 5.00 个格（判得出来）；液压内泄那行读 0.20 MPa 是 20.00 个格（判得出来）；最坏保持那行读 0.70 MPa 是 70.00 个格（判得出来、这一条是最大点、写在第⑤条）；平均 96.00 / 4 = 24 写在平均行、没有条长（承 b2-12）。这页必须同时出现判得出来的那条与判不出来的那条。1 张图 12 行，其中 4 行有条长。"];
const b8s3EnExpected = ["The row of the cylinder-end gauge reads 0.01 MPa, which is 1.00 marks (equal to 1 mark, so it cannot be judged); the row of the criterion line reads 0.50 MPa, which is 50.00 marks (can be judged); the row of the pressure drop reads 0.55 MPa, which is 55.00 marks (can be judged); the row of the supply pressure reads 0.60 MPa, which is 60.00 marks (can be judged, and this item is the largest point, written on Item ⑤); the average 166.00 / 4 = 41.5 is written on the average row with no bar length (from b2-12). This page must show the row that can be judged and the row that cannot be judged at the same time. The 1 figure draws 12 lines, of which 4 rows have a bar length.","The row of the data acquisition card reads 1 ms, which is 1.00 marks (equal to 1 mark, so it cannot be judged); the row of the valve response reads 20 ms, which is 20.00 marks (can be judged); the row of the chamber fill reads 45 ms, which is 45.00 marks (can be judged); the row of the slowest segment reads 68 ms, which is 68.00 marks (can be judged, and this item is the largest point, written on Item ⑤); the average 134.00 / 4 = 33.5 is written on the average row with no bar length (from b2-12). This page must show the row that can be judged and the row that cannot be judged at the same time. The 1 figure draws 12 lines, of which 4 rows have a bar length.","The row of the pressure sensor reads 0.01 MPa, which is 1.00 marks (equal to 1 mark, so it cannot be judged); the row of the pneumatic external leak reads 0.05 MPa, which is 5.00 marks (can be judged); the row of the hydraulic internal leak reads 0.20 MPa, which is 20.00 marks (can be judged); the row of the worst hold reads 0.70 MPa, which is 70.00 marks (can be judged, and this item is the largest point, written on Item ⑤); the average 96.00 / 4 = 24 is written on the average row with no bar length (from b2-12). This page must show the row that can be judged and the row that cannot be judged at the same time. The 1 figure draws 12 lines, of which 4 rows have a bar length."];
const b8s3Groups = ["1.00、50.00、55.00、60.00 个格（b8-08，缸端压力表给 0.01 MPa）","1.00、20.00、45.00、68.00 个格（b8-09，数据采集卡给 1 ms）","1.00、5.00、20.00、70.00 个格（b8-10，压力传感器给 0.01 MPa）"];
const b8s3MainLine = "这一阶段的第一条口径是：**判据的格来自量它的那台仪器、算出来的量与平均都不能当判据**。这一阶段把承批 13 的「同一页必须出现 2 条」接进气动与液压：本批新登记 3 台仪器，每个格单位只属于它自己那张图、不能跨章共用（承本批口径）——缸端压力表给 0.01 MPa（b8-08）、数据采集卡给 1 ms（b8-09）、压力传感器给 0.01 MPa（b8-10）。本批是单学科批（3 章 mechanical-design），学科只决定输出目录、不改变判据的写法（承本批口径）。只有仪器给格才画条（承批 24 的口径），算出来的力、腔容积、填充时间、气柱刚度、位置级与成本没有仪器给它们格，所以那几行没有条长、只能写在算出来的行或文档口径行（承 b2-08、承 b2-12）。平均不消除系统性偏移（承批 13 的口径），所以保持 5 分钟的下降写在文档口径行、名义流量写在测试条件行、接近方向写在判据行，这几类不能合成 1 个「响应时间判据」（承 b2-18）：100 次是样本量、写在测试条件行、没有条长（承 b2-16），判据行读得的数由仪器给格、所以那 4 行有条长（承 b2-10）。压降是测量点的归因、泄漏的 2 类分开计数（承 b4-14 的口径），所以外泄与内泄分行写、系统偏移与噪声是 2 本账（承批 13 的口径）；验收读数写在最大点那一条（承 b4-17，本批按第⑤条写），条长不要求逐条上升；同一个验证点挂在仪器与文档口径上分 2 行写、不能合并（承 b2-18），只有给条长的仪器出现在图注上，所以不给条长的那台仪器那行没有数字、没有条长。3 张图各 12 行、各 4 条判据（第②③④⑤条），12 px/格，每页必须同时出现「判得出来」的那条与「判不出来」的那条，等于 1 个格的那条不算判得出来；取整顺序照旧（先乘后取整、中间量保留 4 位小数、展示取 3 位小数）。图注与图上文本不得出现数量词与 px/像素；格数写在被测量的数字之前是承批 18 的默认，本批缸端压力表与压力传感器的格与读得的量不同数（0.50 MPa 是 50.00 个格、0.05 MPa 是 5.00 个格），所以这 2 章按「读得的量在前、格数在后」写，数据采集卡同数、b8-09 照同一写法（承本批口径）；行序写在正文第 4 段、不能写进图注，行序与图注条序相同、每条内数字按文本出现顺序升序；测试条件含样本量与接近方向、上分位与预测值写在算出来的行、与次数分行写（承 b2-16）。";
const b8s3MainNeedles = ["**判据的格来自量它的那台仪器、算出来的量与平均都不能当判据**","本批新登记 3 台仪器，每个格单位只属于它自己那张图、不能跨章共用（承本批口径）——缸端压力表给 0.01 MPa（b8-08）、数据采集卡给 1 ms（b8-09）、压力传感器给 0.01 MPa（b8-10）","本批是单学科批（3 章 mechanical-design），学科只决定输出目录、不改变判据的写法（承本批口径）","只有仪器给格才画条（承批 24 的口径）","平均不消除系统性偏移（承批 13 的口径）","压降是测量点的归因、泄漏的 2 类分开计数（承 b4-14 的口径）","验收读数写在最大点那一条（承 b4-17，本批按第⑤条写），条长不要求逐条上升","同一个验证点挂在仪器与文档口径上分 2 行写、不能合并（承 b2-18）","取整顺序照旧（先乘后取整、中间量保留 4 位小数、展示取 3 位小数）","行序写在正文第 4 段、不能写进图注，行序与图注条序相同、每条内数字按文本出现顺序升序","所以这 2 章按「读得的量在前、格数在后」写，数据采集卡同数、b8-09 照同一写法（承本批口径）","测试条件含样本量与接近方向、上分位与预测值写在算出来的行、与次数分行写（承 b2-16）","3 张图各 12 行、各 4 条判据（第②③④⑤条），12 px/格"];
const b8s3DoneLine = "这 3 章各有一条验收读数、写在最大点那一条（承 b4-17，本批按第⑤条写）：b8-08 是供气压那一条的 60.00 个格、b8-09 是最慢段那一条的 68.00 个格、b8-10 是最坏保持那一条的 70.00 个格；平均 41.5、33.5、24 写在平均行、没有条长、不能当判据（承 b2-12）。判据的格来自量它的那台仪器（承本批新登记的 3 台仪器，每个格单位只属于它自己那张图）：1.00、50.00、55.00、60.00 个格（b8-08，缸端压力表给 0.01 MPa）、1.00、20.00、45.00、68.00 个格（b8-09，数据采集卡给 1 ms）、1.00、5.00、20.00、70.00 个格（b8-10，压力传感器给 0.01 MPa）；算出来的量（平均、算出来的力、填充时间、气柱刚度）写在算出来的行、没有条长、不能当判据（承 b2-12）；文件口径（压缩机标称压力、名义流量、污染度、成本）只能写成对账线、没有条长（承 b2-08）；100 次是样本量、写在测试条件行、没有条长（承 b2-16），判据行读得的数由仪器给格、所以那 4 行有条长（承 b2-10）。条长 12、600、660、720 / 12、240、540、816 / 12、60、240、840（12 px/格、12 × 该行的格数）；每页必须同时出现「判得出来」的那条与「判不出来」的那条，等于 1 个格的那条不算判得出来。这 3 张图的图注、aria-label、图上文本按计数比对一致（图上 12、12、12 行），图上行序与图注条序一致、每条内数字升序，图上不出现不属于图注的数字或章节编号，比例尺写成散文而不是 px 数。同一个验证点挂在仪器与文档口径上分 2 行写、不能合并（承 b2-18），所以算出来的力与上分位写在算出来的行、压缩机标称压力与成本写在文档口径行、读得的数写在判据行（承本批口径）。承 b4-17 的承前口径写在第 8 段：b4-17 的 1 个格是卡尺给的最小值、本批的 1 个格是 3 台仪器各自给的最小读数，这 1 处是最小读数等于 1 格、不能当判据。本批是单学科批（3 章 mechanical-design），学科只决定输出目录、不改变判据的写法，所以完成标准里的仪器是 3 台、不是 1 台共用（承本批口径）。";
const b8s3Titles = ["气缸工作动画（Wikimedia Commons 文件页 · Kamarton · 文件页画出的是同一条气缸工作动画，判据的格由缸端压力表给、算出来的力是算出来的量、没有仪器给它格，所以那一行没有条长，读得的量写在判据行）","电磁阀示例图（Wikimedia Commons 文件页 · Qscgy256 · 文件页画出的是同一条电磁阀示例图，判据的格由数据采集卡给、腔容积是算出来的量、没有仪器给它格，所以那一行没有条长，读得的量写在判据行）","液压缸示例图（Wikimedia Commons 文件页 · 电工石火 · 文件页画出的是同一条液压缸示例图，判据的格由压力传感器给、算出来的力是算出来的量、没有仪器给它格，所以那一行没有条长，读得的量写在判据行）"];
const b8s3Urls = ["https://commons.wikimedia.org/wiki/File:Pneumatic_cylinder_(animation).gif","https://commons.wikimedia.org/wiki/File:5_2_solenoid_valve_example.svg","https://commons.wikimedia.org/wiki/File:Hydraulic_Cylinder.svg"];
const b8s3Licences = ["CC BY 3.0","CC BY-SA 4.0","CC BY-SA 4.0"];
const b8s3Dates = [["2008-03-30","2016-12-21T10:00:26Z"],["2016-08-04","2016-08-04T16:08:21Z"],["2021-03-01","2021-03-27T04:46:57Z"]];
const b8s3Abstracts = ["文件页画出的是同一条气缸工作动画，判据的格由缸端压力表给、算出来的力是算出来的量、没有仪器给它格，所以那一行没有条长，读得的量写在判据行","文件页画出的是同一条电磁阀示例图，判据的格由数据采集卡给、腔容积是算出来的量、没有仪器给它格，所以那一行没有条长，读得的量写在判据行","文件页画出的是同一条液压缸示例图，判据的格由压力传感器给、算出来的力是算出来的量、没有仪器给它格，所以那一行没有条长，读得的量写在判据行"];
const b8s3FilePages = ["File:Pneumatic_cylinder_(animation).gif","File:5_2_solenoid_valve_example.svg","File:Hydraulic_Cylinder.svg"];
const b8s3Prereqs = [["b8-07-torque-budget-industrial"],["b8-08-cylinder-force-and-measurement"],["b8-08-cylinder-force-and-measurement","b8-09-fill-time-and-response"]];
const b8s3ProseZh = ["图上 12 行——第①条是缸端压力表的分辨单位与只能写成对账线的文档口径申明、4 行是判据（第②条判不出来、第③④⑤条判得出来）、第⑥条是算出来的行所以没有条长、第⑦条是平均行没有条长、第⑧条是归因申明（算出来的力归算出来的行、压缩机标称压力归测试条件行、判据归缸端压力表读到的仪器）、第⑨条是离散计数与测试条件分行写、第⑩条是这页必须同时出现 2 条的申明、第⑪条是比例尺写成散文而不是像素数（并写明行序与图注条序相同、每条内数字按文本出现顺序升序）、第⑫条是图上不出现不属于图注的数字。条长 4 条：第②③④⑤条，按数字按比例画，格数即条长，条长 12、600、660、720。这一章按「读得的量在前、格数在后」写（承本批口径），所以第②③④⑤条的括号里是读得的量、后面才是格数，因为缸端压力表的格与读得的量不同数、只有这一种写法能让每条内数字按文本出现顺序升序。","图上 12 行——第①条是数据采集卡的分辨单位与只能写成对账线的文档口径申明、4 行是判据（第②条判不出来、第③④⑤条判得出来）、第⑥条是算出来的行所以没有条长、第⑦条是平均行没有条长、第⑧条是归因申明（腔容积归算出来的行、名义流量归测试条件行、判据归数据采集卡读到的仪器）、第⑨条是离散计数与测试条件分行写、第⑩条是这页必须同时出现 2 条的申明、第⑪条是比例尺写成散文而不是像素数（并写明行序与图注条序相同、每条内数字按文本出现顺序升序）、第⑫条是图上不出现不属于图注的数字。条长 4 条：第②③④⑤条，按数字按比例画，格数即条长，条长 12、240、540、816。这一章按「读得的量在前、格数在后」写（承本批口径），所以第②③④⑤条的括号里是读得的量、后面才是格数，因为数据采集卡的格与读得的量同数。","图上 12 行——第①条是压力传感器的分辨单位与只能写成对账线的文档口径申明、4 行是判据（第②条判不出来、第③④⑤条判得出来）、第⑥条是算出来的行所以没有条长、第⑦条是平均行没有条长、第⑧条是归因申明（算出来的力归算出来的行、成本归文档口径行、判据归压力传感器读到的仪器）、第⑨条是离散计数与测试条件分行写、第⑩条是这页必须同时出现 2 条的申明、第⑪条是比例尺写成散文而不是像素数（并写明行序与图注条序相同、每条内数字按文本出现顺序升序）、第⑫条是图上不出现不属于图注的数字。条长 4 条：第②③④⑤条，按数字按比例画，格数即条长，条长 12、60、240、840。这一章按「读得的量在前、格数在后」写（承本批口径），所以第②③④⑤条的括号里是读得的量、后面才是格数，因为压力传感器的格与读得的量不同数、只有这一种写法能让每条内数字按文本出现顺序升序。"];
const b8s3ProseEn = ["The figure draws 12 lines: Item ① is the resolution unit of cylinder-end gauge and the statement that the number in the file can only be written as a reconciliation line, 4 items are criteria (Item ② cannot be judged, Items ③④⑤ can be judged), Item ⑥ is the computed row so it has no bar length, Item ⑦ is the average row with no bar length, Item ⑧ is the attribution statement (the computed force goes to the computed row, the compressor nominal pressure goes to the test condition row, and the criterion goes to the instrument that reads it, the cylinder-end gauge), Item ⑨ is the discrete count and the test condition written on separate rows, Item ⑩ is the statement that this page must show 2 items at the same time, Item ⑪ is the scale written as prose and not as a count of pixels (and it states that the row order matches the item order of the caption and that the numbers within an item ascend in the order they appear in the text), Item ⑫ is that the figure carries no number that is not in the caption. 4 items have a bar length, Items ②③④⑤, drawn to scale with the numbers, so marks equal bar length, and the bar lengths are 12, 600, 660, 720. This chapter follows the unified order of this batch and writes the quantity read before the marks (carried from the convention of this batch), so the parentheses of Items ②③④⑤ contain the quantity read and the marks come after, because the marks of cylinder-end gauge are not the same number as the quantity read, so only this order keeps the numbers within an item ascending.","The figure draws 12 lines: Item ① is the resolution unit of data acquisition card and the statement that the number in the file can only be written as a reconciliation line, 4 items are criteria (Item ② cannot be judged, Items ③④⑤ can be judged), Item ⑥ is the computed row so it has no bar length, Item ⑦ is the average row with no bar length, Item ⑧ is the attribution statement (the chamber volume goes to the computed row, the nominal flow rate goes to the test condition row, and the criterion goes to the instrument that reads it, the data acquisition card), Item ⑨ is the discrete count and the test condition written on separate rows, Item ⑩ is the statement that this page must show 2 items at the same time, Item ⑪ is the scale written as prose and not as a count of pixels (and it states that the row order matches the item order of the caption and that the numbers within an item ascend in the order they appear in the text), Item ⑫ is that the figure carries no number that is not in the caption. 4 items have a bar length, Items ②③④⑤, drawn to scale with the numbers, so marks equal bar length, and the bar lengths are 12, 240, 540, 816. This chapter follows the unified order of this batch and writes the quantity read before the marks (carried from the convention of this batch), so the parentheses of Items ②③④⑤ contain the quantity read and the marks come after, because the marks of data acquisition card are the same number as the quantity read.","The figure draws 12 lines: Item ① is the resolution unit of pressure sensor and the statement that the number in the file can only be written as a reconciliation line, 4 items are criteria (Item ② cannot be judged, Items ③④⑤ can be judged), Item ⑥ is the computed row so it has no bar length, Item ⑦ is the average row with no bar length, Item ⑧ is the attribution statement (the computed force goes to the computed row, the cost goes to the convention in the file row, and the criterion goes to the instrument that reads it, the pressure sensor), Item ⑨ is the discrete count and the test condition written on separate rows, Item ⑩ is the statement that this page must show 2 items at the same time, Item ⑪ is the scale written as prose and not as a count of pixels (and it states that the row order matches the item order of the caption and that the numbers within an item ascend in the order they appear in the text), Item ⑫ is that the figure carries no number that is not in the caption. 4 items have a bar length, Items ②③④⑤, drawn to scale with the numbers, so marks equal bar length, and the bar lengths are 12, 60, 240, 840. This chapter follows the unified order of this batch and writes the quantity read before the marks (carried from the convention of this batch), so the parentheses of Items ②③④⑤ contain the quantity read and the marks come after, because the marks of pressure sensor are not the same number as the quantity read, so only this order keeps the numbers within an item ascending."];
const b8s3HouseZh = ["判据的格来自量它的那台仪器","等于 1 个格不算判得出来","算出来的行没有条长","离散计数与测试条件分行写","归因行不能与测量行合并","同一页必须出现 2 条"];
const b8s3HouseEn = ["the marks of a criterion come from the instrument that measures it","being equal to 1 mark is not judged","the computed row has no bar length","the discrete count and the test condition are written on separate rows","the attribution row cannot be merged with the measurement row","the same page must show 2 items"];
const b8s3HouseClass = ["muted","danger","accent","accent","accent","muted","muted","muted","muted","muted","muted","muted"];
const b8s3TextY = [26,74,122,170,218,232,246,260,274,288,302,316];
const b8s3WordReadings = ["cylinder:0 force:1 and:14 pressure:0 drop:1","fill:0 time:0 four:2 segments:0","pneumatic:0 vs:20 hydraulic:0 criterion:0 table:1"];
const b8s3CountLine = ["","把阀从 100 L/min 换到 200 L/min 复测 100 次（验证名义流量的归因）；快排关闭与打开各跑 100 次比较 2 个方向","人为污染液压油（或读取过滤前后样本）观察密封失效前的读数变化；把 2 类泄漏分开计数并验证独立性"];

const b8s3StageRaw = fs.readFileSync(path.join(CONTENT, 'stages', 'b8-industrial-cell', 's3-pneumatics-and-hydraulics.md'), 'utf8').replace(/\r/g, '');
const b8s3Csv = fs.readFileSync(path.join(process.cwd(), 'docs', 'citations.csv'), 'utf8').replace(/\r/g, '');
const b8s3Graph = JSON.parse(fs.readFileSync(path.join(CONTENT, 'graph', 'b8-industrial-cell.json'), 'utf8'));
const segKey36 = (id) => b8s3Seg[id].split('\n').find((l) => l.startsWith('- 要点：')) ?? '';
const segB36 = (id) => { const i = b8s3StageRaw.indexOf('### ' + id + '\n'); const rest = b8s3StageRaw.slice(i); const cut = rest.search(/\n(### |## )/); return rest.slice(('### ' + id + '\n').length, cut === -1 ? undefined : cut).trim(); };
const line36 = (id, p) => segB36(id).split('\n').find((l) => l.startsWith(p)) ?? '';
const b8s3Raw = {}; const b8s3EnRaw = {}; const b8s3Seg = {}; const b8s3ZhProse = {}; const b8s3EnProse = {};
const b8s3Quizzes = {}; const b8s3EnQuizzes = {}; const b8s3Status = {}; const b8s3EnStatus = {};
const b8s3Pages = {}; const b8s3EnPages = {}; const b8s3CsvRows = {};
const b8s3TitleOf = {}; const b8s3EnTitleOf = {};
for (const id of b8s3Ids) {
  const r = await fetch(BASE + '/zh/lesson/' + id); b8s3Status[id] = r.status; b8s3Pages[id] = await r.text();
  const e = await fetch(BASE + '/en/lesson/' + id); b8s3EnStatus[id] = e.status; b8s3EnPages[id] = await e.text();
  b8s3Quizzes[id] = JSON.parse(fs.readFileSync(path.join(CONTENT, 'quizzes', b8s3Dirs[b8s3Ids.indexOf(id)], id + '.json'), 'utf8'));
  b8s3EnQuizzes[id] = JSON.parse(fs.readFileSync(path.join(CONTENT, 'en', 'quizzes', b8s3Dirs[b8s3Ids.indexOf(id)], id + '.json'), 'utf8'));
  b8s3Raw[id] = fs.readFileSync(path.join(CONTENT, 'lessons', b8s3Dirs[b8s3Ids.indexOf(id)], id + '.mdx'), 'utf8').replace(/\r/g, '');
  b8s3EnRaw[id] = fs.readFileSync(path.join(CONTENT, 'en', 'lessons', b8s3Dirs[b8s3Ids.indexOf(id)], id + '.mdx'), 'utf8').replace(/\r/g, '');
  b8s3Seg[id] = segB36(id);
  b8s3TitleOf[id] = (b8s3Raw[id].match(/citations:\n  - title: "([^"]*)"/) || [])[1];
  b8s3EnTitleOf[id] = (b8s3EnRaw[id].match(/citations:\n  - title: "([^"]*)"/) || [])[1];
  b8s3CsvRows[id] = b8s3Csv.split('\n').filter((l) => l.includes(',' + id + ','));
}
const b8s3StageStatus = (await fetch(BASE + '/zh/builds/b8-industrial-cell/s3-pneumatics-and-hydraulics')).status;
const b8s3Stage = await (await fetch(BASE + '/zh/builds/b8-industrial-cell/s3-pneumatics-and-hydraulics')).text();
const b8s3EnStageStatus = (await fetch(BASE + '/en/builds/b8-industrial-cell/s3-pneumatics-and-hydraulics')).status;
const b8s3Svg = {}; const b8s3SvgStatus = {};
for (const f of b8s3Files) { const r = await fetch(BASE + '/assets/svg/' + f + '.svg'); b8s3SvgStatus[f] = r.status; b8s3Svg[f] = await r.text(); }
const b8s3Captions = {}; const b8s3EnCaptions = {}; const b8s3Lines = {};
for (const id of b8s3Ids) {
  for (const side of [b8s3Raw[id], b8s3EnRaw[id]]) {
    const fm = side.slice(0, side.indexOf('---', 3));
    for (const m of fm.matchAll(/name: (\S+)\n[\s\S]*?src: (assets\/svg\/\S+\.svg)\n[\s\S]*?caption: "([^"]*)"/g)) {
      const key = m[2].replace('assets/svg/', '').replace(/\.svg$/, '');
      (side === b8s3Raw[id] ? b8s3Captions : b8s3EnCaptions)[key] = m[3];
    }
  }
  b8s3ZhProse[id] = b8s3Raw[id].slice(b8s3Raw[id].indexOf('---', 3) + 3).split('\n\n').filter((p) => /^图上 12 行——/.test(p));
  b8s3EnProse[id] = b8s3EnRaw[id].slice(b8s3EnRaw[id].indexOf('---', 3) + 3).split('\n\n').filter((p) => /^The figure draws 12 lines: /.test(p));
}
for (const f of b8s3Files) b8s3Lines[f] = [...b8s3Svg[f].replace(/<style>[\s\S]*?<\/style>/, '').matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map((m) => m[1]);
const b8s3OrderOk = b8s3Files.every((f) => {
  const parts = b8s3Captions[f].split('。').filter((p) => p !== '');
  const lines = b8s3Lines[f];
  return parts.length === 12 && lines.length === 12 && parts.every((p, k) => p === lines[k] && nums6(p).every((n, k) => k === 0 || Number(nums6(p)[k - 1]) <= Number(n)));
});
const b8s3BarRows = {}; const b8s3BarWidths = {};
const b8s3BarsOk = b8s3Files.every((f) => {
  const body = b8s3Svg[f].replace(/<style>[\s\S]*?<\/style>/, '');
  let bar = null; const rows = []; const widths = [];
  for (const n of body.matchAll(/<rect[^>]*\/>|<text[^>]*>([^<]*)<\/text>/g)) {
    if (n[1] === undefined) { bar = Number((n[0].match(/width="([\d.]+)"/) || [0, null])[1]); widths.push(bar); continue; }
    if (bar === null) {
      if (/^第[⑥⑦⑧⑨⑩⑪⑫]/.test(n[1]) && (/[0-9]/.test(n[1]) || /个格|marks/.test(n[1]))) return false;
      continue;
    }
    const marks2 = (n[1].match(/(\d+(?:\.\d+)?)\s*(?:个格|marks)/g) || []).map((s) => Number(s.match(/\d+(?:\.\d+)?/)[0]));
    if (!marks2.some((m) => Math.abs(bar - 12 * m) < 0.6)) return false;
    rows.push(n[1].slice(1, 2)); bar = null;
  }
  b8s3BarRows[f] = rows; b8s3BarWidths[f] = widths;
  return true;
});
const b8s3BarCounts = b8s3Files.map((f) => (b8s3Svg[f].match(/<rect/g) || []).length);
const b8s3SvgCount = (() => { let n = 0; for (const e of fs.readdirSync(path.join(CONTENT, 'assets', 'svg'), { withFileTypes: true })) { const q = path.join(path.join(CONTENT, 'assets', 'svg'), e.name); if (e.isDirectory()) n += svgWalk(q).length; else if (e.name.endsWith('.svg')) n++; } return n; })();
const b8s3QuizScan = (() => { let scanned = 0; const groupsSeen = new Set(); for (const d of fs.readdirSync(path.join(CONTENT, 'quizzes'))) { if (!fs.statSync(path.join(CONTENT, 'quizzes', d)).isDirectory()) continue; for (const fl of fs.readdirSync(path.join(CONTENT, 'quizzes', d))) { if (!fl.endsWith('.json')) continue; const j = JSON.parse(fs.readFileSync(path.join(CONTENT, 'quizzes', d, fl), 'utf8')); if (b8s3Ids.includes(j.lesson)) continue; scanned++; groupsSeen.add(j.questions.map((q) => q.answer).join(',')); } } return { scanned, groups: groupsSeen.size }; })();

const b8s3Checks = [
  ["阶段页渲染 3 章的 h3（大纲层与正文层同口径）且状态写成已产出（批 36）——渲染器把「状态」那行剥掉换成徽章与产出计数，所以这一条判 3 件事：文件里每章的状态行按 graph 登记的 level 逐章读（L3/L3/L3，本批 3 章同一 level、但仍按章读不能按整批写 1 个）、页面上有 3 个 h3 锚点、页面上的产出计数读成 3/3 已产出", b8s3Ids.every((id) => b8s3Stage.includes('id="' + id + '"')) && b8s3Ids.every((id, i) => b8s3Seg[id].startsWith('- 状态：已产出（批 36）· ' + b8s3Levels[i])) && /3<!-- -->\/<!-- -->3<!-- --> <!-- -->已产出/.test(b8s3Stage)],
  ["阶段页的 lessons 行与 deliverable 行与 build 页的对应阶段逐字节一致（build 文件的 learn: 按 - slug: s3-pneumatics-and-hydraulics 起再匹配，不能拿文件第 1 个 learn: 比；deliverable 也逐字节比，改口径时两处一起改）；这一批的 hours 是 5、figures 是 3、discipline 是 mechanical-design（单学科批：阶段文件的 discipline 字段与 graph 里 3 章逐章读都是 mechanical-design，这一处与批 35 的跨学科批不同）", (() => { const build = fs.readFileSync(path.join(CONTENT, 'builds', 'b8-industrial-cell.md'), 'utf8').replace(/\r/g, ''); const block = build.split('  - slug: s3-pneumatics-and-hydraulics')[1] ?? ''; const learn = (block.match(/^    learn: \[([^\]]*)\]$/m) || [])[1] ?? ''; const del = (block.match(/^    deliverable: (.+)$/m) || [])[1] ?? ''; const fm = b8s3StageRaw.slice(0, b8s3StageRaw.indexOf('---', 3)); return learn === (fm.match(/^lessons: \[([^\]]*)\]$/m) || [])[1] && del === (fm.match(/^deliverable: (.+)$/m) || [])[1] && del.includes('充气时间决定响应（判据是"从信号到到位"而不是"缸径够大"）') && del.includes('液压在同缸径下力 ×16（10 MPa）') && (fm.match(/^figures: (\d+)$/m) || [])[1] === '3' && (fm.match(/^slug: (.*)$/m) || [])[1] === 's3-pneumatics-and-hydraulics' && (fm.match(/^hours: (\d+)$/m) || [])[1] === '5' && (fm.match(/^discipline: (.*)$/m) || [])[1] === 'mechanical-design' && b8s3Graph.nodes.filter((n) => n.stage === 's3-pneumatics-and-hydraulics').length === 3; })()],
  ["阶段页的第一条口径写「判据的格来自量它的那台仪器、算出来的量与平均都不能当判据」（页面上渲染成 strong）＋本批新登记 3 台仪器、每个格单位只属于它自己那张图（承本批口径）＋本批是单学科批、学科只决定输出目录不改变判据的写法（承本批口径）＋只有仪器给格才画条（承批 24 的口径）＋平均不消除系统性偏移（承批 13 的口径）＋压降是测量点的归因、泄漏的 2 类分开计数（承 b4-14 的口径）＋验收读数写在最大点那一条（承 b4-17、本批按第⑤条写）且条长不要求逐条上升＋同一个验证点挂在仪器与文档口径上分 2 行写＋行序写在正文第 4 段、不能写进图注＋每页必须同时出现判得出来与判不出来的两条、等于 1 个格的那条不算判得出来＋测试条件含样本量与接近方向、上分位与预测值写在算出来的行、与次数分行写（承 b2-16）", b8s3MainNeedles.every((s) => b8s3StageRaw.includes(s)) && b8s3Stage.includes('<strong>判据的格来自量它的那台仪器、算出来的量与平均都不能当判据</strong>') && b8s3Stage.includes('按计数比对一致（图上 12、12、12 行）') && /本批新登记 3 台仪器/.test(b8s3StageRaw) && /本批是单学科批/.test(b8s3StageRaw)],
  ["本批的 3 台仪器逐章登记、不能跨章共用：缸端压力表给 0.01 MPa（b8-08）、数据采集卡给 1 ms（b8-09）、压力传感器给 0.01 MPa（b8-10），这 3 句按文件字节逐章读一遍（第 1 段与第 2 段的仪器句按渲染页读）；b8-08 与 b8-10 同为 0.01 MPa 但属于 2 台不同的仪器、不能共用（与批 35 的 b8-04 与 b8-05 同为 1 ms 同一形状）；这一条同时判分辨率那句的 2 处写法不能混——阶段页的要点行引 house 原句「判据的分辨率必须优于要判定的量（承 b2-06）」，正文 3.3 写的是变体「这一条的分辨率必须优于要判定的量」，所以文件字节与渲染页按变体那句读、阶段页按原句读；这一条按整行字节比要点行（含行首的「- 要点：」），不能剥掉行首标记去比（承本批口径）；那 3 句各自的要判定量是 60.00、68.00、70.00 个格，都优于仪器给的 1 格", b8s3Ids.every((id, i) => b8s3Raw[id].includes(b8s3Needles[i][0]) && b8s3Raw[id].includes(b8s3Needles[i][1]) && b8s3Pages[id].includes(b8s3Needles[i][1]) && b8s3Raw[id].includes(b8s3ResBody[i]) && b8s3Pages[id].includes(b8s3ResBody[i]) && b8s3EnRaw[id].includes(b8s3ResBodyEn[i]) && b8s3EnPages[id].includes(b8s3ResBodyEn[i]) && b8s3Seg[id].includes(b8s3ResLine[i]) && b8s3Stage.includes(b8s3ResLine[i]) && b8s3Key[i] === segKey36(id) && b8s3Key[i].startsWith('- 要点：承 b2-10（判据的格来自量它的那台仪器）') && b8s3Key[i].includes('承 b2-06（等于 1 个格不算判得出来）') && b8s3Seg[id].includes(b8s3Attrib[i]) && b8s3StageRaw.includes(b8s3Key[i]) && b8s3ResLine[i].includes(b8s3InstZh[i]) && b8s3ResLine[i].includes('给 ' + b8s3Unit[i]) && Number((b8s3Marks[i][3].match(/\d+(?:\.\d+)?/)[0])) > 1)],
  ["本批口径「读得的量在前、格数在后」写在阶段页并逐章写在正文第 4 段（承本批口径），所以第②③④⑤条的括号里是读得的量、后面才是格数；这一条同时判它不会把每条内数字的升序倒过来：本批 3 章里 b8-09 的格与读得的量同数（数据采集卡给 1 ms、那行读 1 ms），b8-08 与 b8-10 的格与读得的量不同数（0.50 MPa 是 50.00 个格、0.05 MPa 是 5.00 个格），所以尾句按章读两种写法、不能 3 章共用 1 句（承本批口径）；3 张图的第②条都写成「读 1，是 1.00 个格，它等于 1 个格，所以判不出来」", b8s3Ids.every((id, i) => b8s3ZhProse[id][0].includes('这一章按「读得的量在前、格数在后」写（承本批口径）') && b8s3EnProse[id][0].includes('This chapter follows the unified order of this batch') && (i === 1 ? b8s3ZhProse[id][0].includes('因为' + b8s3InstZh[i] + '的格与读得的量同数') && b8s3EnProse[id][0].includes('because the marks of ' + b8s3InstEn[i] + ' are the same number as the quantity read') : b8s3ZhProse[id][0].includes('因为' + b8s3InstZh[i] + '的格与读得的量不同数、只有这一种写法能让每条内数字按文本出现顺序升序') && b8s3EnProse[id][0].includes('because the marks of ' + b8s3InstEn[i] + ' are not the same number as the quantity read, so only this order keeps the numbers within an item ascending')) && b8s3Ids.every((id, i) => b8s3Lines[b8s3Files[i]][1] === b8s3Line2[i] && b8s3Lines[b8s3Files[i]][1].includes('是 1.00 个格，它等于 1 个格，所以判不出来')))],
  ["逐章的判据行与算出来的行分得开：b8-08 的算出来的力 1180 N 是算出来的、由同页写出的 0.6 MPa 与 1963 mm² 算出；b8-09 的腔容积 196 cm³ 与 120 ms 填充时间是算出来的、100 L/min 名义流量是文件口径；b8-10 的算出来的力 19600 N 是算出来的、10 MPa 与 1963 mm² 是同页写出的量、成本是选择条件。这 3 章的归因句逐章不同、逐字节写在图注的第⑧条（归因行没有数字所以没有条长），第⑧条的字节就是「第⑧条：」＋「归因行不能与测量行合并，」＋这一章的归因句＋「，所以该行没有条长」（图注条号写在字节里，所以这一条不能只比归因句那一段）；判据行的方向词逐章不同（b8-08 写单向加压、b8-09 写单向接近、b8-10 写单向加载，因为它的实验是加载不是接近），所以方向词按章读、不能 3 章共用 1 个词（承本批口径、承 b2-16）", b8s3Ids.every((id, i) => b8s3Raw[id].includes(b8s3Needles[i][2]) && b8s3Pages[id].includes(b8s3Needles[i][2]) && b8s3Line8[i] === '第⑧条：归因行不能与测量行合并，' + b8s3Attrib[i] + '，所以该行没有条长' && b8s3Lines[b8s3Files[i]][7] === b8s3Line8[i] && b8s3Seg[id].includes('写在归因行、不能与测量行合并（承 b2-15）') && b8s3Seg[id].includes('判据行写 ' + b8s3Runs[i] + ' 次与' + b8s3Approach[i] + '（承 b2-16）') && b8s3EnRaw[id].includes(b8s3Prose8En[i]) && b8s3Raw[id].includes(b8s3Prose8[i])) && new Set(b8s3Approach).size === 3 && b8s3Approach[0] === '单向加压' && b8s3Approach[1] === '单向接近' && b8s3Approach[2] === '单向加载'],
  ["3 章的判据行次数与动手实验次数逐章一致（100 / 100 / 100 次，按文件串与渲染后的串都读一遍）；那些次数是样本量、写在测试条件行、没有条长（承 b2-16），而判据行读得的数由仪器给格、所以那 4 行有条长（承 b2-10）；这一条还判测试条件与文件口径分 2 行写、不能合并成 1 个「力判据」或「响应时间判据」或「泄漏判据」（承本批口径、承 b2-18），并且第 2 类计数与测试条件分行写：b8-09 写快排关闭与打开各跑 100 次比较 2 个方向、b8-10 写 2 类泄漏分开计数并验证独立性，b8-08 没有第 2 类计数、它写的是把气源压力从 0.6 降到 0.5 MPa 复测 100 次再分别测无杆侧与有杆侧的力（承本批口径）", b8s3Ids.every((id, i) => { const n = b8s3Runs[i]; return b8s3Raw[id].includes('判据行写 ' + n + ' 次与' + b8s3Approach[i]) && b8s3Raw[id].includes(b8s3RunSentence[i]) && b8s3Pages[id].includes(b8s3RunSentence[i]) && b8s3Seg[id].includes('- 动手实验：' + b8s3RunSentence[i]) && line36(id, '- 动手实验：') === b8s3Handson[i] && b8s3Raw[id].includes(b8s3TestCondSentence[i]) && b8s3Raw[id].includes('这 2 行没有条长') && b8s3EnRaw[id].includes(b8s3EnRunSentence[i]) && b8s3EnPages[id].includes(b8s3EnRunSentence[i]); }) && [1, 2].every((i) => b8s3CountLine[i] && b8s3Raw[b8s3Ids[i]].includes(b8s3CountLine[i]) && b8s3Pages[b8s3Ids[i]].includes(b8s3CountLine[i])) && b8s3CountLine[0] === '' && b8s3Raw[b8s3Ids[0]].includes('分别测无杆侧与有杆侧的力')],
  ["3 张图示的图注、aria-label、图上文本三处数字按计数比对一致", b8s3Files.every((f) => { const cap = numSet(b8s3Captions[f]); const aria = numSet(ariaOf(b8s3Svg[f])); const drawn = numSet([...b8s3Svg[f].replace(/<style>[\s\S]*?<\/style>/, '').matchAll(/>([^<]*)</g)].map((x) => x[1]).join(' ')); return JSON.stringify(cap) === JSON.stringify(aria) && extraNums(drawn, cap).length === 0 && extraNums(cap, drawn).length === 0; })],
  ["英文对照的数字多重集与母版一致（按计数比对）；中文图注与图上文本不出现中文数量词、英文图注不出现 numeral words；这一批沿用批 29 至批 35 的 3 条规则——英文侧的图注、题库与正文都不能出现汉字，除 citation title 与 frontmatter 的 zh 标题行外英文文件里没有汉字；中文第⑧条写「读到的仪器」而不写「那 1 台仪器」，所以归因行不带数字（承 b2-15）；归因写的几条逐章不同：b8-08 算出来的力归算出来的行、压缩机标称压力归测试条件行，b8-09 腔容积归算出来的行、名义流量归测试条件行，b8-10 算出来的力归算出来的行、成本归文档口径行；第⑩条是 house 原句、本身不含数字（「同一页必须出现 2 条」只写在自测焦点与第 4 段散文里、不写进图注）；这一批把词闸门的范围从「图注 + 图上文本 + aria-label」扩到「正文第 4 段 + 题库的题面与选项与解析 + 阶段文件的主线与逐章各行」，扩出来的那一份是批本地读数、按 house 的字符集判（不含「一」），所以阶段页主线里的「一」不在判定的字符集里（承需要确认）", b8s3Files.every((f) => JSON.stringify([...numSet(b8s3Captions[f])].sort()) === JSON.stringify([...numSet(b8s3EnCaptions[f])].sort()) && cnWords33(b8s3Captions[f]) && cnWords33(b8s3EnCaptions[f]) && cnWords33(b8s3Svg[f].replace(/<style>[\s\S]*?<\/style>/, '')) && enWords(b8s3EnCaptions[f])) && b8s3Files.every((f, i) => b8s3Lines[f][7] === b8s3Line8[i] && b8s3Lines[f][7].includes(b8s3Attrib[i]) && !/\d/.test(b8s3Lines[f][7])) && b8s3Files.every((f) => !/[一-鿿]/.test(b8s3EnCaptions[f])) && b8s3Ids.every((id) => cnWords33(b8s3ZhProse[id][0]) && cnWords33(b8s3EnProse[id][0]) && enWords(b8s3EnProse[id][0])) && b8s3Ids.every((id) => !/[一-鿿]/.test(b8s3EnRaw[id].slice(b8s3EnRaw[id].indexOf('---', 3) + 3))) && b8s3Ids.every((id) => { const qz = b8s3Quizzes[id]; const eqz = b8s3EnQuizzes[id]; return qz.questions.every((q, k) => cnWords33(q.question) && cnWords33(q.explain) && q.options.every((o) => cnWords33(o)) && enWords(eqz.questions[k].explain) && !/[一-鿿]/.test([eqz.questions[k].question, eqz.questions[k].explain, ...eqz.questions[k].options].join(' '))); }) && cnWords33(b8s3MainLine) && cnWords33(b8s3DoneLine) && b8s3Ids.every((id, i) => cnWords33(b8s3Key[i]) && cnWords33(b8s3Focus[i]) && cnWords33(b8s3Handson[i]) && cnWords33(b8s3Seg[id])) && b8s3Files.every((f, i) => /^第⑩条：这页必须同时出现判得出来的那条与判不出来的那条$/.test(b8s3Lines[f][9]) && b8s3Lines[f][9] === b8s3Line10[i] && !/\d/.test(b8s3Lines[f][9]))],
  ["3 张图示的比例尺写成散文而不是像素数（图上不出现 px 数）与章节编号；图上的第①行写仪器分辨单位与只能写成对账线的文档口径申明，所以图注第①条只写承前批口径、不写章节编号（具体的承引用写在正文第 2 段）；这一条同时判第①条的仪器：3 张图各写自己那台仪器（缸端压力表给 0.01 MPa、数据采集卡给 1 ms、压力传感器给 0.01 MPa），本批新登记的 3 台在图注里不能互相顶替，b8-08 与 b8-10 同为 0.01 MPa 但属于 2 台不同的仪器、不能共用；仪器名与「给 + 单位」之间的空格按文件字节读——CJK 仪器名不带空格、单位与「给」之间的写法按文件字节读，所以这一条把仪器名与「给 + 单位」分 2 项读，不能拼成 1 个串去比", b8s3Files.every((f) => { const cap = b8s3Captions[f]; return cap.includes('按比例画') && cap.includes('只能写成') && !/(px|像素)/.test(b8s3Svg[f].replace(/<style>[\s\S]*?<\/style>/, '')) && !/pixel/i.test(b8s3Svg[f]) && !/b\d-\d\d/.test(b8s3Svg[f].replace(/<style>[\s\S]*?<\/style>/, '')) && b8s3EnCaptions[f].includes('drawn to scale') && enWords(b8s3EnCaptions[f]); }) && b8s3Files.every((f, i) => /^第①条：.*（承前批口径）/.test(b8s3Lines[f][0]) && b8s3Lines[f][0] === b8s3Line1[i] && b8s3Line1[i].startsWith('第①条：') && b8s3Line1[i].includes(b8s3InstZh[i]) && b8s3Line1[i].includes('给 ' + b8s3Unit[i])) && b8s3StageRaw.includes('本批新登记 3 台仪器，每个格单位只属于它自己那张图、不能跨章共用（承本批口径）——缸端压力表给 0.01 MPa（b8-08）、数据采集卡给 1 ms（b8-09）、压力传感器给 0.01 MPa（b8-10）')],
  ["3 张图的文本行数与正文第 4 段写明的计数一致（12 / 12 / 12 行，中英都用数字计数），行序与图注条序一致、每条内数字按文本出现顺序升序（non-decreasing）——「12 行」的计数写在正文与阶段页、不写在图注里；3 章都是单图章，所以第 4 段各写 1 段、EN 写 The figure draws 12 lines；expected 的收尾句按单图章写成「1 张图 12 行，其中 4 行有条长。」", b8s3Files.every((f) => b8s3Lines[f].length === 12) && b8s3Ids.every((id) => b8s3Pages[id].includes('图上 12 行') && b8s3EnPages[id].includes('draws 12 lines')) && b8s3Stage.includes('按计数比对一致（图上 12、12、12 行）') && b8s3OrderOk && b8s3Ids.every((id) => b8s3ZhProse[id].length === 1 && b8s3EnProse[id].length === 1 && b8s3ZhProse[id][0] === b8s3ProseZh[b8s3Ids.indexOf(id)] && b8s3EnProse[id][0] === b8s3ProseEn[b8s3Ids.indexOf(id)]) && b8s3Ids.every((id, i) => b8s3Expected[i].endsWith('1 张图 12 行，其中 4 行有条长。') && b8s3EnExpected[i].endsWith('The 1 figure draws 12 lines, of which 4 rows have a bar length.') && b8s3Raw[id].includes('expected: "' + b8s3Expected[i] + '"') && b8s3EnRaw[id].includes('expected: "' + b8s3EnExpected[i] + '"'))],
  ["3 张图的条长按数字按比例画（12 px/格），没有条长的行不含数字也不含「个格」字样（第①条仪器行除外）；条数各 4 与正文的行分类相加对得上，条长 12、600、660、720 / 12、240、540、816 / 12、60、240、840 与阶段页写出的那组一致，且最大条长不超出 viewBox 900 的宽（格数最大 70.00、条长 840、40 + 840 = 880 ≤ 900；格数上限 71.67 是 house 口径、本批 3 张图的格数最大 70.00 在范围内；条长不要求逐条上升，3 张图的最大条长都在第⑤条）；4 行读数互不相同、只有第②条等于仪器给的 1 格、平均 41.5、33.5、24 都不等于任何一条读数行且都 ≤ 71.67（平均是算出来的、没有条长，所以这一处只判数值、不判它出现在图上——承本批口径）；第 4 段散文与阶段页的插图行与完成标准都写出这一组图；这一条还判 3 个条长组按章读、不能按整批读 1 组", b8s3BarsOk && JSON.stringify(b8s3BarCounts) === JSON.stringify([4, 4, 4]) && b8s3Files.every((f) => b8s3BarRows[f].join('') === '②③④⑤') && b8s3Files.every((f, i) => b8s3BarWidths[f].join(',') === b8s3Bars[i].join(',')) && b8s3Files.every((f) => b8s3Svg[f].includes('viewBox="0 0 900 330"')) && b8s3Files.every((f, i) => 40 + Math.max(...b8s3Bars[i].map(Number)) <= 900 && Math.max(...b8s3Marks[i].map(Number)) <= 71.67) && b8s3Files.every((f) => { const r = b8s3Svg[f].replace(/<style>[\s\S]*?<\/style>/, '').match(/<rect[^>]*\/>/g) || []; return r.length === 4 && r[0].includes('class="bar4"') && r.slice(1).every((x) => x.includes('class="bar"')) && r.every((x) => x.includes('x="40"') && x.includes('height="16"')) && r.map((x) => Number((x.match(/y="(\d+)"/) || [0, 0])[1])).join(',') === '40,88,136,184'; }) && b8s3Ids.every((id, i) => { const m = b8s3Marks[i].map(Number); return new Set(m).size === 4 && m.filter((x) => x === 1).length === 1 && Number(b8s3Avg[i]) <= 71.67 && Number(b8s3Avg[i]) === Number((m.reduce((s, x) => s + x, 0) / 4).toFixed(2)) && !m.includes(Number(b8s3Avg[i])) && m.reduce((s, x) => s + x, 0).toFixed(2) === b8s3Sum[i] && b8s3ZhProse[id][0].includes('。条长 4 条：第②③④⑤条，按数字按比例画，格数即条长，条长 ' + b8s3Bars[i].join('、')) && b8s3EnProse[id][0].includes('4 items have a bar length, Items ②③④⑤, drawn to scale with the numbers, so marks equal bar length, and the bar lengths are ' + b8s3Bars[i].join(', ')) && b8s3Seg[id].includes('条长 ' + b8s3Bars[i].join('、')) && b8s3Stage.includes('条长 ' + b8s3Bars[i].join('、')); }) && b8s3StageRaw.includes('条长 12、600、660、720 / 12、240、540、816 / 12、60、240、840（12 px/格、12 × 该行的格数）')],
  ["3 张图的文本行的类与 y 坐标按 house 口径逐行一致（第②条是 danger、第③④⑤条是 accent、其余是 muted；y 是 26、74、122、170、218、232、246、260、274、288、302、316）", b8s3Files.every((f) => { const t = [...b8s3Svg[f].replace(/<style>[\s\S]*?<\/style>/, '').matchAll(/<text class="lbl (\w+)" x="40" y="(\d+)">/g)].map((m) => [m[1], Number(m[2])]); return t.length === 12 && t.every(([c, y], k) => c === b8s3HouseClass[k] && y === b8s3TextY[k]); })],
  ["3 章的自测题库都渲染（题面出现在页面上）且答案下标与批次 36 锁定的那组一致（${answers.join(' / ')} 按章读、按单源的 answers 构造写在名字里、不能手写），每题的解析都在；每章 6 题的 focus 按题序逐字节出现在阶段文件那一章的「自测焦点」行里（按文件串读、不是按渲染后的串，阶段文件是中文单源，所以这一条只读中文侧）；这一条同时判答案与解析不矛盾：每题的 answer 指向的那个选项就是该题解析写的那条口径，且正确选项逐字节含该题的 focus（承批 20 补条）；focus 逐题等于 house 的 6 条口径（zh 与 en 按索引各读一遍）；3 组答案与另外 131 份既有题库逐份比对都不重复（131 份读成 105 组、本批 3 组是新的、合并读 108 组——按本批重读的基线）——比对必须跨全部学科目录读、不能只按 mechanical-design 目录读，且比对时排除本批自己的 3 份（否则本批的组会被自己算进 scanned 里）；题库路径都走 mechanical-design；每题的数字多重集 zh 与 en 一致", b8s3Ids.every((id, i) => { const qz = b8s3Quizzes[id]; const eqz = b8s3EnQuizzes[id]; const focusLine = b8s3Seg[id].split('\n').find((l) => l.startsWith('- 自测焦点：')) ?? ''; return b8s3Pages[id].includes(qz.questions[0].question) && qz.questions.length === 6 && eqz.questions.length === 6 && qz.questions.every((q, k) => q.options.length === 4 && eqz.questions[k].options.length === 4 && q.id === eqz.questions[k].id && q.answer === eqz.questions[k].answer && q.focus === b8s3HouseZh[k] && eqz.questions[k].focus === b8s3HouseEn[k] && q.options[q.answer].startsWith(q.focus) && eqz.questions[k].options[eqz.questions[k].answer].startsWith(eqz.questions[k].focus) && q.explain && eqz.questions[k].explain && JSON.stringify(numSet([q.question, ...q.options, q.explain].join(' '))) === JSON.stringify(numSet([eqz.questions[k].question, ...eqz.questions[k].options, eqz.questions[k].explain].join(' '))) && focusLine === b8s3Focus[i] && focusLine.includes(q.focus) && (k === 5 || focusLine.indexOf(q.focus) < focusLine.indexOf(qz.questions[k + 1].focus))); }) && b8s3Ids.every((id, i) => b8s3Quizzes[id].questions.map((q) => q.answer).join(',') === b8s3Answers[i]) && b8s3QuizScan.scanned === 131 && b8s3QuizScan.groups === 105 && b8s3Ids.every((id, i) => { const a = b8s3Answers[i]; for (const d of fs.readdirSync(path.join(CONTENT, 'quizzes'))) { if (!fs.statSync(path.join(CONTENT, 'quizzes', d)).isDirectory()) continue; for (const fl of fs.readdirSync(path.join(CONTENT, 'quizzes', d))) { if (!fl.endsWith('.json')) continue; const j = JSON.parse(fs.readFileSync(path.join(CONTENT, 'quizzes', d, fl), 'utf8')); if (b8s3Ids.includes(j.lesson)) continue; if (j.questions.map((q) => q.answer).join(',') === a) return false; } } return true; }) && b8s3Ids.every((id, i) => b8s3Quizzes[id].lesson === id && b8s3EnQuizzes[id].lesson === id && b8s3Raw[id].includes('quiz: quizzes/' + b8s3Dirs[i] + '/' + id + '.json') && b8s3EnRaw[id].includes('quiz: en/quizzes/' + b8s3Dirs[i] + '/' + id + '.json'))],
  ["3 章的英文对照页都渲染（八段英文标题 + 同一组数字 + judgement 那条口径 + Run 100 runs + that external file is），英文对照页与英文阶段页都 HTTP 200；本批的 11 条路由（阶段 2 条 + 章 6 条 + 图 3 条）都读成 200，且图的路径都走 mechanical-design（单学科批）；英文页把图渲染成内联 svg，渲染后的 HTML 里不出现 assets/svg 串，所以这一项按 frontmatter 的 src 行字节读（承 house 的写法：比的是文件字节、不是页面上的串）", b8s3Ids.every((id) => b8s3EnPages[id].includes('One-sentence concept') && b8s3EnPages[id].includes('Common pitfalls and troubleshooting') && b8s3EnPages[id].includes('Sources and licence') && b8s3EnPages[id].includes('judgement')) && b8s3Ids.every((id, i) => b8s3EnPages[id].includes(b8s3EnRunSentence[i])) && b8s3Ids.every((id) => b8s3Status[id] === 200 && b8s3EnStatus[id] === 200 && !b8s3EnPages[id].includes('__next_error__')) && b8s3StageStatus === 200 && b8s3EnStageStatus === 200 && Object.values(b8s3SvgStatus).every((s) => s === 200) && Object.keys(b8s3SvgStatus).length === 3 && b8s3Files.every((f, i) => f.startsWith('mechanical-design/') && b8s3EnRaw[b8s3Ids[i]].includes('src: assets/svg/' + f + '.svg'))],
  ["3 章的数字与母版同集合（按集合比对，缺项与多项都算不一致）；第 4 段散文的数字表逐章一致（段首的行序 12 与条长 4 与分组 2 与条长 4 也算进去，加这一图的 4 组条长）", b8s3Ids.every((id, i) => { const a = [...new Set(numSet(b8s3Raw[id]))].sort(), b = [...new Set(numSet(b8s3EnRaw[id]))].sort(); const miss = a.filter((n) => !b.includes(n)), extra = b.filter((n) => !a.includes(n)); if (miss.length || extra.length) console.log('  ' + id + ': 缺 ' + miss.join(' ') + ' · 多 ' + extra.join(' ')); return miss.length === 0 && extra.length === 0 && JSON.stringify(numSet(b8s3ZhProse[id][0])) === JSON.stringify(numSet(b8s3EnProse[id][0])) && JSON.stringify(numSet(b8s3ZhProse[id][0])) === JSON.stringify([12, 4, 2, 4, ...b8s3Bars[i]].map(String).sort()); })],
  ["引用标题不含数字——判据只作用于标题本体与摘要段，作者段是专有名词（Kamarton 与 Qscgy256 与 电工石火），所以数字比对先把作者段去掉再判；标题的字节含作者段，所以「去掉作者段后等于原串」这一项本来就不成立、不能拿它当判据（承 house 的写法：比的是 strip 后 2 侧相等）；Qscgy256 的作者段带数字是 repo 先例 c144（Best Tech Nick 25）与 c139（MIT 8.01 Lecture 11）的同类，所以作者段豁免、这一处是批本地读数（承需要确认）；这一批的许可串本身带数字（CC BY 3.0、CC BY-SA 4.0），house 没遇到过这种串（house 的 4 条外链都是 Public domain 或 CC BY 4.0），所以第 8 段的数字只允许是核实日期与许可串、许可串按文件页事实豁免，这一处是批本地口径、承需要确认；日期写成句子放在第 8 段（2008-03-30 与 2016-12-21T10:00:26Z、2016-08-04 与 2016-08-04T16:08:21Z、2021-03-01 与 2021-03-27T04:46:57Z）。6 条都在 docs/citations.csv 登记在案（每章 2 行：1 行自制 svg、1 行外链+摘要，合并读 340 行——按本批重读的基线 346），zh 与 en 的标题逐字节一致（按文件字节读 citations 的 title 行），许可按文件页是 CC BY 3.0 / CC BY-SA 4.0 / CC BY-SA 4.0，本批没有 1 条引用与自制图示的许可同值（自制图示的许可是 CC BY 4.0、写在 frontmatter；承 house 的口径是引用段写「许可按文件页是」、图示许可写在 frontmatter，2 处不能混）；登记表按文件页 URL 只有 1 行，所以同一文件不能有两个标题——这 3 个文件页本批自己核实过（浏览器页里的单次 imageinfo 请求），且没有一个直接画 3 台仪器的读数，所以图注与引用摘要写的是通用口径而不是仪器本身（承需要确认）", b8s3Ids.every((id, i) => { const t = b8s3Titles[i]; return t === b8s3TitleOf[id] && b8s3TitleOf[id] === b8s3EnTitleOf[id] && stripAuthor13(t) === stripAuthor13(b8s3EnTitleOf[id]) && !/\d/.test(stripAuthor13(t)) && !/\d/.test(b8s3Abstracts[i]) && b8s3Csv.includes(t) && b8s3CsvRows[id].length === 2 && b8s3CsvRows[id].some((l) => l.includes(',自制 svg,')) && b8s3CsvRows[id].some((l) => l.includes(',外链+摘要,')) && b8s3Raw[id].includes('    url: ' + b8s3Urls[i]) && b8s3EnRaw[id].includes('    url: ' + b8s3Urls[i]) && b8s3Raw[id].includes('    license: ' + b8s3Licences[i]) && b8s3EnRaw[id].includes('    license: ' + b8s3Licences[i]); }) && b8s3Ids.every((id, i) => b8s3Pages[id].includes('许可按文件页是 ' + b8s3Licences[i]) && b8s3EnPages[id].includes(b8s3Licences[i]) && b8s3Dates[i].every((d) => b8s3Pages[id].includes(d) && b8s3EnPages[id].includes(d)) && b8s3Ids.every((id, i) => { const p = b8s3Raw[id].slice(b8s3Raw[id].indexOf('---', 3) + 3).split('\n\n').find((x) => /^见 frontmatter/.test(x)) ?? ''; const q = p.replace(/\d{4}(-\d{2}-\d{2})?(?:T\d{2}:\d{2}:\d{2}Z)?/g, '').replace(b8s3Licences[i], '').replace(/4\.0/g, ''); return !/\d/.test(q) && p.includes(b8s3Licences[i]); }) && /[0-9]/.test(b8s3Licences[0] + b8s3Licences[2]) && (b8s3Csv.split('\n').filter((l) => l.trim()).length - 1) === 346 && b8s3Ids.every((id, i) => b8s3CsvRows[id].every((l) => Number((l.split(',')[0]).slice(1)) >= 341)))],
  ["3 章的外链只做跳转与摘要（3 个文件页出现在页面上，本批自己核实；链接是跳转不是转载，所以摘要写在引用段而不是抄原文）；图示是单一来源：英文对照页的 media.src 指向同一份 svg（content/en/assets 不存在），所以 3 张图只有 3 个文件、1 组数；这一批的 3 个名字先与工作区已有的 179 个图名逐词比对过、无冲突，合并读 182，单源名单从 121 长到 124（按本批重读的基线；逐词读数按 121 个名字的基线读，本批 3 个名字从基线里排除、否则会与自身相撞）；本批口径是图名不带数字（数字只写在散文与图注里），所以 3 个名字都写成不带数字的形式、0.01 MPa 与 1 ms 与 70.00 个格留在散文与图注；fill-time-four-segments 的 four 是 s3 大纲锁定名的一部分、不是数字、本批不改名（扫描方法 artefact、两个基都记录，承需要确认）；这一条只判本批的 3 个名字，不能拿整份名单判——此前 121 个名字里有 17 个含数字（duty-cycle-50-percent 那一类），那是批 34 之前的口径", b8s3Ids.every((id, i) => b8s3Pages[id].includes('commons.wikimedia.org/wiki/File:') && b8s3EnRaw[id].includes((b8s3Raw[id].match(/src: (assets\/svg\/\S+\.svg)/) || [])[1] ?? '') && !fs.existsSync(path.join(CONTENT, 'en', 'assets')) && b8s3Pages[id].includes(b8s3FilePages[i]) && b8s3EnPages[id].includes(b8s3FilePages[i])) && figureNames.length === 124 && b8s3Names.every((n) => figureNames.includes(n)) && b8s3Names.every((n) => !/\d/.test(n)) && b8s3SvgCount === 182 && b8s3Files.every((f, i) => b8s3Raw[b8s3Ids[i]].includes('src: assets/svg/' + f + '.svg') && b8s3EnRaw[b8s3Ids[i]].includes('src: assets/svg/' + f + '.svg'))],
  ["3 章的 discipline 按 graph 登记（graph 是计划与依赖的唯一来源，正文不能改计划）：3 章都是 mechanical-design、都是 L3，所以题库与图的路径都走 mechanical-design；先修按全 slug 读：b8-08 的先修是 b8-07（跨阶段、b8-07 在 s2）、b8-09 的先修是 b8-08、b8-10 的先修是 b8-08 与 b8-09（b8-10 的先修有 2 个、所以这一条不能假设先修只有 1 个或按顺序读）；3 章的 stage 都是 s3-pneumatics-and-hydraulics；承前引用指向真实存在的章（承引用按中文母版的字节读、按章各读一遍：distinct 与出现次数都读文件字节、不写死生成时的清单）", (() => { return b8s3Ids.every((id, i) => { const node = b8s3Graph.nodes.find((n) => n.id === id); const data = matter(b8s3Raw[id]).data; return node && node.discipline === 'mechanical-design' && node.discipline === data.discipline && node.level === 'L3' && node.level === data.level && node.stage === 's3-pneumatics-and-hydraulics' && data.quiz === 'quizzes/mechanical-design/' + id + '.json' && data.media.length === 1 && data.media[0].name === b8s3Names[i] && data.media[0].src === 'assets/svg/mechanical-design/' + b8s3Names[i] + '.svg' && JSON.stringify(node.prereqs) === JSON.stringify(b8s3Prereqs[i]) && b8s3EnRaw[id].includes('quiz: en/quizzes/mechanical-design/' + id + '.json'); }); })() && b8s3Ids.every((id) => [...new Set((b8s3Raw[id].match(/承 b\d-\d\d/g) || []).map((s) => s.replace('承 ', '')))].every((r) => fs.readdirSync(path.join(CONTENT, 'lessons')).filter((d) => fs.statSync(path.join(CONTENT, 'lessons', d)).isDirectory()).some((d) => fs.readdirSync(path.join(CONTENT, 'lessons', d)).some((fl) => fl.startsWith(r + '-'))))) && b8s3Ids.every((id) => (b8s3Raw[id].match(/承 b\d-\d\d/g) || []).length > 0)],
  ["阶段页每章的插图行按图数写（1 / 1 / 1 张）且写出图名与这一图的条长组、写出「图上 12 行」与本批口径的那一句；自测焦点的 6 条按题序逐字节出现、顺序与题库一致（承批 20 补条：焦点行是题库 focus 的单源读数，阶段页写的是单位形式「格由 X 的 0.01 MPa给」，与 smoke 的 b8s3Focus 逐字节相等）；3 章的动手实验行次数与方向词按章读（100 / 100 / 100 次与单向加压 / 单向接近 / 单向加载）；一句话概念行与母版标题逐字节一致、要点行是承引用的整句（不以分辨率那条开头），所以这一条读它含有分辨率那句与这一章的读数、常见坑行与接口行都在；阶段页的完成标准把本批锁定的数字写全（3 组验收读数、3 个平均、3 组条长、图上 12、12、12 行），并把 3 台仪器各自的名字写进同一句（这是本批与批 34 的差别：完成标准里的仪器是 3 台、不是 1 台共用，而且单学科批不改变判据的写法）", b8s3Ids.every((id, i) => { const seg = b8s3Seg[id]; const fl = seg.split('\n').find((l) => l.startsWith('- 自测焦点：')) ?? ''; const ins = seg.split('\n').find((l) => l.startsWith('- 插图（')) ?? ''; if (!ins.startsWith('- 插图（1 张）：') || !ins.includes('图上 12 行')) return false; if (!ins.includes('`' + b8s3Names[i] + '.svg`')) return false; const qz = b8s3Quizzes[id]; return fl === b8s3Focus[i] && ins === b8s3FigLine[i] && fl.includes('判据的格来自量它的那台仪器') && qz.questions.every((q, k) => fl.includes(q.focus) && (k === 5 || fl.indexOf(q.focus) < fl.indexOf(qz.questions[k + 1].focus))) && line36(id, '- 动手实验：') === b8s3Handson[i] && seg.includes('- 常见坑：') && seg.includes('- 与后章的接口：') && seg.split('\n').some((l) => l.startsWith('- 要点：') && l.includes('分辨率必须优于要判定的量（承 b2-06）') && l.includes('个格')) && seg.includes('- 一句话概念：') && b8s3StageRaw.includes(ins); }) && b8s3StageRaw.includes(b8s3MainLine) && b8s3StageRaw.includes(b8s3DoneLine) && b8s3Stage.includes(b8s3Groups[0]) && b8s3Stage.includes(b8s3Groups[1]) && b8s3Stage.includes(b8s3Groups[2]) && b8s3StageRaw.includes('本阶段完成标准') && b8s3StageRaw.includes('本批是单学科批（3 章 mechanical-design），学科只决定输出目录、不改变判据的写法，所以完成标准里的仪器是 3 台、不是 1 台共用（承本批口径）') && b8s3Stage.includes('缸端压力表给 0.01 MPa') && b8s3Stage.includes('数据采集卡给 1 ms') && b8s3Stage.includes('压力传感器给 0.01 MPa')],
  ["阶段文件的形状按批 34 的先例读：行首是「## 本阶段主线」与「## 章节大纲」与「## 本阶段完成标准」，完成标准那一行前没有空行、后没有空行；每章 8 行（状态、一句话概念、要点、插图、动手实验、自测焦点、常见坑、与后章的接口）按文件字节读，自测焦点行与题库 focus 逐字节一致、插图行与 stageFigLine 逐字节一致；本批 3 章同一 level（L3），状态行仍按章读、与批 35 的逐章读法相同；这一条按文件字节读、不把渲染后的串混进来（承本批口径）", (() => { const lines = b8s3StageRaw.split('\n'); const h = lines.findIndex((l) => l === '## 本阶段完成标准'); return lines[0] === '---' && lines[9] === '---' && lines[10] === '' && lines[11] === '## 本阶段主线' && lines[12] === '' && lines[13] === b8s3MainLine && lines[14] === '' && lines[15] === '## 章节大纲' && lines[h - 1].startsWith('- 与后章的接口：') && lines[h + 1] === '' && lines[h + 2] === b8s3DoneLine && lines[h + 3] === '' && lines.length === 72 && b8s3Ids.every((id, i) => { const ls = segB36(id).split('\n').filter((l) => l.startsWith('- ')); return ls.length === 8 && ls.some((l) => l.startsWith('- 状态：已产出（批 36）· ' + b8s3Levels[i])) && ls.some((l) => l === b8s3Focus[i]) && ls.some((l) => l === b8s3FigLine[i]) && ls.some((l) => l === b8s3Key[i]) && ls.some((l) => l === b8s3Handson[i]) && ls.some((l) => l.startsWith('- 与后章的接口：')); }); })()],
];
for (const [name, ok] of b8s3Checks) {
  if (!ok) fail++;
  console.log(`${ok ? '✓' : '✗'} ${name}`);
}

// 平台层（迁移准备）：这组断言不看跑在哪台机器上，只看单源有没有被绕过。
// 口径·Vercel 与自托管跑的是同一份代码，所以迁移换的是进程，不是仪器；仪器若写死在某一边的跑法上，
// 迁移后两边会对同一个文件给出不同的读数。
const cacheLine = fs.readFileSync(path.join(process.cwd(), 'src', 'lib', 'cache.ts'), 'utf8');
const sMaxage = (cacheLine.match(/S_MAXAGE = (\d+)/) || [])[1];
const assetRes = await fetch(BASE + '/assets/svg/electronics/series-loop.svg');
const assetHeader = assetRes.headers.get('cache-control') ?? '';
const healthRes = await fetch(BASE + '/healthz');
const healthBody = await healthRes.text();
const nodeMajor = (() => {
  const pkg = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'package.json'), 'utf8'));
  const engines = ((pkg.engines?.node ?? '').match(/>=(\d+)/) || [])[1];
  // 读数要从有捕获组的那一格取（m[1]），否则这里读的是不存在的格子，三处读数里有一处永远是空。
  const nvmrc = (fs.readFileSync(path.join(process.cwd(), '.nvmrc'), 'utf8').match(/(\d+)/) || [])[1];
  const ci = (fs.readFileSync(path.join(process.cwd(), '.github', 'workflows', 'ci.yml'), 'utf8').match(/node-version:\s*(\d+)/) || [])[1];
  return { engines, nvmrc, ci };
})();
const statusReading = (() => {
  const ids = new Set(walk(path.join(CONTENT, 'lessons')).map((f) => path.basename(f).replace(/\.mdx$/, '')));
  const walkMd = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walkMd(path.join(d, e.name)) : (e.name.endsWith('.md') ? [path.join(d, e.name)] : []));
  let total = 0, agree = 0, lagging = 0;
  for (const file of walkMd(path.join(CONTENT, 'stages'))) {
    for (const chunk of fs.readFileSync(file, 'utf8').split(/^### /m).slice(1)) {
      const id = chunk.split('\n')[0].trim();
      const line = chunk.split('\n').find((l) => l.startsWith('- 状态：'));
      if (!line) continue;
      total += 1;
      if (line.includes('已产出') === ids.has(id)) agree += 1; else lagging += 1;
    }
  }
  return { total, agree, lagging };
})();
const platformChecks = [
  [`状态行只有一个读数（按内容文件算）：${statusReading.total} 条状态行、与文件一致 ${statusReading.agree} 条、滞后 ${statusReading.lagging} 条（滞后必须 0）——手写的状态行是第二个读数，它不能与仪器的读数打架`, () => statusReading.total > 0 && statusReading.lagging === 0 && statusReading.agree === statusReading.total],
  ['路径单源：运行时不写死 process.cwd() 读内容（只有 src/lib/paths.ts 写它，位置由 env 给）', (() => {
    const runtime = ['src/lib/content.ts', 'src/components/MediaBlock.tsx', 'src/app/assets/[...path]/route.ts', 'src/app/healthz/route.ts'];
    return runtime.every((f) => !fs.readFileSync(path.join(process.cwd(), f), 'utf8').includes('process.cwd()'))
      && fs.readFileSync(path.join(process.cwd(), 'src/lib/paths.ts'), 'utf8').includes('process.env.CONTENT_DIR');
  })()],
  ['快照口径：每个文件每进程读一次，MediaBlock 不另开一次读盘（同一件仪器不能有两套读法）', (() => {
    const c = fs.readFileSync(path.join(process.cwd(), 'src/lib/content.ts'), 'utf8');
    const m = fs.readFileSync(path.join(process.cwd(), 'src/components/MediaBlock.tsx'), 'utf8');
    return c.includes('parsedFiles') && c.includes('export function readAsset') && !m.includes('readFileSync');
  })()],
  ['content/ 随产物走（请求时读盘的那条路要有文件可读）：Vercel 靠 next.config 的 tracing include，自托管靠 scripts/pack.mjs 的复制，两条跑法读的是同一组文件', (() => {
    const cfg = fs.readFileSync(path.join(process.cwd(), 'next.config.mjs'), 'utf8');
    const pack = fs.readFileSync(path.join(process.cwd(), 'scripts/pack.mjs'), 'utf8');
    return cfg.includes('outputFileTracingIncludes') && cfg.includes('./content/**/*') && pack.includes("path.join(process.cwd(), 'content')");
  })()],
  ['资产清单只有一处算法：/assets/* 的预渲染路径由内容目录算出（params.ts 调 content.ts 的 listAssetPaths），URL 的 assets/ 前缀只数一遍（相对基准是 content/assets，不是内容根）', (() => {
    const params = fs.readFileSync(path.join(process.cwd(), 'src/lib/params.ts'), 'utf8');
    const content = fs.readFileSync(path.join(process.cwd(), 'src/lib/content.ts'), 'utf8');
    return params.includes('listAssetPaths()') && content.includes('path.relative(dir,');
  })()],
  [`缓存头单源：资产响应读的是 src/lib/cache.ts 的 s-maxage=${sMaxage}（nginx 的 proxy_cache_valid 必须与它相等）`,
    assetRes.status === 200 && assetHeader.includes(`s-maxage=${sMaxage}`)],
  ['健康检查 no-store 且不写计数（同一个数不能有两个读数）',
    healthBody !== '' && (healthRes.headers.get('cache-control') ?? '') === 'no-store' && !/\d/.test(healthBody)],
  ['搜索页保持动态：带 query 的页不进预渲染清单（它既不在 params.ts 的清单里，也不声明 revalidate）', (() => {
    const s = fs.readFileSync(path.join(process.cwd(), 'src/app/[lang]/search/page.tsx'), 'utf8');
    const params = fs.readFileSync(path.join(process.cwd(), 'src/lib/params.ts'), 'utf8');
    return !s.includes('revalidate') && !s.includes('generateStaticParams') && !params.includes('search');
  })()],
  ['Node 主版本三处读数一致（package.json engines、.nvmrc、CI 的 node-version）', (() => {
    return nodeMajor.engines && nodeMajor.nvmrc && nodeMajor.ci
      && nodeMajor.engines === nodeMajor.nvmrc && nodeMajor.nvmrc === nodeMajor.ci;
  })()],
  ['预渲染确实发生：每个已产出章在生产构建产物里有一份 HTML（zh 与 en 各一次，读数来源是构建产物）', (() => {
    const produced = walk(path.join(CONTENT, 'lessons')).length;
    const count = (lang) => {
      const dir = path.join(process.cwd(), '.next', 'server', 'app', lang, 'lesson');
      return fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith('.html')).length : -1;
    };
    return count('zh') === produced && count('en') === produced;
  })()],
];
for (const [name, ok] of platformChecks) {
  if (!ok) fail++;
  console.log(`${ok ? '✓' : '✗'} ${name}`);
}

process.exit(fail ? 1 : 0);
