import {
  ACCOUNTS_BANNED,
  ACCOUNTS_CORRECT,
  ACCOUNTS_WRONG,
  ACCOUNTS_WRONG_RATE_LIMIT,
  INVALID_CREDENTIALS_MSG,
  LOGIN_RATE_LIMIT,
  SESSION_COOKIE_NAME,
} from '../accounts.js';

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
