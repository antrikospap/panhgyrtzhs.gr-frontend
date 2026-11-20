import { useState } from 'react';
import Icon from './Icon.jsx';

/** Five stars; hovering previews the rating, clicking sends it. `value` shows an already given rating. */
export default function StarRating({ value = 0, onRate, disabled }) {
  const [hover, setHover] = useState(0);
  const shown = hover || value;
  return (
    <div className="stars" role="group" aria-label="Βαθμολογία από 1 έως 5" onMouseLeave={() => setHover(0)}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          className={`star ${n <= shown ? 'is-on' : ''}`}
          disabled={disabled}
          aria-label={`${n} από 5`}
          aria-pressed={n === value}
          onMouseEnter={() => setHover(n)}
          onFocus={() => setHover(n)}
          onBlur={() => setHover(0)}
          onClick={() => onRate(n)}
        >
          <Icon name="star" size={26} />
        </button>
      ))}
    </div>
  );
}
