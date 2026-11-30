'use client';

import { useEffect, useRef, useState } from 'react';

/**
 * PID 沙盘：一阶被控对象（质量 + 阻尼）+ PID 控制器。
 * 目的不是"漂亮曲线"，而是让学习者看到每个参数的物理意义与副作用。
 */
export function PidSandbox() {
  const [kp, setKp] = useState(1.2);
  const [ki, setKi] = useState(0.6);
  const [kd, setKd] = useState(0.35);
  const [setpoint, setSetpoint] = useState(1.0);
  const [noise, setNoise] = useState(0.02);
  const [running, setRunning] = useState(true);
  const canvas = useRef<HTMLCanvasElement>(null);
  const state = useRef({ y: 0, v: 0, integr: 0, prevErr: 0, history: [] as number[] });

  useEffect(() => {
    if (!running) return;
    let raf = 0;
    const mass = 1.0;
    const damping = 0.35;
    const dt = 0.016;

    const tick = () => {
      const s = state.current;
      const err = setpoint - s.y;
      s.integr += err * dt;
      const deriv = (err - s.prevErr) / dt;
      s.prevErr = err;
      const u = kp * err + ki * s.integr + kd * deriv;
      const noisyU = u + (Math.random() - 0.5) * noise * 2;
      const a = (noisyU - damping * s.v) / mass;
      s.v += a * dt;
      s.y += s.v * dt;
      s.history.push(s.y);
      if (s.history.length > 400) s.history.shift();
      draw();
      raf = requestAnimationFrame(tick);
    };

    const draw = () => {
      const c = canvas.current;
      if (!c) return;
      const ctx = c.getContext('2d');
      if (!ctx) return;
      const w = c.width, h = c.height;
      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(127,127,127,0.35)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, h - (setpoint * h) / 2 - h / 4);
      ctx.lineTo(w, h - (setpoint * h) / 2 - h / 4);
      ctx.stroke();

      const hist = state.current.history;
      ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--c-accent') || '#2f6f4f';
      ctx.lineWidth = 2;
      ctx.beginPath();
      hist.forEach((val, i) => {
        const x = (i / 400) * w;
        const y = h - (val * h) / 2 - h / 4;
        i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      });
      ctx.stroke();
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [kp, ki, kd, setpoint, noise, running]);

  const reset = () => {
    state.current = { y: 0, v: 0, integr: 0, prevErr: 0, history: [] };
  };

  const slider = (label: string, value: number, set: (n: number) => void, min: number, max: number, note: string) => (
    <div className="mb-2">
      <label className="text-sm">
        <code>{label}</code> = {value.toFixed(2)} — <span className="text-[var(--c-muted)]">{note}</span>
      </label>
      <input type="range" min={min} max={max} step={0.01} value={value} onChange={(e) => set(Number(e.target.value))} style={{ width: '100%' }} />
    </div>
  );

  return (
    <div>
      <canvas ref={canvas} width={600} height={260} style={{ width: '100%', border: '1px solid rgba(127,127,127,0.35)', borderRadius: 10 }} />
      <div className="mt-3">
        {slider('Kp', kp, setKp, 0, 4, '当前误差：响应变快，过大则振荡')}
        {slider('Ki', ki, setKi, 0, 3, '累计误差：消除稳态误差，过大则超调和积分饱和')}
        {slider('Kd', kd, setKd, 0, 2, '误差变化率：抑制振荡，对噪声敏感')}
        {slider('目标值', setpoint, setSetpoint, 0, 1.5, '期望位置')}
        {slider('噪声', noise, setNoise, 0, 0.2, '传感器噪声幅度：看 Kd 的副作用')}
      </div>
      <div className="flex gap-2 mt-2">
        <button className="px-3 py-1.5 border rounded-[8px]" onClick={() => setRunning((r) => !r)}>
          {running ? '暂停' : '继续'}
        </button>
        <button className="px-3 py-1.5 border rounded-[8px]" onClick={reset}>
          重置
        </button>
      </div>
    </div>
  );
}
