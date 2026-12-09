"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";

const ATLAS_W = 1024;
const ATLAS_H = 640;
const WIN_PX = 56;
/** Match reference density, soft-capped for smoother frames. */
const DUST_RATIO = 0.07;
const MAX_PARTICLES = 6200;
const cellPitch = (w: number) => Math.min(6, Math.max(3.5, w / 200));

const VERT = `#version 300 es
precision highp float;
in vec2 aHome;
in vec3 aAir;
in vec4 aInfo;
in vec3 aCell;
uniform vec2 uRes;
uniform vec4 uRect;
uniform float uCell;
uniform float uDpr;
uniform float uTime;
uniform float uReveal;
uniform float uScatter;
uniform vec2 uMouse;
out vec2 vCell;
out float vBright;
out float vLand;
out float vAlpha;
out float vPhase;
float inOut(float t){return t<0.5?4.0*t*t*t:1.0-pow(-2.0*t+2.0,3.0)/2.0;}
void main(){
  float bright=aInfo.x;
  float delay=aInfo.y;
  float dur=aInfo.z;
  float phase=aInfo.w;
  float depth=aAir.z;
  bool dust=aCell.z>0.5;
  vec2 drift=vec2(sin(uTime*0.31+phase*6.283),cos(uTime*0.23+phase*9.1))*(6.0+22.0*(1.0-depth));
  vec2 air=aAir.xy*uRes+drift;
  vec2 home=uRect.xy+aHome*uRect.zw;
  float appear=smoothstep(0.0,0.8,uReveal-delay*0.35);
  float fly=dust?0.0:clamp((uReveal-delay)/dur,0.0,1.0);
  float e=inOut(fly);
  float q=clamp(uScatter*1.7-phase*0.7,0.0,1.0);
  q=q*q;
  float k=e*(1.0-q);
  vec2 pos=mix(air,home,k);
  vec2 d=home-air;
  pos+=vec2(-d.y,d.x)*0.18*sin(3.14159*k)*(phase-0.5);
  vec2 m=pos-uMouse;
  float ml=length(m);
  pos+=(ml>0.001?m/ml:vec2(0.0))*smoothstep(110.0,0.0,ml)*16.0*k;
  float land=smoothstep(0.55,1.0,k);
  float speck=mix(2.2,0.9,depth);
  float tile=uCell*(0.25+0.7*bright);
  float size=mix(speck,tile,land);
  float dustA=dust?mix(0.55,0.22,smoothstep(2.0,4.0,uReveal)):1.0;
  vAlpha=appear*mix(0.25+0.55*(1.0-depth),1.0,land)*dustA;
  vBright=bright;
  vLand=land;
  vCell=aCell.xy;
  vPhase=phase;
  vec2 clip=pos/uRes*2.0-1.0;
  gl_Position=vec4(clip.x,-clip.y,0.0,1.0);
  gl_PointSize=max(size*uDpr,1.0);
}
`;

const FRAG = `#version 300 es
precision highp float;
uniform sampler2D uAtlas;
uniform vec2 uWin;
uniform float uTime;
in vec2 vCell;
in float vBright;
in float vLand;
in float vAlpha;
in float vPhase;
out vec4 outColor;
void main(){
  vec3 c=texture(uAtlas,vCell+gl_PointCoord*uWin).rgb;
  float peak=max(max(c.r,c.g),max(c.b,0.06));
  vec3 hue=c/peak;
  vec3 tile=mix(hue,min(c*1.8,1.0),0.35);
  tile=mix(tile,vec3(1.0),0.15);
  float twinkle=0.9+0.1*sin(uTime*1.6+vPhase*47.0);
  tile*=(0.1+0.95*vBright)*twinkle;
  vec3 speck=vec3(0.9,0.92,1.0);
  vec3 rgb=mix(speck,tile,vLand);
  outColor=vec4(rgb*vAlpha,vAlpha);
}
`;

function compile(gl: WebGL2RenderingContext, type: number, src: string) {
  const sh = gl.createShader(type);
  if (!sh) throw new Error("shader");
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    throw new Error(gl.getShaderInfoLog(sh) || "compile");
  }
  return sh;
}

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.decoding = "async";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function smoothstep(edge0: number, edge1: number, x: number) {
  const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

const ATLAS_CROPS: [number, number, number, number][] = [
  [0.26, 0.17, 0.48, 0.37],
  [0.53, 0.08, 0.15, 0.55],
  [0.4, 0.14, 0.16, 0.72],
  [0.2, 0.22, 0.4, 0.4],
];

const ATLAS_SRCS = ["/atlas/a.jpg", "/atlas/b.jpg", "/atlas/c.jpg", "/atlas/d.jpg"];

/** Four screenshot panels — same atlas layout as the reference. */
async function buildAtlas() {
  const canvas = document.createElement("canvas");
  canvas.width = ATLAS_W;
  canvas.height = ATLAS_H;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("2d");

  const hw = ATLAS_W / 2;
  const hh = ATLAS_H / 2;

  try {
    const imgs = await Promise.all(ATLAS_SRCS.map(loadImage));
    imgs.slice(0, 4).forEach((img, i) => {
      const [sx, sy, sw, sh] = ATLAS_CROPS[i] ?? [0, 0, 1, 1];
      const dx = (i % 2) * hw;
      const dy = Math.floor(i / 2) * hh;
      ctx.drawImage(
        img,
        sx * img.naturalWidth,
        sy * img.naturalHeight,
        sw * img.naturalWidth,
        sh * img.naturalHeight,
        dx,
        dy,
        hw,
        hh,
      );
    });
  } catch {
    // Procedural fallback if thumbs missing
    const panels = ["#111827", "#0f172a", "#111111", "#171717"];
    const accents = ["#93c5fd", "#fb7185", "#34d399", "#fbbf24"];
    panels.forEach((bg, i) => {
      const dx = (i % 2) * hw;
      const dy = Math.floor(i / 2) * hh;
      ctx.fillStyle = bg;
      ctx.fillRect(dx, dy, hw, hh);
      for (let n = 0; n < 20; n++) {
        ctx.fillStyle = accents[n % accents.length];
        ctx.globalAlpha = 0.45 + Math.random() * 0.4;
        ctx.fillRect(dx + 20 + Math.random() * (hw - 60), dy + 20 + Math.random() * (hh - 60), 40 + Math.random() * 120, 8 + Math.random() * 40);
      }
      ctx.globalAlpha = 1;
    });
  }

  return canvas;
}

type ParticleData = {
  settle: number;
  cell: number;
  count: number;
  home: Float32Array;
  air: Float32Array;
  info: Float32Array;
  cellAttr: Float32Array;
};

function buildParticles(img: HTMLImageElement, anchorW: number, visibleFrac: number): ParticleData {
  const cell = cellPitch(anchorW);
  const cols = Math.max(20, Math.round(anchorW / cell));
  const rows = Math.round((cols * img.naturalHeight) / img.naturalWidth);
  const sample = document.createElement("canvas");
  sample.width = cols;
  sample.height = rows;
  const sctx = sample.getContext("2d", { willReadFrequently: true });
  if (!sctx) throw new Error("2d");
  sctx.imageSmoothingQuality = "high";
  sctx.drawImage(img, 0, 0, cols, rows);
  const data = sctx.getImageData(0, 0, cols, rows).data;

  const home: number[] = [];
  const air: number[] = [];
  const info: number[] = [];
  const cellAttr: number[] = [];
  const winU = WIN_PX / ATLAS_W;
  const winV = WIN_PX / ATLAS_H;
  let settle = 0;

  const push = (u: number, v: number, bright: number, dust: boolean) => {
    home.push(u, v);
    air.push(Math.random() * 1.2 - 0.1, Math.random() * 1.2 - 0.1, Math.random());
    const delay = 0.35 + Math.random() * 1 + v * 0.45;
    const dur = 1.35 + Math.random() * 0.55;
    if (!dust) settle = Math.max(settle, delay + dur);
    info.push(bright, delay, dur, Math.random());
    cellAttr.push(Math.random() * (1 - winU), Math.random() * (1 - winV), dust ? 1 : 0);
  };

  const lum = new Float32Array(cols * rows);
  for (let i = 0; i < cols * rows; i++) {
    const t = i * 4;
    lum[i] =
      ((0.2126 * data[t] + 0.7152 * data[t + 1] + 0.0722 * data[t + 2]) / 255) *
      (data[t + 3] / 255);
  }

  const sorted = Array.from(lum).filter((v) => v >= 0.035).sort((a, b) => a - b);
  const lo = sorted[Math.floor(sorted.length * 0.02)] ?? 0;
  const hi = sorted[Math.floor(sorted.length * 0.97)] ?? 1;
  const rowLimit = Math.min(rows, Math.ceil(rows * visibleFrac));

  for (let y = 0; y < rowLimit; y++) {
    for (let x = 0; x < cols; x++) {
      const n = lum[y * cols + x];
      if (n < 0.035 || (n < 0.08 && Math.random() < 0.45)) continue;
      const remapped = Math.min(1, Math.max(0, (n - lo) / (hi - lo || 1)));
      // Keep a higher floor so dark hair/jacket still read on black
      const bright = Math.max(0.18, 0.15 * remapped + 0.85 * smoothstep(0.08, 0.5, remapped));
      push((x + 0.5) / cols, (y + 0.5) / rows, bright, false);
    }
  }

  // Cap density for smooth 60fps — keep face, thin the rest
  let tileCount = home.length / 2;
  if (tileCount > MAX_PARTICLES) {
    const keep = Math.floor((MAX_PARTICLES / tileCount) * tileCount);
    const stride = tileCount / keep;
    const h2: number[] = [];
    const a2: number[] = [];
    const i2: number[] = [];
    const c2: number[] = [];
    for (let i = 0; i < keep; i++) {
      const idx = Math.floor(i * stride);
      h2.push(home[idx * 2], home[idx * 2 + 1]);
      a2.push(air[idx * 3], air[idx * 3 + 1], air[idx * 3 + 2]);
      i2.push(info[idx * 4], info[idx * 4 + 1], info[idx * 4 + 2], info[idx * 4 + 3]);
      c2.push(cellAttr[idx * 3], cellAttr[idx * 3 + 1], cellAttr[idx * 3 + 2]);
    }
    home.length = 0;
    air.length = 0;
    info.length = 0;
    cellAttr.length = 0;
    home.push(...h2);
    air.push(...a2);
    info.push(...i2);
    cellAttr.push(...c2);
    tileCount = home.length / 2;
  }

  for (let i = 0; i < Math.round(tileCount * DUST_RATIO); i++) {
    push(0.5, 0.5, 0.3, true);
  }

  return {
    settle,
    cell,
    count: home.length / 2,
    home: new Float32Array(home),
    air: new Float32Array(air),
    info: new Float32Array(info),
    cellAttr: new Float32Array(cellAttr),
  };
}

type Props = {
  src: string;
  alt: string;
  anchorRef: React.RefObject<HTMLElement | null>;
  play: boolean;
};

export function ParticlePortrait({ src, alt, anchorRef, play }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const playAtRef = useRef<number | null>(null);
  const wakeRef = useRef<() => void>(() => {});

  useEffect(() => {
    if (play && playAtRef.current === null) {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      playAtRef.current = performance.now() / 1000 - (reduce ? 100 : 0);
    }
    if (play) wakeRef.current();
  }, [play]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const anchor = anchorRef.current;
    if (!canvas || !anchor) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    const gl = canvas.getContext("webgl2", {
      alpha: true,
      premultipliedAlpha: true,
      antialias: false,
      // Keep last frame when we throttle the ticker — otherwise canvas goes black
      preserveDrawingBuffer: true,
      powerPreference: "high-performance",
    });

    const fallback = () => {
      anchor.style.visibility = "visible";
      canvas.style.display = "none";
    };

    if (!gl) {
      fallback();
      return;
    }

    let dead = false;
    let intersecting = true;
    let playing = false;
    let count = 0;
    let cell = 6;
    let settle = 0;
    let lastAnchorW = -1;
    let portrait: HTMLImageElement | null = null;
    const boot = performance.now() / 1000;
    const mouse = { x: -9999, y: -9999, tx: -9999, ty: -9999 };

    let program: WebGLProgram | null = null;
    let vao: WebGLVertexArrayObject | null = null;
    let buffers: WebGLBuffer[] = [];
    let locs: Record<string, WebGLUniformLocation | null> = {};
    let atlasTex: WebGLTexture | null = null;

    const setState = (name: string) => {
      if (canvas.dataset.state !== name) canvas.dataset.state = name;
    };
    setState("idle");

    try {
      program = gl.createProgram();
      if (!program) throw new Error("program");
      gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, VERT));
      gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, FRAG));
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        throw new Error(gl.getProgramInfoLog(program) || "link");
      }
    } catch (err) {
      console.error(err);
      fallback();
      return;
    }

    gl.useProgram(program);
    const get = (name: string) => gl.getUniformLocation(program!, name);
    locs = {
      res: get("uRes"),
      rect: get("uRect"),
      cell: get("uCell"),
      dpr: get("uDpr"),
      time: get("uTime"),
      reveal: get("uReveal"),
      scatter: get("uScatter"),
      mouse: get("uMouse"),
      atlas: get("uAtlas"),
      win: get("uWin"),
    };

    vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    buffers = ["aHome", "aAir", "aInfo", "aCell"].map((name, i) => {
      const buf = gl.createBuffer()!;
      const loc = gl.getAttribLocation(program!, name);
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, [2, 3, 4, 3][i], gl.FLOAT, false, 0, 0);
      return buf;
    });

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.uniform2f(locs.win, WIN_PX / ATLAS_W, WIN_PX / ATLAS_H);

    const uploadParticles = () => {
      if (!portrait) return;
      const a = anchor.getBoundingClientRect();
      const aw = a.width;
      if (aw < 10 || Math.abs(aw - lastAnchorW) < 1) return;
      lastAnchorW = aw;
      const c = canvas.getBoundingClientRect();
      const visible = Math.max(0, Math.min(1, (c.bottom - a.top) / a.height));
      const built = buildParticles(portrait, aw, visible);
      count = built.count;
      cell = built.cell;
      settle = built.settle;
      [built.home, built.air, built.info, built.cellAttr].forEach((arr, i) => {
        gl.bindBuffer(gl.ARRAY_BUFFER, buffers[i]);
        gl.bufferData(gl.ARRAY_BUFFER, arr, gl.STATIC_DRAW);
      });
    };

    let cssW = 0;
    let cssH = 0;
    let canvasTop = 0;
    let canvasLeft = 0;
    let dpr = 1;
    let anchorBox = { left: 0, top: 0, width: 0, height: 0 };
    let scatter = 0;
    let idleFrames = 0;

    const measure = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1);
      const box = canvas.getBoundingClientRect();
      cssW = box.width;
      cssH = box.height;
      canvasTop = box.top;
      canvasLeft = box.left;
      const bw = Math.round(cssW * dpr);
      const bh = Math.round(cssH * dpr);
      if (canvas.width !== bw || canvas.height !== bh) {
        canvas.width = bw;
        canvas.height = bh;
      }
      const a = anchor.getBoundingClientRect();
      anchorBox = { left: a.left, top: a.top, width: a.width, height: a.height };
      scatter = reduce ? 0 : Math.min(1, Math.max(0, -canvasTop / (cssH * 0.7 || 1)));
      uploadParticles();
    };

    const playTicker = (on: boolean) => {
      if (on === playing) return;
      playing = on;
      if (on) gsap.ticker.add(frame);
      else gsap.ticker.remove(frame);
    };

    const wake = () => {
      idleFrames = 0;
      if (intersecting && count > 0 && playAtRef.current !== null) playTicker(true);
    };
    wakeRef.current = wake;

    const onScroll = () => {
      canvasTop = canvas.getBoundingClientRect().top;
      scatter = reduce ? 0 : Math.min(1, Math.max(0, -canvasTop / (cssH * 0.7 || 1)));
      const a = anchor.getBoundingClientRect();
      anchorBox = { left: a.left, top: a.top, width: a.width, height: a.height };
      canvasLeft = canvas.getBoundingClientRect().left;
      wake();
    };

    const frame = () => {
      if (!program || playAtRef.current === null || !count) {
        playTicker(false);
        return;
      }

      const now = performance.now() / 1000;
      const reveal = now - playAtRef.current;
      const gathering = reveal < settle;
      const mouseLive = mouse.tx > -999;
      const busy = gathering || scatter > 0.001 || mouseLive;

      // Once formed + idle, redraw sparsely (preserveDrawingBuffer keeps pixels)
      if (!busy) {
        idleFrames += 1;
        setState("formed");
        if (idleFrames % 8 !== 0) return;
      } else {
        idleFrames = 0;
      }

      mouse.x += (mouse.tx - mouse.x) * 0.18;
      mouse.y += (mouse.ty - mouse.y) * 0.18;

      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(locs.res, cssW, cssH);
      gl.uniform4f(
        locs.rect,
        anchorBox.left - canvasLeft,
        anchorBox.top - canvasTop,
        anchorBox.width,
        anchorBox.height,
      );
      gl.uniform1f(locs.cell, cell);
      gl.uniform1f(locs.dpr, dpr);
      gl.uniform1f(locs.time, now - boot);
      gl.uniform1f(locs.reveal, reveal);
      gl.uniform1f(locs.scatter, scatter);
      gl.uniform2f(locs.mouse, mouse.x, mouse.y);

      if (scatter >= 1) setState("gone");
      else if (scatter > 0) setState("scattering");
      else if (gathering) setState("gathering");
      else setState("formed");

      gl.drawArrays(gl.POINTS, 0, count);
    };

    const onMove = (e: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      mouse.tx = e.clientX - box.left;
      mouse.ty = e.clientY - box.top;
      if (mouse.x < -999) {
        mouse.x = mouse.tx;
        mouse.y = mouse.ty;
      }
      wake();
    };
    const onLeave = () => {
      mouse.tx = mouse.ty = -9999;
      mouse.x = mouse.y = -9999;
    };

    const io = new IntersectionObserver(([entry]) => {
      intersecting = entry.isIntersecting;
      if (intersecting) wake();
      else playTicker(false);
    });
    io.observe(canvas);

    Promise.all([loadImage(src), buildAtlas()])
      .then(([img, atlas]) => {
        if (dead) return;
        portrait = img;
        atlasTex = gl.createTexture();
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, atlasTex);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlas);
        gl.uniform1i(locs.atlas, 0);
        lastAnchorW = -1;
        measure();
        wake();
      })
      .catch((err) => {
        console.error(err);
        fallback();
      });

    const onResize = () => {
      lastAnchorW = -1;
      measure();
      wake();
    };

    if (finePointer) {
      window.addEventListener("pointermove", onMove, { passive: true });
      document.addEventListener("pointerleave", onLeave);
    }
    window.addEventListener("resize", onResize, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      dead = true;
      playTicker(false);
      io.disconnect();
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", onScroll);
      if (finePointer) {
        window.removeEventListener("pointermove", onMove);
        document.removeEventListener("pointerleave", onLeave);
      }
      buffers.forEach((b) => gl.deleteBuffer(b));
      if (vao) gl.deleteVertexArray(vao);
      if (atlasTex) gl.deleteTexture(atlasTex);
      if (program) gl.deleteProgram(program);
    };
  }, [src, anchorRef]);

  return (
    <canvas
      ref={canvasRef}
      className="particle-canvas"
      role="img"
      aria-label={alt}
      data-state="idle"
    />
  );
}
