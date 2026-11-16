import { person } from "@/lib/content";
import { Portrait } from "@/components/Portrait";

const strip = ["Next.js", "React", "Node.js", "Socket.io", "MongoDB", "MySQL", "AWS", "Prisma"];

export function Hero() {
  return (
    <section className="hero" aria-labelledby="intro-heading">
      <div className="wrap hero-grid">
        <div className="hero-copy">
          <p className="eyebrow">{person.role}</p>
          <h1 id="intro-heading">Software for exams, courses, and live games.</h1>
          <p className="lede">
            I take a product from an empty repo to something a team can run. Assessments,
            learning platforms, payments, and real-time play.
          </p>
          <p className="now-line">
            {person.level} at {person.company}
          </p>
          <div className="actions">
            <a className="btn" href="#work">
              View the work
            </a>
            <a className="btn ghost" href={`mailto:${person.email}`}>
              Email me
            </a>
          </div>
        </div>
        <Portrait />
      </div>
      <div className="wrap">
        <ul className="strip" aria-label="Technologies">
          {strip.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}
