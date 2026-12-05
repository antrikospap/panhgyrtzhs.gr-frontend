import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';
import EventCard from '../components/EventCard.jsx';
import Icon from '../components/Icon.jsx';
import Notice from '../components/Notice.jsx';
import StarRating from '../components/StarRating.jsx';
import { isEventStarted, longDate } from '../format.js';

const GROUPS = [
  { status: 'PURCHASED', title: 'Έχεις εισιτήρια' },
  { status: 'RESERVED', title: 'Έχεις κράτηση' },
  { status: 'INTERESTED', title: 'Εκδηλώσεις που με ενδιαφέρουν' },
];

function useMyEvents(userId) {
  const [mine, setMine] = useState(null);
  const [error, setError] = useState('');
  const reload = useCallback(
    () => api(`/users/${userId}/my-events`).then(setMine).catch((err) => setError(err.message)),
    [userId],
  );
  useEffect(() => {
    reload();
  }, [reload]);
  return { mine, error, reload };
}

export function MyEventsPage() {
  const { user } = useAuth();
  const { mine, error, reload } = useMyEvents(user.id);
  const [suggested, setSuggested] = useState([]);
  const [result, setResult] = useState('');

  const loadSuggested = useCallback(
    () => api(`/users/${user.id}/recommendations/events`).then(setSuggested).catch(() => setSuggested([])),
    [user.id],
  );

  useEffect(() => {
    loadSuggested();
  }, [loadSuggested]);

  async function removeInterest(event) {
    setResult('');
    try {
      await api(`/users/${user.id}/events/${event.eventID}`, { method: 'PUT', body: { interest: false } });
      await Promise.all([reload(), loadSuggested()]);
    } catch (err) {
      setResult(err.message);
    }
  }

  const upcoming = (mine ?? []).filter((e) => !isEventStarted(e.date, e.time));

  return (
    <>
      <h1 className="title">Καλώς ήρθες, <span className="accent">{user.username}</span></h1>
      <p className="lede">Ανακάλυψε νέες εκδηλώσεις και διαχειρίσου τις προτιμήσεις σου.</p>
      <Notice kind="error">{error || result}</Notice>
      {!mine && !error && <p className="muted" role="status">Φορτώνει…</p>}

      {mine && upcoming.length === 0 && (
        <div className="empty-state">
          <h2 className="heading">Δεν έχεις ακόμα εκδηλώσεις εδώ</h2>
          <p className="muted">Βρες μια εκδήλωση και πάτα «Εκδήλωσε Ενδιαφέρον» ή κράτησε θέσεις.</p>
          <Link to="/" className="btn btn--orange">Βρες εκδήλωση</Link>
        </div>
      )}

      {GROUPS.map(({ status, title }) => {
        const items = upcoming.filter((e) => e.myEventStatus === status);
        if (items.length === 0) return null;
        return (
          <section key={status} className="section">
            <h2 className="heading">{title}</h2>
            <div className="grid">
              {items.map((event) => (
                <EventCard
                  key={event.eventID}
                  event={event}
                  footer={
                    status === 'INTERESTED' ? (
                      <button type="button" className="link-button link-button--danger" onClick={() => removeInterest(event)}>
                        <Icon name="trash" size={15} /> Αφαίρεση
                      </button>
                    ) : null
                  }
                />
              ))}
            </div>
          </section>
        );
      })}

      {suggested.length > 0 && (
        <section className="section">
          <h2 className="heading">Μπορεί να σου αρέσουν</h2>
          <div className="grid">
            {suggested.map((event) => <EventCard key={event.eventID} event={event} />)}
          </div>
        </section>
      )}
    </>
  );
}

export function PastEventsPage() {
  const { user } = useAuth();
  const { mine, error } = useMyEvents(user.id);
  const [given, setGiven] = useState({});
  const [busyId, setBusyId] = useState(null);
  const [result, setResult] = useState({ kind: '', text: '' });

  const past = (mine ?? []).filter((e) => isEventStarted(e.date, e.time));

  async function rate(event, rating) {
    setBusyId(event.eventID);
    setResult({ kind: '', text: '' });
    try {
      const data = await api(`/users/${user.id}/past-events/${event.eventID}`, { method: 'PUT', body: { rating } });
      setGiven((prev) => ({ ...prev, [event.eventID]: data.rating }));
      setResult({ kind: 'success', text: `Βαθμολόγησες το «${event.eventTitle}» με ${data.rating}. Μέσος όρος τώρα: ${data.averageRating}.` });
    } catch (err) {
      setResult({ kind: 'error', text: err.message });
    } finally {
      setBusyId(null);
    }
  }

  return (
    <>
      <h1 className="title">Παλιές Εκδηλώσεις</h1>
      <p className="lede">Βαθμολόγησε τις εκδηλώσεις που πέρασαν. Μπορείς να αλλάξεις τη βαθμολογία σου όποτε θες.</p>
      <Notice kind={result.kind || 'error'}>{result.text || error}</Notice>
      {!mine && !error && <p className="muted" role="status">Φορτώνει…</p>}
      {mine && past.length === 0 && (
        <div className="empty-state">
          <h2 className="heading">Δεν έχεις παλιές εκδηλώσεις ακόμα</h2>
          <p className="muted">Όσες εκδηλώσεις έχεις κρατήσει, αγοράσει ή σημειώσει ως ενδιαφέρον θα εμφανίζονται εδώ όταν περάσουν.</p>
        </div>
      )}
      <ul className="rated-list">
        {past.map((event) => {
          const canRate = event.myEventStatus === 'PURCHASED' || (event.myEventStatus === 'INTERESTED' && event.price === 0);
          return (
            <li key={event.eventID} className="rated">
              <div className="rated__info">
                <Link to={`/events/${event.eventID}`} className="rated__title">{event.eventTitle}</Link>
                <p className="muted small">{longDate(event.date)} · {event.location}, {event.region}</p>
              </div>
              {canRate ? (
                <StarRating value={given[event.eventID] ?? 0} disabled={busyId === event.eventID} onRate={(n) => rate(event, n)} />
              ) : (
                <span className="muted small">Απαιτείται αγορά εισιτηρίου για βαθμολογία</span>
              )}
            </li>
          );
        })}
      </ul>
    </>
  );
}
