import { Link } from 'react-router-dom';
import Icon from './Icon.jsx';
import { CATEGORIES, EVENT_STATUS, countdown, longDate, price } from '../format.js';

/** The strip of flags on a card header; the pattern is the same on every card, only the color changes. */
export function FlagStrip() {
  return (
    <svg className="flag-strip" width="100%" height="22" aria-hidden="true" focusable="false">
      <defs>
        <pattern id="flag-pattern" width="34" height="22" patternUnits="userSpaceOnUse">
          <polygon points="4,2 30,2 17,20" fill="#fff" opacity="0.2" />
        </pattern>
      </defs>
      <rect width="100%" height="22" fill="url(#flag-pattern)" />
    </svg>
  );
}

export default function EventCard({ event, badge, footer, to }) {
  const seatsLeft = Math.max(event.capacity - event.ticketsSold, 0);
  return (
    <article className="card">
      <Link to={to ?? `/events/${event.eventID}`} className="card__link">
        <div className={`card__head cat--${event.category.toLowerCase()}`}>
          <FlagStrip />
          <div className="card__badges">
            <span className={`pill ${event.price === 0 ? 'pill--orange' : 'pill--light'}`}>{price(event.price)}</span>
            <span className="pill pill--dark">{CATEGORIES[event.category] ?? event.category}</span>
            {badge}
          </div>
          <p className="card__when">{countdown(event.date)}</p>
        </div>
        <div className="card__body">
          <h3 className="card__title">{event.eventTitle}</h3>
          <p className="card__line">
            <Icon name="calendar" size={15} />
            {longDate(event.date)}, {event.time}
          </p>
          <p className="card__line">
            <Icon name="pin" size={15} />
            {event.location}, {event.region}
          </p>
          <p className="card__meta">
            {event.status && event.status !== 'APPROVED' ? (
              <span className={`status status--${event.status.toLowerCase()}`}>{EVENT_STATUS[event.status]}</span>
            ) : (
              <span>{seatsLeft > 0 ? `Απομένουν ${seatsLeft} θέσεις` : 'Δεν υπάρχουν θέσεις'}</span>
            )}
          </p>
        </div>
      </Link>
      {footer && <div className="card__footer">{footer}</div>}
    </article>
  );
}
