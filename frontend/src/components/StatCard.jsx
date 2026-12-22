export default function StatCard({ icon, value, label, badgeValue }) {
  return (
    <div className="stat-card">
      <div className="d-flex align-items-center justify-content-between mb-3">
        <div className="stat-icon">
          <i className={`bi ${icon}`}></i>
        </div>
        {badgeValue !== undefined && (
          <span className="badge bg-light text-dark border">{badgeValue}</span>
        )}
      </div>
      <h3 className="mb-1 fw-bold">{value}</h3>
      <p className="text-muted mb-0">{label}</p>
    </div>
  );
}
