export default function LoadingSpinner({ fullPage = false, label = 'Loading...' }) {
  return (
    <div
      className={`d-flex flex-column align-items-center justify-content-center text-muted ${
        fullPage ? 'min-vh-100' : 'py-5'
      }`}
    >
      <div className="spinner-border text-primary mb-2" role="status">
        <span className="visually-hidden">{label}</span>
      </div>
      <small>{label}</small>
    </div>
  );
}
