export default function PageHero({ eyebrow, title, lead, center = false, children }) {
  return (
    <section className="page-hero">
      <div className={`container ${center ? 'text-center' : ''}`}>
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <h1>{title}</h1>
        {lead && <p className="lead" style={center ? { maxWidth: '52ch', marginInline: 'auto' } : { maxWidth: '60ch' }}>{lead}</p>}
        {children}
      </div>
    </section>
  );
}
