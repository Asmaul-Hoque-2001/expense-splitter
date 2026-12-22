import { useEffect, useState } from 'react';
import { Link, useNavigate, useOutletContext, useParams } from 'react-router-dom';
import { eventsApi } from '../services/api';
import { useToast } from '../context/ToastContext';
import StatCard from '../components/StatCard';
import EmptyState from '../components/EmptyState';
import LoadingSpinner from '../components/LoadingSpinner';
import { formatCurrency, formatDate } from '../utils/formatters';

export default function EventDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showFlash } = useToast();
  const { setActiveEventId } = useOutletContext();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setActiveEventId(id);
    let mounted = true;
    eventsApi
      .get(id)
      .then((res) => {
        if (mounted) setData(res);
      })
      .catch((err) => {
        if (mounted) {
          showFlash('danger', err.message || 'You do not have access to this event.');
          navigate('/events');
        }
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [id, navigate, setActiveEventId, showFlash]);

  if (loading || !data) {
    return <LoadingSpinner label="Loading event details..." />;
  }

  const { event, participants_count, expenses_count, total_expense, amount_paid, amount_owed, balances, transactions } = data;

  return (
    <>
      <div className="page-header d-flex justify-content-between align-items-center flex-wrap gap-3">
        <div>
          <p className="text-muted mb-1">Event Overview</p>
          <h2 className="mb-0 fw-bold">{event.event_name}</h2>
        </div>
        <div className="d-flex gap-2 flex-wrap">
          <Link to={`/events/${id}/participants/add`} className="btn btn-primary">
            <i className="bi bi-person-plus me-1"></i>Add Participant
          </Link>
          <Link to={`/events/${id}/expenses/add`} className="btn btn-outline-primary">
            <i className="bi bi-plus-circle me-1"></i>Add Expense
          </Link>
          <Link to={`/events/${id}/settlement`} className="btn btn-outline-secondary">
            Settlement Report
          </Link>
          <Link to={`/events/${id}/edit`} className="btn btn-outline-secondary">
            <i className="bi bi-pencil me-1"></i>Edit
          </Link>
        </div>
      </div>

      <div className="row g-4 mb-4">
        <div className="col-md-6 col-lg-3">
          <StatCard icon="bi-people" value={participants_count} label="Participants" />
        </div>
        <div className="col-md-6 col-lg-3">
          <StatCard icon="bi-receipt-cutoff" value={expenses_count} label="Total Expenses" />
        </div>
        <div className="col-md-6 col-lg-3">
          <StatCard icon="bi-cash" value={formatCurrency(amount_paid)} label="Amount Paid" />
        </div>
        <div className="col-md-6 col-lg-3">
          <StatCard icon="bi-hourglass" value={formatCurrency(amount_owed)} label="Amount Pending" />
        </div>
      </div>

      <div className="card-box p-4 mb-4">
        <div className="row g-2">
          <div className="col-md-6">
            <p className="mb-2">
              <strong>Description:</strong> {event.description || 'No description provided.'}
            </p>
            <p className="mb-0">
              <strong>Date:</strong> {formatDate(event.event_date)}
            </p>
          </div>
          <div className="col-md-6">
            <p className="mb-2">
              <strong>Location:</strong> {event.location || '—'}
            </p>
            <p className="mb-0">
              <strong>Total Expense:</strong> {formatCurrency(total_expense)}
            </p>
          </div>
        </div>
      </div>

      <div className="row g-4">
        <div className="col-xl-8">
          <div className="card-box p-3">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h4 className="mb-0 fw-semibold">Participants</h4>
              <Link to={`/events/${id}/participants`} className="btn btn-sm btn-outline-primary">
                Manage Participants
              </Link>
            </div>
            {balances.length === 0 ? (
              <EmptyState icon="bi-people" title="No participants added yet." />
            ) : (
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0">
                  <thead className="table-light">
                    <tr>
                      <th>Name</th>
                      <th>Paid</th>
                      <th>Share</th>
                      <th>Balance</th>
                    </tr>
                  </thead>
                  <tbody>
                    {balances.map((b) => (
                      <tr key={b.id}>
                        <td className="fw-medium">{b.name}</td>
                        <td>{formatCurrency(b.total_paid)}</td>
                        <td>{formatCurrency(b.total_share)}</td>
                        <td
                          className={
                            b.balance > 0
                              ? 'balance-positive'
                              : b.balance < 0
                              ? 'balance-negative'
                              : 'balance-zero'
                          }
                        >
                          {formatCurrency(b.balance)}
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
              <h4 className="mb-0 fw-semibold">Settlement Summary</h4>
              <Link to={`/events/${id}/settlement`} className="btn btn-sm btn-outline-secondary">
                Details
              </Link>
            </div>
            {transactions.length === 0 ? (
              <div className="alert alert-success mb-0">Everyone is settled.</div>
            ) : (
              <ul className="list-group list-group-flush">
                {transactions.map((t, idx) => (
                  <li key={`${t.from}-${t.to}-${idx}`} className="list-group-item px-0 d-flex justify-content-between align-items-center">
                    <span>
                      <strong>{t.from}</strong> <i className="bi bi-arrow-right mx-1 text-primary"></i>{' '}
                      <strong>{t.to}</strong>
                    </span>
                    <span className="badge text-bg-primary rounded-pill">
                      {formatCurrency(t.amount)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
