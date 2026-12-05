export const API_URL = (import.meta.env.VITE_API_URL ?? 'http://localhost:3000').replace(/\/$/, '');

/** Resolves an event's imgEvent (local /images/events/... path or https:// URL) for <img> rendering. */
export function eventImageUrl(imgEvent) {
  if (!imgEvent || typeof imgEvent !== 'string') return null;
  if (/^\/images\/events\/[a-zA-Z0-9._-]+$/.test(imgEvent) && !imgEvent.includes('..')) {
    return `${API_URL}${imgEvent}`;
  }
  try {
    return new URL(imgEvent).protocol === 'https:' ? imgEvent : null;
  } catch {
    return null;
  }
}

const MESSAGES = {
  UNAUTHORIZED: 'Χρειάζεται να συνδεθείς ξανά.',
  INVALID_CREDENTIALS: 'Λάθος email, όνομα χρήστη ή κωδικός.',
  FORBIDDEN: 'Ο λογαριασμός σου δεν έχει πρόσβαση εδώ.',
  NOT_FOUND: 'Δεν βρέθηκε.',
  TOO_MANY_REQUESTS: 'Πολλές προσπάθειες σε λίγο χρόνο. Περίμενε λίγα λεπτά και δοκίμασε ξανά.',
  ACCOUNT_BANNED: 'Ο λογαριασμός σου έχει αποκλειστεί.',
  INVALID_PASSWORD: 'Ο τρέχων κωδικός δεν είναι σωστός.',
  PASSWORD_UNCHANGED: 'Ο νέος κωδικός πρέπει να είναι διαφορετικός από τον τρέχοντα.',
  ACCOUNT_HAS_EVENTS: 'Διάγραψε πρώτα τις εκδηλώσεις σου (μια δημοσιευμένη εκδήλωση χρειάζεται εγκεκριμένο αίτημα διαγραφής) και μετά τον λογαριασμό.',
  LAST_ADMIN: 'Ο τελευταίος λογαριασμός διαχειριστή δεν μπορεί να διαγραφεί.',
  SESSION_NOT_FOUND: 'Αυτή η συσκευή είχε ήδη αποσυνδεθεί.',
  CURRENT_SESSION: 'Αυτή είναι η συσκευή που χρησιμοποιείς τώρα. Πάτα «Αποσύνδεση» για να βγεις από εδώ.',
  USERNAME_IS_ALREADY_TAKEN: 'Αυτό το όνομα χρήστη χρησιμοποιείται ήδη. Διάλεξε άλλο.',
  EMAIL_UNCHANGED: 'Αυτό είναι ήδη το email σου.',
  EMAIL_UNAVAILABLE: 'Αυτό το email δεν είναι πια διαθέσιμο. Το email σου δεν άλλαξε.',
  WRONG_ACCOUNT: 'Ο σύνδεσμος ανήκει σε άλλον λογαριασμό από αυτόν που είναι συνδεδεμένος εδώ. Αποσυνδέσου και άνοιξέ τον ξανά.',
  INVALID_TOKEN: 'Ο σύνδεσμος δεν είναι έγκυρος ή έχει λήξει.',
  TOKEN_EXPIRED: 'Ο σύνδεσμος έχει λήξει.',
  EVENT_NOT_EDITABLE: 'Η εκδήλωση έχει ήδη ελεγχθεί από διαχειριστή και δεν αλλάζει πια.',
  EVENT_HAS_SALES: 'Η εκδήλωση έχει ήδη πωλήσεις εισιτηρίων και δεν μπορεί να αποσυρθεί.',
  DELETION_REQUEST_REQUIRED: 'Η εκδήλωση απαιτεί αίτημα διαγραφής προς τους διαχειριστές.',
  DELETION_ALREADY_REQUESTED: 'Υπάρχει ήδη αίτημα διαγραφής σε εξέλιξη για αυτή την εκδήλωση.',
  DELETION_REQUEST_NOT_NEEDED: 'Η εκδήλωση δεν έχει δημοσιευτεί, οπότε διαγράφεται απευθείας χωρίς αίτημα.',
  INVALID_ORIGIN: 'Το αίτημα απορρίφθηκε για λόγους ασφαλείας. Άνοιξε την εφαρμογή από τη σωστή διεύθυνση.',
  INVALID_IMAGE: 'Επιτρέπονται μόνο έγκυρες εικόνες JPEG, PNG ή WebP.',
  PAYLOAD_TOO_LARGE: 'Το αρχείο είναι πολύ μεγάλο (μέγιστο 5 MB).',
  IMAGE_UPLOAD_UNAVAILABLE: 'Η μεταφόρτωση εικόνων δεν είναι διαθέσιμη αυτή τη στιγμή στον server.',
  IMAGE_UPLOAD_FAILED: 'Αποτυχία μεταφόρτωσης εικόνας. Δοκίμασε ξανά.',
};

/** Codes meaning this browser no longer has a usable session: the stored user is cleared. */
const SESSION_GONE = new Set(['UNAUTHORIZED', 'ACCOUNT_BANNED']);

export class ApiError extends Error {
  constructor(message, status, code) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

let onSessionExpired = () => {};

/** Lets the auth layer clear the stored user when the backend says the session is gone. */
export function setSessionExpiredHandler(handler) {
  onSessionExpired = handler;
}

/**
 * Calls the backend and returns the `data` of its { success, data, error, message } envelope.
 * The session lives in a cookie, so every request is sent with credentials.
 */
export async function api(path, { method = 'GET', body, query } = {}) {
  const url = new URL(API_URL + path);
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value !== undefined && value !== null && value !== '') url.searchParams.set(key, value);
  }

  const isFormData = body instanceof FormData;
  let res;
  try {
    res = await fetch(url, {
      method,
      credentials: 'include',
      headers: body && !isFormData ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? (isFormData ? body : JSON.stringify(body)) : undefined,
    });
  } catch {
    throw new ApiError(`Δεν υπάρχει σύνδεση με τον server (${API_URL}). Τρέχει το backend;`, 0, 'NETWORK');
  }

  let payload = null;
  try {
    payload = await res.json();
  } catch {
    // Empty or non-JSON body; handled below.
  }

  if (!res.ok || payload?.success === false) {
    const code = payload?.error;
    if (SESSION_GONE.has(code)) onSessionExpired();
    throw new ApiError(MESSAGES[code] ?? payload?.message ?? `Κάτι πήγε στραβά (σφάλμα ${res.status}).`, res.status, code);
  }
  return payload?.data;
}
