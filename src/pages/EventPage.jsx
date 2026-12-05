import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api, eventImageUrl } from '../api.js';
import { useAuth } from '../auth.jsx';
import Icon from '../components/Icon.jsx';
import { EventBannerImage, FlagStrip } from '../components/EventCard.jsx';
import Notice from '../components/Notice.jsx';
import StarRating from '../components/StarRating.jsx';
import { CATEGORIES, EVENT_STATUS, PAYMENT_METHODS, dateTime, isEventStarted, longDate, price } from '../format.js';

export default function EventPage() {
  const { eventId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [mine, setMine] = useState(null);
  const [loadError, setLoadError] = useState('');

  const load = useCallback(async () => {
    try {
      setEvent(await api(`/events/${eventId}`));
      setLoadError('');
    } catch (err) {
      setLoadError(err.status === 404 ? 'Αυτή η εκδήλωση δεν υπάρχει ή δεν έχει δημοσιευτεί ακόμα.' : err.message);
    }
    if (user?.role === 'USER') {
      const list = await api(`/users/${user.id}/my-events`).catch(() => []);
      setMine(list.find((e) => e.eventID === Number(eventId))?.myEventStatus ?? null);
    }
  }, [eventId, user]);

  useEffect(() => {
    load();
  }, [load]);

  if (loadError) {
    return (
      <main className="narrow">
        <h1 className="title">Δεν βρέθηκε</h1>
        <Notice kind="error">{loadError}</Notice>
        <Link to="/" className="btn btn--outline">Πίσω στην αρχική</Link>
      </main>
    );
  }
  if (!event) return <main className="narrow"><p className="muted" role="status">Φορτώνει…</p></main>;

  const seatsLeft = Math.max(event.capacity - event.ticketsSold, 0);
  const soldShare = event.capacity > 0 ? Math.min(event.ticketsSold / event.capacity, 1) : 1;

  const imgSrc = eventImageUrl(event.imgEvent);
  const started = isEventStarted(event.date, event.time);

  return (
    <article className="event">
      <div className={`event__banner cat--${event.category.toLowerCase()}`}>
        <EventBannerImage key={imgSrc} src={imgSrc} alt={event.eventTitle} className="event__img" />
        <FlagStrip />
        <button type="button" className="event__back" onClick={() => (window.history.length > 1 ? navigate(-1) : navigate('/'))}>
          <Icon name="arrowLeft" /> Πίσω στις εκδηλώσεις
        </button>
        <div className="event__tags">
          {event.status !== 'APPROVED' && <span className="pill pill--orange">{EVENT_STATUS[event.status]}</span>}
          <span className="pill pill--dark">{CATEGORIES[event.category]}</span>
          {!started && event.price === 0 && <span className="pill pill--dark">Δωρεάν</span>}
        </div>
      </div>

      <div className="event__body">
        <div className="event__main">
          <p className="event__region">{event.region}</p>
          <h1 className="event__title">{event.eventTitle}</h1>
          <p className="event__byline">Από <strong>{event.provider}</strong></p>

          <ul className="tiles">
            <li><Icon name="calendar" /><span className="tiles__label">Ημερομηνία</span><strong>{longDate(event.date)}</strong></li>
            <li><Icon name="clock" /><span className="tiles__label">Ώρα</span><strong>{event.time}</strong></li>
            <li><Icon name="pin" /><span className="tiles__label">Τοποθεσία</span><strong>{event.location}, {event.region}</strong></li>
            <li><Icon name="users" /><span className="tiles__label">Χωρητικότητα</span><strong className="num">{event.capacity.toLocaleString('el-GR')} άτομα</strong></li>
          </ul>

          {event.description && (
            <>
              <h2 className="heading heading--small">Σχετικά με την εκδήλωση</h2>
              <p className="event__text">{event.description}</p>
            </>
          )}

          <div className="demand">
            <div className="demand__row">
              <span>Ζήτηση θέσεων</span>
              <span className="num">{event.ticketsSold.toLocaleString('el-GR')} / {event.capacity.toLocaleString('el-GR')}</span>
            </div>
            <div className="meter" aria-hidden="true"><span style={{ transform: `scaleX(${soldShare})` }} /></div>
            {event.rating > 0 && <p className="muted small">Βαθμολογία επισκεπτών: <strong className="num">{event.rating.toFixed(1)}</strong> / 5</p>}
          </div>
        </div>

        <aside className="buy">
          <div className="buy__head">
            {started ? (
              <>
                <span>Κατάσταση</span>
                <strong>Ολοκληρώθηκε</strong>
              </>
            ) : (
              <>
                <span>Τιμή εισιτηρίου</span>
                <strong>{price(event.price)}</strong>
              </>
            )}
          </div>
          <div className="buy__body">
            <EventActions event={event} user={user} mine={mine} seatsLeft={seatsLeft} onChange={load} />
            <dl className="buy__facts">
              <div><dt>Διοργανωτής</dt><dd>{event.provider}</dd></div>
              <div><dt>Περιοχή</dt><dd>{event.region}</dd></div>
              <div><dt>Ημερομηνία</dt><dd>{longDate(event.date)}</dd></div>
            </dl>
          </div>
        </aside>
      </div>
    </article>
  );
}

/** Tickets one user may reserve or buy for one event (backend ReservationRules.MAX_TICKETS_PER_USER). */
const MAX_TICKETS = 10;

const MINE_LABEL = {
  PURCHASED: 'Έχεις ήδη εισιτήρια για αυτή την εκδήλωση.',
  RESERVED: 'Έχεις ήδη κράτηση. Πλήρωσέ την από εδώ: μια απλήρωτη κράτηση λήγει 48 ώρες μετά (ή όταν ξεκινά η εκδήλωση) και οι θέσεις ελευθερώνονται.',
  INTERESTED: 'Την έχεις στα ενδιαφέροντά σου.',
};

function EventActions({ event, user, mine, seatsLeft, onChange }) {
  const navigate = useNavigate();
  const [tickets, setTickets] = useState(1);
  const [method, setMethod] = useState('CARD');
  const [step, setStep] = useState('');
  const [busy, setBusy] = useState('');
  const [result, setResult] = useState({ kind: '', text: '' });

  if (event.status !== 'APPROVED') return <p className="muted small">Αυτή η εκδήλωση δεν είναι ακόμα δημοσιευμένη.</p>;
  if (user && user.role !== 'USER') return <p className="muted small">Οι κρατήσεις γίνονται από λογαριασμό χρήστη.</p>;

  const needLogin = () => navigate(`/login?next=${encodeURIComponent(`/events/${event.eventID}`)}`);
  const base = user ? `/users/${user.id}/events/${event.eventID}` : '';
  const count = Math.min(MAX_TICKETS, Math.max(1, Math.floor(Number(tickets)) || 1));
  const total = price(event.price * count);

  async function run(name, request, success) {
    setBusy(name);
    setResult({ kind: '', text: '' });
    try {
      const data = await request();
      setResult({ kind: 'success', text: success(data) });
      setStep('');
      await onChange();
    } catch (err) {
      setResult({ kind: 'error', text: err.message });
    } finally {
      setBusy('');
    }
  }

  const started = isEventStarted(event.date, event.time);
  const canRate = mine === 'PURCHASED' || (mine === 'INTERESTED' && event.price === 0);

  if (user && started) {
    if (!canRate) {
      return (
        <p className="muted small">
          {event.price > 0
            ? 'Αυτή η εκδήλωση έχει ξεκινήσει. Για να βαθμολογήσεις, απαιτείται αγορά εισιτηρίου.'
            : 'Αυτή η εκδήλωση έχει ξεκινήσει.'}
        </p>
      );
    }
    return (
      <div className="stack">
        <p className="buy__title">Πώς ήταν;</p>
        <StarRating
          disabled={Boolean(busy)}
          onRate={(n) =>
            run('rate', () => api(`/users/${user.id}/past-events/${event.eventID}`, { method: 'PUT', body: { rating: n } }), (d) => `Βαθμολόγησες με ${d.rating}. Μέσος όρος τώρα: ${d.averageRating}.`)
          }
        />
        <Notice kind={result.kind}>{result.text}</Notice>
      </div>
    );
  }
  if (!user && started) return <p className="muted small">Αυτή η εκδήλωση έχει ήδη γίνει.</p>;

  const reserved = mine === 'RESERVED';
  const purchased = mine === 'PURCHASED';
  const paid = event.price > 0;

  return (
    <div className="stack">
      {mine && (
        <p className="buy__note">
          {mine === 'RESERVED' && !paid
            ? 'Έχεις κρατήσει θέσεις για αυτή τη δωρεάν εκδήλωση. Προστέθηκε και στα ενδιαφέροντά σου ώστε να μπορείς να τη βαθμολογήσεις μετά.'
            : MINE_LABEL[mine]}
        </p>
      )}

      {!purchased && (paid || !reserved) && (
        <label className="field">
          <span className="field__label">Θέσεις</span>
          <input
            id="tickets"
            type="number"
            min="1"
            max={Math.max(Math.min(seatsLeft, MAX_TICKETS), 1)}
            value={tickets}
            onChange={(e) => setTickets(e.target.value)}
          />
        </label>
      )}

      {!purchased && paid && step !== 'pay' && (
        <button type="button" className="btn btn--orange btn--block" disabled={seatsLeft === 0} onClick={() => (user ? setStep('pay') : needLogin())}>
          <Icon name="ticket" /> Απόκτησε Εισιτήριο
        </button>
      )}
      {step === 'pay' && (
        <div className="confirm">
          <label className="field">
            <span className="field__label">Τρόπος πληρωμής</span>
            <select id="payment-method" value={method} onChange={(e) => setMethod(e.target.value)}>
              {Object.entries(PAYMENT_METHODS).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </label>
          <div className="confirm__row">
            <button
              type="button"
              className="btn btn--orange"
              disabled={Boolean(busy)}
              onClick={() => run('pay', () => api(`${base}/payment`, { method: 'POST', body: { numberOfTickets: count, paymentMethod: method } }), (d) => `Πλήρωσες ${price(d.amount)}. Κωδικός εισόδου: ${d.qrCode}`)}
            >
              {busy === 'pay' ? 'Πληρώνεται…' : `Πλήρωσε ${total}`}
            </button>
            <button type="button" className="btn btn--outline" onClick={() => setStep('')}>Άκυρο</button>
          </div>
        </div>
      )}

      {!purchased && !reserved && !paid && step !== 'reserve' && (
        <button type="button" className="btn btn--orange btn--block" disabled={seatsLeft === 0} onClick={() => (user ? setStep('reserve') : needLogin())}>
          <Icon name="calendar" /> Κάντε Κράτηση
        </button>
      )}
      {!purchased && !reserved && paid && step === '' && (
        <button type="button" className="btn btn--outline btn--block" disabled={seatsLeft === 0} onClick={() => (user ? setStep('reserve') : needLogin())}>
          Κάντε Κράτηση
        </button>
      )}
      {step === 'reserve' && (
        <div className="confirm">
          <p>Να κρατήσουμε {count} {count === 1 ? 'θέση' : 'θέσεις'};</p>
          <div className="confirm__row">
            <button
              type="button"
              className="btn btn--orange"
              disabled={Boolean(busy)}
              onClick={() => run('reserve', () => api(`${base}/reservation`, { method: 'POST', body: { numberOfTickets: count } }), (d) => (paid ? `Κράτησες ${d.numberOfTickets} ${d.numberOfTickets === 1 ? 'θέση' : 'θέσεις'}. Πλήρωσε έως ${dateTime(d.expiresAt)}, αλλιώς η κράτηση λήγει.` : `Κράτησες ${d.numberOfTickets} ${d.numberOfTickets === 1 ? 'θέση' : 'θέσεις'} για τη δωρεάν εκδήλωση.`))}
            >
              {busy === 'reserve' ? 'Κρατιέται…' : 'Ναι, κράτηση'}
            </button>
            <button type="button" className="btn btn--outline" onClick={() => setStep('')}>Πίσω</button>
          </div>
        </div>
      )}

      {mine !== 'INTERESTED' ? (
        <button
          type="button"
          className="btn btn--outline btn--block"
          disabled={Boolean(busy)}
          onClick={() => (user ? run('interest', () => api(base, { method: 'PUT', body: { interest: true } }), () => 'Το πρόσθεσες στα ενδιαφέροντά σου.') : needLogin())}
        >
          <Icon name="heart" /> Εκδήλωσε Ενδιαφέρον
        </button>
      ) : (
        <button
          type="button"
          className="btn btn--outline btn--block"
          disabled={Boolean(busy)}
          onClick={() => run('interest', () => api(base, { method: 'PUT', body: { interest: false } }), () => 'Το αφαίρεσες από τα ενδιαφέροντά σου.')}
        >
          <Icon name="check" /> Σε ενδιαφέρει · Αφαίρεση
        </button>
      )}

      {seatsLeft === 0 && <p className="muted small">Δεν έχουν μείνει θέσεις.</p>}
      <Notice kind={result.kind}>{result.text}</Notice>
    </div>
  );
}
