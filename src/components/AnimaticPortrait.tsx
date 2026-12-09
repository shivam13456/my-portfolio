"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { person } from "@/lib/content";

gsap.registerPlugin(ScrollTrigger);

const COLS = 8;
const ROWS = 10;
const TILES = COLS * ROWS;

export function AnimaticPortrait() {
  const rootRef = useRef<HTMLElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const grid = gridRef.current;
    if (!root || !grid) return;

    const tiles = Array.from(grid.querySelectorAll<HTMLElement>(".tile"));
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduce) {
      root.classList.add("portrait-ready");
      gsap.set(tiles, { clearProps: "all", opacity: 1 });
      return;
    }

    let explode = 0;

    tiles.forEach((tile, i) => {
      const col = i % COLS;
      const row = Math.floor(i / COLS);
      const nx = col / (COLS - 1) - 0.5;
      const ny = row / (ROWS - 1) - 0.5;
      gsap.set(tile, {
        x: nx * 280 + gsap.utils.random(-80, 80),
        y: ny * 340 + gsap.utils.random(-100, 100),
        z: gsap.utils.random(180, 520),
        rotateX: gsap.utils.random(-120, 120),
        rotateY: gsap.utils.random(-160, 160),
        rotateZ: gsap.utils.random(-40, 40),
        scale: gsap.utils.random(0.35, 0.85),
        opacity: 0,
      });
    });

    const ctx = gsap.context(() => {
      const intro = gsap.timeline({
        defaults: { ease: "elastic.out(1, 0.55)" },
        onComplete: () => root.classList.add("portrait-ready"),
      });

      tiles.forEach((tile, i) => {
        const dist =
          Math.abs((i % COLS) - (COLS - 1) / 2) + Math.abs(Math.floor(i / COLS) - (ROWS - 1) / 2);
        intro.to(
          tile,
          {
            x: 0,
            y: 0,
            z: ((i % 5) - 2) * 4,
            rotateX: ((i % 3) - 1) * 2,
            rotateY: ((i % 4) - 1.5) * 2.5,
            rotateZ: 0,
            scale: 1,
            opacity: 1,
            duration: 1.45,
          },
          dist * 0.028,
        );
      });

      ScrollTrigger.create({
        trigger: ".hero",
        start: "top top",
        end: "bottom top",
        scrub: 0.55,
        onUpdate: (self) => {
          explode = self.progress;
          root.style.setProperty("--explode", explode.toFixed(3));
          root.classList.toggle("is-exploding", explode > 0.02);
          // Ramp hard so tiles clearly fly out by mid-scroll
          const burst = Math.min(1, explode * 2.4);
          tiles.forEach((tile, i) => {
            const col = i % COLS;
            const row = Math.floor(i / COLS);
            const nx = col / (COLS - 1) - 0.5;
            const ny = row / (ROWS - 1) - 0.5;
            const dist = Math.hypot(nx, ny) + 0.12;
            const spin = ((i * 37) % 11) - 5;
            const restZ = ((i % 5) - 2) * 4;
            gsap.set(tile, {
              x: nx * 460 * burst + spin * 8 * burst,
              y: ny * 520 * burst + explode * 120,
              z: restZ + dist * 560 * burst,
              rotateX: ((i % 3) - 1) * 2 + ny * -160 * burst + spin * 8 * burst,
              rotateY: ((i % 4) - 1.5) * 2.5 + nx * 180 * burst,
              rotateZ: spin * 18 * burst,
              scale: 1 - burst * 0.22,
              opacity: 1 - burst * 0.35,
            });
          });
        },
      });
    }, root);

    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

    const onMove = (event: PointerEvent) => {
      if (!root.classList.contains("portrait-ready") || explode > 0.12) return;
      const rect = grid.getBoundingClientRect();
      const mx = ((event.clientX - rect.left) / rect.width) * COLS - 0.5;
      const my = ((event.clientY - rect.top) / rect.height) * ROWS - 0.5;

      tiles.forEach((tile, i) => {
        const col = i % COLS;
        const row = Math.floor(i / COLS);
        const dx = col - mx;
        const dy = row - my;
        const d = Math.hypot(dx, dy) + 0.001;
        const force = Math.max(0, 1.65 - d * 0.55);
        gsap.to(tile, {
          x: (dx / d) * force * 16,
          y: (dy / d) * force * 16,
          z: force * 48,
          rotateY: (dx / d) * force * 20,
          rotateX: -(dy / d) * force * 16,
          duration: 0.4,
          ease: "power3.out",
          overwrite: "auto",
        });
      });
    };

    const restTile = (i: number) => ({
      x: 0,
      y: 0,
      z: ((i % 5) - 2) * 4,
      rotateX: ((i % 3) - 1) * 2,
      rotateY: ((i % 4) - 1.5) * 2.5,
      rotateZ: 0,
    });

    const onLeave = () => {
      if (explode > 0.12) return;
      tiles.forEach((tile, i) => {
        gsap.to(tile, {
          ...restTile(i),
          duration: 0.75,
          ease: "elastic.out(1, 0.55)",
          delay: (Math.abs((i % COLS) - COLS / 2) + Math.abs(Math.floor(i / COLS) - ROWS / 2)) * 0.008,
          overwrite: "auto",
        });
      });
    };

    if (fine) {
      root.addEventListener("pointermove", onMove);
      root.addEventListener("pointerleave", onLeave);
    }

    return () => {
      ctx.revert();
      if (fine) {
        root.removeEventListener("pointermove", onMove);
        root.removeEventListener("pointerleave", onLeave);
      }
    };
  }, []);

  const src = person.hasPortrait ? "/portrait.jpg" : "";

  return (
    <figure className="portrait animatic-portrait" ref={rootRef}>
      <div className="portrait-depth">
        <div className="frame-glow" aria-hidden="true" />
        <div
          className="tile-grid"
          ref={gridRef}
          role="img"
          aria-label={person.name}
          style={{ ["--cols" as string]: COLS, ["--rows" as string]: ROWS }}
        >
          {Array.from({ length: TILES }).map((_, i) => {
            const col = i % COLS;
            const row = Math.floor(i / COLS);
            const x = (col / (COLS - 1)) * 100;
            const y = (row / (ROWS - 1)) * 100;
            return (
              <span
                key={i}
                className="tile"
                style={
                  src
                    ? {
                        backgroundImage: `url(${src})`,
                        backgroundPosition: `${x}% ${y}%`,
                        backgroundSize: `${COLS * 100}% ${ROWS * 100}%`,
                      }
                    : undefined
                }
              >
                {!src ? <span className="tile-mono">ST</span> : null}
              </span>
            );
          })}
        </div>
        <div className="portrait-rim" aria-hidden="true" />
      </div>
      <figcaption className="caption">
        <span>Animatic</span>
        <span>{person.name}</span>
      </figcaption>
    </figure>
  );
}
