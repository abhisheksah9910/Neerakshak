// StatCard.jsx - one number with an icon (used on the Dashboard)
export default function StatCard({ icon, color = 'blue', value, label }) {
  return (
    <div className="stat-pill-card">
      <div className={`stat-icon-wrap icon-${color}`}>
        <i className={`fas ${icon}`} aria-hidden="true"></i>
      </div>
      <div>
        <div className="stat-number">{value}</div>
        <div className="stat-title">{label}</div>
      </div>
    </div>
  );
}
