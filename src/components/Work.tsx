"use client";

import { useRef, type CSSProperties, type PointerEvent } from "react";
import { projects } from "@/lib/content";

function ProjectCard({
  project,
  index,
}: {
  project: (typeof projects)[number];
  index: number;
}) {
  const cardRef = useRef<HTMLElement>(null);
  const reverse = index % 2 === 1;

  const onMove = (event: PointerEvent<HTMLElement>) => {
    const el = cardRef.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const rect = el.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    el.style.setProperty("--rx", `${((0.5 - y) * 6).toFixed(2)}deg`);
    el.style.setProperty("--ry", `${((x - 0.5) * 8).toFixed(2)}deg`);
  };

  const onLeave = () => {
    const el = cardRef.current;
    if (!el) return;
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
  };

  return (
    <article
      ref={cardRef}
      id={project.id}
      className={`project-card${reverse ? " is-reverse" : ""}`}
      data-reveal
      style={{ ["--reveal" as string]: `${index * 60}ms` } as CSSProperties}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
    >
      <div className="project-card-inner">
        <div className="project-meta">
          <span className="project-index">{String(index + 1).padStart(2, "0")}</span>
          <h3>{project.name}</h3>
          <p className="context">
            {project.context} · {project.period}
          </p>
        </div>
        <div className="project-body">
          <p className="summary">{project.summary}</p>
          <ul className="highlights">
            {project.points.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
          <p className="stack-line">{project.stack.join("  ·  ")}</p>
        </div>
      </div>
    </article>
  );
}

export function Work() {
  return (
    <section className="section work-section" id="work" aria-labelledby="work-heading">
      <div className="wrap">
        <header className="section-intro work-intro" data-reveal>
          <p className="section-kicker">Selected</p>
          <h2 id="work-heading" className="display-title">
            work
          </h2>
          <p>
            Assessment Engine, LMS, Admin Portal, URL Shortener, Razorpay, Deployment, and realtime
            Ludo — systems owned from the API through to the screen.
          </p>
        </header>

        <div className="project-stage">
          {projects.map((project, index) => (
            <ProjectCard key={project.id} project={project} index={index} />
          ))}
        </div>
      </div>
    </section>
  );
}
