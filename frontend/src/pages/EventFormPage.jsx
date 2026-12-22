import { useEffect, useState } from 'react';
import { Link, useNavigate, useOutletContext, useParams } from 'react-router-dom';
import { eventsApi } from '../services/api';
import { useToast } from '../context/ToastContext';
import LoadingSpinner from '../components/LoadingSpinner';
import { getTodayInputDate } from '../utils/formatters';

export default function EventFormPage({ mode = 'create' }) {
  const isEdit = mode === 'edit';
  const { id } = useParams();
  const navigate = useNavigate();
  const { showFlash } = useToast();
  const { setActiveEventId } = useOutletContext();

  const [form, setForm] = useState({
    event_name: '',
    description: '',
    event_date: isEdit ? '' : getTodayInputDate(),
    location: '',
  });
  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isEdit) {
      setActiveEventId(null);
      return;
    }

    setActiveEventId(id);
    let mounted = true;
    eventsApi
      .get(id)
      .then((res) => {
        if (mounted && res.event) {
          setForm({
            event_name: res.event.event_name || '',
            description: res.event.description || '',
            event_date: res.event.event_date || '',
            location: res.event.location || '',
          });
        }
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
  }, [id, isEdit, navigate, setActiveEventId, showFlash]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.event_name.trim() || !form.event_date.trim()) {
      setError('Event name and event date are required.');
      return;
    }

    setSubmitting(true);
    try {
      if (isEdit) {
        await eventsApi.update(id, form);
        showFlash('success', 'Event updated successfully.');
        navigate(`/events/${id}`);
      } else {
        const res = await eventsApi.create(form);
        showFlash('success', 'Event created successfully.');
        navigate(`/events/${res.event.id}`);
      }
    } catch (err) {
      setError(err.message || 'Something went wrong while saving the event.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading event..." />;
  }

  return (
    <>
      <div className="page-header">
        <p className="text-muted mb-1">{isEdit ? 'Edit Event' : 'New Event'}</p>
        <h2 className="mb-0 fw-bold">
          {isEdit ? form.event_name || 'Edit Event' : 'Create a Group Event'}
        </h2>
      </div>

      <div className="card-box p-4 mx-auto" style={{ maxWidth: '700px' }}>
        {error && (
          <div className="alert alert-danger" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label htmlFor="event_name" className="form-label">
              Event Name <span className="text-danger">*</span>
            </label>
            <input
              type="text"
              className="form-control"
              id="event_name"
              name="event_name"
              value={form.event_name}
              onChange={handleChange}
              required
            />
          </div>

          <div className="mb-3">
            <label htmlFor="description" className="form-label">
              Description
            </label>
            <textarea
              className="form-control"
              id="description"
              name="description"
              rows="3"
              value={form.description}
              onChange={handleChange}
            />
          </div>

          <div className="row">
            <div className="col-md-6 mb-3">
              <label htmlFor="event_date" className="form-label">
                Event Date <span className="text-danger">*</span>
              </label>
              <input
                type="date"
                className="form-control"
                id="event_date"
                name="event_date"
                value={form.event_date}
                onChange={handleChange}
                required
              />
            </div>
            <div className="col-md-6 mb-3">
              <label htmlFor="location" className="form-label">
                Location
              </label>
              <input
                type="text"
                className="form-control"
                id="location"
                name="location"
                value={form.location}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="d-flex gap-2">
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Saving...' : isEdit ? 'Update Event' : 'Create Event'}
            </button>
            <Link
              to={isEdit ? `/events/${id}` : '/events'}
              className="btn btn-outline-secondary"
            >
              {isEdit ? 'Back' : 'Cancel'}
            </Link>
          </div>
        </form>
      </div>
    </>
  );
}
