import { useEffect, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { eventsApi } from '../services/api';
import { useToast } from '../context/ToastContext';
import EmptyState from '../components/EmptyState';
import LoadingSpinner from '../components/LoadingSpinner';
import { formatCurrency, formatDate } from '../utils/formatters';

export default function EventPickerPage({ target = 'expenses' }) {
  const { showFlash } = useToast();
  const { setActiveEventId } = useOutletContext();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setActiveEventId(null);
    let mounted = true;
    eventsApi
      .list()
      .then((res) => {
        if (mounted) setEvents(res.events || []);
      })
      .catch((err) => {
        if (mounted) showFlash('danger', err.message || 'Failed to load events.');
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [setActiveEventId, showFlash]);

  const isSettlement = target === 'settlement';

  return (
    <>
      <div className="page-header d-flex justify-content-between align-items-center flex-wrap gap-3">
        <div>
          <p className="text-muted mb-1">{isSettlement ? 'Settlement' : 'Expenses'}</p>
          <h2 className="mb-0 fw-bold">
            Select an Event to View {isSettlement ? 'Settlement' : 'Expenses'}
          </h2>
        </div>
        <Link to="/events/new" className="btn btn-primary">
          + Create Event
        </Link>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading events..." />
      ) : events.length === 0 ? (
        <EmptyState
          icon="bi-calendar-plus"
          title="No events yet."
          subtitle="Create an event first to record expenses and view settlements."
          action={
            <Link to="/events/new" className="btn btn-primary">
              + Create Event
            </Link>
          }
        />
      ) : (
        <div className="row g-4">
          {events.map((event) => (
            <div className="col-md-6 col-xl-4" key={event.id}>
              <div className="card-box p-4 h-100 d-flex flex-column justify-content-between">
                <div>
                  <h5 className="fw-bold mb-1">{event.event_name}</h5>
                  <p className="text-muted small mb-3">
                    <i className="bi bi-calendar3 me-1"></i>
                    {formatDate(event.event_date)}
                    {event.location ? ` • ${event.location}` : ''}
                  </p>
                  <div className="d-flex justify-content-between small mb-3">
                    <span>Participants: <strong>{event.participants_count}</strong></span>
                    <span>Total: <strong>{formatCurrency(event.total_expense)}</strong></span>
                  </div>
                </div>
                <Link
                  to={`/events/${event.id}/${isSettlement ? 'settlement' : 'expenses'}`}
                  className="btn btn-primary w-100"
                >
                  Open {isSettlement ? 'Settlement Report' : 'Expenses'}
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
