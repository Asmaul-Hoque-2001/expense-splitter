import { useEffect, useState } from 'react';
import { Link, useNavigate, useOutletContext, useParams } from 'react-router-dom';
import { settlementApi } from '../services/api';
import { useToast } from '../context/ToastContext';
import LoadingSpinner from '../components/LoadingSpinner';
import { formatCurrency } from '../utils/formatters';

export default function SettlementPage() {
  const { eventId } = useParams();
  const navigate = useNavigate();
  const { showFlash } = useToast();
  const { setActiveEventId } = useOutletContext();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setActiveEventId(eventId);
    let mounted = true;
    settlementApi
      .get(eventId)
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
  }, [eventId, navigate, setActiveEventId, showFlash]);

  if (loading || !data) {
    return <LoadingSpinner label="Calculating settlement..." />;
  }

  const { event, total_expense, balances, transactions } = data;

  return (
    <>
      <div className="page-header d-flex justify-content-between align-items-center flex-wrap gap-3">
        <div>
          <p className="text-muted mb-1">Settlement Report</p>
          <h2 className="mb-0 fw-bold">{event.event_name}</h2>
        </div>
        <div className="d-flex gap-2">
          <Link to={`/events/${eventId}`} className="btn btn-outline-secondary">
            Event Overview
          </Link>
          <Link to={`/events/${eventId}/expenses`} className="btn btn-outline-primary">
            View Expenses
          </Link>
        </div>
      </div>

      <div className="card-box p-3 mb-4">
        <h5 className="mb-0">
          Event Total: <strong className="text-primary">{formatCurrency(total_expense)}</strong>
        </h5>
      </div>

      <div className="card-box p-3 mb-4">
        <h4 className="mb-3 fw-semibold">Participant Summary</h4>
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th>Participant</th>
                <th>Paid</th>
                <th>Share</th>
                <th>Balance</th>
                <th>Status</th>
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
                  <td>
                    {b.balance > 0.005 ? (
                      <span className="badge bg-success">Receive</span>
                    ) : b.balance < -0.005 ? (
                      <span className="badge bg-danger">Owes</span>
                    ) : (
                      <span className="badge bg-secondary">Settled</span>
                    )}
                  </td>
                </tr>
              ))}
              {balances.length === 0 && (
                <tr>
                  <td colSpan="5" className="text-center text-muted py-3">
                    No participants in this event yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card-box p-3">
        <h4 className="mb-3 fw-semibold">Settlement Transfers</h4>
        {transactions.length === 0 ? (
          <div className="alert alert-success mb-0">
            Everyone is settled and no transfers are needed.
          </div>
        ) : (
          <ul className="list-group list-group-flush">
            {transactions.map((t, idx) => (
              <li
                key={`${t.from}-${t.to}-${idx}`}
                className="list-group-item px-0 d-flex justify-content-between align-items-center"
              >
                <span>
                  <strong>{t.from}</strong> <i className="bi bi-arrow-right mx-2 text-primary"></i>
                  <strong>{t.to}</strong>
                </span>
                <span className="fs-6 fw-bold text-primary">{formatCurrency(t.amount)}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
