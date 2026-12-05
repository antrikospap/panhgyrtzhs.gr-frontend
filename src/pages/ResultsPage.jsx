import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '../api.js';
import EventCard from '../components/EventCard.jsx';
import Notice from '../components/Notice.jsx';
import SearchBar from '../components/SearchBar.jsx';
import { CATEGORIES, REGIONS, longDate } from '../format.js';

export default function ResultsPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const date = params.get('date') ?? '';
  const location = params.get('location') ?? '';

  const [results, setResults] = useState(null);
  const [error, setError] = useState('');
  const [categories, setCategories] = useState([]);
  const [maxPrice, setMaxPrice] = useState(null);

  useEffect(() => {
    if (!location) {
      setResults(null);
      return undefined;
    }
    let cancelled = false;
    setResults(null);
    setError('');
    setCategories([]);
    setMaxPrice(null);
    api('/events', { query: date ? { date, location } : { location } })
      .then((data) => !cancelled && setResults(data))
      .catch((err) => !cancelled && setError(err.message));
    return () => {
      cancelled = true;
    };
  }, [date, location]);

  const priceCeiling = useMemo(() => Math.max(0, ...(results ?? []).map((e) => Math.ceil(e.price))), [results]);
  const limit = maxPrice ?? priceCeiling;

  const counts = useMemo(() => {
    const result = Object.fromEntries(Object.keys(CATEGORIES).map((key) => [key, 0]));
    for (const event of results ?? []) result[event.category] += 1;
    return result;
  }, [results]);

  const visible = (results ?? []).filter(
    (event) => (categories.length === 0 || categories.includes(event.category)) && event.price <= limit,
  );

  function toggleCategory(key) {
    setCategories((prev) => (prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]));
  }

  function pickRegion(region) {
    const query = new URLSearchParams({ location: region });
    if (date) query.set('date', date);
    navigate(`/events?${query}`);
  }

  return (
    <>
      <section className="band">
        <div className="band__inner">
          <h1 className="band__title">Ανακάλυψε Εκδηλώσεις</h1>
          <SearchBar key={`${date}|${location}`} initialDate={date} initialLocation={location} variant="band" />
        </div>
      </section>

      <div className="results">
        <aside className="filters">
          <details className="filters__box" open>
            <summary>Φίλτρα</summary>

            <fieldset className="filters__group">
              <legend>Κατηγορία</legend>
              {Object.entries(CATEGORIES).map(([key, label]) => (
                <label key={key} className="check">
                  <input
                    type="checkbox"
                    checked={categories.includes(key)}
                    onChange={() => toggleCategory(key)}
                    disabled={!results}
                  />
                  <span>{label}</span>
                  <span className="check__count">{counts[key]}</span>
                </label>
              ))}
            </fieldset>

            <div className="filters__group">
              <label htmlFor="price-limit" className="filters__legend">Τιμή</label>
              <p className="muted small num">0€ - {limit}€{limit >= priceCeiling ? '+' : ''}</p>
              <input
                id="price-limit"
                type="range"
                min="0"
                max={Math.max(priceCeiling, 1)}
                step="1"
                value={limit}
                disabled={!results || priceCeiling === 0}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
              />
            </div>

            <div className="filters__group">
              <span className="filters__legend">Περιοχή</span>
              <ul className="regions">
                {REGIONS.map((region) => (
                  <li key={region}>
                    <button type="button" className={`regions__item ${location === region ? 'is-active' : ''}`} onClick={() => pickRegion(region)}>
                      {region}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </details>
        </aside>

        <section className="results__main" aria-live="polite">
          <Notice kind="error">{error}</Notice>
          {!location && !error && (
            <div className="empty-state">
              <h2 className="heading">Διάλεξε τοποθεσία</h2>
              <p className="muted">Ψάξε όλες τις επερχόμενες εκδηλώσεις στην περιοχή που σε ενδιαφέρει (ή διάλεξε και ημερομηνία).</p>
            </div>
          )}
          {location && !results && !error && <p className="muted" role="status">Ψάχνουμε…</p>}

          {results && (
            <>
              <p className="results__count">
                {visible.length === 1 ? '1 εκδήλωση βρέθηκε' : `${visible.length} εκδηλώσεις βρέθηκαν`}
                <span className="muted"> · {date ? `${longDate(date)}, ` : 'Επερχόμενες εκδηλώσεις · '}{location}</span>
              </p>
              {visible.length > 0 ? (
                <div className="grid">
                  {visible.map((event) => <EventCard key={event.eventID} event={event} />)}
                </div>
              ) : (
                <div className="empty-state">
                  <h2 className="heading">Δεν βρέθηκαν εκδηλώσεις</h2>
                  <p className="muted">
                    {results.length > 0
                      ? 'Κανένα δεν ταιριάζει με τα φίλτρα σου. Δοκίμασε να τα χαλαρώσεις.'
                      : date
                        ? 'Δεν γίνεται κάτι αυτή τη μέρα και σε αυτή την περιοχή. Δοκίμασε άλλη μέρα ή άλλη περιοχή.'
                        : 'Δεν υπάρχουν επερχόμενες εκδηλώσεις σε αυτή την περιοχή.'}
                  </p>
                  <Link to="/" className="btn btn--outline">Δες τα προτεινόμενα</Link>
                </div>
              )}
            </>
          )}
        </section>
      </div>
    </>
  );
}
