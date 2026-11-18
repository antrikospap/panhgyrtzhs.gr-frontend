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
  APPROVED: 'Δημοσιευμένο',
  REJECTED: 'Απορρίφθηκε',
};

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

const monthFmt = new Intl.DateTimeFormat('el-GR', { month: 'short' });
const weekdayFmt = new Intl.DateTimeFormat('el-GR', { weekday: 'short' });
const longFmt = new Intl.DateTimeFormat('el-GR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

export const monthShort = (date) => monthFmt.format(date).replace('.', '');
export const weekdayShort = (date) => weekdayFmt.format(date);
export const longDate = (iso) => longFmt.format(parseDay(iso));

const euro = new Intl.NumberFormat('el-GR', { style: 'currency', currency: 'EUR' });
export const price = (value) => (value === 0 ? 'Δωρεάν' : euro.format(value));
