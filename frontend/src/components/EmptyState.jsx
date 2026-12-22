export default function EmptyState({ icon = 'bi-inbox', title, subtitle, action }) {
  return (
    <div className="empty-state">
      <i className={`bi ${icon} fs-1 d-block mb-2 text-secondary`}></i>
      <p className="mb-1 fw-semibold text-dark">{title}</p>
      {subtitle && <small className="d-block mb-3">{subtitle}</small>}
      {action}
    </div>
  );
}
