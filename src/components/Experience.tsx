import { education, roles } from "@/lib/content";

export function Experience() {
  return (
    <section className="section exp-section" id="experience" aria-labelledby="experience-heading">
      <div className="wrap exp-layout">
        <header className="section-intro" data-reveal>
          <p className="section-kicker">Experience</p>
          <h2 id="experience-heading" className="display-title exp-title">
            Places this shipped
          </h2>
          <p>Two companies. EdTech now, real-time games before that.</p>
        </header>

        <div>
          <div className="jobs">
            {roles.map((role, index) => (
              <article
                className="job"
                key={`${role.title}-${role.period}`}
                data-reveal
                style={{ ["--reveal" as string]: `${index * 80}ms` }}
              >
                <p className="when">{role.period}</p>
                <div>
                  <h3>
                    {role.title}
                    {role.current ? <span className="current">Now</span> : null}
                  </h3>
                  <p className="org">{role.company}</p>
                  <p className="job-line">{role.summary}</p>
                  <ul className="job-points">
                    {role.points.map((point) => (
                      <li key={point}>{point}</li>
                    ))}
                  </ul>
                </div>
              </article>
            ))}
          </div>

          <div className="edu">
            {education.map((item) => (
              <article key={item.school} data-reveal>
                <p className="year">{item.year}</p>
                <h3>{item.school}</h3>
                <p>{item.detail}</p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
