import { person, profiles } from "@/lib/content";

export function Contact() {
  return (
    <section className="contact-band" id="contact" aria-labelledby="contact-heading">
      <div className="wrap">
        <div className="contact" data-reveal>
          <p className="eyebrow">Contact</p>
          <h2 id="contact-heading">Let&apos;s build something that has to stay up.</h2>
          <a className="contact-mail" href={`mailto:${person.email}`}>
            {person.email}
          </a>
          <div className="contact-links">
            <a href={`tel:${person.phone}`}>{person.phoneDisplay}</a>
            {profiles.map((profile) => (
              <a key={profile.href} href={profile.href} target="_blank" rel="noreferrer">
                {profile.label}
              </a>
            ))}
          </div>
          <p className="contact-note">
            {person.level} at {person.company}. For a role, a product, or a system that needs an owner.
          </p>
          <footer className="footer">
            <p>© 2026 {person.name}</p>
            <p>{person.role}</p>
          </footer>
        </div>
      </div>
    </section>
  );
}
