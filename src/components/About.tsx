import { person, stackChips } from "@/lib/content";

export function About() {
  const chips = [...stackChips, ...stackChips];

  return (
    <section className="section about-section" id="about" aria-labelledby="about-heading">
      <div className="wrap about-layout">
        <div className="about-heading-col" data-reveal>
          <p className="section-kicker">About me</p>
          <h2 id="about-heading" className="display-title">
            Intro
          </h2>
        </div>

        <div className="about-panel about-lit" data-reveal>
          <p>
            Hey, I&apos;m <strong className="about-name">{person.firstName}</strong>. A software
            development engineer at <strong>{person.company}</strong>. I ship full-stack systems end
            to end — assessments, LMS, payments, realtime, and the deploy path that keeps them
            online — on Next.js, React, Node, and Socket.io.
          </p>
          <p>
            Before that I built production multiplayer at NMS Games. The work usually comes down to
            the same things: authentication, roles, APIs, webhooks, media, and live state. I care
            that another person can change it later — so the things I build now ship stable.
          </p>
        </div>
      </div>

      <div className="stack-marquee" data-reveal aria-label="Tech stack">
        <p className="stack-label">The Stack</p>
        <div className="stack-track-wrap">
          <ul className="stack-track">
            {chips.map((item, i) => (
              <li key={`${item}-${i}`}>{item}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
