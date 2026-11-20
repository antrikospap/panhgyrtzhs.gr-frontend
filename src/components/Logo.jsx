import { Link } from 'react-router-dom';

/** Round mark (a string of festival bulbs) and the italic wordmark. */
export default function Logo({ to = '/', label = 'panhgyrtzhs.gr' }) {
  return (
    <Link to={to} className="logo" aria-label={`${label}, αρχική`}>
      <svg className="logo__mark" width="36" height="36" viewBox="0 0 32 32" aria-hidden="true" focusable="false">
        <circle cx="16" cy="16" r="16" fill="var(--navy)" />
        <path d="M5 11 Q16 18 27 11" fill="none" stroke="#f6e7d2" strokeWidth="1.4" />
        <circle cx="9" cy="14.3" r="2.2" fill="var(--amber)" />
        <circle cx="16" cy="16.6" r="2.2" fill="var(--orange)" />
        <circle cx="23" cy="14.3" r="2.2" fill="var(--amber)" />
      </svg>
      <span className="logo__word">{label}</span>
    </Link>
  );
}
