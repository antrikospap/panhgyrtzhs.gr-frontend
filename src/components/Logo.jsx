import { Link } from 'react-router-dom';

/** Round brand mark and the italic wordmark. */
export default function Logo({ to = '/', label = 'panhgyrtzhs.gr' }) {
  return (
    <Link to={to} className="logo" aria-label={`${label}, αρχική`}>
      <img className="logo__mark" src="/logo.png" width="46" height="46" alt="" aria-hidden="true" />
      <span className="logo__word">{label}</span>
    </Link>
  );
}
