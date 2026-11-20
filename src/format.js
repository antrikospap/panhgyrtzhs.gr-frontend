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

export const isPast = (iso) => iso < todayIso();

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

export function countdown(iso) {
  const days = daysUntil(iso);
  if (days < 0) return 'Πέρασε';
  if (days === 0) return 'Σήμερα';
  if (days === 1) return 'Αύριο';
  return `Σε ${days} ημέρες`;
}
