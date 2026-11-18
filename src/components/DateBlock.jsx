import { monthShort, parseDay, weekdayShort } from '../format.js';

/** A tear-off wall-calendar leaf: month on the red band, the day large, the weekday beneath. */
export default function DateBlock({ date, size = 'md' }) {
  const day = parseDay(date);
  const otherYear = day.getFullYear() !== new Date().getFullYear();
  return (
    <time className={`leaf leaf--${size}`} dateTime={date}>
      <span className="leaf__month">{monthShort(day)}</span>
      <span className="leaf__day">{day.getDate()}</span>
      <span className="leaf__weekday">
        {weekdayShort(day)}
        {otherYear && ` ${day.getFullYear()}`}
      </span>
    </time>
  );
}
