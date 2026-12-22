import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useOutletContext, useParams } from 'react-router-dom';
import { participantsApi } from '../services/api';
import { useToast } from '../context/ToastContext';
import EmptyState from '../components/EmptyState';
import LoadingSpinner from '../components/LoadingSpinner';
import ConfirmModal from '../components/ConfirmModal';
import { formatCurrency } from '../utils/formatters';

export default function ParticipantsPage() {
  const { eventId } = useParams();
  const navigate = useNavigate();
  const { showFlash } = useToast();
  const { setActiveEventId } = useOutletContext();

  const [event, setEvent] = useState(null);
  const [participants, setParticipants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [removeTarget, setRemoveTarget] = useState(null);
  const [removing, setRemoving] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await participantsApi.list(eventId);
      setEvent(res.event);
      setParticipants(res.participants || []);
    } catch (err) {
      showFlash('danger', err.message || 'You do not have access to this event.');
      navigate('/events');
    } finally {
      setLoading(false);
    }
  }, [eventId, navigate, showFlash]);

  useEffect(() => {
    setActiveEventId(eventId);
    loadData();
  }, [eventId, setActiveEventId, loadData]);

  const handleRemove = async () => {
    if (!removeTarget) return;
    setRemoving(true);
    try {
      await participantsApi.remove(eventId, removeTarget.id);
      showFlash('success', 'Participant removed successfully.');
      setRemoveTarget(null);
      await loadData();
    } catch (err) {
      showFlash('danger', err.message || 'Something went wrong while removing the participant.');
      setRemoveTarget(null);
    } finally {
      setRemoving(false);
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading participants..." />;
  }

  return (
    <>
      <div className="page-header d-flex justify-content-between align-items-center flex-wrap gap-3">
        <div>
          <p className="text-muted mb-1">Event Participants</p>
          <h2 className="mb-0 fw-bold">{event?.event_name}</h2>
        </div>
        <div className="d-flex gap-2">
          <Link to={`/events/${eventId}`} className="btn btn-outline-secondary">
            Event Overview
          </Link>
          <Link to={`/events/${eventId}/participants/add`} className="btn btn-primary">
            <i className="bi bi-person-plus me-1"></i>Add Participant
          </Link>
        </div>
      </div>

      {participants.length === 0 ? (
        <EmptyState
          icon="bi-people"
          title="No participants added yet."
          subtitle="Add people to this event before recording expenses."
          action={
            <Link to={`/events/${eventId}/participants/add`} className="btn btn-primary">
              + Add Participant
            </Link>
          }
        />
      ) : (
        <div className="card-box p-3">
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead className="table-light">
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Total Paid</th>
                  <th>Total Share</th>
                  <th>Balance</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {participants.map((p) => (
                  <tr key={p.id}>
                    <td className="fw-medium">{p.name}</td>
                    <td>{p.email || '—'}</td>
                    <td>{p.phone || '—'}</td>
                    <td>{formatCurrency(p.total_paid)}</td>
                    <td>{formatCurrency(p.total_share)}</td>
                    <td
                      className={
                        p.balance > 0
                          ? 'balance-positive'
                          : p.balance < 0
                          ? 'balance-negative'
                          : 'balance-zero'
                      }
                    >
                      {formatCurrency(p.balance)}
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => setRemoveTarget(p)}
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ConfirmModal
        show={Boolean(removeTarget)}
        title="Remove Participant"
        message={`Are you sure you want to remove ${removeTarget?.name || 'this participant'}?`}
        confirmText="Remove"
        loading={removing}
        onConfirm={handleRemove}
        onCancel={() => setRemoveTarget(null)}
      />
    </>
  );
}
