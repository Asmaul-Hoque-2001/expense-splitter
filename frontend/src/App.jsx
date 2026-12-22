import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import ProtectedRoute from './components/ProtectedRoute';
import PublicOnlyRoute from './components/PublicOnlyRoute';
import AppShell from './components/AppShell';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import EventsPage from './pages/EventsPage';
import EventFormPage from './pages/EventFormPage';
import EventDetailsPage from './pages/EventDetailsPage';
import ParticipantsPage from './pages/ParticipantsPage';
import AddParticipantPage from './pages/AddParticipantPage';
import ExpensesPage from './pages/ExpensesPage';
import ExpenseFormPage from './pages/ExpenseFormPage';
import ExpenseDetailsPage from './pages/ExpenseDetailsPage';
import SettlementPage from './pages/SettlementPage';
import ProfilePage from './pages/ProfilePage';
import EventPickerPage from './pages/EventPickerPage';

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<PublicOnlyRoute />}>
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
            </Route>

            <Route element={<ProtectedRoute />}>
              <Route element={<AppShell />}>
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/events" element={<EventsPage />} />
                <Route path="/events/new" element={<EventFormPage mode="create" />} />
                <Route path="/events/:id" element={<EventDetailsPage />} />
                <Route path="/events/:id/edit" element={<EventFormPage mode="edit" />} />
                <Route path="/events/:eventId/participants" element={<ParticipantsPage />} />
                <Route path="/events/:eventId/participants/add" element={<AddParticipantPage />} />
                <Route path="/events/:eventId/expenses" element={<ExpensesPage />} />
                <Route path="/events/:eventId/expenses/add" element={<ExpenseFormPage mode="create" />} />
                <Route path="/events/:eventId/settlement" element={<SettlementPage />} />
                <Route path="/expenses" element={<EventPickerPage target="expenses" />} />
                <Route path="/expenses/:id" element={<ExpenseDetailsPage />} />
                <Route path="/expenses/:id/edit" element={<ExpenseFormPage mode="edit" />} />
                <Route path="/settlement" element={<EventPickerPage target="settlement" />} />
                <Route path="/profile" element={<ProfilePage />} />
              </Route>
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ToastProvider>
  );
}
