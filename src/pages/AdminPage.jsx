import { useEffect, useState } from 'react';
import { api } from '../api.js';
import EventRow from '../components/EventRow.jsx';
import Notice from '../components/Notice.jsx';

export default function AdminPage() {
  const [pending, setPending] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const [result, setResult] = useState({ kind: '', text: '' });

  useEffect(() => {
    api('/events/pending')
      .then(setPending)
      .catch((err) => setResult({ kind: 'error', text: err.message }));
  }, []);

  async function decide(event, status) {
    setBusyId(event.eventID);
    setResult({ kind: '', text: '' });
    try {
      await api(`/events/${event.eventID}/status`, { method: 'PUT', body: { status } });
      setPending((prev) => prev.filter((e) => e.eventID !== event.eventID));
      setResult({
        kind: 'success',
        text: status === 'APPROVED' ? `Το «${event.eventTitle}» εγκρίθηκε και φαίνεται πλέον στην αναζήτηση.` : `Το «${event.eventTitle}» απορρίφθηκε.`,
      });
    } catch (err) {
      setResult({ kind: 'error', text: err.message });
    } finally {
      setBusyId(null);
    }
  }

  return (
    <>
      <h1 className="page-title">Εγκρίσεις</h1>
      <p className="lede">Νέα events από διοργανωτές. Μόλις εγκριθούν, εμφανίζονται στην αναζήτηση.</p>
      <Notice kind={result.kind}>{result.text}</Notice>
      {!pending && result.kind !== 'error' && <p className="muted" role="status">Φορτώνει…</p>}
      {pending && pending.length === 0 && <p className="empty-note">Δεν περιμένει κανένα event έγκριση.</p>}
      {pending && pending.length > 0 && (
        <ul className="event-list">
          {pending.map((event) => (
            <EventRow
              key={event.eventID}
              event={event}
              showStatus={false}
              aside={
                <>
                  <button type="button" className="btn btn--small" disabled={busyId !== null} onClick={() => decide(event, 'APPROVED')}>
                    Έγκριση
                  </button>
                  <button type="button" className="btn btn--quiet btn--small btn--reject" disabled={busyId !== null} onClick={() => decide(event, 'REJECTED')}>
                    Απόρριψη
                  </button>
                </>
              }
            />
          ))}
        </ul>
      )}
    </>
  );
}
