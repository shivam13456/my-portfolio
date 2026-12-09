"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

declare global {
  interface Window {
    __lenis?: Lenis | null;
  }
}

/** Lenis smooth scroll, driven by GSAP ticker and synced to ScrollTrigger. */
export function SmoothScroll() {
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;

    document.documentElement.classList.add("lenis");

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.35,
      autoRaf: false,
    });

    window.__lenis = lenis;
    lenis.on("scroll", ScrollTrigger.update);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const hero = document.querySelector(".hero");
    const syncIntroLock = () => {
      if (!hero) {
        lenis.start();
        return;
      }
      if (hero.classList.contains("hero-ready")) lenis.start();
      else lenis.stop();
    };

    lenis.stop();
    syncIntroLock();
    const obs = hero ? new MutationObserver(syncIntroLock) : null;
    if (hero && obs) obs.observe(hero, { attributes: true, attributeFilter: ["class"] });

    const failsafe = window.setTimeout(() => lenis.start(), 11000);

    return () => {
      window.clearTimeout(failsafe);
      obs?.disconnect();
      gsap.ticker.remove(tick);
      window.__lenis = null;
      document.documentElement.classList.remove("lenis");
      lenis.destroy();
    };
  }, []);

  return null;
}

export function scrollToHref(href: string, offset = -72) {
  const target = document.querySelector(href);
  if (!target) return;
  const lenis = window.__lenis;
  if (lenis) {
    lenis.scrollTo(target as HTMLElement, { offset, duration: 1.15 });
  } else {
    const top = (target as HTMLElement).getBoundingClientRect().top + window.scrollY + offset;
    window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
  }
}
