import { useEffect, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { dashboardApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import StatCard from '../components/StatCard';
import EmptyState from '../components/EmptyState';
import LoadingSpinner from '../components/LoadingSpinner';
import { formatCurrency, formatDate, formatDateTime } from '../utils/formatters';

export default function DashboardPage() {
  const { user } = useAuth();
  const { showFlash } = useToast();
  const { setActiveEventId } = useOutletContext();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setActiveEventId(null);
    let mounted = true;
    dashboardApi
      .get()
      .then((res) => {
        if (mounted) setData(res);
      })
      .catch((err) => {
        if (mounted) showFlash('danger', err.message || 'Failed to load dashboard.');
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [setActiveEventId, showFlash]);

  if (loading) {
    return <LoadingSpinner label="Loading dashboard..." />;
  }

  const stats = data?.stats || {
    total_events: 0,
    total_participants: 0,
    total_expenses: 0,
    pending_amount: 0,
  };
  const recentEvents = data?.recent_events || [];
  const recentActivities = data?.recent_activities || [];

  return (
    <>
      <div className="page-header d-flex justify-content-between align-items-center flex-wrap gap-3">
        <div>
          <p className="text-muted mb-1">Overview</p>
          <h2 className="mb-0 fw-bold">Welcome, {user?.name}</h2>
        </div>
        <Link to="/events/new" className="btn btn-primary">
          <i className="bi bi-plus-lg me-1"></i>Create Event
        </Link>
      </div>

      <div className="row g-4 mb-4">
        <div className="col-md-6 col-xl-3">
          <StatCard
            icon="bi-calendar-event"
            value={stats.total_events}
            badgeValue={stats.total_events}
            label="Total Events"
          />
        </div>
        <div className="col-md-6 col-xl-3">
          <StatCard
            icon="bi-people"
            value={stats.total_participants}
            badgeValue={stats.total_participants}
            label="Total Participants"
          />
        </div>
        <div className="col-md-6 col-xl-3">
          <StatCard
            icon="bi-receipt"
            value={stats.total_expenses}
            badgeValue={stats.total_expenses}
            label="Total Expenses"
          />
        </div>
        <div className="col-md-6 col-xl-3">
          <StatCard
            icon="bi-hourglass-split"
            value={formatCurrency(stats.pending_amount)}
            badgeValue={formatCurrency(stats.pending_amount)}
            label="Pending Amount"
          />
        </div>
      </div>

      <div className="row g-4">
        <div className="col-xl-8">
          <div className="card-box p-3">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h4 className="mb-0 fw-semibold">Recent Events</h4>
              <Link to="/events" className="btn btn-sm btn-outline-primary">
                View all
              </Link>
            </div>

            {recentEvents.length === 0 ? (
              <EmptyState
                icon="bi-calendar-plus"
                title="No events yet."
                subtitle="Create your first group event to start splitting expenses."
                action={
                  <Link to="/events/new" className="btn btn-sm btn-primary">
                    + Create Event
                  </Link>
                }
              />
            ) : (
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0">
                  <thead className="table-light">
                    <tr>
                      <th>Event Name</th>
                      <th>Date</th>
                      <th>Location</th>
                      <th>Participants</th>
                      <th>Total Expense</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentEvents.map((event) => (
                      <tr key={event.id}>
                        <td className="fw-medium">{event.event_name}</td>
                        <td>{formatDate(event.event_date)}</td>
                        <td>{event.location || '—'}</td>
                        <td>
                          <span className="badge text-bg-light border">
                            {event.participants_count}
                          </span>
                        </td>
                        <td className="fw-semibold">{formatCurrency(event.total_expense)}</td>
                        <td>
                          <Link to={`/events/${event.id}`} className="btn btn-sm btn-primary">
                            View
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        <div className="col-xl-4">
          <div className="card-box p-3 h-100">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h4 className="mb-0 fw-semibold">Recent Activities</h4>
            </div>

            {recentActivities.length === 0 ? (
              <EmptyState icon="bi-activity" title="No recent activity." />
            ) : (
              <div className="list-group list-group-flush">
                {recentActivities.map((activity) => (
                  <div key={activity.id} className="list-group-item px-0">
                    <small className="text-uppercase text-primary fw-semibold d-block">
                      {activity.activity_type.replace(/_/g, ' ')}
                    </small>
                    <p className="mb-1">{activity.description}</p>
                    <small className="text-muted">{formatDateTime(activity.created_at)}</small>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
