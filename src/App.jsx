import { Link, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import RequireRole from './components/RequireRole.jsx';
import SearchPage from './pages/SearchPage.jsx';
import EventPage from './pages/EventPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import MyEventsPage from './pages/MyEventsPage.jsx';
import ProviderPage from './pages/ProviderPage.jsx';
import AdminPage from './pages/AdminPage.jsx';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<SearchPage />} />
        <Route path="events/:eventId" element={<EventPage />} />
        <Route path="login" element={<LoginPage />} />
        <Route path="my-events" element={<RequireRole role="USER"><MyEventsPage /></RequireRole>} />
        <Route path="provider" element={<RequireRole role="PROVIDER"><ProviderPage /></RequireRole>} />
        <Route path="admin" element={<RequireRole role="ADMIN"><AdminPage /></RequireRole>} />
        <Route
          path="*"
          element={
            <section className="empty">
              <h1 className="page-title">Η σελίδα δεν υπάρχει</h1>
              <Link to="/" className="btn">Πήγαινε στην αναζήτηση</Link>
            </section>
          }
        />
      </Route>
    </Routes>
  );
}
