export const API_URL = (import.meta.env.VITE_API_URL ?? 'http://localhost:3000').replace(/\/$/, '');

const MESSAGES = {
  UNAUTHORIZED: 'Χρειάζεται να συνδεθείς ξανά.',
  INVALID_CREDENTIALS: 'Λάθος email, όνομα χρήστη ή κωδικός.',
  FORBIDDEN: 'Ο λογαριασμός σου δεν έχει πρόσβαση εδώ.',
  NOT_FOUND: 'Δεν βρέθηκε.',
  TOO_MANY_REQUESTS: 'Πολλές προσπάθειες σε λίγο χρόνο. Περίμενε λίγα λεπτά και δοκίμασε ξανά.',
};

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

  let res;
  try {
    res = await fetch(url, {
      method,
      credentials: 'include',
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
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
    if (code === 'UNAUTHORIZED') onSessionExpired();
    throw new ApiError(MESSAGES[code] ?? payload?.message ?? `Κάτι πήγε στραβά (σφάλμα ${res.status}).`, res.status, code);
  }
  return payload?.data;
}
