import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import FlashMessages from '../components/FlashMessages';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function LoginPage() {
  const { login, loginWithDemo, backendOffline, demoMode } = useAuth();
  const { showFlash } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Email and password are required.');
      return;
    }

    setSubmitting(true);
    try {
      await login({ email: email.trim(), password });
      showFlash('success', 'Login successful.');
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Invalid login credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoLogin = async () => {
    setError('');
    setSubmitting(true);
    try {
      await loginWithDemo();
      showFlash('success', 'Signed in to interactive Demo Mode.');
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Unable to start demo mode.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Navbar />
      <main className="container py-5">
        <div className="row justify-content-center">
          <div className="col-md-6 col-lg-5">
            <FlashMessages />
            <div className="card-box p-4">
              <h2 className="mb-1 fw-bold">Login</h2>
              <p className="text-muted mb-4">Sign in to manage your group expenses.</p>

              {error && (
                <div className="alert alert-danger" role="alert">
                  {error}
                </div>
              )}

              {(backendOffline || demoMode) && (
                <div className="alert alert-warning small">
                  <div className="fw-semibold mb-1">
                    {demoMode ? 'Demo Mode Active' : 'PHP / MySQL Backend Offline'}
                  </div>
                  <p className="mb-2">
                    {demoMode
                      ? 'You are using local browser storage with sample data.'
                      : 'Could not connect to the PHP API or MySQL. You can still explore the entire app using Demo Mode.'}
                  </p>
                  <button
                    type="button"
                    className="btn btn-sm btn-warning fw-semibold"
                    onClick={handleDemoLogin}
                    disabled={submitting}
                  >
                    <i className="bi bi-lightning-charge me-1"></i>
                    Continue with Demo Account
                  </button>
                </div>
              )}

              <form onSubmit={handleSubmit} noValidate>
                <div className="mb-3">
                  <label htmlFor="email" className="form-label">
                    Email
                  </label>
                  <input
                    type="email"
                    className="form-control"
                    id="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="demo@example.com"
                    required
                  />
                </div>
                <div className="mb-3">
                  <label htmlFor="password" className="form-label">
                    Password
                  </label>
                  <input
                    type="password"
                    className="form-control"
                    id="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    required
                  />
                </div>
                <button type="submit" className="btn btn-primary w-100" disabled={submitting}>
                  {submitting ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" role="status" />
                      Signing in...
                    </>
                  ) : (
                    'Login'
                  )}
                </button>
              </form>

              {!backendOffline && !demoMode && (
                <div className="text-center mt-3">
                  <button
                    type="button"
                    className="btn btn-link btn-sm text-decoration-none"
                    onClick={handleDemoLogin}
                    disabled={submitting}
                  >
                    Or try interactive Demo Mode
                  </button>
                </div>
              )}

              <p className="mt-3 text-center mb-0">
                Need an account? <Link to="/register">Create one</Link>
              </p>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
