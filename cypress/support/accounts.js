// Shared mock test accounts, rate-limit constants, and session helpers for Cypress E2E tests.
// Passwords live in cypress.env.json (git-ignored) and signed mock cookies live in
// cypress/fixtures/mock-session-cookies.local.json (git-ignored), never in this tracked file.

export const SESSION_COOKIE_NAME = 'better-auth.session_token';
export const INVALID_CREDENTIALS_MSG = 'Λάθος email, όνομα χρήστη ή κωδικός.';

/** Failed login attempts allowed before 429 TOO_MANY_REQUESTS (LOGIN_ACCOUNT_RATE_LIMIT_MAX). */
export const LOGIN_RATE_LIMIT = 5;

/** Fallback max requests per window for global apiLimiter (RATE_LIMIT_MAX in backend middleware/security.js). */
export const COOKIE_RATE_LIMIT = 1000;

export const ACCOUNTS_CORRECT = {
  user: { username: 'eleni_p', email: 'eleni.p@gmail.com', passwordKey: 'userPassword', home: '/my-events' },
  provider: { username: 'panigyri_patras', email: 'contact@panigyripatras.gr', passwordKey: 'providerPassword', home: '/provider' },
  admin: { username: 'admin_maria', email: 'maria.admin@panhgyrtzhs.gr', passwordKey: 'adminPassword', home: '/admin' },
};

export const ACCOUNTS_WRONG = {
  user: { username: 'am_wrong', passwordKey: 'eimai_am_12052', home: '/login' },
  provider: { username: 'bm_wrong', passwordKey: '215a0f90219', home: '/login' },
  admin: { username: 'cm_wrong', passwordKey: '01249120', home: '/login' },
};

export const ACCOUNTS_WRONG_RATE_LIMIT = {
  user: { username: 'am_ratelimit', passwordKey: 'eimai_am_12052', home: '/login' },
  provider: { username: 'bm_ratelimit', passwordKey: '215a0f90219', home: '/login' },
  admin: { username: 'cm_ratelimit', passwordKey: '01249120', home: '/login' },
};

export const ACCOUNTS_BANNED = {
  user: { username: 'nikos_b', passwordKey: 'userBannedPassword' },
  provider: { username: 'crete_summer_fest', passwordKey: 'providerBannedPassword' },
};

/**
 * Metadata for the 7 mock accounts with pre-seeded sessions in backend data/mockSessions.js.
 * Live <token, signature> pairs are loaded at runtime from cypress/fixtures/mock-session-cookies.local.json.
 */
export const ACCOUNTS_VALID_LOCAL_SESSIONS = {
  user1: { userId: 11, username: 'dimitris_v', role: 'USER', home: '/my-events' },
  user2: { userId: 13, username: 'petros_s', role: 'USER', home: '/my-events' },
  user3: { userId: 14, username: 'katerina_m', role: 'USER', home: '/my-events' },
  provider1: { userId: 21, username: 'dimos_irakleiou', role: 'PROVIDER', home: '/provider' },
  provider2: { userId: 22, username: 'syllogos_ioanninon', role: 'PROVIDER', home: '/provider' },
  admin1: { userId: 16, username: 'admin_nikos', role: 'ADMIN', home: '/admin' },
  admin2: { userId: 17, username: 'admin_eleni', role: 'ADMIN', home: '/admin' },
};

/** Synthetic invalid <token, signature> pairs (no real signatures stored). */
export const ACCOUNTS_INVALID_LOCAL_SESSIONS = {
  user1: {
    userId: 11,
    username: 'dimitris_v',
    role: 'USER',
    home: '/my-events',
    sessions: [
      { token: 'fake_invalid_token_dimitris_0001', signature: 'ZmFrZV9zaWduYXR1cmVfMDAwMV9kaW1pdHJpc192ISE=' },
      { token: 'fake_invalid_token_dimitris_0002', signature: 'ZmFrZV9zaWduYXR1cmVfMDAwMl9kaW1pdHJpc192ISE=' },
      { token: 'fake_invalid_token_dimitris_0003', signature: 'ZmFrZV9zaWduYXR1cmVfMDAwM19kaW1pdHJpc192ISE=' },
    ],
  },
  user2: {
    userId: 13,
    username: 'petros_s',
    role: 'USER',
    home: '/my-events',
    sessions: [
      { token: 'fake_invalid_token_petros_000001', signature: 'ZmFrZV9zaWduYXR1cmVfMDAwMV9wZXRyb3NfcyEhISE=' },
      { token: 'fake_invalid_token_petros_000002', signature: 'ZmFrZV9zaWduYXR1cmVfMDAwMl9wZXRyb3NfcyEhISE=' },
      { token: 'fake_invalid_token_petros_000003', signature: 'ZmFrZV9zaWduYXR1cmVfMDAwM19wZXRyb3NfcyEhISE=' },
    ],
  },
  user3: {
    userId: 14,
    username: 'katerina_m',
    role: 'USER',
    home: '/my-events',
    sessions: [
      { token: 'fake_invalid_token_katerina_0001', signature: 'ZmFrZV9zaWduYXR1cmVfMDAwMV9rYXRlcmluYV9tISE=' },
      { token: 'fake_invalid_token_katerina_0002', signature: 'ZmFrZV9zaWduYXR1cmVfMDAwMl9rYXRlcmluYV9tISE=' },
      { token: 'fake_invalid_token_katerina_0003', signature: 'ZmFrZV9zaWduYXR1cmVfMDAwM19rYXRlcmluYV9tISE=' },
    ],
  },
  provider1: {
    userId: 21,
    username: 'dimos_irakleiou',
    role: 'PROVIDER',
    home: '/provider',
    sessions: [
      { token: 'fake_invalid_token_irakleio_0001', signature: 'ZmFrZV9zaWduYXR1cmVfMDAwMV9pcmFrbGVpb3UhISE=' },
      { token: 'fake_invalid_token_irakleio_0002', signature: 'ZmFrZV9zaWduYXR1cmVfMDAwMl9pcmFrbGVpb3UhISE=' },
      { token: 'fake_invalid_token_irakleio_0003', signature: 'ZmFrZV9zaWduYXR1cmVfMDAwM19pcmFrbGVpb3UhISE=' },
    ],
  },
  provider2: {
    userId: 22,
    username: 'syllogos_ioanninon',
    role: 'PROVIDER',
    home: '/provider',
    sessions: [
      { token: 'fake_invalid_token_ioannina_0001', signature: 'ZmFrZV9zaWduYXR1cmVfMDAwMV9pb2FubmluYSEhISE=' },
      { token: 'fake_invalid_token_ioannina_0002', signature: 'ZmFrZV9zaWduYXR1cmVfMDAwMl9pb2FubmluYSEhISE=' },
      { token: 'fake_invalid_token_ioannina_0003', signature: 'ZmFrZV9zaWduYXR1cmVfMDAwM19pb2FubmluYSEhISE=' },
    ],
  },
  admin1: {
    userId: 16,
    username: 'admin_nikos',
    role: 'ADMIN',
    home: '/admin',
    sessions: [
      { token: 'fake_invalid_token_adm_nikos_001', signature: 'ZmFrZV9zaWduYXR1cmVfMDAwMV9hZG1pbjEhISEhISE=' },
      { token: 'fake_invalid_token_adm_nikos_002', signature: 'ZmFrZV9zaWduYXR1cmVfMDAwMl9hZG1pbjEhISEhISE=' },
      { token: 'fake_invalid_token_adm_nikos_003', signature: 'ZmFrZV9zaWduYXR1cmVfMDAwM19hZG1pbjEhISEhISE=' },
    ],
  },
  admin2: {
    userId: 17,
    username: 'admin_eleni',
    role: 'ADMIN',
    home: '/admin',
    sessions: [
      { token: 'fake_invalid_token_adm_eleni_001', signature: 'ZmFrZV9zaWduYXR1cmVfMDAwMV9hZG1pbjIhISEhISE=' },
      { token: 'fake_invalid_token_adm_eleni_002', signature: 'ZmFrZV9zaWduYXR1cmVfMDAwMl9hZG1pbjIhISEhISE=' },
      { token: 'fake_invalid_token_adm_eleni_003', signature: 'ZmFrZV9zaWduYXR1cmVfMDAwM19hZG1pbjIhISEhISE=' },
    ],
  },
};

/** Separate synthetic invalid <token, signature> pairs dedicated to cookie rate-limit testing. */
export const ACCOUNTS_INVALID_LOCAL_SESSIONS_RATE_LIMIT = {
  user1: {
    userId: 11,
    username: 'dimitris_v',
    role: 'USER',
    home: '/my-events',
    sessions: [
      { token: 'rl_invalid_token_dimitris_000001', signature: 'cmxfZmFrZV9zaWduYXR1cmVfZGltaXRyaXNfMDAxISE=' },
      { token: 'rl_invalid_token_dimitris_000002', signature: 'cmxfZmFrZV9zaWduYXR1cmVfZGltaXRyaXNfMDAyISE=' },
      { token: 'rl_invalid_token_dimitris_000003', signature: 'cmxfZmFrZV9zaWduYXR1cmVfZGltaXRyaXNfMDAzISE=' },
    ],
  },
  user2: {
    userId: 13,
    username: 'petros_s',
    role: 'USER',
    home: '/my-events',
    sessions: [
      { token: 'rl_invalid_token_petros_00000001', signature: 'cmxfZmFrZV9zaWduYXR1cmVfcGV0cm9zXzAwMDEhISE=' },
      { token: 'rl_invalid_token_petros_00000002', signature: 'cmxfZmFrZV9zaWduYXR1cmVfcGV0cm9zXzAwMDIhISE=' },
      { token: 'rl_invalid_token_petros_00000003', signature: 'cmxfZmFrZV9zaWduYXR1cmVfcGV0cm9zXzAwMDMhISE=' },
    ],
  },
  user3: {
    userId: 14,
    username: 'katerina_m',
    role: 'USER',
    home: '/my-events',
    sessions: [
      { token: 'rl_invalid_token_katerina_000001', signature: 'cmxfZmFrZV9zaWduYXR1cmVfa2F0ZXJpbmFfMDAxISE=' },
      { token: 'rl_invalid_token_katerina_000002', signature: 'cmxfZmFrZV9zaWduYXR1cmVfa2F0ZXJpbmFfMDAyISE=' },
      { token: 'rl_invalid_token_katerina_000003', signature: 'cmxfZmFrZV9zaWduYXR1cmVfa2F0ZXJpbmFfMDAzISE=' },
    ],
  },
  provider1: {
    userId: 21,
    username: 'dimos_irakleiou',
    role: 'PROVIDER',
    home: '/provider',
    sessions: [
      { token: 'rl_invalid_token_irakleio_000001', signature: 'cmxfZmFrZV9zaWduYXR1cmVfaXJha2xlaW9fMDAxISE=' },
      { token: 'rl_invalid_token_irakleio_000002', signature: 'cmxfZmFrZV9zaWduYXR1cmVfaXJha2xlaW9fMDAyISE=' },
      { token: 'rl_invalid_token_irakleio_000003', signature: 'cmxfZmFrZV9zaWduYXR1cmVfaXJha2xlaW9fMDAzISE=' },
    ],
  },
  provider2: {
    userId: 22,
    username: 'syllogos_ioanninon',
    role: 'PROVIDER',
    home: '/provider',
    sessions: [
      { token: 'rl_invalid_token_ioannina_000001', signature: 'cmxfZmFrZV9zaWduYXR1cmVfaW9hbm5pbmFfMDAxISE=' },
      { token: 'rl_invalid_token_ioannina_000002', signature: 'cmxfZmFrZV9zaWduYXR1cmVfaW9hbm5pbmFfMDAyISE=' },
      { token: 'rl_invalid_token_ioannina_000003', signature: 'cmxfZmFrZV9zaWduYXR1cmVfaW9hbm5pbmFfMDAzISE=' },
    ],
  },
  admin1: {
    userId: 16,
    username: 'admin_nikos',
    role: 'ADMIN',
    home: '/admin',
    sessions: [
      { token: 'rl_invalid_token_adm_nikos_00001', signature: 'cmxfZmFrZV9zaWduYXR1cmVfYWRtX25pa29zXzAxISE=' },
      { token: 'rl_invalid_token_adm_nikos_00002', signature: 'cmxfZmFrZV9zaWduYXR1cmVfYWRtX25pa29zXzAyISE=' },
      { token: 'rl_invalid_token_adm_nikos_00003', signature: 'cmxfZmFrZV9zaWduYXR1cmVfYWRtX25pa29zXzAzISE=' },
    ],
  },
  admin2: {
    userId: 17,
    username: 'admin_eleni',
    role: 'ADMIN',
    home: '/admin',
    sessions: [
      { token: 'rl_invalid_token_adm_eleni_00001', signature: 'cmxfZmFrZV9zaWduYXR1cmVfYWRtX2VsZW5pXzAxISE=' },
      { token: 'rl_invalid_token_adm_eleni_00002', signature: 'cmxfZmFrZV9zaWduYXR1cmVfYWRtX2VsZW5pXzAyISE=' },
      { token: 'rl_invalid_token_adm_eleni_00003', signature: 'cmxfZmFrZV9zaWduYXR1cmVfYWRtX2VsZW5pXzAzISE=' },
    ],
  },
};

export function findSessionAccount(map, accountKey) {
  const account = map[accountKey] ?? Object.values(map).find((entry) => entry.username === accountKey);
  if (!account) {
    const allowed = [...Object.keys(map), ...Object.values(map).map((entry) => entry.username)];
    throw new Error(`Unknown session user "${accountKey}". Use one of: ${allowed.join(', ')}.`);
  }
  return account;
}

export function cookieValueFor(session) {
  return encodeURIComponent(`${session.token}.${session.signature}`);
}

export function homeCheckFor(account) {
  if (account.role === 'PROVIDER') {
    return { apiPattern: `**/providers/${account.userId}/subscription`, heading: account.username };
  }
  if (account.role === 'ADMIN') {
    return { apiPattern: '**/providers/registration-requests', heading: 'Αιτήσεις Διοργανωτών' };
  }
  return { apiPattern: `**/users/${account.userId}/my-events`, heading: account.username };
}
