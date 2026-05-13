export function SectionCard({ eyebrow, title, description, children }) {
  return (
    <section className="section-card">
      <div className="section-card__head">
        <span className="section-card__eyebrow">{eyebrow}</span>
        <h2>{title}</h2>
        <p>{description}</p>
      </div>
      {children}
    </section>
  );
}

