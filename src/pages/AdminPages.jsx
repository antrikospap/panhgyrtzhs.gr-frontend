import { useCallback, useEffect, useState } from 'react';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';
import Icon from '../components/Icon.jsx';
import { CATEGORIES, ROLE_LABELS, longDate, price, shortDate } from '../format.js';

function PageHead({ title, subtitle }) {
  return (
    <header className="admin__head">
      <h1>{title}</h1>
      <p>{subtitle}</p>
    </header>
  );
}

function Flash({ flash }) {
  if (!flash.text) return null;
  return <p className={`a-flash a-flash--${flash.kind}`} role={flash.kind === 'error' ? 'alert' : 'status'}>{flash.text}</p>;
}

/** Approve/reject with an inline note field (no modal). A note is required when rejecting. */
function Decision({ busy, onApprove, onReject, approveLabel = 'Έγκριση', rejectLabel = 'Απόρριψη', noteRequired = true, showNote = true }) {
  const [rejecting, setRejecting] = useState(false);
  const [note, setNote] = useState('');
  if (rejecting) {
    if (!showNote) {
      return (
        <div className="a-row">
          <span>Σίγουρα απόρριψη;</span>
          <button type="button" className="a-btn a-btn--red" disabled={busy} onClick={() => onReject('')}>
            Επιβεβαίωση απόρριψης
          </button>
          <button type="button" className="a-btn" onClick={() => setRejecting(false)}>Πίσω</button>
        </div>
      );
    }
    return (
      <div className="a-decision">
        <label className="a-field">
          <span>Σημείωση για την απόρριψη{noteRequired ? ' (υποχρεωτική)' : ''}</span>
          <textarea rows={2} value={note} onChange={(e) => setNote(e.target.value)} />
        </label>
        <div className="a-row">
          <button type="button" className="a-btn a-btn--red" disabled={busy || (noteRequired && !note.trim())} onClick={() => onReject(note.trim())}>
            Επιβεβαίωση απόρριψης
          </button>
          <button type="button" className="a-btn" onClick={() => setRejecting(false)}>Πίσω</button>
        </div>
      </div>
    );
  }
  return (
    <div className="a-row">
      <button type="button" className="a-btn a-btn--green" disabled={busy} onClick={onApprove}>
        <Icon name="check" size={15} /> {approveLabel}
      </button>
      <button type="button" className="a-btn a-btn--red" disabled={busy} onClick={() => setRejecting(true)}>{rejectLabel}</button>
    </div>
  );
}

function isSafeHttpsUrl(raw) {
  try {
    return new URL(raw).protocol === 'https:';
  } catch {
    return false;
  }
}

export function AdminRequests() {
  const [requests, setRequests] = useState(null);
  const [docs, setDocs] = useState({});
  const [busyId, setBusyId] = useState(null);
  const [flash, setFlash] = useState({ kind: '', text: '' });

  const load = useCallback(
    () => api('/providers/registration-requests').then(setRequests).catch((err) => setFlash({ kind: 'error', text: err.message })),
    [],
  );
  useEffect(() => {
    load();
  }, [load]);

  const pending = (requests ?? []).filter((r) => r.status === 'PENDING');
  const count = (status) => (requests ?? []).filter((r) => r.status === status).length;

  async function showDocs(request) {
    if (docs[request.id]) return;
    try {
      const list = await api(`/providers/registration-requests/${request.id}/documents`);
      setDocs((prev) => ({ ...prev, [request.id]: list }));
    } catch (err) {
      setFlash({ kind: 'error', text: err.message });
    }
  }

  async function decide(request, status, adminNote) {
    setBusyId(request.id);
    setFlash({ kind: '', text: '' });
    try {
      await api(`/providers/registration-requests/${request.id}/status`, { method: 'PUT', body: adminNote ? { status, adminNote } : { status } });
      setFlash({ kind: 'ok', text: status === 'APPROVED' ? `Η αίτηση του «${request.providerName}» εγκρίθηκε.` : `Η αίτηση του «${request.providerName}» απορρίφθηκε.` });
      await load();
    } catch (err) {
      setFlash({ kind: 'error', text: err.message });
    } finally {
      setBusyId(null);
    }
  }

  return (
    <>
      <PageHead title="Αιτήσεις Διοργανωτών" subtitle="Αξιολόγηση αιτήσεων νέων διοργανωτών" />
      <div className="a-counters">
        <div className="a-counter a-counter--amber"><strong>{count('PENDING')}</strong><span>Εκκρεμείς</span></div>
        <div className="a-counter a-counter--green"><strong>{count('APPROVED')}</strong><span>Εγκεκριμένες</span></div>
        <div className="a-counter a-counter--red"><strong>{count('REJECTED')}</strong><span>Απορριφθείσες</span></div>
      </div>
      <Flash flash={flash} />
      <h2 className="a-section"><Icon name="clock" size={16} /> Εκκρεμείς αιτήσεις</h2>
      {!requests && <p className="a-muted" role="status">Φορτώνει…</p>}
      {requests && pending.length === 0 && <div className="a-empty">Δεν υπάρχουν εκκρεμείς αιτήσεις</div>}
      <ul className="a-list">
        {pending.map((request) => (
          <li key={request.id} className="a-item a-item--col">
            <div className="a-item__top">
              <div>
                <strong>{request.providerName}</strong>
                <p className="a-muted">
                  {request.fullName} · {request.email} · {request.phone} · {request.area}
                </p>
                <p className="a-muted">
                  {request.emailVerified ? 'Email επιβεβαιωμένο' : 'Email μη επιβεβαιωμένο'} · υποβλήθηκε {shortDate(request.submittedAt.slice(0, 10))}
                </p>
              </div>
              <button type="button" className="a-btn" onClick={() => showDocs(request)}>
                <Icon name="file" size={15} /> Έγγραφα ({request.documentCount})
              </button>
            </div>
            {docs[request.id] && (
              <ul className="a-docs">
                {docs[request.id].map((doc) => (
                  <li key={doc.id}>
                    {isSafeHttpsUrl(doc.url) ? (
                      <a href={doc.url} target="_blank" rel="noreferrer">{doc.name}</a>
                    ) : (
                      <span>{doc.name}</span>
                    )}
                  </li>
                ))}
              </ul>
            )}
            <Decision busy={busyId === request.id} onApprove={() => decide(request, 'APPROVED')} onReject={(note) => decide(request, 'REJECTED', note)} />
          </li>
        ))}
      </ul>
    </>
  );
}

export function AdminEvents() {
  const [pending, setPending] = useState(null);
  const [deletions, setDeletions] = useState(null);
  const [busyKey, setBusyKey] = useState(null);
  const [flash, setFlash] = useState({ kind: '', text: '' });

  const load = useCallback(async () => {
    try {
      setPending(await api('/events/pending'));
      setDeletions(await api('/events/deletion-requests', { query: { status: 'PENDING' } }));
    } catch (err) {
      setFlash({ kind: 'error', text: err.message });
    }
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  async function run(key, request, success) {
    setBusyKey(key);
    setFlash({ kind: '', text: '' });
    try {
      await request();
      setFlash({ kind: 'ok', text: success });
      await load();
    } catch (err) {
      setFlash({ kind: 'error', text: err.message });
    } finally {
      setBusyKey(null);
    }
  }

  return (
    <>
      <PageHead title="Διαχείριση Εκδηλώσεων" subtitle="Έγκριση νέων εκδηλώσεων και αιτημάτων διαγραφής" />
      <Flash flash={flash} />

      <h2 className="a-section"><Icon name="clock" size={16} /> Νέες εκδηλώσεις προς έγκριση</h2>
      {!pending && <p className="a-muted" role="status">Φορτώνει…</p>}
      {pending?.length === 0 && <div className="a-empty">Καμία εκδήλωση δεν περιμένει έγκριση</div>}
      <ul className="a-list">
        {pending?.map((event) => (
          <li key={event.eventID} className="a-item a-item--col">
            <div className="a-item__top">
              <div>
                <strong>{event.eventTitle}</strong>
                <p className="a-muted">
                  {event.date} · {event.time} · {event.location}, {event.region} · {price(event.price)} · {CATEGORIES[event.category]}
                </p>
                <p className="a-muted">Διοργανωτής: {event.provider} · Θέσεις: {event.capacity}</p>
              </div>
              <span className="a-tag a-tag--amber">Εκκρεμής</span>
            </div>
            <Decision
              busy={busyKey === `e${event.eventID}`}
              showNote={false}
              onApprove={() => run(`e${event.eventID}`, () => api(`/events/${event.eventID}/status`, { method: 'PUT', body: { status: 'APPROVED' } }), `Το «${event.eventTitle}» εγκρίθηκε και φαίνεται πλέον στην αναζήτηση.`)}
              onReject={() => run(`e${event.eventID}`, () => api(`/events/${event.eventID}/status`, { method: 'PUT', body: { status: 'REJECTED' } }), `Το «${event.eventTitle}» απορρίφθηκε.`)}
            />
          </li>
        ))}
      </ul>

      <h2 className="a-section"><Icon name="trash" size={16} /> Αιτήματα διαγραφής</h2>
      {!deletions && <p className="a-muted" role="status">Φορτώνει…</p>}
      {deletions?.length === 0 && <div className="a-empty">Κανένα αίτημα διαγραφής δεν περιμένει</div>}
      <ul className="a-list">
        {deletions?.map((request) => (
          <li key={request.id} className="a-item a-item--col">
            <div className="a-item__top">
              <div>
                <strong>{request.event?.eventTitle ?? `Εκδήλωση ${request.eventId}`}</strong>
                <p className="a-muted">
                  Αιτείται ο {request.provider?.organization ?? request.provider?.username} · {longDate(request.requestedAt.slice(0, 10))}
                </p>
                <p>Λόγος: {request.reason}</p>
                <p className="a-muted">
                  Εισιτήρια που έχουν πουληθεί: {request.activity.ticketsSold} · Κρατήσεις: {request.activity.reservations} · Ενδιαφερόμενοι: {request.activity.interestedUsers}
                </p>
              </div>
            </div>
            <Decision
              busy={busyKey === `d${request.id}`}
              approveLabel="Έγκριση διαγραφής"
              rejectLabel="Απόρριψη αιτήματος"
              onApprove={() => run(`d${request.id}`, () => api(`/events/deletion-requests/${request.id}/status`, { method: 'PUT', body: { status: 'APPROVED' } }), 'Η εκδήλωση διαγράφηκε.')}
              onReject={(note) => run(`d${request.id}`, () => api(`/events/deletion-requests/${request.id}/status`, { method: 'PUT', body: { status: 'REJECTED', adminNote: note } }), 'Το αίτημα απορρίφθηκε και η εκδήλωση παραμένει.')}
            />
          </li>
        ))}
      </ul>
    </>
  );
}

export function AdminUsers() {
  const { user: me } = useAuth();
  const [users, setUsers] = useState(null);
  const [confirming, setConfirming] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const [flash, setFlash] = useState({ kind: '', text: '' });

  const load = useCallback(
    () => api('/users').then(setUsers).catch((err) => setFlash({ kind: 'error', text: err.message })),
    [],
  );
  useEffect(() => {
    load();
  }, [load]);

  async function setBan(target, isBanned) {
    setBusyId(target.id);
    setFlash({ kind: '', text: '' });
    try {
      await api(`/users/${target.id}/status`, { method: 'PUT', body: { isBanned } });
      setFlash({ kind: 'ok', text: isBanned ? `Ο ${target.username} αποκλείστηκε.` : `Ο αποκλεισμός του ${target.username} αρθηκε.` });
      setConfirming(null);
      await load();
    } catch (err) {
      setFlash({ kind: 'error', text: err.message });
    } finally {
      setBusyId(null);
    }
  }

  return (
    <>
      <PageHead title="Χρήστες & Διοργανωτές" subtitle="Λίστα όλων των λογαριασμών και αποκλεισμός όσων παραβιάζουν τους όρους" />
      <Flash flash={flash} />
      {!users && <p className="a-muted" role="status">Φορτώνει…</p>}
      {users && <p className="a-muted">{users.length} λογαριασμοί στο σύστημα</p>}
      <ul className="a-list">
        {users?.map((u) => {
          const isAdmin = u.role === 'ADMIN';
          return (
            <li key={u.id} className="a-item">
              <div className="a-item__main">
                <strong>{u.username}</strong>
                <span className={`a-tag a-tag--${isAdmin ? 'blue' : u.role === 'PROVIDER' ? 'amber' : 'plain'}`}>{ROLE_LABELS[u.role]}</span>
                {u.isBanned && <span className="a-tag a-tag--red">Αποκλεισμένος</span>}
                <p className="a-muted">{u.email}</p>
              </div>
              <div className="a-row">
                {isAdmin ? (
                  <span className="a-muted">{u.id === me.id ? 'Αυτός είναι ο λογαριασμός σου' : 'Ένας διαχειριστής δεν μπορεί να αποκλειστεί'}</span>
                ) : confirming === u.id ? (
                  <>
                    <span>{u.isBanned ? 'Άρση αποκλεισμού;' : 'Σίγουρα;'}</span>
                    <button type="button" className="a-btn a-btn--red" disabled={busyId === u.id} onClick={() => setBan(u, !u.isBanned)}>Ναι</button>
                    <button type="button" className="a-btn" onClick={() => setConfirming(null)}>Όχι</button>
                  </>
                ) : (
                  <button type="button" className={`a-btn ${u.isBanned ? '' : 'a-btn--red'}`} onClick={() => setConfirming(u.id)}>
                    {u.isBanned ? 'Άρση αποκλεισμού' : 'Αποκλεισμός'}
                  </button>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}
