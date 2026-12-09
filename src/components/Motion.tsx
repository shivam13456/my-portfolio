"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

function whenHeroReady(): Promise<void> {
  return new Promise((resolve) => {
    const hero = document.querySelector(".hero");
    if (!hero || hero.classList.contains("hero-ready")) {
      resolve();
      return;
    }
    const obs = new MutationObserver(() => {
      if (hero.classList.contains("hero-ready")) {
        obs.disconnect();
        resolve();
      }
    });
    obs.observe(hero, { attributes: true, attributeFilter: ["class"] });
    window.setTimeout(() => {
      obs.disconnect();
      resolve();
    }, 8000);
  });
}

export function Motion() {
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      document.querySelectorAll<HTMLElement>("[data-reveal]").forEach((n) => {
        n.classList.add("shown");
        n.style.opacity = "1";
        n.style.transform = "none";
      });
      return;
    }

    let ctx: gsap.Context | undefined;
    let cancelled = false;

    whenHeroReady().then(() => {
      if (cancelled) return;

      ctx = gsap.context(() => {
        gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((node) => {
          const isCard =
            node.classList.contains("project-card") || node.classList.contains("service-card");

          // Flat fade/slide only — rotateX/Y makes overlays and panels drift while scrolling.
          gsap.fromTo(
            node,
            {
              opacity: 0,
              y: isCard ? 40 : 22,
            },
            {
              opacity: 1,
              y: 0,
              duration: isCard ? 0.9 : 0.7,
              ease: "power3.out",
              immediateRender: false,
              delay: (Number.parseFloat(getComputedStyle(node).getPropertyValue("--reveal")) || 0) / 1000,
              scrollTrigger: {
                trigger: node,
                start: "top 90%",
                once: true,
                toggleActions: "play none none none",
                onEnter: () => node.classList.add("shown"),
              },
            },
          );
        });

        gsap.utils.toArray<HTMLElement>(".about-lit p, .about-lit strong").forEach((el) => {
          gsap.fromTo(
            el,
            { opacity: 0.28 },
            {
              opacity: 1,
              ease: "none",
              immediateRender: false,
              scrollTrigger: {
                trigger: el,
                start: "top 92%",
                end: "top 50%",
                scrub: true,
              },
            },
          );
        });

        requestAnimationFrame(() => ScrollTrigger.refresh());
      });
    });

    return () => {
      cancelled = true;
      ctx?.revert();
    };
  }, []);

  return null;
}
