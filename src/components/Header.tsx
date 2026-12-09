"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { nav, person } from "@/lib/content";
import { scrollToHref } from "@/components/SmoothScroll";

export function Header() {
  const headerRef = useRef<HTMLElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const closeTimer = useRef(0);
  const closeMenuRef = useRef<() => void>(() => {});
  const menuToken = useRef(0);
  const [mounted, setMounted] = useState(false);
  const [folded, setFolded] = useState(false);

  const openMenu = () => {
    const token = ++menuToken.current;
    window.clearTimeout(closeTimer.current);
    setMounted(true);
    setFolded(false);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setFolded(true);
      return;
    }
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (menuToken.current !== token) return;
        setFolded(true);
      });
    });
  };

  const closeMenu = () => {
    if (!document.getElementById("site-menu")) return;
    menuToken.current += 1;
    setFolded(false);
    window.clearTimeout(closeTimer.current);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    closeTimer.current = window.setTimeout(() => setMounted(false), reduce ? 0 : 480);
  };
  closeMenuRef.current = closeMenu;

  const follow = (href: string) => (event: { preventDefault: () => void }) => {
    event.preventDefault();
    document.body.style.overflow = "";
    window.__lenis?.start();
    scrollToHref(href, -72);
    history.replaceState(null, "", href);
    closeMenu();
  };

  useEffect(() => {
    let frame = 0;
    const readY = () => window.__lenis?.scroll ?? window.scrollY ?? 0;

    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const y = readY();
        const height = document.documentElement.scrollHeight - window.innerHeight;
        const value = height > 0 ? Math.min(1, y / height) : 0;
        if (barRef.current) barRef.current.style.transform = `scaleX(${value})`;
        headerRef.current?.classList.toggle("scrolled", y > 24);
      });
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    const lenis = window.__lenis;
    const onLenis = () => onScroll();
    lenis?.on("scroll", onLenis);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      lenis?.off("scroll", onLenis);
    };
  }, []);

  useEffect(() => {
    if (!mounted) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeMenuRef.current();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [mounted]);

  useEffect(() => () => window.clearTimeout(closeTimer.current), []);

  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth >= 900) closeMenuRef.current();
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const menu = (
    <div id="site-menu" className={folded ? "menu open" : "menu"} role="dialog" aria-modal="true" aria-label="Menu">
      <div className="menu-sheet">
        <div className="menu-bar">
          <a className="brand" href="#home" onClick={follow("#home")}>
            {person.firstName}
          </a>
          <button type="button" className="menu-toggle open" aria-label="Close menu" onClick={closeMenu}>
            <span className="burger" aria-hidden="true">
              <span />
              <span />
              <span />
            </span>
          </button>
        </div>
        <nav className="menu-links" aria-label="Mobile">
          {nav.map((item, index) => (
            <a key={item.href} href={item.href} onClick={follow(item.href)}>
              {item.label}
              <span>{String(index + 1).padStart(2, "0")}</span>
            </a>
          ))}
        </nav>
      </div>
    </div>
  );

  return (
    <header className={mounted ? "header open" : "header"} ref={headerRef}>
      <div className="progress" ref={barRef} aria-hidden="true" />
      <div className="wrap header-inner">
        <a className="brand" href="#home" onClick={follow("#home")} aria-label={person.name}>
          <span className="brand-stack">
            <span>{person.firstName.toUpperCase()}</span>
            <span>{person.lastName.toUpperCase()}</span>
          </span>
        </a>
        <nav className="nav-links" aria-label="Main">
          {nav.map((item) => (
            <a key={item.href} href={item.href} onClick={follow(item.href)}>
              {item.label}
            </a>
          ))}
        </nav>
        <button
          type="button"
          className="menu-toggle"
          aria-expanded={mounted}
          aria-controls="site-menu"
          aria-label="Open menu"
          onClick={openMenu}
        >
          <span className="burger" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
        </button>
      </div>
      {mounted ? createPortal(menu, document.body) : null}
    </header>
  );
}
