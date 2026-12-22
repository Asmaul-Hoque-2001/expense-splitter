import { useEffect, useState } from 'react';
import { Link, useNavigate, useOutletContext, useParams } from 'react-router-dom';
import { participantsApi } from '../services/api';
import { useToast } from '../context/ToastContext';

export default function AddParticipantPage() {
  const { eventId } = useParams();
  const navigate = useNavigate();
  const { showFlash } = useToast();
  const { setActiveEventId } = useOutletContext();

  const [form, setForm] = useState({ name: '', email: '', phone: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setActiveEventId(eventId);
  }, [eventId, setActiveEventId]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.name.trim()) {
      setError('Participant name is required.');
      return;
    }

    setSubmitting(true);
    try {
      await participantsApi.add(eventId, form);
      showFlash('success', 'Participant added successfully.');
      navigate(`/events/${eventId}/participants`);
    } catch (err) {
      setError(err.message || 'Something went wrong while adding the participant.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <div className="page-header">
        <p className="text-muted mb-1">Add Participant</p>
        <h2 className="mb-0 fw-bold">Add Person to Event</h2>
      </div>

      <div className="card-box p-4 mx-auto" style={{ maxWidth: '700px' }}>
        {error && (
          <div className="alert alert-danger" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label htmlFor="name" className="form-label">
              Name <span className="text-danger">*</span>
            </label>
            <input
              type="text"
              className="form-control"
              id="name"
              name="name"
              value={form.name}
              onChange={handleChange}
              required
            />
          </div>

          <div className="mb-3">
            <label htmlFor="email" className="form-label">
              Email
            </label>
            <input
              type="email"
              className="form-control"
              id="email"
              name="email"
              value={form.email}
              onChange={handleChange}
            />
          </div>

          <div className="mb-3">
            <label htmlFor="phone" className="form-label">
              Phone
            </label>
            <input
              type="text"
              className="form-control"
              id="phone"
              name="phone"
              value={form.phone}
              onChange={handleChange}
            />
          </div>

          <div className="d-flex gap-2">
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Adding...' : 'Add Participant'}
            </button>
            <Link to={`/events/${eventId}/participants`} className="btn btn-outline-secondary">
              Back
            </Link>
          </div>
        </form>
      </div>
    </>
  );
}
