import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Icon from './Icon.jsx';
import { REGIONS } from '../format.js';

/** Location + optional date search. When date is omitted, returns all upcoming approved events in that location. */
export default function SearchBar({ initialDate = '', initialLocation = '', variant = 'hero' }) {
  const navigate = useNavigate();
  const [date, setDate] = useState(initialDate);
  const [location, setLocation] = useState(initialLocation);
  const [error, setError] = useState('');

  function submit(e) {
    e.preventDefault();
    if (!location) {
      setError('Διάλεξε τοποθεσία για να ψάξουμε εκεί.');
      return;
    }
    const query = new URLSearchParams({ location });
    if (date) query.set('date', date);
    navigate(`/events?${query}`);
  }

  return (
    <form className={`searchbar searchbar--${variant}`} onSubmit={submit} noValidate>
      <div className="searchbar__row">
        <label className="searchbar__field searchbar__field--date">
          <Icon name="calendar" />
          <span className="visually-hidden">Ημερομηνία</span>
          <input
            id={`search-date-${variant}`}
            type="date"
            value={date}
            onChange={(e) => {
              setDate(e.target.value);
              setError('');
            }}
            aria-label="Ημερομηνία (προαιρετικά)"
          />
        </label>
        <label className="searchbar__field searchbar__field--place">
          <Icon name="pin" />
          <span className="visually-hidden">Τοποθεσία</span>
          <select
            id={`search-location-${variant}`}
            value={location}
            onChange={(e) => {
              setLocation(e.target.value);
              setError('');
            }}
            aria-invalid={Boolean(error) && !location}
          >
            <option value="" disabled>Επίλεξε τοποθεσία</option>
            {REGIONS.map((region) => (
              <option key={region} value={region}>{region}</option>
            ))}
          </select>
        </label>
        <button type="submit" className="btn btn--orange">Αναζήτηση</button>
      </div>
      {error && <p className="searchbar__error" role="alert">{error}</p>}
    </form>
  );
}
