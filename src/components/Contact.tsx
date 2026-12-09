"use client";

import { useEffect, useRef } from "react";
import { ContactAura } from "@/components/ContactAura";
import { nav, person, profiles } from "@/lib/content";

export function Contact() {
  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const video = videoRef.current;
    if (!section || !video) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      video.pause();
      video.removeAttribute("autoplay");
      return;
    }

    let inView = false;
    const sync = () => {
      if (inView && document.visibilityState === "visible") {
        void video.play().catch(() => undefined);
      } else {
        video.pause();
      }
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        inView = Boolean(entry?.isIntersecting);
        sync();
      },
      { threshold: 0, rootMargin: "20% 0px" },
    );
    io.observe(section);
    const rect = section.getBoundingClientRect();
    inView = rect.top < window.innerHeight * 1.1 && rect.bottom > -window.innerHeight * 0.1;
    sync();

    const onVis = () => sync();
    document.addEventListener("visibilitychange", onVis);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      className="section contact-section"
      id="contact"
      aria-labelledby="contact-heading"
    >
      <div className="contact-media" aria-hidden="true">
        <video
          ref={videoRef}
          className="contact-video"
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
        >
          <source src="/contact-bg.mp4" type="video/mp4" />
        </video>
        <div className="contact-media-shade" />
        <div className="contact-media-veil" />
        <div className="contact-media-glow" />
        <ContactAura />
      </div>

      <div className="wrap contact-wrap">
        <div className="contact" data-contact-panel>
          <p className="section-kicker contact-live">
            <span className="contact-live-dot" aria-hidden="true" />
            Available for work
          </p>
          <h2 id="contact-heading" className="display-title">
            Get in touch
          </h2>
          <p className="contact-note">
            Open for roles, products, and systems that need an owner — assessments, LMS, payments,
            and realtime especially. Email gets a fast reply.
          </p>

          <div className="contact-actions">
            <a className="btn" href={`mailto:${person.email}`}>
              Send an email
            </a>
            <a className="btn ghost" href={`tel:${person.phone}`}>
              Call
            </a>
          </div>

          <dl className="contact-grid">
            <div>
              <dt>Email</dt>
              <dd>
                <a href={`mailto:${person.email}`}>{person.email}</a>
              </dd>
            </div>
            <div>
              <dt>Phone</dt>
              <dd>
                <a href={`tel:${person.phone}`}>{person.phoneDisplay}</a>
              </dd>
            </div>
            <div>
              <dt>Elsewhere</dt>
              <dd className="contact-links">
                {profiles.map((profile) => (
                  <a key={profile.href} href={profile.href} target="_blank" rel="noreferrer">
                    {profile.label}
                  </a>
                ))}
              </dd>
            </div>
          </dl>
        </div>

        <footer className="footer">
          <p>© 2026 {person.name}. All rights reserved.</p>
          <nav className="footer-nav" aria-label="Footer">
            {nav.slice(0, 4).map((item) => (
              <a key={item.href} href={item.href}>
                {item.label}
              </a>
            ))}
          </nav>
          <p className="footer-meta">
            {person.level} · {person.role}
          </p>
        </footer>
      </div>
    </section>
  );
}
