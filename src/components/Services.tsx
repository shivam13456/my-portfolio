import { services } from "@/lib/content";

export function Services() {
  return (
    <section className="section service-section" id="service" aria-labelledby="service-heading">
      <div className="wrap">
        <h2 id="service-heading" className="display-title stacked service-title" data-reveal>
          <span>What we</span>
          <span>can do</span>
        </h2>

        <div className="service-list">
          {services.map((service, index) => (
            <article
              className="service-card"
              key={service.num}
              data-reveal
              style={{ ["--reveal" as string]: `${index * 70}ms` }}
            >
              <div className="service-head">
                <span className="service-num">{service.num}</span>
                <h3>{service.title}</h3>
              </div>
              <ul>
                {service.points.map((point) => (
                  <li key={point}>
                    <span aria-hidden="true">■</span> {point}
                  </li>
                ))}
              </ul>
              <p>{service.blurb}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
