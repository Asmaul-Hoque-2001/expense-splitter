import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';

export default function LandingPage() {
  return (
    <>
      <Navbar />
      <main className="container py-5">
        <div className="hero-card">
          <div className="row align-items-center g-4">
            <div className="col-lg-7">
              <p className="text-primary fw-semibold text-uppercase mb-2">
                Shared Expense Splitter
              </p>
              <h1 className="display-5 fw-bold mb-3">
                Split Group Expenses Without the Confusion
              </h1>
              <p className="lead text-secondary">
                Manage events, track expenses, calculate individual shares and know
                exactly who owes whom.
              </p>
              <div className="d-flex gap-3 flex-wrap mt-4">
                <Link to="/login" className="btn btn-primary btn-lg px-4">
                  Login
                </Link>
                <Link to="/register" className="btn btn-outline-primary btn-lg px-4">
                  Create Account
                </Link>
              </div>
            </div>
            <div className="col-lg-5 text-center">
              <div className="card-box p-4">
                <div className="display-1 fw-bold text-primary">₹</div>
                <h4 className="mt-3 fw-semibold">Smart Group Billing</h4>
                <p className="text-secondary mb-0">
                  Track spending, settle balances and keep groups informed.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="row mt-5 g-4">
          <div className="col-md-4">
            <div className="feature-card">
              <div className="stat-icon mb-3">
                <i className="bi bi-calendar2-heart"></i>
              </div>
              <h4 className="fw-semibold">Create Events</h4>
              <p className="text-secondary mb-0">
                Create event-based groups for trips, parties, and shared activities.
              </p>
            </div>
          </div>
          <div className="col-md-4">
            <div className="feature-card">
              <div className="stat-icon mb-3">
                <i className="bi bi-cash-stack"></i>
              </div>
              <h4 className="fw-semibold">Track Expenses</h4>
              <p className="text-secondary mb-0">
                Add expenses, set payers and keep every contribution organized.
              </p>
            </div>
          </div>
          <div className="col-md-4">
            <div className="feature-card">
              <div className="stat-icon mb-3">
                <i className="bi bi-check2-circle"></i>
              </div>
              <h4 className="fw-semibold">Easy Settlement</h4>
              <p className="text-secondary mb-0">
                See who owes whom and get a quick settlement plan in one view.
              </p>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
