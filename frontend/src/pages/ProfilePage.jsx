import { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { profileApi } from '../services/api';

export default function ProfilePage() {
  const { user, updateUser } = useAuth();
  const { showFlash } = useToast();
  const { setActiveEventId } = useOutletContext();

  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    current_password: '',
    new_password: '',
    confirm_password: '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setActiveEventId(null);
  }, [setActiveEventId]);

  useEffect(() => {
    if (user) {
      setForm((prev) => ({
        ...prev,
        name: user.name || '',
        phone: user.phone || '',
      }));
    }
  }, [user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.name.trim()) {
      setError('Name is required.');
      return;
    }

    if (form.new_password) {
      if (form.new_password.length < 6) {
        setError('New password must be at least 6 characters long.');
        return;
      }
      if (form.new_password !== form.confirm_password) {
        setError('New passwords do not match.');
        return;
      }
      if (!form.current_password) {
        setError('Current password is incorrect.');
        return;
      }
    }

    setSubmitting(true);
    try {
      const res = await profileApi.update(form);
      if (res.user) {
        updateUser(res.user);
      }
      setForm((prev) => ({
        ...prev,
        current_password: '',
        new_password: '',
        confirm_password: '',
      }));
      showFlash('success', 'Profile updated successfully.');
    } catch (err) {
      setError(err.message || 'Something went wrong while updating the profile.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <div className="page-header">
        <p className="text-muted mb-1">Profile</p>
        <h2 className="mb-0 fw-bold">Manage Account</h2>
      </div>

      <div className="card-box p-4 mx-auto" style={{ maxWidth: '800px' }}>
        {error && (
          <div className="alert alert-danger" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="row g-3">
            <div className="col-md-6">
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

            <div className="col-md-6">
              <label htmlFor="email" className="form-label">
                Email
              </label>
              <input
                type="email"
                className="form-control"
                id="email"
                value={user?.email || ''}
                readOnly
                disabled
              />
            </div>

            <div className="col-md-6">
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

            <div className="col-12">
              <hr />
              <h6 className="text-muted mb-0">Change Password (optional)</h6>
            </div>

            <div className="col-md-4">
              <label htmlFor="current_password" className="form-label">
                Current Password
              </label>
              <input
                type="password"
                className="form-control"
                id="current_password"
                name="current_password"
                value={form.current_password}
                onChange={handleChange}
              />
            </div>

            <div className="col-md-4">
              <label htmlFor="new_password" className="form-label">
                New Password
              </label>
              <input
                type="password"
                className="form-control"
                id="new_password"
                name="new_password"
                value={form.new_password}
                onChange={handleChange}
              />
            </div>

            <div className="col-md-4">
              <label htmlFor="confirm_password" className="form-label">
                Confirm Password
              </label>
              <input
                type="password"
                className="form-control"
                id="confirm_password"
                name="confirm_password"
                value={form.confirm_password}
                onChange={handleChange}
              />
            </div>
          </div>

          <button type="submit" className="btn btn-primary mt-4" disabled={submitting}>
            {submitting ? 'Updating...' : 'Update Profile'}
          </button>
        </form>
      </div>
    </>
  );
}
