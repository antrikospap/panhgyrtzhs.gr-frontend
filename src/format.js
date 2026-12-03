export const CATEGORIES = {
  MUSIC: 'Μουσική',
  FOOD: 'Φαγητό',
  TRADITIONAL: 'Παραδοσιακό',
  CULTURAL: 'Πολιτιστικό',
  OTHER: 'Άλλο',
};

export const PAYMENT_METHODS = {
  CARD: 'Κάρτα',
  PAYPAL: 'PayPal',
  BANK_TRANSFER: 'Τραπεζική μεταφορά',
};

export const EVENT_STATUS = {
  PENDING: 'Περιμένει έγκριση',
  APPROVED: 'Ενεργή',
  REJECTED: 'Απορρίφθηκε',
};

export const ROLE_LABELS = { USER: 'Χρήστης', PROVIDER: 'Διοργανωτής', ADMIN: 'Διαχειριστής' };

/** Regions offered in the search and the new-event form. The backend matches them against location or region. */
export const REGIONS = [
  'Αττική',
  'Θεσσαλονίκη',
  'Κρήτη',
  'Δωδεκάνησα',
  'Κυκλάδες',
  'Ιόνια Νησιά',
  'Πελοπόννησος',
  'Λάρισα',
  'Πάτρα',
  'Σύρος',
];

/** Event dates are calendar days ("2026-12-20"); parse them as local days, never as UTC instants. */
export function parseDay(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function todayIso() {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

const athensNowFmt = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'Europe/Athens',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

export const isPast = (iso) => iso < todayIso();

/** True when the event's Greek local start date & time has passed. */
export function isEventStarted(date, time = '00:00') {
  const [curDate, curTime] = athensNowFmt.format(new Date()).split(' ');
  return date < curDate || (date === curDate && time <= curTime);
}

export function daysUntil(iso) {
  const start = parseDay(todayIso());
  return Math.round((parseDay(iso) - start) / 86400000);
}

const longFmt = new Intl.DateTimeFormat('el-GR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
const shortFmt = new Intl.DateTimeFormat('el-GR', { day: 'numeric', month: 'short', year: 'numeric' });
const monthFmt = new Intl.DateTimeFormat('el-GR', { month: 'short' });

export const longDate = (iso) => longFmt.format(parseDay(iso));
export const shortDate = (iso) => shortFmt.format(parseDay(iso));
export const monthShort = (iso) => monthFmt.format(parseDay(iso)).replace('.', '');

const euro = new Intl.NumberFormat('el-GR', { style: 'currency', currency: 'EUR' });
export const price = (value) => (value === 0 ? 'Δωρεάν' : euro.format(value));

export const initial = (name) => (name ?? '?').trim().charAt(0).toUpperCase();

const dateTimeFmt = new Intl.DateTimeFormat('el-GR', { dateStyle: 'medium', timeStyle: 'short' });

/** A moment in time ("2026-11-22T10:15:00.000Z") as a local date and time; "—" when missing or invalid. */
export function dateTime(iso) {
  const date = iso ? new Date(iso) : null;
  return date && !Number.isNaN(date.getTime()) ? dateTimeFmt.format(date) : '—';
}

const BROWSERS = [
  [/Edg(e|A|iOS)?\//, 'Edge'],
  [/OPR\/|Opera/, 'Opera'],
  [/SamsungBrowser\//, 'Samsung Internet'],
  [/Firefox\/|FxiOS\//, 'Firefox'],
  [/Chrome\/|CriOS\//, 'Chrome'],
  [/Safari\//, 'Safari'],
  [/curl\//, 'curl'],
  [/PostmanRuntime\//, 'Postman'],
  [/node|undici/i, 'Node.js'],
];

const SYSTEMS = [
  [/Windows/, 'Windows'],
  [/Android/, 'Android'],
  [/iPhone|iPad|iPod/, 'iOS'],
  [/Mac OS X|Macintosh/, 'macOS'],
  [/CrOS/, 'ChromeOS'],
  [/Linux/, 'Linux'],
];

/** A readable device name from a User-Agent header, e.g. "Chrome σε Windows". */
export function deviceLabel(userAgent) {
  if (!userAgent) return 'Άγνωστη συσκευή';
  const browser = BROWSERS.find(([pattern]) => pattern.test(userAgent))?.[1] ?? 'Άλλη εφαρμογή';
  const system = SYSTEMS.find(([pattern]) => pattern.test(userAgent))?.[1];
  return system ? `${browser} σε ${system}` : browser;
}

const LOOPBACK = new Set(['::1', '127.0.0.1', '::ffff:127.0.0.1']);

/** The IP address of a session, naming the local machine during development. */
export function ipLabel(ip) {
  if (!ip) return 'άγνωστη';
  return LOOPBACK.has(ip) ? `${ip} (αυτός ο υπολογιστής)` : ip;
}

export function countdown(iso, time) {
  if (time && isEventStarted(iso, time)) return 'Πέρασε';
  const days = daysUntil(iso);
  if (days < 0) return 'Πέρασε';
  if (days === 0) return 'Σήμερα';
  if (days === 1) return 'Αύριο';
  return `Σε ${days} ημέρες`;
}
