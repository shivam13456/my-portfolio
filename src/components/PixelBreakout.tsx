"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
} from "react";

const EMPTY = 0;
const SOLID = 1;
const CLEARED = 2;
const LETTER_W = 5;
const LETTER_H = 7;
const LETTER_GAP = 1;
const LINE_GAP = 3;
const REGROW_DELAY = 1.4;

const GLYPHS: Record<string, string> = {
  A: ".###./#...#/#...#/#####/#...#/#...#/#...#",
  B: "####./#...#/#...#/####./#...#/#...#/####.",
  C: ".####/#..../#..../#..../#..../#..../.####",
  D: "####./#...#/#...#/#...#/#...#/#...#/####.",
  E: "#####/#..../#..../####./#..../#..../#####",
  F: "#####/#..../#..../####./#..../#..../#....",
  G: ".###./#...#/#..../#..##/#...#/#...#/.###.",
  H: "#...#/#...#/#...#/#####/#...#/#...#/#...#",
  I: "#####/..#../..#../..#../..#../..#../#####",
  J: "..###/...#./...#./...#./...#./#..#./.##..",
  K: "#...#/#..#./#.#../##.../#.#../#..#./#...#",
  L: "#..../#..../#..../#..../#..../#..../#####",
  M: "#...#/##.##/#.#.#/#...#/#...#/#...#/#...#",
  N: "#...#/##..#/#.#.#/#..##/#...#/#...#/#...#",
  O: ".###./#...#/#...#/#...#/#...#/#...#/.###.",
  P: "####./#...#/#...#/####./#..../#..../#....",
  Q: ".###./#...#/#...#/#...#/#.#.#/#..#./.##.#",
  R: "####./#...#/#...#/####./#.#../#..#./#...#",
  S: ".####/#..../#..../.###./....#/....#/####.",
  T: "#####/..#../..#../..#../..#../..#../..#..",
  U: "#...#/#...#/#...#/#...#/#...#/#...#/.###.",
  V: "#...#/#...#/#...#/#...#/#...#/.#.#./..#..",
  W: "#...#/#...#/#...#/#...#/#.#.#/##.##/#...#",
  X: "#...#/#...#/.#.#./..#../.#.#./#...#/#...#",
  Y: "#...#/#...#/.#.#./..#../..#../..#../..#..",
  Z: "#####/....#/...#./..#../.#.../#..../#####",
  " ": "...../...../...../...../...../...../.....",
  "-": "...../...../...../#####/...../...../.....",
  ".": "...../...../...../...../...../.##../.##..",
  "!": "..#../..#../..#../..#../..#../...../..#..",
};

type Phase = "idle" | "attract" | "playing" | "won" | "over";

type GameState = {
  width: number;
  height: number;
  cell: number;
  cols: number;
  rows: number;
  grid: Uint8Array;
  standing: number;
  ox: number;
  oy: number;
  gap: number;
  accent: string;
  layer: HTMLCanvasElement;
  layerCtx: CanvasRenderingContext2D;
  layerDirty: boolean;
  radius: number;
  paddle: { x: number; w: number; h: number; y: number };
  ball: { x: number; y: number; vx: number; vy: number };
  baseSpeed: number;
  serving: boolean;
  serveDelay: number;
  lives: number;
  phase: Phase;
  clock: number;
  regrow: { cell: number; at: number }[];
  last: number;
  acc: number;
};

function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n));
}

function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function lineWidth(line: string) {
  return Math.max(0, line.length * (LETTER_W + 1) - LETTER_GAP);
}

function textBounds(lines: string[]) {
  return {
    w: Math.max(1, ...lines.map(lineWidth)),
    h: lines.length * LETTER_H + (lines.length - 1) * LINE_GAP,
  };
}

function buildGrid(lines: string[], cols: number, rows: number, topRatio: number) {
  const grid = new Uint8Array(cols * rows);
  const bounds = textBounds(lines);
  const startY = Math.max(0, Math.round(rows * topRatio - bounds.h / 2));

  lines.forEach((line, lineIndex) => {
    const startX = Math.round((cols - lineWidth(line)) / 2);
    const y0 = startY + lineIndex * (LETTER_H + LINE_GAP);

    Array.from(line.toUpperCase()).forEach((ch, charIndex) => {
      const glyph = GLYPHS[ch];
      if (!glyph) return;
      const x0 = startX + charIndex * (LETTER_W + 1);
      glyph.split("/").forEach((row, ry) => {
        for (let rx = 0; rx < LETTER_W; rx++) {
          if (row[rx] !== "#") continue;
          const x = x0 + rx;
          const y = y0 + ry;
          if (x < 0 || x >= cols || y < 0 || y >= rows) continue;
          grid[y * cols + x] = SOLID;
        }
      });
    });
  });

  return grid;
}

type Api = {
  launch: () => void;
  movePaddleTo: (x: number) => void;
  nudgePaddle: (dx: number) => void;
};

type Props = {
  lines?: string[];
  caption?: string;
  startingLives?: number;
  autoPlay?: boolean;
  speed?: number;
  className?: string;
  panelClassName?: string;
};

export function PixelBreakout({
  lines = ["Hello", "World"],
  caption,
  startingLives = 3,
  autoPlay = true,
  speed = 1,
  className = "",
  panelClassName = "",
}: Props) {
  const shellRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const apiRef = useRef<Api | null>(null);
  const stateRef = useRef<GameState | null>(null);
  const linesKey = lines.join("\n");
  const linesRef = useRef(lines);
  const [phase, setPhase] = useState<Phase>("idle");
  const [lives, setLives] = useState(startingLives);

  useEffect(() => {
    linesRef.current = lines;
  }, [lines]);

  useEffect(() => {
    const shell = shellRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!shell || !canvas || !ctx) return;

    let raf = 0;
    let sizeKey = "";
    let visible = true;
    let pageVisible = true;

    const paintLayer = () => {
      const state = stateRef.current;
      if (!state) return;
      const { layerCtx, cell, gap, cols, rows, grid, ox, oy } = state;
      layerCtx.clearRect(0, 0, state.width, state.height);
      const size = cell - gap;
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const cellValue = grid[y * cols + x];
          if (cellValue === EMPTY) continue;
          layerCtx.fillStyle = cellValue === SOLID ? "#f2efe9" : "rgba(242,239,233,0.07)";
          layerCtx.fillRect(ox + x * cell, oy + y * cell, size, size);
        }
      }
      state.layerDirty = false;
    };

    const draw = () => {
      const state = stateRef.current;
      if (!state) return;
      if (state.layerDirty) paintLayer();
      ctx.clearRect(0, 0, state.width, state.height);
      ctx.drawImage(state.layer, 0, 0, state.width, state.height);
      if (state.phase !== "playing" && state.phase !== "attract") return;

      const { paddle, ball, radius } = state;
      ctx.fillStyle = state.accent;
      const px = paddle.x - paddle.w / 2;
      if (ctx.roundRect) {
        ctx.beginPath();
        ctx.roundRect(px, paddle.y, paddle.w, paddle.h, paddle.h / 2);
        ctx.fill();
      } else {
        ctx.fillRect(px, paddle.y, paddle.w, paddle.h);
      }
      ctx.beginPath();
      ctx.arc(ball.x, ball.y, radius, 0, Math.PI * 2);
      ctx.fill();
    };

    const hits = () => {
      const { ball, radius, cell, cols, rows, ox, oy, grid } = stateRef.current!;
      const x0 = Math.floor((ball.x - radius - ox) / cell);
      const x1 = Math.floor((ball.x + radius - ox) / cell);
      const y0 = Math.floor((ball.y - radius - oy) / cell);
      const y1 = Math.floor((ball.y + radius - oy) / cell);
      const cells: number[] = [];
      for (let y = Math.max(0, y0); y <= Math.min(rows - 1, y1); y++) {
        for (let x = Math.max(0, x0); x <= Math.min(cols - 1, x1); x++) {
          if (grid[y * cols + x] === SOLID) cells.push(y * cols + x);
        }
      }
      return cells;
    };

    const bounceAxis = (axis: "x" | "y", dt: number) => {
      const state = stateRef.current!;
      const { ball } = state;
      if (axis === "x") ball.x += ball.vx * dt;
      else ball.y += ball.vy * dt;
      const struck = hits();
      if (!struck.length) return;
      const attract = state.phase === "attract";
      struck.forEach((index) => {
        state.grid[index] = CLEARED;
        state.standing -= 1;
        if (attract) state.regrow.push({ cell: index, at: state.clock + REGROW_DELAY });
      });
      state.layerDirty = true;
      if (axis === "x") {
        ball.x -= ball.vx * dt;
        ball.vx = -ball.vx;
      } else {
        ball.y -= ball.vy * dt;
        ball.vy = -ball.vy;
      }
    };

    const serve = () => {
      const state = stateRef.current!;
      state.serving = true;
      state.serveDelay = 0.8;
      state.ball.vx = 0;
      state.ball.vy = 0;
    };

    const setGamePhase = (next: Phase) => {
      stateRef.current!.phase = next;
      setPhase(next);
    };

    const step = (dt: number) => {
      const state = stateRef.current!;
      const { ball, paddle, radius } = state;
      const attract = state.phase === "attract";

      state.clock += dt;
      while (state.regrow.length && state.regrow[0]!.at <= state.clock) {
        const { cell } = state.regrow.shift()!;
        if (state.grid[cell] === CLEARED) {
          state.grid[cell] = SOLID;
          state.standing += 1;
          state.layerDirty = true;
        }
      }

      if (attract && !state.serving) {
        paddle.x = clamp(paddle.x + (ball.x - paddle.x) * Math.min(1, dt * 7), paddle.w / 2, state.width - paddle.w / 2);
      }

      if (state.serving) {
        ball.x = paddle.x;
        ball.y = paddle.y - radius - 1;
        if (Number.isFinite(state.serveDelay)) {
          state.serveDelay -= dt;
          if (state.serveDelay <= 0) {
            state.serving = false;
            ball.vx = state.baseSpeed * 0.35 * (Math.random() < 0.5 ? -1 : 1);
            ball.vy = -state.baseSpeed;
          }
        }
        return;
      }

      bounceAxis("x", dt);
      bounceAxis("y", dt);

      if (ball.x - radius < 0) {
        ball.x = radius;
        ball.vx = Math.abs(ball.vx);
      }
      if (ball.x + radius > state.width) {
        ball.x = state.width - radius;
        ball.vx = -Math.abs(ball.vx);
      }
      if (ball.y - radius < 0) {
        ball.y = radius;
        ball.vy = Math.abs(ball.vy);
      }

      const onPaddle = Math.abs(ball.x - paddle.x) <= paddle.w / 2 + radius;
      const hitting =
        ball.vy > 0 && ball.y + radius >= paddle.y && ball.y - radius <= paddle.y + paddle.h;
      if (onPaddle && hitting) {
        const angle = clamp((ball.x - paddle.x) / (paddle.w / 2), -1, 1) * 1.05;
        const speedNow = Math.min(Math.hypot(ball.vx, ball.vy) * 1.008, state.baseSpeed * 1.45);
        ball.vx = Math.sin(angle) * speedNow;
        ball.vy = -Math.cos(angle) * speedNow;
        ball.y = paddle.y - radius - 0.5;
      }

      if (ball.y - radius > state.height) {
        if (attract) serve();
        else {
          state.lives -= 1;
          setLives(state.lives);
          if (state.lives <= 0) setGamePhase("over");
          else serve();
        }
      }

      if (!attract && state.standing === 0) setGamePhase("won");
    };

    const tick = 1 / 120;
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const state = stateRef.current;
      if (!state) return;
      const dt = state.last ? Math.min((now - state.last) / 1000, tick * 4) : 0;
      state.last = now;
      if (state.phase === "playing" || state.phase === "attract") {
        state.acc += dt;
        let steps = 0;
        while (state.acc >= tick && steps < 4) {
          step(tick);
          state.acc -= tick;
          steps += 1;
        }
        if (steps === 4) state.acc = 0;
      }
      draw();
    };

    const canRun = () => pageVisible && visible;
    const startLoop = () => {
      if (raf || !canRun()) return;
      if (stateRef.current) {
        stateRef.current.last = 0;
        stateRef.current.acc = 0;
      }
      raf = requestAnimationFrame(loop);
    };
    const stopLoop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };

    const rebuild = () => {
      const rect = shell.getBoundingClientRect();
      const width = Math.round(rect.width);
      const height = Math.round(rect.height);
      if (width < 40 || height < 40) return;
      sizeKey = `${width}x${height}`;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const attract = autoPlay && !prefersReducedMotion();
      const currentLines = linesRef.current;
      const bounds = textBounds(currentLines);
      const fit = Math.min((width * (width < 520 ? 0.94 : 0.88)) / bounds.w, (height * 0.56) / bounds.h);
      const snap = 1 / dpr;
      const cell = clamp(Math.floor(fit / snap) * snap, 4, 26);
      const cols = Math.floor(width / cell);
      const rows = Math.floor(height / cell);
      const grid = buildGrid(currentLines, cols, rows, clamp(0.3 + (height / width) * 0.12, 0.3, 0.44));
      let standing = 0;
      for (let i = 0; i < grid.length; i++) if (grid[i] === SOLID) standing += 1;

      const layer = document.createElement("canvas");
      layer.width = canvas.width;
      layer.height = canvas.height;
      const layerCtx = layer.getContext("2d")!;
      layerCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const accent =
        getComputedStyle(shell).getPropertyValue("--breakout-accent").trim() ||
        getComputedStyle(document.documentElement).getPropertyValue("--cta").trim() ||
        "#ff6b3d";

      stateRef.current = {
        width,
        height,
        cell,
        cols,
        rows,
        grid,
        standing,
        ox: (width - cols * cell) / 2,
        oy: (height - rows * cell) / 2,
        gap: Math.max(1, Math.round(cell * 0.22)),
        accent,
        layer,
        layerCtx,
        layerDirty: true,
        radius: clamp(cell * 0.5, 4, 9),
        paddle: {
          x: width / 2,
          w: clamp(width * 0.26, 64, 200),
          h: clamp(cell * 0.8, 5, 14),
          y: height - Math.max(26, cell * 2.4),
        },
        ball: { x: width / 2, y: 0, vx: 0, vy: 0 },
        baseSpeed: clamp(height * 0.46, 150, 420) * speed,
        serving: true,
        serveDelay: attract ? 0.6 : Number.POSITIVE_INFINITY,
        lives: startingLives,
        phase: attract ? "attract" : "idle",
        clock: 0,
        regrow: [],
        last: 0,
        acc: 0,
      };

      setPhase(attract ? "attract" : "idle");
      setLives(startingLives);
      draw();
    };

    apiRef.current = {
      launch: () => {
        let state = stateRef.current;
        if (!state) return;
        if (state.phase !== "playing") {
          rebuild();
          state = stateRef.current!;
        }
        state.phase = "playing";
        setPhase("playing");
        if (state.serving) {
          state.ball.x = state.paddle.x;
          state.ball.y = state.paddle.y - state.radius - 1;
          state.serving = false;
          state.serveDelay = Number.POSITIVE_INFINITY;
          state.ball.vx = state.baseSpeed * 0.35;
          state.ball.vy = -state.baseSpeed;
        }
        startLoop();
      },
      movePaddleTo: (x) => {
        const state = stateRef.current;
        if (!state) return;
        state.paddle.x = clamp(x, state.paddle.w / 2, state.width - state.paddle.w / 2);
      },
      nudgePaddle: (dx) => {
        const state = stateRef.current;
        if (!state) return;
        state.paddle.x = clamp(state.paddle.x + dx, state.paddle.w / 2, state.width - state.paddle.w / 2);
      },
    };

    rebuild();
    startLoop();

    let resizeTimer = 0;
    const ro = new ResizeObserver(() => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        const rect = shell.getBoundingClientRect();
        const next = `${Math.round(rect.width)}x${Math.round(rect.height)}`;
        if (next !== sizeKey) rebuild();
      }, 180);
    });
    ro.observe(shell);

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = Boolean(entry?.isIntersecting);
        if (canRun()) startLoop();
        else stopLoop();
      },
      { threshold: 0.01 },
    );
    io.observe(shell);

    const onVisibility = () => {
      pageVisible = document.visibilityState === "visible";
      if (canRun()) startLoop();
      else stopLoop();
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      stopLoop();
      window.clearTimeout(resizeTimer);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      apiRef.current = null;
      stateRef.current = null;
    };
  }, [autoPlay, linesKey, speed, startingLives]);

  const tryLaunchFromAttract = useCallback(() => {
    if (stateRef.current?.phase === "attract") {
      apiRef.current?.launch();
      return true;
    }
    return false;
  }, []);

  const onPointerMove = useCallback(
    (event: PointerEvent<HTMLDivElement>) => {
      const shell = shellRef.current;
      if (!shell) return;
      tryLaunchFromAttract();
      apiRef.current?.movePaddleTo(event.clientX - shell.getBoundingClientRect().left);
    },
    [tryLaunchFromAttract],
  );

  const onKeyDown = useCallback(
    (event: KeyboardEvent<HTMLDivElement>) => {
      const step = (stateRef.current?.cell ?? 8) * 4;
      if (event.key === "ArrowLeft") {
        tryLaunchFromAttract();
        apiRef.current?.nudgePaddle(-step);
        event.preventDefault();
      } else if (event.key === "ArrowRight") {
        tryLaunchFromAttract();
        apiRef.current?.nudgePaddle(step);
        event.preventDefault();
      } else if (event.key === " " || event.key === "Enter") {
        apiRef.current?.launch();
        event.preventDefault();
      }
    },
    [tryLaunchFromAttract],
  );

  const status =
    phase === "won" ? "Cleared" : phase === "over" ? "Out of balls" : phase === "playing" ? "Playing" : "Ready";

  const shellStyle = {
    ["--breakout-accent" as string]: "var(--cta)",
  } as CSSProperties;

  return (
    <div className={`breakout ${className}`.trim()}>
      {caption ? <p className="breakout-caption">{caption}</p> : null}
      <div
        ref={shellRef}
        role="application"
        aria-roledescription="brick breaker"
        aria-label={`${lines.join(" ")} — a playable headline. Arrow keys move the paddle, space launches the ball.`}
        tabIndex={0}
        onPointerMove={onPointerMove}
        onPointerDown={() => apiRef.current?.launch()}
        onKeyDown={onKeyDown}
        style={{ ...shellStyle, touchAction: phase === "playing" ? "none" : "auto" }}
        className={`breakout-panel ${panelClassName} ${phase === "playing" ? "is-playing" : ""}`.trim()}
      >
        <canvas ref={canvasRef} aria-hidden="true" className="breakout-canvas" />
        <h2 className="sr-only">{lines.join(" ")}</h2>
        <p aria-live="polite" className="sr-only">
          {status}
        </p>

        {phase === "playing" ? (
          <div className="breakout-lives" aria-hidden="true">
            {Array.from({ length: startingLives }).map((_, index) => (
              <span key={index} className={index < lives ? "is-on" : ""} />
            ))}
          </div>
        ) : null}

        {phase !== "playing" ? (
          <div className="breakout-hud">
            {phase === "over" || phase === "won" ? (
              <span className={`breakout-status${phase === "won" ? " is-win" : ""}`}>{status}</span>
            ) : null}
            <button
              type="button"
              className="breakout-play"
              onClick={(event) => {
                event.stopPropagation();
                apiRef.current?.launch();
              }}
            >
              {phase === "over" || phase === "won" ? "Again" : "Play"}
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}
