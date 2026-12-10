import {
  ACCOUNTS_INVALID_LOCAL_SESSIONS,
  ACCOUNTS_INVALID_LOCAL_SESSIONS_RATE_LIMIT,
  ACCOUNTS_VALID_LOCAL_SESSIONS,
  COOKIE_RATE_LIMIT,
  SESSION_COOKIE_NAME,
  cookieValueFor,
  findSessionAccount,
  homeCheckFor,
} from '../accounts.js';

function readEnvSession(mockSessionCookies, username, sessionIndex) {
  const session = mockSessionCookies?.[username]?.[sessionIndex];
  if (!session?.token || !session?.signature) {
    throw new Error(
      `Missing signed cookie for "${username}" (session ${sessionIndex}) in cypress.env.json ("mockSessionCookies"). Run "node scripts/generate-mock-cookies.js" in panhgyrtzhs.gr-backend.`,
    );
  }
  return { cookieName: SESSION_COOKIE_NAME, session };
}

/**
 * Verifies pure session-cookie authentication against the backend and opens the user's home page
 * without going through /login, loading the signed cookie from cypress.env.json ("mockSessionCookies").
 * @example cy.loginViaCookie('user1', 0) // or cy.loginViaCookie('provider1', 0)
 */
Cypress.Commands.add('loginViaCookie', (userKey = 'user1', sessionIndex = 0) => {
  const account = findSessionAccount(ACCOUNTS_VALID_LOCAL_SESSIONS, userKey);
  const apiUrl = Cypress.expose('apiUrl');

  cy.env(['mockSessionCookies']).then(({ mockSessionCookies }) => {
    const { cookieName, session } = readEnvSession(mockSessionCookies, account.username, sessionIndex);
    const cookieValue = cookieValueFor(session);

    cy.request({
      method: 'GET',
      url: `${apiUrl}/users/${account.username}`,
      headers: { Cookie: `${cookieName}=${cookieValue}` },
      log: false,
    }).then((res) => {
      expect(res.status).to.eq(200);
      expect(res.body.success).to.eq(true);
      const profile = res.body.data;
      expect(profile.id).to.eq(account.userId);
      expect(profile.username).to.eq(account.username);
      expect(profile.role).to.eq(account.role);

      cy.setCookie(cookieName, cookieValue, {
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
});

/**
 * Verifies an invalid <token, signature> cookie pair is rejected (401 UNAUTHORIZED) and clears any
 * stale local session back to /login:
 *   - sessionIndex 0: real token from cypress.env.json + forged signature
 *   - sessionIndex 1: tampered token + real signature from cypress.env.json
 *   - sessionIndex 2: completely fake <token, signature> pair
 * @example cy.loginInvalidCookie('user1', 0)
 */
Cypress.Commands.add('loginInvalidCookie', (userKey = 'user1', sessionIndex = 0) => {
  const account = findSessionAccount(ACCOUNTS_INVALID_LOCAL_SESSIONS, userKey);
  const apiUrl = Cypress.expose('apiUrl');

  cy.env(['mockSessionCookies']).then(({ mockSessionCookies }) => {
    let cookieName = SESSION_COOKIE_NAME;
    let invalidSession;

    if (sessionIndex === 0) {
      const loaded = readEnvSession(mockSessionCookies, account.username, 0);
      cookieName = loaded.cookieName;
      invalidSession = { token: loaded.session.token, signature: `${'A'.repeat(43)}=` };
    } else if (sessionIndex === 1) {
      const loaded = readEnvSession(mockSessionCookies, account.username, 0);
      cookieName = loaded.cookieName;
      const flipped = loaded.session.token[0] === 'X' ? 'Y' : 'X';
      invalidSession = { token: `${flipped}${loaded.session.token.slice(1)}`, signature: loaded.session.signature };
    } else {
      invalidSession = account.sessions[sessionIndex];
      if (!invalidSession) {
        throw new Error(`Invalid sessionIndex ${sessionIndex} for "${account.username}" (expected 0-${account.sessions.length - 1}).`);
      }
    }

    const cookieValue = cookieValueFor(invalidSession);

    cy.request({
      method: 'GET',
      url: `${apiUrl}/users/${account.username}`,
      headers: { Cookie: `${cookieName}=${cookieValue}` },
      failOnStatusCode: false,
      log: false,
    }).then((res) => {
      expect(res.status).to.eq(401);
      expect(res.body.success).to.eq(false);
      expect(res.body.error).to.eq('UNAUTHORIZED');
    });

    cy.setCookie(cookieName, cookieValue, {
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
