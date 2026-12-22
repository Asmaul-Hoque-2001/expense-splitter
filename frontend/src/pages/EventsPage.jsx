import { useCallback, useEffect, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { eventsApi } from '../services/api';
import { useToast } from '../context/ToastContext';
import EmptyState from '../components/EmptyState';
import LoadingSpinner from '../components/LoadingSpinner';
import ConfirmModal from '../components/ConfirmModal';
import { formatCurrency, formatDate } from '../utils/formatters';

export default function EventsPage() {
  const { showFlash } = useToast();
  const { setActiveEventId } = useOutletContext();

  const [events, setEvents] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadEvents = useCallback(async () => {
    setLoading(true);
    try {
      const res = await eventsApi.list();
      setEvents(res.events || []);
    } catch (err) {
      showFlash('danger', err.message || 'Failed to load events.');
    } finally {
      setLoading(false);
    }
  }, [showFlash]);

  useEffect(() => {
    setActiveEventId(null);
    loadEvents();
  }, [setActiveEventId, loadEvents]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await eventsApi.remove(deleteTarget.id);
      showFlash('success', 'Event deleted successfully.');
      setDeleteTarget(null);
      await loadEvents();
    } catch (err) {
      showFlash('danger', err.message || 'Something went wrong while deleting the event.');
    } finally {
      setDeleting(false);
    }
  };

  const filteredEvents = events.filter((event) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      event.event_name.toLowerCase().includes(q) ||
      (event.location || '').toLowerCase().includes(q)
    );
  });

  return (
    <>
      <div className="page-header d-flex justify-content-between align-items-center flex-wrap gap-3">
        <div>
          <p className="text-muted mb-1">Manage Events</p>
          <h2 className="mb-0 fw-bold">My Events</h2>
        </div>
        <Link to="/events/new" className="btn btn-primary">
          <i className="bi bi-plus-lg me-1"></i>Create Event
        </Link>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading events..." />
      ) : events.length === 0 ? (
        <EmptyState
          icon="bi-calendar-x"
          title="No events yet."
          subtitle="Create your first group event to start splitting expenses."
          action={
            <Link to="/events/new" className="btn btn-primary">
              + Create Event
            </Link>
          }
        />
      ) : (
        <div className="card-box p-3">
          <div className="row g-2 align-items-center mb-3">
            <div className="col-md-5">
              <div className="input-group input-group-sm">
                <span className="input-group-text bg-light">
                  <i className="bi bi-search"></i>
                </span>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Filter events by name or location..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>
            <div className="col-md-7 text-md-end text-muted small">
              Showing {filteredEvents.length} of {events.length} events
            </div>
          </div>

          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead className="table-light">
                <tr>
                  <th>Event Name</th>
                  <th>Date</th>
                  <th>Location</th>
                  <th>Participants</th>
                  <th>Total Expense</th>
                  <th>Created At</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredEvents.map((event) => (
                  <tr key={event.id}>
                    <td className="fw-semibold">{event.event_name}</td>
                    <td>{formatDate(event.event_date)}</td>
                    <td>{event.location || '—'}</td>
                    <td>{event.participants_count}</td>
                    <td className="fw-semibold">{formatCurrency(event.total_expense)}</td>
                    <td>{formatDate(event.created_at)}</td>
                    <td>
                      <div className="btn-group btn-group-sm">
                        <Link to={`/events/${event.id}`} className="btn btn-outline-primary">
                          View
                        </Link>
                        <Link to={`/events/${event.id}/edit`} className="btn btn-outline-secondary">
                          Edit
                        </Link>
                        <button
                          type="button"
                          className="btn btn-outline-danger"
                          onClick={() => setDeleteTarget(event)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filteredEvents.length === 0 && (
                  <tr>
                    <td colSpan="7" className="text-center text-muted py-4">
                      No matching events found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ConfirmModal
        show={Boolean(deleteTarget)}
        title="Delete Event"
        message={`Are you sure you want to delete "${deleteTarget?.event_name || 'this event'}"? All participants and expenses in it will also be removed.`}
        confirmText="Delete Event"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </>
  );
}
