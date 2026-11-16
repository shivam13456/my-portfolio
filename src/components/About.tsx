import { skills } from "@/lib/content";

const stats = [
  { count: 2, suffix: "+", label: "Years shipping production software" },
  { count: 70, suffix: "+", label: "APIs on the uGNET assessment engine" },
  { count: 2, suffix: "", label: "Domains: EdTech and real-time games" },
];

export function About() {
  return (
    <section className="section" id="about" aria-labelledby="about-heading">
      <div className="wrap about-grid">
        <div data-reveal>
          <p className="eyebrow">About</p>
          <h2 id="about-heading">An engineer who stays until it is running.</h2>
          <p className="about-copy">
            I build full-stack products in Next.js, React, and Node. At upGrad School of
            Technology that means the systems students and counselors use every day. Before
            that, at NMS Games, it meant live multiplayer that stays in sync.
          </p>
          <p className="about-copy">
            The work usually comes down to the same things: authentication, roles, APIs,
            payments, media, and real-time state. I care that another person can change it
            later.
          </p>

          <div className="stack">
            <h3>What I build with</h3>
            <dl className="stack-grid">
              {skills.slice(0, 6).map((skill) => (
                <div className="stack-card" key={skill.label}>
                  <dt>{skill.label}</dt>
                  <dd>{skill.items}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        <div className="stats" data-reveal style={{ ["--reveal" as string]: "120ms" }}>
          {stats.map((stat) => (
            <article className="stat" key={stat.label}>
              <strong data-count={stat.count} data-suffix={stat.suffix}>
                {stat.count}
                {stat.suffix}
              </strong>
              <span>{stat.label}</span>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
