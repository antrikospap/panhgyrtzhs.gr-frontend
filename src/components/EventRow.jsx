import { Link } from 'react-router-dom';
import DateBlock from './DateBlock.jsx';
import { CATEGORIES, EVENT_STATUS, price } from '../format.js';

export function CategoryTag({ category }) {
  return (
    <span className={`tag tag--${category.toLowerCase()}`}>
      <span className="tag__flag" aria-hidden="true" />
      {CATEGORIES[category] ?? category}
    </span>
  );
}

/** One event in a list: calendar leaf, title, place, and the facts people compare. */
export default function EventRow({ event, aside, note, showStatus = true }) {
  return (
    <li className="event-row">
      <Link to={`/events/${event.eventID}`} className="event-row__link">
        <DateBlock date={event.date} />
        <div className="event-row__body">
          <h3 className="event-row__title">{event.eventTitle}</h3>
          <p className="event-row__place">
            {event.location}, {event.region}
          </p>
          <p className="event-row__facts">
            <CategoryTag category={event.category} />
            <span>{event.time}</span>
            <span className="num">{price(event.price)}</span>
            {showStatus && event.status && event.status !== 'APPROVED' && (
              <span className={`status status--${event.status.toLowerCase()}`}>{EVENT_STATUS[event.status]}</span>
            )}
            {note}
          </p>
        </div>
      </Link>
      {aside && <div className="event-row__aside">{aside}</div>}
    </li>
  );
}
