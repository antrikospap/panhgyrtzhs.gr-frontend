import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';
import DateBlock from '../components/DateBlock.jsx';
import { CategoryTag } from '../components/EventRow.jsx';
import Notice from '../components/Notice.jsx';
import { EVENT_STATUS, PAYMENT_METHODS, isPast, longDate, price } from '../format.js';

export default function EventPage() {
  const { eventId } = useParams();
  const { user } = useAuth();
  const [event, setEvent] = useState(null);
  const [loadError, setLoadError] = useState('');

  const load = useCallback(() => {
    return api(`/events/${eventId}`)
      .then((data) => {
        setEvent(data);
        setLoadError('');
      })
      .catch((err) => setLoadError(err.status === 404 ? 'Αυτό το πανηγύρι δεν υπάρχει ή δεν έχει δημοσιευτεί ακόμα.' : err.message));
  }, [eventId]);

  useEffect(() => {
    load();
  }, [load]);

  if (loadError) {
    return (
      <section className="empty">
        <h1 className="page-title">Δεν βρέθηκε</h1>
        <Notice kind="error">{loadError}</Notice>
        <Link to="/" className="btn btn--quiet">Πίσω στην αναζήτηση</Link>
      </section>
    );
  }
  if (!event) return <p className="muted" role="status">Φορτώνει…</p>;

  const seatsLeft = Math.max(event.capacity - event.ticketsSold, 0);
  const soldShare = event.capacity > 0 ? Math.min(event.ticketsSold / event.capacity, 1) : 1;

  return (
    <article className="event">
      <header className="event__head">
        <DateBlock date={event.date} size="lg" />
        <div className="event__heading">
          <h1 className="event__title">{event.eventTitle}</h1>
          <p className="event__byline">Διοργάνωση: {event.provider}</p>
          <p className="event-row__facts">
            <CategoryTag category={event.category} />
            {event.rating > 0 && <span className="num">★ {event.rating.toFixed(1)} / 5</span>}
            {event.status !== 'APPROVED' && <span className={`status status--${event.status.toLowerCase()}`}>{EVENT_STATUS[event.status]}</span>}
          </p>
        </div>
      </header>

      <div className="event__grid">
        <div className="event__main">
          {event.imgEvent && <img className="event__image" src={event.imgEvent} alt="" onError={(e) => (e.currentTarget.hidden = true)} />}
          {event.description && <p className="event__description">{event.description}</p>}
        </div>

        <aside className="event__side">
          <dl className="facts">
            <div><dt>Πότε</dt><dd>{longDate(event.date)}, {event.time}</dd></div>
            <div><dt>Πού</dt><dd>{event.location}, {event.region}</dd></div>
            <div><dt>Είσοδος</dt><dd className="num">{price(event.price)}</dd></div>
            <div>
              <dt>Θέσεις</dt>
              <dd>
                <span className="num">Απομένουν {seatsLeft} από {event.capacity}</span>
                <span className="capacity" aria-hidden="true"><span style={{ transform: `scaleX(${soldShare})` }} /></span>
              </dd>
            </div>
          </dl>

          <EventActions event={event} user={user} seatsLeft={seatsLeft} onChange={load} />
        </aside>
      </div>
    </article>
  );
}

function EventActions({ event, user, seatsLeft, onChange }) {
  const [tickets, setTickets] = useState(1);
  const [method, setMethod] = useState('CARD');
  const [busy, setBusy] = useState('');
  const [result, setResult] = useState({ kind: '', text: '' });

  if (event.status !== 'APPROVED') return null;
  if (!user) {
    return (
      <div className="actions">
        <p>Συνδέσου για να κρατήσεις θέσεις ή να πεις ότι σε ενδιαφέρει.</p>
        <Link to={`/login?next=/events/${event.eventID}`} className="btn">Σύνδεση</Link>
      </div>
    );
  }
  if (user.role !== 'USER') {
    return <p className="actions muted">Οι κρατήσεις γίνονται από λογαριασμό χρήστη.</p>;
  }

  async function run(name, request, success) {
    setBusy(name);
    setResult({ kind: '', text: '' });
    try {
      const data = await request();
      setResult({ kind: 'success', text: success(data) });
      await onChange();
    } catch (err) {
      setResult({ kind: 'error', text: err.message });
    } finally {
      setBusy('');
    }
  }

  const base = `/users/${user.id}/events/${event.eventID}`;

  if (isPast(event.date)) {
    return (
      <div className="actions">
        <h2 className="actions__title">Πώς ήταν;</h2>
        <div className="stars" role="group" aria-label="Βαθμολογία από 1 έως 5">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              className="star"
              disabled={Boolean(busy)}
              aria-label={`${n} από 5`}
              onClick={() => run('rate', () => api(`/users/${user.id}/past-events/${event.eventID}`, { method: 'PUT', body: { rating: n } }), (d) => `Βαθμολόγησες με ${d.rating}. Μέσος όρος τώρα: ${d.averageRating}.`)}
            >
              ★
            </button>
          ))}
        </div>
        <Notice kind={result.kind}>{result.text}</Notice>
      </div>
    );
  }

  return (
    <div className="actions">
      <button
        type="button"
        className="btn btn--quiet"
        disabled={Boolean(busy)}
        onClick={() => run('interest', () => api(base, { method: 'PUT', body: { interest: true } }), () => 'Το πρόσθεσες στα πανηγύρια σου.')}
      >
        {busy === 'interest' ? 'Αποθηκεύεται…' : 'Με ενδιαφέρει'}
      </button>

      <div className="ticket-form">
        <label className="field">
          <span className="field__label">Θέσεις</span>
          <input id="tickets" type="number" min="1" max={seatsLeft || 1} value={tickets} onChange={(e) => setTickets(e.target.value)} />
        </label>
        <label className="field">
          <span className="field__label">Πληρωμή</span>
          <select id="payment-method" value={method} onChange={(e) => setMethod(e.target.value)}>
            {Object.entries(PAYMENT_METHODS).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </label>
      </div>
      <div className="actions__row">
        <button
          type="button"
          className="btn btn--quiet"
          disabled={Boolean(busy) || seatsLeft === 0}
          onClick={() => run('reserve', () => api(`${base}/reservation`, { method: 'POST', body: { numberOfTickets: Number(tickets) } }), (d) => `Κράτησες ${d.numberOfTickets} ${d.numberOfTickets === 1 ? 'θέση' : 'θέσεις'}. Πλήρωσέ τες όποτε θες από εδώ.`)}
        >
          {busy === 'reserve' ? 'Κρατιέται…' : 'Κράτηση'}
        </button>
        <button
          type="button"
          className="btn"
          disabled={Boolean(busy) || seatsLeft === 0}
          onClick={() => run('pay', () => api(`${base}/payment`, { method: 'POST', body: { numberOfTickets: Number(tickets), paymentMethod: method } }), (d) => `Πλήρωσες ${price(d.amount)}. Κωδικός εισόδου: ${d.qrCode}`)}
        >
          {busy === 'pay' ? 'Πληρώνεται…' : 'Αγορά εισιτηρίων'}
        </button>
      </div>
      {seatsLeft === 0 && <p className="muted">Δεν έχουν μείνει θέσεις.</p>}
      <Notice kind={result.kind}>{result.text}</Notice>
    </div>
  );
}
