// ============================================================
// Card.jsx - reusable container (COMPONENT COMPOSITION)
// The parent decides what goes inside by passing children, and what goes in
// the header corner by passing the "action" prop.
//   <Card title="Recent requests" icon="fa-clock" action={<Link>View all</Link>}>...</Card>
// ============================================================
export default function Card({ title, icon, action, className = '', children }) {
  return (
    <section className={`panel-card ${className}`}>
      {/* conditional rendering with && : show the header only if there is a title */}
      {title && (
        <header className="panel-head">
          <h2>
            {icon && <i className={`fas ${icon}`} aria-hidden="true"></i>}
            {title}
          </h2>
          {action}
        </header>
      )}
      {children}
    </section>
  );
}
