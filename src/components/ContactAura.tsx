"use client";

import { useEffect, useRef } from "react";

type Dot = {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  a: number;
  warm: boolean;
};

/** Extra drifting light for the contact stage — sits above the video veil. */
export function ContactAura() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx || reduce) return;

    let dead = false;
    let raf = 0;
    let w = 0;
    let h = 0;
    let dpr = 1;
    let dots: Dot[] = [];
    let t = 0;
    let visible = true;

    const seed = () => {
      const count = Math.min(70, Math.max(28, Math.round((w * h) / 18000)));
      dots = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: 0.7 + Math.random() * 2.4,
        vx: (Math.random() - 0.5) * 0.28,
        vy: -0.08 - Math.random() * 0.28,
        a: 0.18 + Math.random() * 0.5,
        warm: Math.random() > 0.72,
      }));
    };

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = Math.max(1, Math.round(rect.width));
      h = Math.max(1, Math.round(rect.height));
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seed();
    };

    const draw = () => {
      if (dead) return;
      raf = requestAnimationFrame(draw);
      if (!visible) return;
      t += 0.016;
      ctx.clearRect(0, 0, w, h);

      // soft drifting orbs
      for (let i = 0; i < 3; i++) {
        const ox = w * (0.2 + i * 0.3) + Math.sin(t * 0.22 + i) * w * 0.08;
        const oy = h * (0.35 + (i % 2) * 0.25) + Math.cos(t * 0.18 + i * 1.3) * h * 0.1;
        const grad = ctx.createRadialGradient(ox, oy, 0, ox, oy, Math.max(w, h) * 0.28);
        grad.addColorStop(0, i === 1 ? "rgba(255,107,61,0.16)" : "rgba(255,255,255,0.07)");
        grad.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);
      }

      for (const d of dots) {
        d.x += d.vx + Math.sin(t * 0.5 + d.y * 0.01) * 0.1;
        d.y += d.vy;
        if (d.y < -10) {
          d.y = h + 10;
          d.x = Math.random() * w;
        }
        if (d.x < -10) d.x = w + 10;
        if (d.x > w + 10) d.x = -10;

        const pulse = 0.7 + 0.3 * Math.sin(t * 1.6 + d.x * 0.02);
        ctx.beginPath();
        ctx.fillStyle = d.warm
          ? `rgba(255, 130, 80, ${d.a * pulse})`
          : `rgba(242, 239, 233, ${d.a * pulse})`;
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    resize();
    const ro = new ResizeObserver(resize);
    if (canvas.parentElement) ro.observe(canvas.parentElement);

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = Boolean(entry?.isIntersecting);
      },
      { threshold: 0.05 },
    );
    io.observe(canvas);

    raf = requestAnimationFrame(draw);

    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  return <canvas ref={ref} className="contact-aura" aria-hidden="true" />;
}
