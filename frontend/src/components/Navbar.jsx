import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function Navbar({ onToggleSidebar, showSidebarToggle = false }) {
  const { user, demoMode, logout, exitDemoMode } = useAuth();
  const { showFlash } = useToast();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    showFlash('success', 'Logged out successfully.');
    navigate('/login');
  };

  const handleExitDemo = async () => {
    await exitDemoMode();
    showFlash('info', 'Switched back to live PHP backend mode.');
    navigate('/login');
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-light bg-white border-bottom shadow-sm sticky-top">
      <div className="container-fluid px-3">
        <div className="d-flex align-items-center">
          {showSidebarToggle && (
            <button
              className="btn btn-outline-secondary d-lg-none me-2"
              type="button"
              onClick={onToggleSidebar}
              aria-label="Toggle menu"
            >
              <i className="bi bi-list"></i>
            </button>
          )}
          <Link className="navbar-brand fw-bold text-primary d-flex align-items-center gap-2" to={user ? '/dashboard' : '/'}>
            <span className="badge bg-primary rounded-3 px-2 py-1">₹</span>
            <span>GroupExpense</span>
          </Link>
        </div>

        <div className="ms-auto d-flex align-items-center gap-2 gap-md-3">
          {demoMode && (
            <span className="badge text-bg-warning d-none d-sm-inline-flex align-items-center gap-1">
              <i className="bi bi-hdd-stack"></i>
              Demo Mode
            </span>
          )}
          {user ? (
            <>
              <span className="text-muted d-none d-md-inline">
                Welcome, <strong>{user.name}</strong>
              </span>
              {demoMode && (
                <button
                  type="button"
                  onClick={handleExitDemo}
                  className="btn btn-outline-secondary btn-sm d-none d-md-inline-block"
                  title="Switch back to PHP/MySQL backend"
                >
                  Use Live API
                </button>
              )}
              <Link to="/profile" className="btn btn-outline-primary btn-sm">
                <i className="bi bi-person me-1"></i>Profile
              </Link>
              <button type="button" onClick={handleLogout} className="btn btn-outline-danger btn-sm">
                <i className="bi bi-box-arrow-right me-1"></i>Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-primary btn-sm">
                Login
              </Link>
              <Link to="/register" className="btn btn-outline-primary btn-sm">
                Create Account
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
