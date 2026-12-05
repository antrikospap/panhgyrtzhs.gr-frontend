// Runs in Node (not in the browser): creates test data through the backend API. Because the browser
// is not involved, the admin session used here never replaces the session of the user under test.

/** The provider account that owns the events the tests create (panigyri_patras). */
const PROVIDER_ID = 7;
const DAY_MS = 24 * 60 * 60 * 1000;

/** A random day 30-200 days from now (YYYY-MM-DD), so test runs rarely share a date. */
function futureDate() {
  const days = 30 + Math.floor(Math.random() * 170);
  return new Date(Date.now() + days * DAY_MS).toISOString().slice(0, 10);
}

async function post(url, body, cookie) {
  return fetch(url, {
    method: 'POST',
    redirect: 'manual', // POST /login answers 303; only its cookie is needed
    headers: { 'Content-Type': 'application/json', ...(cookie && { Cookie: cookie }) },
    body: JSON.stringify(body),
  });
}

/**
 * Creates an APPROVED future event, visible to everyone.
 * @param {{apiUrl: string, adminPassword: string, event?: Object}} options - event: fields to override
 * @returns {Promise<Object>} the created event, including eventID
 */
export async function createEvent({ apiUrl, adminPassword, event = {} }) {
  if (!adminPassword) {
    throw new Error('Missing adminPassword: copy cypress.env.example.json to cypress.env.json and fill it in.');
  }

  const login = await post(`${apiUrl}/login`, { username: 'admin_maria', password: adminPassword });
  if (login.status !== 303) throw new Error(`Admin login failed (${login.status}): ${await login.text()}`);
  const cookie = login.headers.getSetCookie().map((c) => c.split(';')[0]).join('; ');

  try {
    const res = await post(
      `${apiUrl}/providers/${PROVIDER_ID}/events`,
      {
        eventTitle: `E2E Πανηγύρι ${Date.now()}`,
        date: futureDate(),
        time: '21:00',
        location: 'Πλατεία Δοκιμών',
        region: 'Κρήτη',
        price: 10,
        capacity: 100,
        category: 'TRADITIONAL',
        description: 'Εκδήλωση που δημιουργήθηκε από E2E test.',
        ...event,
        status: 'APPROVED',
      },
      cookie,
    );
    if (res.status !== 201) throw new Error(`Creating the test event failed (${res.status}): ${await res.text()}`);
    return (await res.json()).data;
  } finally {
    await post(`${apiUrl}/logout`, {}, cookie);
  }
}
