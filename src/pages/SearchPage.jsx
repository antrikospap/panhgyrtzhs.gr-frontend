import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../api.js';
import EventRow from '../components/EventRow.jsx';
import Notice from '../components/Notice.jsx';
import { CATEGORIES, longDate } from '../format.js';

const FIELDS = ['location', 'date', 'category', 'maxPrice'];

export default function SearchPage() {
  const [params, setParams] = useSearchParams();
  const [form, setForm] = useState(() => Object.fromEntries(FIELDS.map((f) => [f, params.get(f) ?? ''])));
  const [results, setResults] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [upcoming, setUpcoming] = useState([]);

  const location = params.get('location');
  const date = params.get('date');
  const category = params.get('category');
  const maxPrice = params.get('maxPrice');

  useEffect(() => {
    api('/recommendations/events').then(setUpcoming).catch(() => setUpcoming([]));
  }, []);

  useEffect(() => {
    if (!location || !date) {
      setResults(null);
      return;
    }
    let cancelled = false;
    setLoading(true);
    setError('');
    api('/events', { query: { location, date, category, maxPrice } })
      .then((data) => !cancelled && setResults(data))
      .catch((err) => !cancelled && (setError(err.message), setResults(null)))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [location, date, category, maxPrice]);

  function update(field) {
    return (e) => setForm((prev) => ({ ...prev, [field]: e.target.value }));
  }

  function submit(e) {
    e.preventDefault();
    setParams(Object.fromEntries(Object.entries(form).filter(([, v]) => v !== '')));
  }

  return (
    <>
      <section className="search">
        <h1 className="page-title">Πού έχει πανηγύρι;</h1>
        <p className="lede">Γράψε περιοχή και μέρα. Θα δεις ό,τι γιορτάζεται εκεί, με ώρα, τιμή και θέσεις.</p>
        <form className="search-form" onSubmit={submit}>
          <label className="field field--wide">
            <span className="field__label">Περιοχή</span>
            <input id="search-location" required value={form.location} onChange={update('location')} placeholder="π.χ. Θεσσαλονίκη, Λάρισα" />
          </label>
          <label className="field">
            <span className="field__label">Ημέρα</span>
            <input id="search-date" type="date" required value={form.date} onChange={update('date')} />
          </label>
          <label className="field">
            <span className="field__label">Είδος</span>
            <select id="search-category" value={form.category} onChange={update('category')}>
              <option value="">Όλα</option>
              {Object.entries(CATEGORIES).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </label>
          <label className="field">
            <span className="field__label">Έως (€)</span>
            <input id="search-max-price" type="number" min="0" step="0.5" inputMode="decimal" value={form.maxPrice} onChange={update('maxPrice')} placeholder="Χωρίς όριο" />
          </label>
          <button type="submit" className="btn search-form__submit">Αναζήτηση</button>
        </form>
      </section>

      <Notice kind="error">{error}</Notice>

      {loading && <p className="muted" role="status">Ψάχνουμε…</p>}

      {results && !loading && (
        <section className="block" aria-live="polite">
          <h2 className="section-title">
            {results.length === 0
              ? 'Δεν βρέθηκε πανηγύρι'
              : `${results.length === 1 ? '1 πανηγύρι' : `${results.length} πανηγύρια`} για ${location}`}
          </h2>
          <p className="muted">{longDate(date)}</p>
          {results.length === 0 ? (
            <p className="empty-note">Δοκίμασε κοντινή περιοχή ή άλλη μέρα, ή ρίξε μια ματιά στα επόμενα πανηγύρια παρακάτω.</p>
          ) : (
            <ul className="event-list">
              {results.map((event) => <EventRow key={event.eventID} event={event} />)}
            </ul>
          )}
        </section>
      )}

      {upcoming.length > 0 && (
        <section className="block">
          <h2 className="section-title">Τα επόμενα πανηγύρια</h2>
          <ul className="event-list">
            {upcoming.map((event) => <EventRow key={event.eventID} event={event} />)}
          </ul>
        </section>
      )}
    </>
  );
}
