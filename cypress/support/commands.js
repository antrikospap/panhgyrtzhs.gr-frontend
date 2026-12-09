// Shared commands for the E2E tests.

/** The test accounts (backend data/users.js). Passwords come from cypress.env.json, never from here. */
const ACCOUNTS_CORRECT = {
  user: { username: 'eleni_p', email: 'eleni.p@gmail.com', passwordKey: 'userPassword', home: '/my-events' },
  provider: { username: 'panigyri_patras', email: 'contact@panigyripatras.gr', passwordKey: 'providerPassword', home: '/provider' },
  admin: { username: 'admin_maria', email: 'maria.admin@panhgyrtzhs.gr', passwordKey: 'adminPassword', home: '/admin' },
};


const ACCOUNTS_WRONG = { 
    
    user : { username : 'am_wrong' , passwordKey : 'eimai_am_12052' , home : '/login'}, 

    provider : {username : 'bm_wrong' , passwordKey : '215a0f90219' ,  home : '/login'} , 

    admin : { username : 'cm_wrong', passwordKey : '01249120' , home : '/login'}
,
}

const ACCOUNTS_WRONG_RATE_LIMIT = {
  user: { username: 'am_ratelimit', passwordKey: 'eimai_am_12052', home: '/login' },
  provider: { username: 'bm_ratelimit', passwordKey: '215a0f90219', home: '/login' },
  admin: { username: 'cm_ratelimit', passwordKey: '01249120', home: '/login' },
};

const ACCOUNTS_BANNED = { 

 user : {username : 'nikos_b', passwordKey : 'userBannedPassword' } , 

 provider : {username : 'crete_summer_fest' , passwordKey : 'providerBannedPassword' } ,


}

const SESSION_COOKIE_NAME = 'better-auth.session_token';

/**
 * Mock accounts with pre-seeded sessions in backend data/mockSessions.js (3 devices each),
 * storing each session's <token> and HMAC <signature> pair directly.
 */
const ACCOUNTS_VALID_LOCAL_SESSIONS = {
  user1: {
    userId: 11,
    username: 'dimitris_v',
    role: 'USER',
    home: '/my-events',
    sessions: [
      { token: 'LY62udqNZ9yKjv4J_BZVhNKgH0ubDZJu', signature: 'B6C7qnrPML4KqvWJ8P/6OgDNqtoSp/NC1X34yh0rBYE=' },
      { token: 'LWQgZrkS4nZb796a-Hd73ldtgX4HgeM_', signature: 'j9i2gM6bl9pTZA71FLLvEcihydd8AOqw9UTxJaEcigQ=' },
      { token: 'cMYzewGwQoDlTDJM3efOLwTrjPlwcNP4', signature: 'wIA9Mpx834ZwBUERNedg4it6m8DWVaEx2g/LyTJLTaw=' },
    ],
  },
  user2: {
    userId: 13,
    username: 'petros_s',
    role: 'USER',
    home: '/my-events',
    sessions: [
      { token: 'x3cXgYzy5zFm0Ub1CJru7ZuD2jNjaSkq', signature: '8new3TIieR8dlPxZl3zucABpKi/zRbBb9OKblyMS/wc=' },
      { token: 'ZX7PdNII6rWkLtMlh_Ut_9_NgzAFU3Bn', signature: 'hEx2VFGGdDJQX91MUlwqAhTIKS3cOxa6IhfPS+EaLL4=' },
      { token: 'jXdJH325A2EcZ3nfSEleSzLNrjm7flUj', signature: 'VWzJPXFAkDQ2nfGMDOPXodBpeYClpGPLoS3IZ4emRoM=' },
    ],
  },
  user3: {
    userId: 14,
    username: 'katerina_m',
    role: 'USER',
    home: '/my-events',
    sessions: [
      { token: 'lniIxynYdeadV-rWPIRkg70LLz1cSE8w', signature: 'i6nfepPVFF8NYzASDH3qgk2CTt8qfjd+bm7sI+0n+yI=' },
      { token: 'JCtHzcHWM3g5gzBHsg63Mqu9JMi7Yc9t', signature: 'iY+eE/bVd3CNn9f2IU3gvDbKw2IW53Oa2AG+TvIokys=' },
      { token: 'eXBi1UPLMiOxT5ilIlvXLKk2Q8fz2OD8', signature: 'Arh0DNUuqBi1usDAwvp3GejQPeDdw2XWtJeIoqRm3kQ=' },
    ],
  },
  provider1: {
    userId: 21,
    username: 'dimos_irakleiou',
    role: 'PROVIDER',
    home: '/provider',
    sessions: [
      { token: 'I00hrMvRvu7lMCLKrep5J70_D5RRs-n4', signature: 'O0oftR1IRcYPz9gikawoIwRSZZhtkgLyI1jr4aD5Cc8=' },
      { token: 'VoVgsl-3Yd24H-UH2gSwBKxa3rWPNyaa', signature: 'bbKL04qO6zEC2p/OKgCNpcuO6+vrBLdb2TIxaGTYD+Y=' },
      { token: 'cvZ3lR7uo91ERIjqbOlJ58PTr9XVP37R', signature: '7zbEOITs6nn8VRf/hMQ72/aeZS3P+J05KT0ywK6plPI=' },
    ],
  },
  provider2: {
    userId: 22,
    username: 'syllogos_ioanninon',
    role: 'PROVIDER',
    home: '/provider',
    sessions: [
      { token: 'SqrWOhffjp2QPXsqfpdNn9qa62MOpYYr', signature: 'WRe2v3bP3wyFxugGYSGEkiGaC9Kwk0SK4IjbUvZSpuE=' },
      { token: 'y-kkgmfP0HoFUGalyu9vNHa2NZjcL3zy', signature: '+JDm6PffZheNGJiGlErVd9/wWclXaMLJ+Fb4pTIzhxA=' },
      { token: 'Gw8ZLo7uqTUsGYhnpEGAkZRtXIB1tbOd', signature: 'zHl7VQ+MxJzhGny1C84FKXb8jodFs8x2s0nlrAXA/c0=' },
    ],
  },
  admin1: {
    userId: 16,
    username: 'admin_nikos',
    role: 'ADMIN',
    home: '/admin',
    sessions: [
      { token: 'Icyxe-lJon4GVGKHVSreKCNOq_o0enjP', signature: 'OzZ1Y1qDui7D39ECS1VDcOkbQiAxZrMNbfmKLn6RjhQ=' },
      { token: 'i3kzT-L42JOW2AtkfaMKMLg6msYq-evG', signature: 'yWwHZi6Qdya+sVpFNoqKRA6dSRuTdjYwudOwmyOLiss=' },
      { token: 'EVTlleSgx4racsKe-SHHBwdd6zeBvrx8', signature: '8TqdZ5jR8LHf9TW9WxmlPOUB+/oiqdpTbA33tiUb+u4=' },
    ],
  },
  admin2: {
    userId: 17,
    username: 'admin_eleni',
    role: 'ADMIN',
    home: '/admin',
    sessions: [
      { token: 'xT75dPhBJbbmFTBmL0Bj9l0Lr3Zi8lsM', signature: 'hWniZ8zybhM3HD0TRGjepBC8w2/fng4Ha60ldBmO484=' },
      { token: 'y4ecRA3IA-x8mtmukg3dFXOYSr4m4h4J', signature: '5kr+dKZPhKLBUtORIVPCDnDWxKyuxwwEY7ebyt/0IRo=' },
      { token: 'bhupGiJ60IOVuLU69w8ySrNIYE60vKIQ', signature: 'VyA8erJvIlIGielOkIuksegWAP/HP0dWrUDw0XlbkWo=' },
    ],
  },
};

/** Invalid <token, signature> pairs (forged signature, tampered token, fake pair) for users, providers, and admins. */
const ACCOUNTS_INVALID_LOCAL_SESSIONS = {
  user1: {
    userId: 11,
    username: 'dimitris_v',
    role: 'USER',
    home: '/my-events',
    sessions: [
      { token: 'LY62udqNZ9yKjv4J_BZVhNKgH0ubDZJu', signature: 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=' },
      { token: 'XY62udqNZ9yKjv4J_BZVhNKgH0ubDZJu', signature: 'B6C7qnrPML4KqvWJ8P/6OgDNqtoSp/NC1X34yh0rBYE=' },
      { token: 'fake_invalid_token_dimitris_0001', signature: 'ZmFrZV9zaWduYXR1cmVfMDAwMV9kaW1pdHJpc192ISE=' },
    ],
  },
  user2: {
    userId: 13,
    username: 'petros_s',
    role: 'USER',
    home: '/my-events',
    sessions: [
      { token: 'x3cXgYzy5zFm0Ub1CJru7ZuD2jNjaSkq', signature: 'BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB=' },
      { token: 'y3cXgYzy5zFm0Ub1CJru7ZuD2jNjaSkq', signature: '8new3TIieR8dlPxZl3zucABpKi/zRbBb9OKblyMS/wc=' },
      { token: 'fake_invalid_token_petros_000002', signature: 'ZmFrZV9zaWduYXR1cmVfMDAwMl9wZXRyb3NfcyEhISE=' },
    ],
  },
  user3: {
    userId: 14,
    username: 'katerina_m',
    role: 'USER',
    home: '/my-events',
    sessions: [
      { token: 'lniIxynYdeadV-rWPIRkg70LLz1cSE8w', signature: 'CCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC=' },
      { token: 'mniIxynYdeadV-rWPIRkg70LLz1cSE8w', signature: 'i6nfepPVFF8NYzASDH3qgk2CTt8qfjd+bm7sI+0n+yI=' },
      { token: 'fake_invalid_token_katerina_0003', signature: 'ZmFrZV9zaWduYXR1cmVfMDAwM19rYXRlcmluYV9tISE=' },
    ],
  },
  provider1: {
    userId: 21,
    username: 'dimos_irakleiou',
    role: 'PROVIDER',
    home: '/provider',
    sessions: [
      { token: 'I00hrMvRvu7lMCLKrep5J70_D5RRs-n4', signature: 'DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD=' },
      { token: 'J00hrMvRvu7lMCLKrep5J70_D5RRs-n4', signature: 'O0oftR1IRcYPz9gikawoIwRSZZhtkgLyI1jr4aD5Cc8=' },
      { token: 'fake_invalid_token_irakleio_0001', signature: 'ZmFrZV9zaWduYXR1cmVfMDAwMV9pcmFrbGVpb3UhISE=' },
    ],
  },
  provider2: {
    userId: 22,
    username: 'syllogos_ioanninon',
    role: 'PROVIDER',
    home: '/provider',
    sessions: [
      { token: 'SqrWOhffjp2QPXsqfpdNn9qa62MOpYYr', signature: 'EEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEE=' },
      { token: 'TqrWOhffjp2QPXsqfpdNn9qa62MOpYYr', signature: 'WRe2v3bP3wyFxugGYSGEkiGaC9Kwk0SK4IjbUvZSpuE=' },
      { token: 'fake_invalid_token_ioannina_0002', signature: 'ZmFrZV9zaWduYXR1cmVfMDAwMl9pb2FubmluYSEhISE=' },
    ],
  },
  admin1: {
    userId: 16,
    username: 'admin_nikos',
    role: 'ADMIN',
    home: '/admin',
    sessions: [
      { token: 'Icyxe-lJon4GVGKHVSreKCNOq_o0enjP', signature: 'FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF=' },
      { token: 'Jcyxe-lJon4GVGKHVSreKCNOq_o0enjP', signature: 'OzZ1Y1qDui7D39ECS1VDcOkbQiAxZrMNbfmKLn6RjhQ=' },
      { token: 'fake_invalid_token_adm_nikos_001', signature: 'ZmFrZV9zaWduYXR1cmVfMDAwMV9hZG1pbjEhISEhISE=' },
    ],
  },
  admin2: {
    userId: 17,
    username: 'admin_eleni',
    role: 'ADMIN',
    home: '/admin',
    sessions: [
      { token: 'xT75dPhBJbbmFTBmL0Bj9l0Lr3Zi8lsM', signature: 'GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG=' },
      { token: 'yT75dPhBJbbmFTBmL0Bj9l0Lr3Zi8lsM', signature: 'hWniZ8zybhM3HD0TRGjepBC8w2/fng4Ha60ldBmO484=' },
      { token: 'fake_invalid_token_adm_eleni_002', signature: 'ZmFrZV9zaWduYXR1cmVfMDAwMl9hZG1pbjIhISEhISE=' },
    ],
  },
};

/** Separate invalid <token, signature> pairs dedicated to cookie rate-limit testing. */
const ACCOUNTS_INVALID_LOCAL_SESSIONS_RATE_LIMIT = {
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

/** Failed login attempts allowed before 429 TOO_MANY_REQUESTS (set to match LOGIN_ACCOUNT_RATE_LIMIT_MAX or LOGIN_RATE_LIMIT_MAX). */
const LOGIN_RATE_LIMIT = 5;

/** Max requests per window for global apiLimiter (RATE_LIMIT_MAX in backend middleware/security.js). */
const COOKIE_RATE_LIMIT = 1000;

function findSessionAccount(map, userKey) {
  const account = map[userKey] ?? Object.values(map).find((entry) => entry.username === userKey);
  if (!account) {
    const allowed = [...Object.keys(map), ...Object.values(map).map((entry) => entry.username)];
    throw new Error(`Unknown session user "${userKey}". Use one of: ${allowed.join(', ')}.`);
  }
  return account;
}

function cookieValueFor(session) {
  return encodeURIComponent(`${session.token}.${session.signature}`);
}

function homeCheckFor(account) {
  if (account.role === 'PROVIDER') {
    return { apiPattern: `**/providers/${account.userId}/subscription`, heading: account.username };
  }
  if (account.role === 'ADMIN') {
    return { apiPattern: '**/providers/registration-requests', heading: 'Αιτήσεις Διοργανωτών' };
  }
  return { apiPattern: `**/users/${account.userId}/my-events`, heading: account.username };
}

const INVALID_CREDENTIALS_MSG = 'Λάθος email, όνομα χρήστη ή κωδικός.';

/**
 * Logs in through the login page via username or email and waits for the role's landing page.
 * To switch accounts inside one test, call cy.logout() first.
 * @example cy.loginNormallyAs('user') // or cy.loginNormallyAs('user', 'email')
 */
Cypress.Commands.add('loginNormallyAs', (role, via = 'username') => {
  const account = ACCOUNTS_CORRECT[role];
  if (!account) throw new Error(`Unknown role "${role}". Use one of: ${Object.keys(ACCOUNTS_CORRECT).join(', ')}.`);
  if (via !== 'username' && via !== 'email') {
    throw new Error(`Invalid login identifier "${via}". Use "username" or "email".`);
  }

  const identifier = via === 'email' ? account.email : account.username;

  cy.env([account.passwordKey]).then((env) => {
    const password = env[account.passwordKey];
    if (!password) {
      throw new Error(`Missing ${account.passwordKey}: copy cypress.env.example.json to cypress.env.json and fill it in.`);
    }
    cy.intercept('POST', '**/login').as('normalLogin');
    cy.visit('/login');
    cy.contains('label', 'Email ή όνομα χρήστη').find('input').type(identifier);
    cy.contains('label', 'Κωδικός').find('input').type(password, { log: false });
    cy.contains('button', 'Σύνδεση').click();
    cy.wait('@normalLogin').then((interception) => {
      expect(interception.request.body[via]).to.eq(identifier);
      expect(interception.response.statusCode).to.eq(303);
    });
    cy.location('pathname').should('eq', account.home);
  });
});

Cypress.Commands.add('loginWrong', (role) => {
  const account = ACCOUNTS_WRONG[role];
  if (!account) throw new Error(`Unknown role "${role}". Use one of: ${Object.keys(ACCOUNTS_WRONG).join(', ')}.`);

  cy.intercept('POST', '**/login').as('wrongLogin');
  cy.visit('/login');
  cy.contains('label', 'Email ή όνομα χρήστη').find('input').type(account.username);
  cy.contains('label', 'Κωδικός').find('input').type(account.passwordKey);
  cy.contains('button', 'Σύνδεση').click();

  cy.wait('@wrongLogin').its('response.statusCode').should('eq', 401);
  cy.contains(INVALID_CREDENTIALS_MSG).should('be.visible');
  cy.location('pathname').should('eq', '/login');
});

Cypress.Commands.add('loginBanned', (role) => {
  const account = ACCOUNTS_BANNED[role];
  if (!account) throw new Error(`Unknown role "${role}". Use one of: ${Object.keys(ACCOUNTS_BANNED).join(', ')}.`);

  cy.env([account.passwordKey]).then((env) => {
    const password = env[account.passwordKey];
    if (!password) {
      throw new Error(`Missing ${account.passwordKey}: copy cypress.env.example.json to cypress.env.json and fill it in.`);
    }
    cy.intercept('POST', '**/login').as('bannedLogin');
    cy.visit('/login');
    cy.contains('label', 'Email ή όνομα χρήστη').find('input').type(account.username);
    cy.contains('label', 'Κωδικός').find('input').type(password, { log: false });
    cy.contains('button', 'Σύνδεση').click();
    cy.wait('@bannedLogin').its('response.statusCode').should('eq', 401);
    cy.contains(INVALID_CREDENTIALS_MSG).should('be.visible');
    cy.location('pathname').should('eq', '/login');
  });
});

/**
 * Signs up a fresh unverified user via the API (emailVerified: false) and verifies that
 * attempting to log in is rejected with 401 and the standard error notice.
 * @example cy.loginUnverified()
 */
Cypress.Commands.add('loginUnverified', () => {
  const suffix = String(Date.now()).slice(-8);
  const username = `unver_${suffix}`;
  const email = `${username}@example.gr`;
  const password = 'Unverified123!';
  const apiUrl = Cypress.expose('apiUrl');

  cy.request('POST', `${apiUrl}/usersignup`, { username, email, password }).then((res) => {
    expect(res.status).to.eq(201);
    expect(res.body.data.emailVerified).to.eq(false);
  });

  cy.intercept('POST', '**/login').as('unverifiedLogin');
  cy.visit('/login');
  cy.contains('label', 'Email ή όνομα χρήστη').find('input').type(email);
  cy.contains('label', 'Κωδικός').find('input').type(password, { log: false });
  cy.contains('button', 'Σύνδεση').click();
  cy.wait('@unverifiedLogin').its('response.statusCode').should('eq', 401);
  cy.contains(INVALID_CREDENTIALS_MSG).should('be.visible');
  cy.location('pathname').should('eq', '/login');
});

/**
 * Submits wrong credentials `limit` times (expecting 400/401), then once more and asserts
 * 429 TOO_MANY_REQUESTS with the rate-limit message on /login.
 * @example cy.logInWrongTillRateLimit('user')
 */
Cypress.Commands.add('logInWrongTillRateLimit', (role, limit = LOGIN_RATE_LIMIT) => {
  const account = ACCOUNTS_WRONG_RATE_LIMIT[role];
  if (!account) throw new Error(`Unknown role "${role}". Use one of: ${Object.keys(ACCOUNTS_WRONG_RATE_LIMIT).join(', ')}.`);

  cy.intercept('POST', '**/login').as('loginAttempt');
  cy.visit('/login');
  cy.contains('label', 'Email ή όνομα χρήστη').find('input').type(account.username.trim());
  cy.contains('label', 'Κωδικός').find('input').type(account.passwordKey);

  for (let i = 0; i < limit; i++) {
    cy.contains('button', 'Σύνδεση').should('not.be.disabled').click();
    cy.wait('@loginAttempt').its('response.statusCode').should('be.oneOf', [400, 401]);
    cy.location('pathname').should('eq', '/login');
  }

  cy.contains('button', 'Σύνδεση').should('not.be.disabled').click();
  cy.wait('@loginAttempt').its('response.statusCode').should('eq', 429);
  cy.contains('Πολλές προσπάθειες σε λίγο χρόνο. Περίμενε λίγα λεπτά και δοκίμασε ξανά.').should('be.visible');
  cy.location('pathname').should('eq', '/login');
});

/**
 * Verifies pure session-cookie authentication against the backend and opens the user's home page
 * without going through /login, using one of the 3 pre-seeded USER accounts in ACCOUNTS_VALID_LOCAL_SESSIONS.
 * @example cy.loginViaCookie('user1', 0) // or cy.loginViaCookie('dimitris_v', 1)
 */
Cypress.Commands.add('loginViaCookie', (userKey = 'user1', sessionIndex = 0) => {
  const account = findSessionAccount(ACCOUNTS_VALID_LOCAL_SESSIONS, userKey);
  const session = account.sessions[sessionIndex];
  if (!session) {
    throw new Error(`Invalid sessionIndex ${sessionIndex} for "${account.username}" (expected 0-${account.sessions.length - 1}).`);
  }

  const cookieValue = cookieValueFor(session);
  const apiUrl = Cypress.expose('apiUrl');

  cy.request({
    method: 'GET',
    url: `${apiUrl}/users/${account.username}`,
    headers: { Cookie: `${SESSION_COOKIE_NAME}=${cookieValue}` },
    log: false,
  }).then((res) => {
    expect(res.status).to.eq(200);
    expect(res.body.success).to.eq(true);
    const profile = res.body.data;
    expect(profile.id).to.eq(account.userId);
    expect(profile.username).to.eq(account.username);
    expect(profile.role).to.eq(account.role);

    cy.setCookie(SESSION_COOKIE_NAME, cookieValue, {
      domain: 'localhost',
      path: '/',
      httpOnly: true,
      sameSite: 'lax',
      log: false,
    });

    const { apiPattern, heading } = homeCheckFor(account);
    cy.intercept('GET', apiPattern).as('cookieHomeData');
    cy.visit(account.home, {
      onBeforeLoad(win) {
        win.localStorage.setItem(
          'panhgyrtzhs.user',
          JSON.stringify({ id: profile.id, username: profile.username, role: profile.role }),
        );
      },
    });
    cy.wait('@cookieHomeData').its('response.statusCode').should('eq', 200);
    cy.location('pathname').should('eq', account.home);
    cy.contains('h1', heading).should('be.visible');
  });
});

/**
 * Verifies an invalid <token, signature> cookie pair from ACCOUNTS_INVALID_LOCAL_SESSIONS is
 * rejected (401 UNAUTHORIZED) and clears any stale local session back to /login.
 * @example cy.loginInvalidCookie('user1', 0)
 */
Cypress.Commands.add('loginInvalidCookie', (userKey = 'user1', sessionIndex = 0) => {
  const account = findSessionAccount(ACCOUNTS_INVALID_LOCAL_SESSIONS, userKey);
  const session = account.sessions[sessionIndex];
  if (!session) {
    throw new Error(`Invalid sessionIndex ${sessionIndex} for "${account.username}" (expected 0-${account.sessions.length - 1}).`);
  }

  const cookieValue = cookieValueFor(session);
  const apiUrl = Cypress.expose('apiUrl');

  cy.request({
    method: 'GET',
    url: `${apiUrl}/users/${account.username}`,
    headers: { Cookie: `${SESSION_COOKIE_NAME}=${cookieValue}` },
    failOnStatusCode: false,
    log: false,
  }).then((res) => {
    expect(res.status).to.eq(401);
    expect(res.body.success).to.eq(false);
    expect(res.body.error).to.eq('UNAUTHORIZED');
  });

  cy.setCookie(SESSION_COOKIE_NAME, cookieValue, {
    domain: 'localhost',
    path: '/',
    httpOnly: true,
    sameSite: 'lax',
    log: false,
  });

  const { apiPattern } = homeCheckFor(account);
  cy.intercept('GET', apiPattern).as('invalidCookieHomeData');
  cy.visit(account.home, {
    onBeforeLoad(win) {
      win.localStorage.setItem(
        'panhgyrtzhs.user',
        JSON.stringify({ id: account.userId, username: account.username, role: account.role }),
      );
    },
  });
  cy.wait('@invalidCookieHomeData').then((interception) => {
    if (interception.response) expect(interception.response.statusCode).to.eq(401);
  });
  cy.location('pathname').should('eq', '/login');
  cy.window().should((win) => expect(win.localStorage.getItem('panhgyrtzhs.user')).to.be.null);
});

/**
 * Repeatedly sends different invalid <token, signature> pairs from
 * ACCOUNTS_INVALID_LOCAL_SESSIONS_RATE_LIMIT until the backend answers 429 TOO_MANY_REQUESTS.
 * @example cy.loginCookieRateLimit('user1')
 */
Cypress.Commands.add('loginCookieRateLimit', (userKey = 'user1', maxAttempts) => {
  const account = findSessionAccount(ACCOUNTS_INVALID_LOCAL_SESSIONS_RATE_LIMIT, userKey);
  const apiUrl = Cypress.expose('apiUrl');
  let limit = maxAttempts;

  const sendAttempt = (attempt) => {
    const session = account.sessions[attempt % account.sessions.length];
    const cookieValue = cookieValueFor(session);

    return cy
      .request({
        method: 'GET',
        url: `${apiUrl}/users/${account.username}`,
        headers: { Cookie: `${SESSION_COOKIE_NAME}=${cookieValue}` },
        failOnStatusCode: false,
        log: false,
      })
      .then((res) => {
        if (res.status === 429) {
          expect(res.body.success).to.eq(false);
          expect(res.body.error).to.eq('TOO_MANY_REQUESTS');
          return;
        }
        if (limit === undefined) {
          const policyMatch = String(res.headers['ratelimit-policy'] ?? '').match(/q=(\d+)/);
          limit = policyMatch ? Number(policyMatch[1]) : COOKIE_RATE_LIMIT;
        }
        expect(res.status).to.eq(401);
        expect(res.body.error).to.eq('UNAUTHORIZED');
        if (attempt >= limit) {
          throw new Error(`Expected 429 TOO_MANY_REQUESTS within ${limit} attempts.`);
        }
        return sendAttempt(attempt + 1);
      });
  };

  sendAttempt(0);
}); 
 

/**
 * Logs out with the header button of any role and rigorously verifies client + server logout:
 *   - POST /logout returns 200 with Cache-Control: no-store
 *   - Redirects to /, shows guest login link, clears session cookie and localStorage
 *   - Replaying the old session cookie returns 401 UNAUTHORIZED
 *   - Revisiting the previously protected page redirects to /login
 * @example cy.logout()
 */
Cypress.Commands.add('logout', () => {
  const apiUrl = Cypress.expose('apiUrl');

  cy.getCookie(SESSION_COOKIE_NAME, { log: false }).then((oldCookie) => {
    expect(oldCookie, 'active session cookie before logout').to.exist;

    cy.window().then((win) => {
      const oldUser = JSON.parse(win.localStorage.getItem('panhgyrtzhs.user') || 'null');
      const protectedPath = win.location.pathname;
      expect(oldUser, 'stored user before logout').to.have.property('username');

      cy.intercept('POST', '**/logout').as('logoutRequest');
      cy.get('button[aria-label="Αποσύνδεση"], button:contains("Αποσύνδεση")').filter(':visible').first().click();

      cy.wait('@logoutRequest').then((interception) => {
        expect(interception.response.statusCode).to.eq(200);
        expect(interception.response.body.success).to.eq(true);
        expect(String(interception.response.headers['cache-control'] ?? '').toLowerCase()).to.include('no-store');
      });

      cy.location('pathname').should('eq', '/');
      cy.contains('a', 'Σύνδεση').should('be.visible');
      cy.getCookie(SESSION_COOKIE_NAME, { log: false }).should('be.null');
      cy.window().should((w) => expect(w.localStorage.getItem('panhgyrtzhs.user')).to.be.null);

      cy.request({
        method: 'GET',
        url: `${apiUrl}/users/${oldUser.username}`,
        headers: { Cookie: `${SESSION_COOKIE_NAME}=${oldCookie.value}` },
        failOnStatusCode: false,
        log: false,
      }).then((replayRes) => {
        expect(replayRes.status).to.eq(401);
        expect(replayRes.body.success).to.eq(false);
        expect(replayRes.body.error).to.eq('UNAUTHORIZED');
      });

      if (protectedPath && protectedPath !== '/') {
        cy.visit(protectedPath);
        cy.location('pathname').should('eq', '/login');
      }
    });
  });
});

/**
 * Verifies POST /logout is idempotent when already logged out (200, no-store) and GET /logout
 * is refused (405 METHOD_NOT_ALLOWED).
 * @example cy.logoutIdempotent()
 */
Cypress.Commands.add('logoutIdempotent', () => {
  const apiUrl = Cypress.expose('apiUrl');
  cy.clearCookies({ log: false });

  cy.request({ method: 'POST', url: `${apiUrl}/logout`, log: false }).then((res) => {
    expect(res.status).to.eq(200);
    expect(res.body.success).to.eq(true);
    expect(String(res.headers['cache-control'] ?? '').toLowerCase()).to.include('no-store');
  });

  cy.request({ method: 'GET', url: `${apiUrl}/logout`, failOnStatusCode: false, log: false }).then((res) => {
    expect(res.status).to.eq(405);
    expect(res.body.error).to.eq('METHOD_NOT_ALLOWED');
  });
});

/**
 * Verifies logging out on one device (browser) revokes only that session while a second
 * device's session stays active until it logs out separately.
 * @example cy.logoutOtherDeviceStaysActive('user')
 */
Cypress.Commands.add('logoutOtherDeviceStaysActive', (role = 'user') => {
  const account = ACCOUNTS_CORRECT[role];
  if (!account) throw new Error(`Unknown role "${role}". Use one of: ${Object.keys(ACCOUNTS_CORRECT).join(', ')}.`);

  const apiUrl = Cypress.expose('apiUrl');

  cy.env([account.passwordKey]).then((env) => {
    const password = env[account.passwordKey];
    if (!password) {
      throw new Error(`Missing ${account.passwordKey}: copy cypress.env.example.json to cypress.env.json and fill it in.`);
    }

    cy.request({
      method: 'POST',
      url: `${apiUrl}/login`,
      body: { username: account.username, password },
      followRedirect: false,
      log: false,
    }).then((loginRes) => {
      expect(loginRes.status).to.eq(303);
      const rawSetCookie = loginRes.headers['set-cookie'];
      const cookieList = Array.isArray(rawSetCookie) ? rawSetCookie : [rawSetCookie].filter(Boolean);
      const sessionSetCookie = cookieList.find((c) => c.startsWith(`${SESSION_COOKIE_NAME}=`));
      expect(sessionSetCookie, 'device B session Set-Cookie').to.be.a('string');
      const deviceBCookie = sessionSetCookie.split(';')[0];

      cy.loginNormallyAs(role);
      cy.logout();

      cy.request({
        method: 'GET',
        url: `${apiUrl}/users/${account.username}`,
        headers: { Cookie: deviceBCookie },
        log: false,
      }).then((stillActiveRes) => {
        expect(stillActiveRes.status).to.eq(200);
        expect(stillActiveRes.body.data.username).to.eq(account.username);
      });

      cy.request({
        method: 'POST',
        url: `${apiUrl}/logout`,
        headers: { Cookie: deviceBCookie },
        log: false,
      }).then((cleanupRes) => {
        expect(cleanupRes.status).to.eq(200);
      });

      cy.request({
        method: 'GET',
        url: `${apiUrl}/users/${account.username}`,
        headers: { Cookie: deviceBCookie },
        failOnStatusCode: false,
        log: false,
      }).then((revokedRes) => {
        expect(revokedRes.status).to.eq(401);
        expect(revokedRes.body.error).to.eq('UNAUTHORIZED');
      });
    });
  });
});
