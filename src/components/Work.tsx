import { projects } from "@/lib/content";

export function Work() {
  return (
    <section className="section" id="work" aria-labelledby="work-heading">
      <div className="wrap">
        <header className="section-intro" data-reveal>
          <p className="eyebrow">Work</p>
          <h2 id="work-heading">Selected projects</h2>
          <p>Systems that are in production. Each one was owned from the API through to the screen.</p>
        </header>

        <div className="project-list">
          {projects.map((project, index) => (
            <article
              key={project.id}
              id={project.id}
              className="project"
              data-reveal
              style={{ ["--reveal" as string]: `${index * 70}ms` }}
            >
              <div>
                <h3>{project.name}</h3>
                <p className="context">
                  {project.context}
                  <span> · {project.period}</span>
                </p>
              </div>
              <div>
                <p className="summary">{project.summary}</p>
                <ul className="highlights">
                  {project.points.slice(0, index === 0 ? 3 : 2).map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
                <p className="stack-line">
                  {project.stack.slice(0, index === 0 ? 6 : 4).join("  ·  ")}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
