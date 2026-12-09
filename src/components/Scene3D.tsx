"use client";

import { useEffect, useRef } from "react";

const shapes = [
  { className: "orb orb-a", delay: 0 },
  { className: "orb orb-b", delay: 0.4 },
  { className: "orb orb-c", delay: 0.8 },
  { className: "orb orb-d", delay: 1.1 },
  { className: "slab slab-a", delay: 0.2 },
  { className: "slab slab-b", delay: 0.6 },
  { className: "slab slab-c", delay: 1.0 },
  { className: "ring ring-a", delay: 0.3 },
  { className: "ring ring-b", delay: 0.9 },
];

export function Scene3D() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;

    const onMove = (event: PointerEvent) => {
      const { innerWidth: w, innerHeight: h } = window;
      const x = (event.clientX / w - 0.5) * 2;
      const y = (event.clientY / h - 0.5) * 2;
      const sx = x.toFixed(3);
      const sy = y.toFixed(3);
      root.style.setProperty("--mx", sx);
      root.style.setProperty("--my", sy);
      document.documentElement.style.setProperty("--mx", sx);
      document.documentElement.style.setProperty("--my", sy);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  return (
    <div className="scene3d" ref={ref} aria-hidden="true">
      <div className="scene3d-depth">
        {shapes.map((shape) => (
          <span
            key={shape.className}
            className={shape.className}
            style={{ animationDelay: `${shape.delay}s` }}
          />
        ))}
      </div>
    </div>
  );
}
