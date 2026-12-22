import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useOutletContext, useParams } from 'react-router-dom';
import { expensesApi, participantsApi } from '../services/api';
import { useToast } from '../context/ToastContext';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import { formatCurrency, getTodayInputDate } from '../utils/formatters';

export default function ExpenseFormPage({ mode = 'create' }) {
  const isEdit = mode === 'edit';
  const { eventId: routeEventId, id: expenseId } = useParams();
  const navigate = useNavigate();
  const { showFlash } = useToast();
  const { setActiveEventId } = useOutletContext();

  const [eventId, setEventId] = useState(routeEventId || '');
  const [participants, setParticipants] = useState([]);
  const [form, setForm] = useState({
    title: '',
    expense_date: isEdit ? '' : getTodayInputDate(),
    description: '',
    amount: '',
    payer_participant_id: '',
    split_type: 'equal',
  });
  const [selectedIds, setSelectedIds] = useState([]);
  const [individualShares, setIndividualShares] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;

    async function init() {
      setLoading(true);
      try {
        if (isEdit) {
          const res = await expensesApi.get(expenseId);
          if (!mounted) return;
          const { expense, splits, participants: eventParticipants } = res;
          setEventId(String(expense.event_id));
          setActiveEventId(String(expense.event_id));
          setParticipants(eventParticipants || []);
          setForm({
            title: expense.title || '',
            expense_date: expense.expense_date || '',
            description: expense.description || '',
            amount: String(expense.amount || ''),
            payer_participant_id: String(expense.payer_participant_id || ''),
            split_type: expense.split_type || 'equal',
          });

          const splitMap = {};
          const checked = [];
          for (const s of splits || []) {
            checked.push(Number(s.participant_id));
            splitMap[Number(s.participant_id)] = String(Number(s.share_amount).toFixed(2));
          }
          setSelectedIds(checked);
          setIndividualShares(splitMap);
        } else {
          setActiveEventId(routeEventId);
          const res = await participantsApi.list(routeEventId);
          if (!mounted) return;
          const list = res.participants || [];
          setParticipants(list);
          setSelectedIds(list.map((p) => Number(p.id)));
        }
      } catch (err) {
        if (mounted) {
          showFlash('danger', err.message || 'Unable to load expense form.');
          navigate('/events');
        }
      } finally {
        if (mounted) setLoading(false);
      }
    }

    init();
    return () => {
      mounted = false;
    };
  }, [isEdit, expenseId, routeEventId, navigate, setActiveEventId, showFlash]);

  const numericAmount = Number.parseFloat(form.amount) || 0;

  const equalPerPerson = useMemo(() => {
    if (selectedIds.length === 0 || numericAmount <= 0) return 0;
    return numericAmount / selectedIds.length;
  }, [numericAmount, selectedIds.length]);

  const individualEnteredTotal = useMemo(() => {
    return selectedIds.reduce((sum, pid) => {
      const val = Number.parseFloat(individualShares[pid] || 0) || 0;
      return sum + val;
    }, 0);
  }, [selectedIds, individualShares]);

  const remainingAmount = numericAmount - individualEnteredTotal;

  const toggleParticipant = (pid) => {
    const numId = Number(pid);
    setSelectedIds((prev) =>
      prev.includes(numId) ? prev.filter((item) => item !== numId) : [...prev, numId]
    );
  };

  const handleSelectAll = () => {
    setSelectedIds(participants.map((p) => Number(p.id)));
  };

  const handleClearAll = () => {
    setSelectedIds([]);
  };

  const handleDistributeEvenly = () => {
    if (selectedIds.length === 0 || numericAmount <= 0) return;
    const base = Math.floor((numericAmount / selectedIds.length) * 100) / 100;
    const nextShares = { ...individualShares };
    let running = 0;
    selectedIds.forEach((pid, idx) => {
      if (idx === selectedIds.length - 1) {
        nextShares[pid] = (numericAmount - running).toFixed(2);
      } else {
        nextShares[pid] = base.toFixed(2);
        running += base;
      }
    });
    setIndividualShares(nextShares);
  };

  const handleShareChange = (pid, value) => {
    setIndividualShares((prev) => ({
      ...prev,
      [pid]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.title.trim() || !form.expense_date || !form.payer_participant_id || numericAmount <= 0) {
      setError('Expense title, date, payer and amount are required.');
      return;
    }

    if (selectedIds.length === 0) {
      setError('Select at least one participant for the expense.');
      return;
    }

    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      amount: numericAmount,
      expense_date: form.expense_date,
      payer_participant_id: Number(form.payer_participant_id),
      split_type: form.split_type,
    };

    if (form.split_type === 'equal') {
      payload.participant_ids = selectedIds;
    } else {
      const splits = selectedIds.map((pid) => ({
        participant_id: pid,
        share_amount: Number.parseFloat(individualShares[pid] || 0) || 0,
      }));
      if (splits.some((s) => s.share_amount < 0)) {
        setError('Individual share values cannot be negative.');
        return;
      }
      if (Math.abs(individualEnteredTotal - numericAmount) > 0.01) {
        setError('Individual split total must equal the expense amount.');
        return;
      }
      payload.splits = splits;
    }

    setSubmitting(true);
    try {
      if (isEdit) {
        await expensesApi.update(expenseId, payload);
        showFlash('success', 'Expense updated successfully.');
        navigate(`/expenses/${expenseId}`);
      } else {
        await expensesApi.create(eventId, payload);
        showFlash('success', 'Expense added successfully.');
        navigate(`/events/${eventId}/expenses`);
      }
    } catch (err) {
      setError(err.message || 'Something went wrong while saving the expense.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading expense form..." />;
  }

  return (
    <>
      <div className="page-header">
        <p className="text-muted mb-1">{isEdit ? 'Edit Expense' : 'New Expense'}</p>
        <h2 className="mb-0 fw-bold">{isEdit ? form.title || 'Edit Expense' : 'Add Expense'}</h2>
      </div>

      {participants.length === 0 ? (
        <EmptyState
          icon="bi-people"
          title="No participants in this event yet."
          subtitle="Please add at least one participant before recording an expense."
          action={
            <Link to={`/events/${eventId}/participants/add`} className="btn btn-primary">
              + Add Participant
            </Link>
          }
        />
      ) : (
        <div className="card-box p-4 mx-auto" style={{ maxWidth: '900px' }}>
          {error && (
            <div className="alert alert-danger" role="alert">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="row g-3">
              <div className="col-md-6">
                <label htmlFor="title" className="form-label">
                  Expense Title <span className="text-danger">*</span>
                </label>
                <input
                  type="text"
                  className="form-control"
                  id="title"
                  value={form.title}
                  onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                  required
                />
              </div>

              <div className="col-md-6">
                <label htmlFor="expense_date" className="form-label">
                  Expense Date <span className="text-danger">*</span>
                </label>
                <input
                  type="date"
                  className="form-control"
                  id="expense_date"
                  value={form.expense_date}
                  onChange={(e) => setForm((p) => ({ ...p, expense_date: e.target.value }))}
                  required
                />
              </div>

              <div className="col-12">
                <label htmlFor="description" className="form-label">
                  Description
                </label>
                <textarea
                  className="form-control"
                  id="description"
                  rows="3"
                  value={form.description}
                  onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                />
              </div>

              <div className="col-md-6">
                <label htmlFor="amount" className="form-label">
                  Amount (₹) <span className="text-danger">*</span>
                </label>
                <input
                  type="number"
                  className="form-control"
                  id="amount"
                  min="0.01"
                  step="0.01"
                  value={form.amount}
                  onChange={(e) => setForm((p) => ({ ...p, amount: e.target.value }))}
                  required
                />
              </div>

              <div className="col-md-6">
                <label htmlFor="payer" className="form-label">
                  Payer <span className="text-danger">*</span>
                </label>
                <select
                  className="form-select"
                  id="payer"
                  value={form.payer_participant_id}
                  onChange={(e) => setForm((p) => ({ ...p, payer_participant_id: e.target.value }))}
                  required
                >
                  <option value="">Select payer</option>
                  {participants.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-12">
                <label htmlFor="splitType" className="form-label">
                  Split Type
                </label>
                <select
                  className="form-select"
                  id="splitType"
                  value={form.split_type}
                  onChange={(e) => setForm((p) => ({ ...p, split_type: e.target.value }))}
                >
                  <option value="equal">Equal Split</option>
                  <option value="individual">Individual Split</option>
                </select>
              </div>

              {form.split_type === 'equal' ? (
                <div className="col-12">
                  <div className="border rounded p-3 bg-light">
                    <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
                      <h5 className="mb-0">Who participated?</h5>
                      <div className="btn-group btn-group-sm">
                        <button type="button" className="btn btn-outline-secondary" onClick={handleSelectAll}>
                          Select All
                        </button>
                        <button type="button" className="btn btn-outline-secondary" onClick={handleClearAll}>
                          Clear
                        </button>
                      </div>
                    </div>

                    {participants.map((p) => {
                      const pid = Number(p.id);
                      const checked = selectedIds.includes(pid);
                      return (
                        <div className="form-check mb-2" key={pid}>
                          <input
                            className="form-check-input"
                            type="checkbox"
                            id={`equal_p_${pid}`}
                            checked={checked}
                            onChange={() => toggleParticipant(pid)}
                          />
                          <label className="form-check-label" htmlFor={`equal_p_${pid}`}>
                            {p.name}
                          </label>
                        </div>
                      );
                    })}

                    <div className="mt-3 pt-2 border-top text-muted small">
                      <div>
                        <strong>Selected Members:</strong> {selectedIds.length}
                      </div>
                      <div>
                        <strong>Expense Amount:</strong> {formatCurrency(numericAmount)}
                      </div>
                      <div>
                        <strong>Each person:</strong> {formatCurrency(equalPerPerson)}
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="col-12">
                  <div className="border rounded p-3 bg-light">
                    <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
                      <h5 className="mb-0">Individual Share Allocation</h5>
                      <div className="d-flex gap-2">
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-primary"
                          onClick={handleDistributeEvenly}
                        >
                          Split Evenly
                        </button>
                        <button type="button" className="btn btn-sm btn-outline-secondary" onClick={handleSelectAll}>
                          Select All
                        </button>
                      </div>
                    </div>

                    {participants.map((p) => {
                      const pid = Number(p.id);
                      const checked = selectedIds.includes(pid);
                      return (
                        <div className="row g-2 align-items-center mb-2" key={pid}>
                          <div className="col-md-7">
                            <div className="form-check">
                              <input
                                className="form-check-input"
                                type="checkbox"
                                id={`ind_p_${pid}`}
                                checked={checked}
                                onChange={() => toggleParticipant(pid)}
                              />
                              <label className="form-check-label" htmlFor={`ind_p_${pid}`}>
                                {p.name}
                              </label>
                            </div>
                          </div>
                          <div className="col-md-5">
                            <input
                              type="number"
                              className="form-control"
                              min="0"
                              step="0.01"
                              placeholder="₹0.00"
                              disabled={!checked}
                              value={checked ? individualShares[pid] ?? '0.00' : '0.00'}
                              onChange={(e) => handleShareChange(pid, e.target.value)}
                            />
                          </div>
                        </div>
                      );
                    })}

                    <div className="mt-3 pt-2 border-top small">
                      <p className="mb-1">
                        <strong>Entered Total:</strong> {formatCurrency(individualEnteredTotal)}
                      </p>
                      <p className="mb-1">
                        <strong>Expense Amount:</strong> {formatCurrency(numericAmount)}
                      </p>
                      <p className="mb-0">
                        <strong>Remaining Amount:</strong>{' '}
                        <span
                          className={
                            Math.abs(remainingAmount) <= 0.01
                              ? 'text-success fw-bold'
                              : 'text-danger fw-bold'
                          }
                        >
                          {formatCurrency(remainingAmount)}
                        </span>
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="d-flex gap-2 mt-4">
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? 'Saving...' : isEdit ? 'Update Expense' : 'Save Expense'}
              </button>
              <Link
                to={isEdit ? `/expenses/${expenseId}` : `/events/${eventId}/expenses`}
                className="btn btn-outline-secondary"
              >
                Cancel
              </Link>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
