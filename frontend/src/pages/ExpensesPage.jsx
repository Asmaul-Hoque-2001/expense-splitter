import { useEffect, useState } from 'react';
import { Link, useNavigate, useOutletContext, useParams } from 'react-router-dom';
import { expensesApi } from '../services/api';
import { useToast } from '../context/ToastContext';
import EmptyState from '../components/EmptyState';
import LoadingSpinner from '../components/LoadingSpinner';
import { formatCurrency, formatDate } from '../utils/formatters';

export default function ExpensesPage() {
  const { eventId } = useParams();
  const navigate = useNavigate();
  const { showFlash } = useToast();
  const { setActiveEventId } = useOutletContext();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setActiveEventId(eventId);
    let mounted = true;
    expensesApi
      .list(eventId)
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
    return <LoadingSpinner label="Loading expenses..." />;
  }

  const { event, total_expense, expenses } = data;

  return (
    <>
      <div className="page-header d-flex justify-content-between align-items-center flex-wrap gap-3">
        <div>
          <p className="text-muted mb-1">Event Expenses</p>
          <h2 className="mb-0 fw-bold">{event.event_name}</h2>
        </div>
        <div className="d-flex gap-2">
          <Link to={`/events/${eventId}`} className="btn btn-outline-secondary">
            Event Overview
          </Link>
          <Link to={`/events/${eventId}/expenses/add`} className="btn btn-primary">
            <i className="bi bi-plus-lg me-1"></i>Add Expense
          </Link>
        </div>
      </div>

      <div className="card-box p-3 mb-4 d-flex justify-content-between align-items-center flex-wrap gap-2">
        <h5 className="mb-0">
          Total Expense: <strong className="text-primary">{formatCurrency(total_expense)}</strong>
        </h5>
        <span className="text-muted small">{expenses.length} recorded expense(s)</span>
      </div>

      {expenses.length === 0 ? (
        <EmptyState
          icon="bi-receipt"
          title="No expenses recorded yet."
          subtitle="Add your first expense to split costs among participants."
          action={
            <Link to={`/events/${eventId}/expenses/add`} className="btn btn-primary">
              + Add Expense
            </Link>
          }
        />
      ) : (
        <div className="card-box p-3">
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead className="table-light">
                <tr>
                  <th>Expense</th>
                  <th>Date</th>
                  <th>Payer</th>
                  <th>Amount</th>
                  <th>Split Type</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {expenses.map((expense) => (
                  <tr key={expense.id}>
                    <td className="fw-medium">{expense.title}</td>
                    <td>{formatDate(expense.expense_date)}</td>
                    <td>{expense.payer_name}</td>
                    <td className="fw-semibold">{formatCurrency(expense.amount)}</td>
                    <td>
                      <span
                        className={`badge ${
                          expense.split_type === 'equal'
                            ? 'text-bg-info'
                            : 'text-bg-secondary'
                        }`}
                      >
                        {expense.split_type === 'equal' ? 'Equal' : 'Individual'}
                      </span>
                    </td>
                    <td>
                      <div className="btn-group btn-group-sm">
                        <Link to={`/expenses/${expense.id}`} className="btn btn-outline-primary">
                          View
                        </Link>
                        <Link to={`/expenses/${expense.id}/edit`} className="btn btn-outline-secondary">
                          Edit
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </>
  );
}
