import { useEffect } from 'react';
import { Link, Route, Routes, useLocation } from 'react-router-dom';
import { AdminLayout, ProviderLayout, PublicLayout, UserLayout } from './components/Layouts.jsx';
import RequireRole from './components/RequireRole.jsx';
import HomePage from './pages/HomePage.jsx';
import ResultsPage from './pages/ResultsPage.jsx';
import EventPage from './pages/EventPage.jsx';
import {
  BecomeProviderPage,
  EmailChangePage,
  ForgotPage,
  LoginPage,
  ResetPasswordPage,
  SignupPage,
  VerifyEmailPage,
} from './pages/AuthPages.jsx';
import { MyEventsPage, PastEventsPage } from './pages/UserPages.jsx';
import { ProviderDashboard, ProviderNewEvent } from './pages/ProviderPages.jsx';
import { AdminEvents, AdminRequests, AdminUsers } from './pages/AdminPages.jsx';
import AccountPage from './pages/AccountPage.jsx';
import ProviderEventsPage from './pages/ProviderEventsPage.jsx';

function NotFound() {
  return (
    <main className="narrow">
      <h1 className="title">Η σελίδα δεν υπάρχει</h1>
      <p className="muted">Ο σύνδεσμος που άνοιξες δεν οδηγεί κάπου.</p>
      <Link to="/" className="btn">Πήγαινε στην αρχική</Link>
    </main>
  );
}

/** A new page opens at its top, not at the scroll position of the previous one. */
function ScrollToTop() {
  const { pathname, search } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname, search]);
  return null;
}

export default function App() {
  return (
    <>
      <ScrollToTop />
      <AppRoutes />
    </>
  );
}

function AppRoutes() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route index element={<HomePage />} />
        <Route path="events" element={<ResultsPage />} />
        <Route path="events/:eventId" element={<EventPage />} />
        <Route path="login" element={<LoginPage />} />
        <Route path="signup" element={<SignupPage />} />
        <Route path="forgot" element={<ForgotPage />} />
        <Route path="become-provider" element={<BecomeProviderPage />} />
        {/* Opened from the email links (backend FRONTEND_URL): they read ?token= and call the API. */}
        <Route path="verify-email" element={<VerifyEmailPage />} />
        <Route path="reset-password" element={<ResetPasswordPage />} />
        <Route path="email-change" element={<EmailChangePage />} />
        <Route path="*" element={<NotFound />} />
      </Route>

      <Route element={<RequireRole role="USER"><UserLayout /></RequireRole>}>
        <Route path="my-events" element={<MyEventsPage />} />
        <Route path="my-events/past" element={<PastEventsPage />} />
        <Route path="account" element={<AccountPage />} />
      </Route>

      <Route element={<RequireRole role="PROVIDER"><ProviderLayout /></RequireRole>}>
        <Route path="provider" element={<ProviderDashboard />} />
        <Route path="provider/new-event" element={<ProviderNewEvent />} />
        <Route path="provider/events" element={<ProviderEventsPage />} />
        <Route path="provider/account" element={<AccountPage />} />
      </Route>

      <Route element={<RequireRole role="ADMIN"><AdminLayout /></RequireRole>}>
        <Route path="admin" element={<AdminRequests />} />
        <Route path="admin/events" element={<AdminEvents />} />
        <Route path="admin/users" element={<AdminUsers />} />
        <Route path="admin/account" element={<AccountPage theme="admin" />} />
      </Route>
    </Routes>
  );
}
