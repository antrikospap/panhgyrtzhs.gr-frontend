import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';
import EventRow from '../components/EventRow.jsx';
import Notice from '../components/Notice.jsx';
import { isPast } from '../format.js';

const GROUPS = [
  { status: 'PURCHASED', title: 'Έχεις εισιτήρια' },
  { status: 'RESERVED', title: 'Έχεις κράτηση' },
  { status: 'INTERESTED', title: 'Σε ενδιαφέρουν' },
];

export default function MyEventsPage() {
  const { user } = useAuth();
  const [mine, setMine] = useState(null);
  const [suggested, setSuggested] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    api(`/users/${user.id}/my-events`).then(setMine).catch((err) => setError(err.message));
    api(`/users/${user.id}/recommendations/events`).then(setSuggested).catch(() => setSuggested([]));
  }, [user.id]);

  return (
    <>
      <h1 className="page-title">Τα πανηγύρια μου</h1>
      <Notice kind="error">{error}</Notice>
      {!mine && !error && <p className="muted" role="status">Φορτώνει…</p>}

      {mine && mine.length === 0 && (
        <section className="empty">
          <p>Δεν έχεις ακόμα πανηγύρια εδώ. Βρες ένα και πάτα «Με ενδιαφέρει» ή κράτησε θέσεις.</p>
          <Link to="/" className="btn">Βρες πανηγύρι</Link>
        </section>
      )}

      {mine &&
        GROUPS.map(({ status, title }) => {
          const items = mine.filter((e) => e.myEventStatus === status);
          if (items.length === 0) return null;
          return (
            <section key={status} className="block">
              <h2 className="section-title">{title}</h2>
              <ul className="event-list">
                {items.map((event) => (
                  <EventRow
                    key={event.eventID}
                    event={event}
                    note={isPast(event.date) && status !== 'INTERESTED' ? <span className="hint">Πέρασε, βαθμολόγησέ το</span> : null}
                  />
                ))}
              </ul>
            </section>
          );
        })}

      {suggested.length > 0 && (
        <section className="block">
          <h2 className="section-title">Μπορεί να σου αρέσουν</h2>
          <ul className="event-list">
            {suggested.map((event) => <EventRow key={event.eventID} event={event} />)}
          </ul>
        </section>
      )}
    </>
  );
}
