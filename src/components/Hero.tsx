"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { person } from "@/lib/content";
import { ParticlePortrait } from "@/components/ParticlePortrait";
import { scrollToHref } from "@/components/SmoothScroll";

gsap.registerPlugin(ScrollTrigger);

const TARGET = "PORTFOLIO";
const WORDMARK = "SHIVAM";

export function Hero() {
  const rootRef = useRef<HTMLElement>(null);
  const wordWrapRef = useRef<HTMLDivElement>(null);
  const portRef = useRef<HTMLSpanElement>(null);
  const folioRef = useRef<HTMLSpanElement>(null);
  const roleRef = useRef<HTMLParagraphElement>(null);
  const actionsRef = useRef<HTMLDivElement>(null);
  const anchorRef = useRef<HTMLImageElement>(null);
  const typeRef = useRef<HTMLDivElement>(null);

  const [typed, setTyped] = useState(0);
  const [showType, setShowType] = useState(true);
  const [titleText, setTitleText] = useState(WORDMARK);
  const [titleOn, setTitleOn] = useState(false);
  const [split, setSplit] = useState(false);
  const [particlesOn, setParticlesOn] = useState(false);
  const [introDone, setIntroDone] = useState(false);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const finishIntro = (gap: number) => {
      document.body.style.overflow = "";
      root.classList.add("hero-ready");
      gsap.set([roleRef.current, actionsRef.current], { opacity: 1, y: 0 });
      if (portRef.current && folioRef.current) {
        gsap.set(portRef.current, { x: -gap / 2 });
        gsap.set(folioRef.current, { x: gap / 2 });
      }
      setParticlesOn(true);
      setIntroDone(true);
      window.__lenis?.start();
      ScrollTrigger.refresh();
    };

    if (reduce) {
      setShowType(false);
      setTitleText(TARGET);
      setTitleOn(true);
      setSplit(true);
      const mobile = window.innerWidth < 768;
      const gap = mobile ? window.innerWidth * 0.2 : Math.min(300, window.innerWidth * 0.2);
      gsap.set(wordWrapRef.current, { top: mobile ? "20%" : "74%" });
      finishIntro(gap);
      return;
    }

    document.body.style.overflow = "hidden";
    window.scrollTo(0, 0);
    window.__lenis?.stop();

    const state = { killed: false };
    const timers: number[] = [];
    const wait = (ms: number) =>
      new Promise<void>((resolve) => {
        const id = window.setTimeout(() => resolve(), ms);
        timers.push(id);
      });

    const run = async () => {
      // preload portrait in parallel — don't block typewriter on it
      const pre = new Image();
      pre.src = "/portrait-cutout.png";

      // 1) Type SHIVAM
      for (let i = 1; i <= WORDMARK.length; i++) {
        if (state.killed) return;
        setTyped(i);
        await wait(95);
      }
      await wait(220);
      if (state.killed) return;

      // 2) Morph SHIVAM → PORTFOLIO (same progressive replace as reference)
      setTitleOn(true);
      await wait(300);
      if (state.killed) return;
      setShowType(false);

      let i = 0;
      while (i < TARGET.length) {
        if (state.killed) return;
        i += 1 / 3;
        const floor = Math.floor(i);
        const next = TARGET.split("")
          .map((ch, r) => {
            if (r < floor) return ch;
            if (r < WORDMARK.length) return WORDMARK[r]!;
            return "";
          })
          .join("");
        setTitleText(next);
        await wait(50);
      }
      if (state.killed) return;
      setTitleText(TARGET);
      setSplit(true);

      // 3) Wait for PORT / FOLIO spans to mount
      await wait(32);
      if (state.killed) return;

      let tries = 0;
      while ((!portRef.current || !folioRef.current || !wordWrapRef.current) && tries < 30) {
        await wait(16);
        tries += 1;
      }
      if (state.killed || !portRef.current || !folioRef.current || !wordWrapRef.current) {
        const mobile = window.innerWidth < 768;
        const gap = mobile ? window.innerWidth * 0.2 : Math.min(300, window.innerWidth * 0.2);
        gsap.set(wordWrapRef.current, { top: mobile ? "20%" : "74%" });
        finishIntro(gap);
        return;
      }

      const mobile = window.innerWidth < 768;
      const gap = mobile ? window.innerWidth * 0.2 : Math.min(300, window.innerWidth * 0.2);

      await new Promise<void>((resolve) => {
        const tl = gsap.timeline({
          onComplete: () => {
            finishIntro(gap);
            resolve();
          },
        });

        tl.to(wordWrapRef.current, { top: mobile ? "20%" : "74%", duration: 1.5, ease: "power3.inOut" }, "+=0.15")
          .fromTo(
            [roleRef.current, actionsRef.current],
            { y: 50, opacity: 0 },
            { y: 0, opacity: 1, duration: 1.2, stagger: 0.2, ease: "power3.out" },
            "-=1.0",
          )
          .call(() => setParticlesOn(true), undefined, "-=1.2")
          .to(portRef.current, { x: -gap / 2, duration: 1.5, ease: "power3.out" }, "<")
          .to(folioRef.current, { x: gap / 2, duration: 1.5, ease: "power3.out" }, "<");

        // stash kill handle on state
        (state as { tl?: gsap.core.Timeline }).tl = tl;
      });
    };

    run();

    const failsafe = window.setTimeout(() => {
      if (state.killed || root.classList.contains("hero-ready")) return;
      setShowType(false);
      setTitleText(TARGET);
      setTitleOn(true);
      setSplit(true);
      const mobile = window.innerWidth < 768;
      const gap = mobile ? window.innerWidth * 0.2 : Math.min(300, window.innerWidth * 0.2);
      gsap.set(wordWrapRef.current, { top: mobile ? "20%" : "74%" });
      finishIntro(gap);
    }, 10000);

    return () => {
      state.killed = true;
      timers.forEach((id) => window.clearTimeout(id));
      window.clearTimeout(failsafe);
      const tl = (state as { tl?: gsap.core.Timeline }).tl;
      // Keep drop timeline alive if it already started
      if (tl && tl.progress() === 0) tl.kill();
    };
  }, []);

  useEffect(() => {
    if (!introDone) return;
    const root = rootRef.current;
    const port = portRef.current;
    const folio = folioRef.current;
    if (!root || !port || !folio) return;

    const mobile = window.innerWidth < 768;
    const base = mobile ? window.innerWidth * 0.2 : Math.min(300, window.innerWidth * 0.2);

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: root,
        start: "top top",
        end: "bottom top",
        scrub: 0.65,
        onUpdate: (self) => {
          const p = self.progress;
          const extra = p * Math.min(180, window.innerWidth * 0.14);
          gsap.set(port, { x: -(base / 2) - extra, opacity: 1 - Math.min(1, p * 1.35) });
          gsap.set(folio, { x: base / 2 + extra, opacity: 1 - Math.min(1, p * 1.35) });
        },
      });
    }, root);

    return () => ctx.revert();
  }, [introDone]);

  return (
    <section
      className="hero"
      id="home"
      aria-label="Home"
      ref={rootRef}
      style={{ background: "radial-gradient(circle, #222222 0%, #000000 80%)" }}
    >
      <div className="hero-dim" aria-hidden="true" />

      <div className="hero-bg-word" ref={wordWrapRef}>
        {showType ? (
          <div className={`hero-typewriter${titleOn ? " is-fading" : ""}`} ref={typeRef} aria-hidden="true">
            {WORDMARK.split("").map((ch, i) => (
              <span key={`${ch}-${i}`} className={i < typed ? "is-on" : "is-off"}>
                {ch}
              </span>
            ))}
            <span className="hero-type-dot" />
          </div>
        ) : null}

        <h1 className={`hero-bg-title${titleOn ? " is-ready" : ""}`} aria-label={split ? "Portfolio" : undefined}>
          {split ? (
            <>
              <span className="port" ref={portRef}>
                PORT
              </span>
              <span className="folio" ref={folioRef}>
                FOLIO
              </span>
            </>
          ) : (
            <span className="port">{titleText}</span>
          )}
        </h1>
      </div>

      {/* Positioned on the hero (not the title box) so Engineer never clips */}
      <p className="hero-role" ref={roleRef}>
        <span className="role-strong">Software Development</span>{" "}
        <span className="role-soft">Engineer</span>
      </p>

      <div className="hero-actions" ref={actionsRef}>
        <a
          className="orb-btn"
          href="#contact"
          aria-label="Contact"
          onClick={(e) => {
            e.preventDefault();
            scrollToHref("#contact");
          }}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M17 7L7 17M7 17H16M7 17V8" />
          </svg>
        </a>
        <a
          className="pill-btn"
          href="#contact"
          onClick={(e) => {
            e.preventDefault();
            scrollToHref("#contact");
          }}
        >
          Contact
        </a>
        <a
          className="btn"
          href="#work"
          onClick={(e) => {
            e.preventDefault();
            scrollToHref("#work");
          }}
        >
          View Projects
        </a>
      </div>

      <div className="hero-face">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          ref={anchorRef}
          src="/portrait-cutout.png"
          alt=""
          aria-hidden="true"
          className="hero-anchor-img"
        />
      </div>

      {person.hasPortrait ? (
        <ParticlePortrait
          src="/portrait-cutout.png"
          alt={`Portrait of ${person.name}`}
          anchorRef={anchorRef}
          play={particlesOn}
        />
      ) : (
        <div className="portrait-mono">ST</div>
      )}
    </section>
  );
}
