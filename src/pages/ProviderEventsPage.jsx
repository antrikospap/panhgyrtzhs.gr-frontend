import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';
import Icon from '../components/Icon.jsx';
import Notice from '../components/Notice.jsx';
import { EVENT_STATUS, dateTime, longDate, price } from '../format.js';
import { EventFields, uploadProviderEventImage, validateEventImageFile } from './ProviderPages.jsx';

/** Same limit as the backend (DeletionRequestRules.REASON_MAX_LENGTH). */
const REASON_MAX = 1000;

const EMPTY_RESULT = { kind: '', text: '' };

const STATUS_CLASS = { PENDING: 'status--pending', APPROVED: 'status--approved', REJECTED: 'status--rejected' };

const REQUEST_STATUS = {
  PENDING: 'Σε αναμονή απόφασης',
  APPROVED: 'Εγκρίθηκε: η εκδήλωση διαγράφηκε',
  REJECTED: 'Απορρίφθηκε: η εκδήλωση παραμένει',
};

/** The EventInput fields of an event as form values (strings). */
function toForm(event) {
  return {
    eventTitle: event.eventTitle ?? '',
    date: event.date ?? '',
    time: event.time ?? '',
    location: event.location ?? '',
    region: event.region ?? '',
    category: event.category ?? '',
    price: String(event.price ?? ''),
    capacity: String(event.capacity ?? ''),
    imgEvent: event.imgEvent ?? '',
    description: event.description ?? '',
  };
}

/** Only the fields that changed, with numbers as numbers (the backend checks every field it receives). */
function changedFields(original, form) {
  const before = toForm(original);
  const body = {};
  for (const [key, value] of Object.entries(form)) {
    if (value === before[key]) continue;
    body[key] = key === 'price' || key === 'capacity' ? Number(value) : value;
  }
  return body;
}

/**
 * The provider's events in every status, with what each status allows (the backend rules):
 *   PENDING  - edit (stays PENDING for a new review) or delete directly;
 *   REJECTED - delete directly (no longer editable);
 *   APPROVED - published: only a deletion request that an admin approves or rejects.
 */
export default function ProviderEventsPage() {
  const { user } = useAuth();
  const [events, setEvents] = useState(null);
  const [requests, setRequests] = useState([]);
  const [loadError, setLoadError] = useState('');
  const [result, setResult] = useState(EMPTY_RESULT);
  // What is open: { kind: 'edit' | 'delete' | 'request', id } or null. One at a time.
  const [open, setOpen] = useState(null);
  const [busy, setBusy] = useState(false);

  const base = `/providers/${user.id}`;

  const load = useCallback(async () => {
    try {
      const [list, deletionRequests] = await Promise.all([api(`${base}/events`), api(`${base}/deletion-requests`)]);
      setEvents(list);
      setRequests(deletionRequests);
      setLoadError('');
    } catch (err) {
      setLoadError(err.message);
    }
  }, [base]);

  useEffect(() => {
    load();
  }, [load]);

  /** Runs one action; on success shows the message and closes the open panel. Always reloads the list. */
  async function run(action, success) {
    if (busy) return;
    setBusy(true);
    setResult(EMPTY_RESULT);
    try {
      const data = await action();
      setResult({ kind: 'success', text: success(data) });
      setOpen(null);
    } catch (err) {
      setResult({ kind: 'error', text: err.message });
      if (err.status === 401) return; // Logged out: the page is closing.
      // The event may have changed meanwhile (an admin reviewed it): show its real state.
      if (['EVENT_NOT_EDITABLE', 'NOT_FOUND', 'DELETION_REQUEST_NOT_NEEDED', 'DELETION_ALREADY_REQUESTED', 'DELETION_REQUEST_REQUIRED'].includes(err.code)) setOpen(null);
    } finally {
      setBusy(false);
    }
    await load();
  }

  const pendingRequestFor = (eventId) => requests.find((r) => r.eventId === eventId && r.status === 'PENDING');
  const lastRejectedFor = (eventId) =>
    requests
      .filter((r) => r.eventId === eventId && r.status === 'REJECTED')
      .sort((a, b) => (a.reviewedAt < b.reviewedAt ? 1 : -1))[0];

  return (
    <div className="portal-page">
      <h1 className="title">Οι εκδηλώσεις μου</h1>
      <p className="lede">
        Όσο μια εκδήλωση περιμένει έγκριση μπορείς να την αλλάξεις ή να τη διαγράψεις. Μια δημοσιευμένη εκδήλωση διαγράφεται μόνο με αίτημα που εγκρίνει διαχειριστής.
      </p>
      <Notice kind={result.kind || 'error'}>{result.text || loadError}</Notice>
      {!events && !loadError && <p className="muted" role="status">Φορτώνει…</p>}

      {events && events.length === 0 && (
        <div className="empty-state">
          <h2 className="heading">Δεν έχεις εκδηλώσεις ακόμα</h2>
          <p className="muted">Δημιούργησε την πρώτη σου εκδήλωση. Θα εμφανιστεί εδώ μέχρι και μετά τη δημοσίευσή της.</p>
          <Link to="/provider/new-event" className="btn btn--navy">Νέα Εκδήλωση</Link>
        </div>
      )}

      {events && events.length > 0 && (
        <ul className="sent-list pevents">
          {events.map((event) => (
            <ProviderEventItem
              key={event.eventID}
              event={event}
              providerId={user.id}
              base={base}
              open={open?.id === event.eventID ? open.kind : null}
              setOpen={(kind) => setOpen(kind ? { kind, id: event.eventID } : null)}
              busy={busy}
              run={run}
              pendingRequest={pendingRequestFor(event.eventID)}
              lastRejected={lastRejectedFor(event.eventID)}
            />
          ))}
        </ul>
      )}

      {requests.length > 0 && (
        <section className="section">
          <h2 className="heading heading--small">Αιτήματα διαγραφής</h2>
          <ul className="sent-list">
            {[...requests]
              .sort((a, b) => (a.requestedAt < b.requestedAt ? 1 : -1))
              .map((request) => (
                <li key={request.id} className="device">
                  <div className="device__info">
                    <strong>{request.eventTitle ?? `Εκδήλωση ${request.eventId}`}</strong>
                    <span className={`status ${STATUS_CLASS[request.status] ?? ''}`}>{REQUEST_STATUS[request.status] ?? request.status}</span>
                    <p className="muted small">Αίτημα: {dateTime(request.requestedAt)}{request.reviewedAt ? ` · Απόφαση: ${dateTime(request.reviewedAt)}` : ''}</p>
                    <p className="muted small">Λόγος: {request.reason}</p>
                    {request.adminNote && <p className="muted small">Σημείωση διαχειριστή: {request.adminNote}</p>}
                  </div>
                </li>
              ))}
          </ul>
        </section>
      )}
    </div>
  );
}

function ProviderEventItem({ event, providerId, base, open, setOpen, busy, run, pendingRequest, lastRejected }) {
  const [form, setForm] = useState(() => toForm(event));
  const [imageFile, setImageFile] = useState(null);
  const [fileInputKey, setFileInputKey] = useState(0);
  const [reason, setReason] = useState('');
  const [localError, setLocalError] = useState('');
  const update = (field) => (e) => setForm((prev) => ({ ...prev, [field]: e.target.value }));
  const eventPath = `${base}/events/${event.eventID}`;

  function openPanel(kind) {
    setLocalError('');
    if (kind === 'edit') {
      setForm(toForm(event)); // Always start from the saved version.
      setImageFile(null);
      setFileInputKey((k) => k + 1);
    }
    if (kind === 'request') setReason('');
    setOpen(kind);
  }

  function handleImageFileChange(e) {
    const file = e.target.files?.[0] ?? null;
    const error = validateEventImageFile(file);
    if (error) {
      setImageFile(null);
      setFileInputKey((k) => k + 1);
      setLocalError(error);
      return;
    }
    setLocalError('');
    setImageFile(file);
  }

  function clearImage() {
    setImageFile(null);
    setFileInputKey((k) => k + 1);
    setForm((prev) => ({ ...prev, imgEvent: '' }));
  }

  function save(e) {
    e.preventDefault();
    const imageError = validateEventImageFile(imageFile);
    if (imageError) {
      setLocalError(imageError);
      return;
    }
    const body = changedFields(event, form);
    if (!imageFile && Object.keys(body).length === 0) {
      setLocalError('Δεν άλλαξες κάτι.');
      return;
    }
    setLocalError('');
    run(
      async () => {
        if (imageFile) {
          body.imgEvent = await uploadProviderEventImage(providerId, imageFile);
        } else if ('imgEvent' in body) {
          body.imgEvent = body.imgEvent.trim();
        }
        return api(eventPath, { method: 'PUT', body });
      },
      (saved) => `Οι αλλαγές στο «${saved.eventTitle}» αποθηκεύτηκαν. Η εκδήλωση περιμένει ξανά έγκριση.`,
    );
  }

  function sendRequest(e) {
    e.preventDefault();
    const text = reason.trim();
    if (!text) {
      setLocalError('Γράψε τον λόγο της διαγραφής.');
      return;
    }
    if (text.length > REASON_MAX) {
      setLocalError(`Ο λόγος μπορεί να έχει έως ${REASON_MAX} χαρακτήρες.`);
      return;
    }
    setLocalError('');
    run(
      () => api(`${eventPath}/deletion-requests`, { method: 'POST', body: { reason: text } }),
      () => `Το αίτημα διαγραφής για το «${event.eventTitle}» στάλθηκε στους διαχειριστές.`,
    );
  }

  const remove = () =>
    run(() => api(eventPath, { method: 'DELETE' }), () => `Το «${event.eventTitle}» διαγράφηκε.`);

  const { status } = event;

  return (
    <li className="device pevent">
      <div className="device__info">
        <Link to={`/events/${event.eventID}`} className="pevent__title">{event.eventTitle}</Link>
        <span className={`status ${STATUS_CLASS[status] ?? ''}`}>{EVENT_STATUS[status] ?? status}</span>
        <p className="muted small">
          {longDate(event.date)} · {event.time} · {event.location}, {event.region}
        </p>
        <p className="muted small">
          {price(event.price)} · Εισιτήρια: {event.ticketsSold}/{event.capacity}
        </p>
        {status === 'REJECTED' && <p className="muted small">Ο διαχειριστής δεν ενέκρινε την εκδήλωση. Δεν αλλάζει πια: μπορείς να τη διαγράψεις και να δημιουργήσεις νέα.</p>}
        {status === 'APPROVED' && pendingRequest && <p className="muted small">Το αίτημα διαγραφής σου περιμένει απόφαση διαχειριστή.</p>}
        {status === 'APPROVED' && !pendingRequest && lastRejected?.adminNote && (
          <p className="muted small">Το προηγούμενο αίτημα διαγραφής απορρίφθηκε: {lastRejected.adminNote}</p>
        )}
      </div>

      {open === null && (
        <div className="confirm__row">
          {status === 'PENDING' && (
            <button type="button" className="btn btn--outline btn--small" disabled={busy} onClick={() => openPanel('edit')}>
              Επεξεργασία
            </button>
          )}
          {(status === 'PENDING' || status === 'REJECTED') && (
            <button type="button" className="btn btn--danger btn--small" disabled={busy} onClick={() => openPanel('delete')}>
              <Icon name="trash" size={15} /> Διαγραφή
            </button>
          )}
          {status === 'APPROVED' && !pendingRequest && (
            <button type="button" className="btn btn--outline btn--small" disabled={busy} onClick={() => openPanel('request')}>
              <Icon name="trash" size={15} /> Αίτημα διαγραφής
            </button>
          )}
        </div>
      )}

      {open === 'delete' && (
        <div className="confirm__row pevent__panel" role="group" aria-label="Επιβεβαίωση διαγραφής">
          <strong>Να διαγραφεί οριστικά;</strong>
          <button type="button" className="btn btn--danger btn--small" disabled={busy} onClick={remove}>
            {busy ? 'Διαγράφεται…' : 'Ναι, διαγραφή'}
          </button>
          <button type="button" className="btn btn--outline btn--small" disabled={busy} onClick={() => setOpen(null)}>Άκυρο</button>
        </div>
      )}

      {open === 'request' && (
        <form className="stack pevent__panel" onSubmit={sendRequest} noValidate>
          <label className="field">
            <span className="field__label">Γιατί θέλεις να διαγραφεί; (το βλέπει ο διαχειριστής)</span>
            <textarea rows={3} maxLength={REASON_MAX} value={reason} onChange={(e) => setReason(e.target.value)} />
          </label>
          {event.ticketsSold > 0 && (
            <p className="muted small">Έχουν πουληθεί {event.ticketsSold} εισιτήρια: ο διαχειριστής θα το λάβει υπόψη.</p>
          )}
          <Notice kind="error">{localError}</Notice>
          <div className="confirm__row">
            <button type="submit" className="btn btn--navy btn--small" disabled={busy}>{busy ? 'Στέλνεται…' : 'Αποστολή αιτήματος'}</button>
            <button type="button" className="btn btn--outline btn--small" disabled={busy} onClick={() => setOpen(null)}>Άκυρο</button>
          </div>
        </form>
      )}

      {open === 'edit' && (
        <form className="form-card pevent__panel" onSubmit={save}>
          <EventFields
            idPrefix={`edit-${event.eventID}`}
            form={form}
            update={update}
            imageFile={imageFile}
            onImageFileChange={handleImageFileChange}
            onClearImage={clearImage}
            fileInputKey={fileInputKey}
          />
          <div className="form-card__full stack">
            <p className="muted small">Μετά την αποθήκευση η εκδήλωση περιμένει ξανά έγκριση από διαχειριστή.</p>
            <Notice kind="error">{localError}</Notice>
            <div className="confirm__row">
              <button type="submit" className="btn btn--navy btn--grow" disabled={busy}>{busy ? 'Αποθηκεύεται…' : 'Αποθήκευση αλλαγών'}</button>
              <button type="button" className="btn btn--outline" disabled={busy} onClick={() => setOpen(null)}>Άκυρο</button>
            </div>
          </div>
        </form>
      )}
    </li>
  );
}
