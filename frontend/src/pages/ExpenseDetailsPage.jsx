import { useEffect, useState } from 'react';
import { Link, useNavigate, useOutletContext, useParams } from 'react-router-dom';
import { expensesApi } from '../services/api';
import { useToast } from '../context/ToastContext';
import LoadingSpinner from '../components/LoadingSpinner';
import ConfirmModal from '../components/ConfirmModal';
import { formatCurrency, formatDate } from '../utils/formatters';

export default function ExpenseDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showFlash } = useToast();
  const { setActiveEventId } = useOutletContext();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showDelete, setShowDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let mounted = true;
    expensesApi
      .get(id)
      .then((res) => {
        if (!mounted) return;
        setData(res);
        setActiveEventId(String(res.expense.event_id));
      })
      .catch((err) => {
        if (mounted) {
          showFlash('danger', err.message || 'Expense not found.');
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

  const handleDelete = async () => {
    setDeleting(true);
    try {
      const res = await expensesApi.remove(id);
      showFlash('success', 'Expense deleted successfully.');
      navigate(`/events/${res.event_id}/expenses`);
    } catch (err) {
      showFlash('danger', err.message || 'Something went wrong while deleting the expense.');
      setShowDelete(false);
    } finally {
      setDeleting(false);
    }
  };

  if (loading || !data) {
    return <LoadingSpinner label="Loading expense details..." />;
  }

  const { expense, splits } = data;

  return (
    <>
      <div className="page-header d-flex justify-content-between align-items-center flex-wrap gap-3">
        <div>
          <p className="text-muted mb-1">Expense Details</p>
          <h2 className="mb-0 fw-bold">{expense.title}</h2>
        </div>
        <div className="d-flex gap-2 flex-wrap">
          <Link to={`/expenses/${expense.id}/edit`} className="btn btn-primary">
            <i className="bi bi-pencil me-1"></i>Edit Expense
          </Link>
          <button
            type="button"
            className="btn btn-outline-danger"
            onClick={() => setShowDelete(true)}
          >
            <i className="bi bi-trash me-1"></i>Delete Expense
          </button>
          <Link to={`/events/${expense.event_id}/expenses`} className="btn btn-outline-secondary">
            Back to Expenses
          </Link>
        </div>
      </div>

      <div className="card-box p-4 mb-4">
        <div className="row g-2">
          <div className="col-md-6">
            <p className="mb-2">
              <strong>Description:</strong> {expense.description || 'No description provided.'}
            </p>
            <p className="mb-2">
              <strong>Total:</strong> {formatCurrency(expense.amount)}
            </p>
            <p className="mb-0">
              <strong>Date:</strong> {formatDate(expense.expense_date)}
            </p>
          </div>
          <div className="col-md-6">
            <p className="mb-2">
              <strong>Payer:</strong> {expense.payer_name}
            </p>
            <p className="mb-2">
              <strong>Split Type:</strong>{' '}
              {expense.split_type === 'equal' ? 'Equal' : 'Individual'}
            </p>
            <p className="mb-0">
              <strong>Event:</strong>{' '}
              <Link to={`/events/${expense.event_id}`}>{expense.event_name}</Link>
            </p>
          </div>
        </div>
      </div>

      <div className="card-box p-3">
        <h4 className="mb-3 fw-semibold">Participant Breakdown</h4>
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th>Participant</th>
                <th>Share</th>
              </tr>
            </thead>
            <tbody>
              {splits.length === 0 ? (
                <tr>
                  <td colSpan="2" className="text-center text-muted py-3">
                    No split records available.
                  </td>
                </tr>
              ) : (
                splits.map((row) => (
                  <tr key={row.id}>
                    <td className="fw-medium">{row.name}</td>
                    <td className="fw-semibold">{formatCurrency(row.share_amount)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <ConfirmModal
        show={showDelete}
        title="Delete Expense"
        message={`Are you sure you want to delete "${expense.title}"?`}
        confirmText="Delete Expense"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setShowDelete(false)}
      />
    </>
  );
}
