import { NavLink, useLocation, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function Sidebar({ isOpen, onClose, activeEventId }) {
  const { logout } = useAuth();
  const { showFlash } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const params = useParams();

  const eventId = activeEventId || params.eventId || params.id;
  const isEventContext = Boolean(eventId) && (
    location.pathname.startsWith('/events/') ||
    location.pathname.startsWith('/expenses/')
  ) && location.pathname !== '/events/new';

  const handleLogout = async () => {
    await logout();
    onClose();
    showFlash('success', 'Logged out successfully.');
    navigate('/login');
  };

  return (
    <>
      <div
        className={`sidebar-backdrop ${isOpen ? 'show' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className={`sidebar bg-dark text-white p-3 ${isOpen ? 'show' : ''}`} id="sidebar">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h4 className="fw-bold mb-0">GroupExpense</h4>
          <button
            type="button"
            className="btn btn-sm btn-outline-light d-lg-none"
            onClick={onClose}
            aria-label="Close menu"
          >
            <i className="bi bi-x-lg"></i>
          </button>
        </div>

        <nav className="nav flex-column gap-2">
          <NavLink
            to="/dashboard"
            onClick={onClose}
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            <i className="bi bi-speedometer2"></i>
            <span>Dashboard</span>
          </NavLink>
          <NavLink
            to="/events"
            end
            onClick={onClose}
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            <i className="bi bi-calendar-event"></i>
            <span>Events</span>
          </NavLink>
          <NavLink
            to={eventId && isEventContext ? `/events/${eventId}/expenses` : '/expenses'}
            onClick={onClose}
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            <i className="bi bi-receipt"></i>
            <span>Expenses</span>
          </NavLink>
          <NavLink
            to={eventId && isEventContext ? `/events/${eventId}/settlement` : '/settlement'}
            onClick={onClose}
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            <i className="bi bi-cash-coin"></i>
            <span>Settlement</span>
          </NavLink>
          <NavLink
            to="/profile"
            onClick={onClose}
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            <i className="bi bi-person-circle"></i>
            <span>Profile</span>
          </NavLink>
          <button
            type="button"
            onClick={handleLogout}
            className="nav-link border-0 bg-transparent text-start w-100"
          >
            <i className="bi bi-box-arrow-right"></i>
            <span>Logout</span>
          </button>
        </nav>

        {isEventContext && eventId && (
          <>
            <hr className="my-4 border-secondary" />
            <div className="small text-uppercase text-secondary mb-2 px-2">Event Menu</div>
            <nav className="nav flex-column gap-2">
              <NavLink
                to={`/events/${eventId}`}
                end
                onClick={onClose}
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              >
                <i className="bi bi-grid"></i>
                <span>Event Overview</span>
              </NavLink>
              <NavLink
                to={`/events/${eventId}/participants`}
                onClick={onClose}
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              >
                <i className="bi bi-people"></i>
                <span>Participants</span>
              </NavLink>
              <NavLink
                to={`/events/${eventId}/expenses`}
                onClick={onClose}
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              >
                <i className="bi bi-wallet2"></i>
                <span>Expenses</span>
              </NavLink>
              <NavLink
                to={`/events/${eventId}/settlement`}
                onClick={onClose}
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              >
                <i className="bi bi-arrow-left-right"></i>
                <span>Settlement</span>
              </NavLink>
            </nav>
          </>
        )}
      </aside>
    </>
  );
}
