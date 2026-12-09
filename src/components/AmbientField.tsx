"use client";

import { useEffect, useRef } from "react";

type Speck = {
  x: number;
  y: number;
  z: number;
  r: number;
  vx: number;
  vy: number;
  a: number;
  hue: number;
};

/** Soft drifting dust across the whole page — matches the reference starfield feel. */
export function AmbientField() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let dead = false;
    let w = 0;
    let h = 0;
    let dpr = 1;
    let raf = 0;
    let specks: Speck[] = [];
    let t = 0;

    const seed = () => {
      const count = Math.min(90, Math.max(36, Math.round((w * h) / 22000)));
      specks = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        z: 0.25 + Math.random() * 0.75,
        r: 0.6 + Math.random() * 1.8,
        vx: (Math.random() - 0.5) * 0.18,
        vy: -0.05 - Math.random() * 0.22,
        a: 0.12 + Math.random() * 0.45,
        hue: Math.random() > 0.82 ? 1 : 0,
      }));
    };

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seed();
    };

    const draw = () => {
      if (dead) return;
      t += 0.016;
      ctx.clearRect(0, 0, w, h);

      for (const s of specks) {
        if (!reduce) {
          s.x += s.vx * s.z + Math.sin(t * 0.4 + s.y * 0.01) * 0.08;
          s.y += s.vy * s.z;
          if (s.y < -8) {
            s.y = h + 8;
            s.x = Math.random() * w;
          }
          if (s.x < -8) s.x = w + 8;
          if (s.x > w + 8) s.x = -8;
        }

        const pulse = 0.75 + 0.25 * Math.sin(t * 1.4 + s.x * 0.02);
        const alpha = s.a * pulse * (0.35 + 0.65 * s.z);
        ctx.beginPath();
        ctx.fillStyle =
          s.hue > 0.5
            ? `rgba(255, 107, 61, ${alpha * 0.55})`
            : `rgba(242, 239, 233, ${alpha})`;
        ctx.arc(s.x, s.y, s.r * s.z, 0, Math.PI * 2);
        ctx.fill();
      }

      raf = requestAnimationFrame(draw);
    };

    resize();
    if (reduce) {
      // one static frame
      draw();
      cancelAnimationFrame(raf);
    } else {
      raf = requestAnimationFrame(draw);
    }

    window.addEventListener("resize", resize, { passive: true });
    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return <canvas ref={ref} className="ambient-field" aria-hidden="true" />;
}
